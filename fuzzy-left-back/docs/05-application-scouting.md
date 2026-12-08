# 5. Application de scouting `fuzzyscout`

## 5.1 Vue d'ensemble

```mermaid
flowchart LR
    CSV[(joueurs.csv)] --> REPO[CsvPlayerRepository]
    POS[(positions.toml)] --> CAT[TomlPositionCatalog]
    KB[(variables.toml<br/>defense/ offensive/ technique/<br/>physique/ profil/ aptitude/)] --> PROV[TomlPipelineProvider]
    REPO --> SVC[ScoutingService]
    CAT --> SVC
    PROV --> SVC
    SVC --> CLI[fuzzyscout CLI]
    SVC --> API[API HTTP]
```

Ce projet évalue un seul poste, l'**arrière gauche**. Le service charge un **pipeline** de six
systèmes flous et l'applique aux statistiques de chaque joueur. Les contraintes nettes (budget, âge…) sont appliquées **avant**
l'inférence et produisent des exclusions motivées.

## 5.2 Modèle du domaine

| Objet | Rôle | Invariants |
|---|---|---|
| `Player` | Identité (`id`, `nom`, `club`, `nationalite`, `poste` naturel) + `attributes` : dictionnaire immuable des statistiques mesurées | `id` et `nom` non vides ; les attributs sont des réels |
| `Position` | `code`, `label`, `description`, `stages` : fichiers TOML chaînés | au moins une étape |
| `RankingFilters` | Contraintes nettes : `max_age`, `max_market_value`, `min_minutes`, `natural_position_only`, `nationality` | `rejection_reason(player, position)` renvoie la raison ou `None` |
| `PlayerEvaluation` | Résultat : scores intermédiaires et final, libellés, trace complète (`PipelineResult`) | `aptitude` = sortie de la dernière étape |
| `RankingReport` | Entrées classées (`rank`, évaluation) + joueurs exclus avec raison + filtres appliqués | ordre décroissant d'aptitude, puis nom |
| Ports | `PlayerRepository`, `PositionCatalog`, `PipelineProvider` (`Protocol`) | implémentés par l'infrastructure |

Service de domaine `evaluate_player(player, position, pipeline)` : vérifie la présence des
statistiques requises (`MissingAttributesError` sinon), exécute le pipeline et construit la
`PlayerEvaluation`. Les deux cas d'utilisation (`EvaluatePlayer`, `RankPlayers`) passent par lui.

## 5.3 Format des données d'entrée (CSV)

Colonnes d'identité : `id` et `nom` (obligatoires), `club`, `nationalite`, `poste` (facultatives).
Toute autre colonne est une statistique numérique ; une cellule vide signifie « non mesurée ».
Séparateur `,` ou `;`, virgule décimale acceptée, BOM UTF-8 toléré (exports Excel).

| Colonne | Unité | Univers | Utilisée par |
|---|---|---|---|
| `age` | ans | 16-40 | profil |
| `minutes_jouees` | min | 0-4000 | profil, filtre `--min-minutes` |
| `blessures_jours` | jours | 0-200 | profil |
| `valeur_marche_meur` | M€ | — | filtre `--max-value` |
| `taille_cm`, `contrat_mois_restants` | cm, mois | — | information (fiche joueur) |
| `tacles_p90` | /90 | 0-6 | défense ; commande Scout (tacle) |
| `interceptions_p90` | /90 | 0-5 | défense |
| `duels_defensifs_pct` | % | 0-100 | défense |
| `centres_p90` | /90 | 0-8 | apport offensif |
| `centres_reussis_pct` | % | 0-100 | apport offensif |
| `passes_progressives_p90` | /90 | 0-12 | apport offensif |
| `pied_gauche_pct` | % | 0-100 | apport offensif |
| `vitesse_max_kmh` | km/h | 25-38 | physique ; commande Scout (vitesse) |
| `distance_km_p90` | km | 7-14 | physique |
| `sprints_p90` | /90 | 0-40 | physique ; commande Scout (vitesse) |

Les valeurs hors univers sont ramenées à la borne avec un avertissement conservé dans le rapport.

**Jeu de données de démonstration** : `src/fuzzyscout/data/joueurs_exemple.csv`, 40 arrières
gauches **synthétiques** (noms et clubs fictifs) générés par `scripts/generate_sample_players.py`
avec une graine fixe. Chaque joueur a trois qualités cachées tirées séparément (défense, apport
offensif, physique), ce qui produit des profils variés — latéral défensif, latéral offensif, piston
complet — et permet de vérifier que le système les distingue. Environ un joueur sur quatre est un
droitier jouant à gauche. Deux joueurs ont des statistiques non relevées, pour illustrer
l'exclusion motivée.

## 5.4 Le poste et son pipeline

```
défense ─────────┐
                 ├─► technique ─┐
apport offensif ─┘              │
physique ───────────────────────┼─► aptitude
profil ─────────────────────────┘
```

| Étape (fichier) | Entrées | Sortie | Règles |
|---|---|---|---|
| `defense/arriere_gauche` | `tacles_p90`, `interceptions_p90`, `duels_defensifs_pct` | `defense` | 15 |
| `offensive/arriere_gauche` | `centres_p90`, `centres_reussis_pct`, `passes_progressives_p90`, `pied_gauche_pct` | `apport_offensif` | 12 |
| `technique/arriere_gauche` | `defense`, `apport_offensif` | `technique` | 16 |
| `physique/arriere_gauche` | `vitesse_max_kmh`, `distance_km_p90`, `sprints_p90` | `physique` | 12 |
| `profil/commun` | `age`, `minutes_jouees`, `blessures_jours` | `profil` | 12 |
| `aptitude/commun` | `technique`, `physique`, `profil` | `aptitude` | 16 |

Chaque étape produit un score sur `[0, 100]` lu avec les mêmes termes :
`faible` (trapèze 0-0-25-45), `moyenne` (triangle 30-50-70), `bonne` (triangle 55-70-85),
`excellente` (trapèze 72-88-100-100). La technique n'est pas mesurée directement : elle est
**déduite** de deux scores eux-mêmes déduits des statistiques. Cette hiérarchie garde chaque base
petite et lisible (83 règles en tout, contre 3⁷ = 2 187 combinaisons pour une base à plat sur les
sept statistiques techniques).

## 5.5 Variables linguistiques

Toutes les variables sont définies une fois dans `knowledge/variables.toml` (rampes = épaules,
triangles = termes centraux) :

| Variable | Termes et seuils |
|---|---|
| `tacles_p90` | faible ↘ 1,0-1,8 · moyen △ 1,4-2,4-3,4 · eleve ↗ 3,0-3,8 |
| `interceptions_p90` | faible ↘ 0,8-1,4 · moyen △ 1,1-1,8-2,6 · eleve ↗ 2,2-3,0 |
| `duels_defensifs_pct` | faible ↘ 52-60 · moyen △ 56-64-72 · eleve ↗ 68-76 |
| `centres_p90` | faible ↘ 1,0-2,0 · moyen △ 1,5-3,0-4,5 · eleve ↗ 4,0-5,5 |
| `centres_reussis_pct` | faible ↘ 18-25 · moyen △ 22-29-36 · bon ↗ 33-40 |
| `passes_progressives_p90` | faible ↘ 2,5-4,5 · moyen △ 3,5-5,5-7,5 · eleve ↗ 6,5-8,5 |
| `pied_gauche_pct` | faible ↘ 35-50 · moyen △ 45-60-75 · eleve ↗ 70-85 |
| `vitesse_max_kmh` | lente ↘ 30-32 · moyenne △ 31-33-35 · rapide ↗ 34-35,5 |
| `distance_km_p90` | faible ↘ 9,5-10,3 · moyenne △ 10,0-10,8-11,6 · elevee ↗ 11,3-12,0 |
| `sprints_p90` | faible ↘ 10-15 · moyen △ 12-18-24 · eleve ↗ 21-26 |
| `age` | jeune ↘ 22-25 · prime △ 23-28-32 · veteran ↗ 30-33 |
| `minutes_jouees` | faible ↘ 800-1500 · moyen △ 1200-2000-2800 · eleve ↗ 2400-3000 |
| `blessures_jours` | faible ↘ 15-35 · moyen △ 25-55-90 · eleve ↗ 75-110 |

(↘ `ramp_down(a, b)` : 1 avant *a*, 0 après *b* ; △ `triangle(a, b, c)` ; ↗ `ramp_up(a, b)`.)
Les termes adjacents se recouvrent, de sorte que toute valeur appartient à au moins un terme avec
un degré non nul : c'est la condition de **couverture** vérifiée par les tests.

## 5.6 Bases de règles

Des règles « expertes » à plusieurs antécédents, puis des **règles de couverture** à faible poids
qui garantissent une conclusion en tout point. Les descriptions sont reprises dans les
explications.

### `defense/arriere_gauche` (15 règles) — le duel gagné est le pivot

```
D1  SI duels_defensifs_pct EST eleve ET tacles_p90 EST eleve        ALORS defense EST excellente  (tient son couloir et va au contact)
D2  SI duels_defensifs_pct EST eleve ET interceptions_p90 EST eleve ALORS defense EST excellente  (solide dans le duel et bon lecteur du jeu)
D3  SI tacles_p90 EST eleve ET interceptions_p90 EST eleve ET duels_defensifs_pct N'EST PAS faible ALORS defense EST excellente [0.9]
D4  SI duels_defensifs_pct EST eleve ET tacles_p90 EST moyen        ALORS defense EST bonne
D5  SI duels_defensifs_pct EST moyen ET interceptions_p90 EST eleve ALORS defense EST bonne
D6  SI duels_defensifs_pct EST moyen ET tacles_p90 EST eleve        ALORS defense EST bonne
D7  SI duels_defensifs_pct EST eleve                                ALORS defense EST bonne       [0.5] couverture
D8  SI duels_defensifs_pct EST moyen ET tacles_p90 EST moyen        ALORS defense EST moyenne
D9  SI duels_defensifs_pct EST moyen ET interceptions_p90 EST moyen ALORS defense EST moyenne     [0.8]
D10 SI duels_defensifs_pct EST moyen                                ALORS defense EST moyenne     [0.4] couverture
D11 SI tacles_p90 EST eleve ET duels_defensifs_pct EST faible       ALORS defense EST moyenne     (tacle beaucoup mais perd ses duels)
D12 SI duels_defensifs_pct EST faible ET interceptions_p90 EST faible ALORS defense EST faible
D13 SI duels_defensifs_pct EST faible ET tacles_p90 EST faible      ALORS defense EST faible
D14 SI duels_defensifs_pct EST faible                               ALORS defense EST faible      [0.5] couverture
D15 SI tacles_p90 EST faible ET interceptions_p90 EST faible        ALORS defense EST faible      [0.8]
```

### `offensive/arriere_gauche` (12 règles) — volume × précision des centres, et le pied gauche

```
O1  SI centres_p90 EST eleve ET centres_reussis_pct EST bon         ALORS apport_offensif EST excellente (centreur prolifique et précis)
O2  SI centres_p90 EST eleve ET centres_reussis_pct EST moyen       ALORS apport_offensif EST bonne
O3  SI centres_p90 EST eleve ET centres_reussis_pct EST faible      ALORS apport_offensif EST moyenne    (centre beaucoup, trouve peu)
O4  SI centres_p90 EST moyen ET centres_reussis_pct EST bon         ALORS apport_offensif EST bonne
O5  SI centres_p90 EST moyen ET centres_reussis_pct EST moyen       ALORS apport_offensif EST moyenne
O6  SI centres_p90 EST moyen ET centres_reussis_pct EST faible      ALORS apport_offensif EST faible     [0.8]
O7  SI centres_p90 EST faible ET passes_progressives_p90 EST eleve  ALORS apport_offensif EST moyenne    (latéral de relance)
O8  SI centres_p90 EST faible ET passes_progressives_p90 N'EST PAS eleve ALORS apport_offensif EST faible
O9  SI passes_progressives_p90 EST eleve ET centres_p90 N'EST PAS faible ALORS apport_offensif EST bonne [0.8]
O10 SI pied_gauche_pct EST eleve ET centres_reussis_pct EST bon     ALORS apport_offensif EST excellente [0.7] (vrai gaucher)
O11 SI pied_gauche_pct EST faible ET centres_p90 N'EST PAS faible   ALORS apport_offensif EST moyenne    [0.7] (droitier côté gauche)
O12 SI passes_progressives_p90 EST faible ET centres_reussis_pct EST faible ALORS apport_offensif EST faible [0.8]
```

### `technique/arriere_gauche` (16 règles) — table complète défense × apport offensif

| défense ↓ / apport offensif → | faible | moyenne | bonne | excellente |
|---|---|---|---|---|
| **excellente** | bonne | bonne | excellente | excellente |
| **bonne** | moyenne | bonne | bonne | excellente |
| **moyenne** | faible | moyenne | moyenne | bonne |
| **faible** | faible | faible | moyenne | moyenne |

La table n'est pas symétrique : un arrière gauche est d'abord un défenseur. À qualités inversées,
le profil défensif n'est jamais moins bien noté que le profil offensif (propriété vérifiée par les
tests).

### `aptitude/commun` (16 règles) — la technique domine, physique et profil modulent

```
S1  SI technique EST excellente ET physique N'EST PAS faible ET profil N'EST PAS faible ALORS aptitude EST excellente
S2  SI technique EST excellente ET physique EST faible          ALORS aptitude EST bonne      (talent limité par l'athlétisme)
S3  SI technique EST excellente ET profil EST faible            ALORS aptitude EST bonne      (risque âge / blessures / temps de jeu)
S4  SI technique EST bonne ET physique EST excellente ET profil N'EST PAS faible ALORS aptitude EST excellente [0.9]
S5  SI technique EST bonne ET profil EST excellente ET physique N'EST PAS faible ALORS aptitude EST excellente [0.7]
S6  SI technique EST bonne ET physique EST bonne                ALORS aptitude EST bonne
S7  SI technique EST bonne ET physique EST moyenne              ALORS aptitude EST bonne      [0.8]
S8  SI technique EST bonne ET physique EST faible               ALORS aptitude EST moyenne
S9  SI technique EST bonne ET profil EST faible ET physique N'EST PAS excellente ALORS aptitude EST moyenne [0.8]
S10 SI technique EST moyenne ET physique EST excellente ET profil EST excellente ALORS aptitude EST bonne
S11 SI technique EST moyenne ET physique EST bonne ET profil EST bonne ALORS aptitude EST bonne [0.6]
S12 SI technique EST moyenne ET physique N'EST PAS faible       ALORS aptitude EST moyenne
S13 SI technique EST moyenne ET physique EST faible             ALORS aptitude EST faible     [0.8]
S14 SI technique EST faible                                     ALORS aptitude EST faible
S15 SI profil EST faible ET physique EST faible ET technique N'EST PAS excellente ALORS aptitude EST faible
S16 SI technique EST bonne ET physique EST excellente ET profil EST faible ALORS aptitude EST bonne
```

### Autres bases (résumé)

| Base | Règles | Idée directrice |
|---|---|---|
| `physique/arriere_gauche` | 12 | Vitesse de pointe × volume de course (9 combinaisons) ; la répétition des sprints est valorisée, son absence pénalisée (allers-retours dans le couloir) |
| `profil/commun` | 12 | Jeune titulaire disponible = excellent ; vétéran peu utilisé ou blessé = faible ; blessures lourdes = faible quel que soit l'âge |

Le texte intégral de chaque règle est dans `src/fuzzyscout/knowledge/`, et `fuzzyscout validate`
affiche le nombre de règles et les entrées requises.

## 5.7 Lire un rapport

**Classement** (`fuzzyscout rank --position arriere_gauche --top 5 --min-minutes 900`) : le
tableau donne pour chaque joueur l'aptitude, son libellé et les cinq scores intermédiaires
(défense, apport offensif, technique, physique, profil), puis la liste des exclus avec leur raison.
Un joueur auquel il manque une statistique requise est exclu pour « statistiques manquantes »
(deux joueurs du jeu d'exemple sont dans ce cas) : le système ne confond pas « non évaluable » et
« faible ».

**Évaluation expliquée** (`--explain`) : pour chaque étape, les degrés de chaque statistique dans
chaque terme, puis les règles activées par force décroissante avec leur description, puis la sortie
et sa lecture linguistique. Le JSON (`--json`, API `trace=true`) contient les mêmes informations
avec en plus les degrés de chaque atome de chaque règle.

**Évaluation ad hoc** (`--attr nom=valeur …` ou `POST /evaluations/ad-hoc`) : permet de tester
un candidat absent du fichier ou de faire varier une statistique pour voir l'effet sur le verdict.

## 5.8 Limites connues et pistes

- Les seuils sont des ordres de grandeur génériques : ils doivent être calibrés par championnat et
  par club (le format déclaratif le permet sans code).
- La défuzzification par centroïde borne les scores atteignables à `[17.9, 89.5]` (centre de
  gravité des termes extrêmes) : le meilleur candidat possible affiche 89,5/100. Elle peut aussi
  produire de légères non-monotonies locales. Si des scores extrêmes sont souhaités, utiliser
  `mom` ou `bisector` pour l'étape finale.
- La règle S15 (profil et physique faibles ⇒ aptitude faible) est volontairement neutralisée
  quand la technique est excellente, afin de rester cohérente avec S2/S3 (« la technique
  domine ») ; une revue de cohérence des règles accompagne chaque évolution de la base.
- Le poste est jugé sans tenir compte du système de jeu : un piston dans une défense à trois et
  un latéral dans une défense à quatre n'ont pas les mêmes exigences défensives.
- `pied_gauche_pct` mesure l'usage du pied, pas sa qualité : un droitier habile peut centrer
  correctement du gauche. La règle O11 ne conclut donc qu'à « moyenne », avec un poids de 0,7.
- `tacles_p90`, `vitesse_max_kmh` et `sprints_p90` servent aussi au système de commande Scout :
  les deux évaluations d'un même joueur ne sont pas indépendantes.
- Pistes : étape `tactique` (pressing, positionnement), variables contextuelles (niveau du
  championnat), apprentissage des seuils à partir d'évaluations d'experts (neuro-flou), tableau de
  bord web.
