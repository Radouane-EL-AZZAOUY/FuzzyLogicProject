# Fuzzy Scouting, édition arrière gauche — recruter un latéral gauche par logique floue

[![Python 3.11+](https://img.shields.io/badge/python-3.11%2B-blue.svg)](https://www.python.org/)
[![Tests](https://img.shields.io/badge/tests-235%20passed-brightgreen.svg)](docs/09-qualite-et-tests.md)
[![Coverage](https://img.shields.io/badge/coverage-96%25-brightgreen.svg)](docs/09-qualite-et-tests.md)
[![Typed](https://img.shields.io/badge/mypy-strict-blue.svg)](pyproject.toml)
[![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey.svg)](LICENSE)

Version de [`fuzzy-scouting`](../fuzzy-scouting) consacrée à **un seul poste : l'arrière gauche**.
Mêmes fonctionnalités — interface web, ligne de commande, API HTTP, système de commande Scout,
explication de chaque verdict — mais une base de connaissances, un jeu de données et une
interface pensés pour le latéral gauche : solidité défensive dans le couloir, qualité de centre,
usage du pied gauche, répétition des efforts.

Projet d'**intelligence artificielle symbolique** (ILISI 3, FSTM) : un système expert flou fondé
sur le moteur d'inférence générique `fuzzyengine`, identique à celui de `fuzzy-scouting`. Le lien
avec le cours *Programmation logique* est détaillé dans
[docs/02-fondements-theoriques.md](docs/02-fondements-theoriques.md).

## Ce qui est propre à l'arrière gauche

```
tacles · interceptions · duels défensifs gagnés ──► défense ─────────┐
                                                                     ├─► technique ─┐
centres · centres réussis · passes progressives · pied gauche ──► apport offensif ─┘│
vitesse de pointe · distance · sprints ──► physique ────────────────────────────────┼─► aptitude
âge · temps de jeu · blessures ──► profil ──────────────────────────────────────────┘
```

| Étape | Entrées | Règles | Idée directrice |
|---|---|---|---|
| **Défense** | tacles, interceptions, duels défensifs gagnés | 15 | Le taux de duels gagnés est le pivot : le latéral tient-il son adversaire direct ? |
| **Apport offensif** | centres, centres réussis, passes progressives, pied gauche | 12 | Volume × précision des centres ; un gaucher centre dans sa course, un droitier doit rentrer |
| **Technique** | défense, apport offensif | 16 | Les 16 combinaisons ; la défense pèse davantage, l'attaque sépare « bon » d'« excellent » |
| **Physique** | vitesse de pointe, distance, sprints | 12 | Vitesse × volume, et répétition des courses à haute intensité |
| **Profil** | âge, minutes jouées, blessures | 12 | Jeune titulaire disponible = excellent ; vétéran peu utilisé ou blessé = faible |
| **Aptitude** | technique, physique, profil | 16 | La technique domine ; physique et profil modulent |

S'y ajoute le **système de commande Scout** (108 règles) : la vitesse, l'accélération et le tacle
sont déduits chacun de trois mesures, précises ou floues, puis donnent un niveau de 1 à 6
([docs/10](docs/10-commande-scout.md)).

Le jeu de données d'exemple contient **40 arrières gauches synthétiques** (noms et clubs fictifs).

## Démarrage rapide

Un lanceur installe le projet au premier appel (environnement virtuel compris), démarre le serveur
et ouvre l'interface web dans le navigateur :

```bash
scout                  # Windows (invite de commandes ou double-clic sur scout.cmd) ; PowerShell : .\scout
./scout.sh             # Linux / macOS
```

| Commande | Effet |
|---|---|
| `scout` ou `scout web` | Interface web sur <http://127.0.0.1:8001> (`-Port 8080` pour changer de port, `-NoBrowser` pour ne pas ouvrir le navigateur ; sous Linux/macOS : `PORT=8080`, `NO_BROWSER=1`) |
| `scout setup` | Crée `.venv` et installe le projet avec ses dépendances |
| `scout test` | Lance les tests |
| `scout check` | Porte qualité : format, lint, typage strict, tests |
| `scout demo` | Classement de démonstration dans le terminal |

Le port par défaut est **8001** (et non 8000) pour pouvoir faire tourner ce projet et
`fuzzy-scouting` en même temps. Chaque projet a son propre environnement virtuel `.venv`.

Ou pas à pas :

```bash
# 1. Environnement (Python >= 3.11)
python -m venv .venv
.venv\Scripts\activate            # Windows   |   source .venv/bin/activate (Linux/macOS)
pip install -e ".[api,dev]"       # le cœur n'a aucune dépendance ; [api] = FastAPI, [dev] = outils

# 2. Vérifier les bases de connaissances
fuzzyscout validate

# 3. Classer les arrières gauches du jeu de données d'exemple
fuzzyscout rank --position arriere_gauche --top 5 --min-minutes 900

# 4. Évaluer un joueur avec l'explication complète
fuzzyscout evaluate --position arriere_gauche --player P006 --explain

# 5. Évaluer un candidat absent du fichier (analyse « et si »)
fuzzyscout evaluate --position arriere_gauche --attr tacles_p90=2.9 --attr interceptions_p90=2.1 \
  --attr duels_defensifs_pct=67 --attr centres_p90=4.2 --attr centres_reussis_pct=34 \
  --attr passes_progressives_p90=6.8 --attr pied_gauche_pct=84 --attr vitesse_max_kmh=34.6 \
  --attr distance_km_p90=11.4 --attr sprints_p90=23 --attr age=24 --attr minutes_jouees=2600 \
  --attr blessures_jours=10

# 6. Système de commande Scout : niveau de 1 à 6 (observations précises ou floues)
fuzzyscout level --position arriere_gauche
fuzzyscout level --player P020 --explain

# 7. Interface web sur http://127.0.0.1:8001 (API documentée sur /docs)
fuzzyscout serve
```

Exemple de sortie (`rank`) :

```
Classement — Arrière gauche (arriere_gauche)
Candidats : 40 | classés : 5 | exclus : 2
Filtres : minutes ≥ 900

  #  id     nom                    club                    âge     M€   apt.  label        déf   off  tech  phys  prof
  1  P006   Walid Benjelloun       Étoile de l'Oriental     21   39.7   88.8  excellente  82.6  69.5  84.9  76.4  70.0
  2  P001   Jonas Tazi             FC Atlas                 26   39.8   87.9  excellente  82.3  72.7  84.4  81.9  76.6
  3  P022   Malik Dubois           Stade Tensift            22   39.2   86.5  excellente  76.0  81.9  83.6  77.6  50.0
  ...
Exclus :
  - Adam Dubois [P017] : statistiques manquantes : centres_p90, centres_reussis_pct
  - Walid Diallo [P031] : statistiques manquantes : duels_defensifs_pct, pied_gauche_pct
```

Exemple d'explication (`evaluate --explain`, extrait) :

```
Walid Benjelloun [P006] — Étoile de l'Oriental — arriere_gauche, 21 ans
Aptitude : 88.8/100 (excellente)
Détail : defense=82.6 (excellente) | apport_offensif=69.5 (bonne) | technique=84.9 (excellente) | physique=76.4 (bonne) | profil=70.0 (bonne) | aptitude=88.8 (excellente)
Pourquoi :
  Étape « defense_arriere_gauche »
    duels_defensifs_pct = 74.5 -> faible=0.00, moyen=0.00, eleve=0.81
    - [D1] force=0.81 : SI duels_defensifs_pct EST eleve ET tacles_p90 EST eleve ALORS defense EST excellente
        (Tient son couloir et va au contact)
  Étape « offensive_arriere_gauche »
    pied_gauche_pct = 41 -> faible=0.60, moyen=0.00, eleve=0.00
    - [O9] force=0.80 : SI passes_progressives_p90 EST eleve ET centres_p90 N'EST PAS faible ALORS apport_offensif EST bonne
    - [O11] force=0.42 : SI pied_gauche_pct EST faible ET centres_p90 N'EST PAS faible ALORS apport_offensif EST moyenne
        (Droitier côté gauche : doit rentrer sur son pied, centre moins naturel)
  Étape « technique_arriere_gauche »
    - [L2] force=0.66 : SI defense EST excellente ET apport_offensif EST bonne ALORS technique EST excellente
  ...
```

## Interface web

`fuzzyscout serve` (ou `scout`) démarre l'API **et** l'interface web, sur <http://127.0.0.1:8001>.
Elle est écrite en HTML/CSS/JavaScript sans dépendance ni étape de build, et ne contient aucune
logique floue : tout est calculé par l'API.

| Écran | Usage |
|---|---|
| **Recherche** | Poser les contraintes (budget, âge, temps de jeu, nationalité) ; classement des arrières gauches par aptitude, avec les notes défense / apport offensif / physique / profil et la liste des exclus avec la raison |
| **Fiche joueur** | Aptitude et notes, puis *pourquoi* : courbes d'appartenance avec la valeur du joueur, degrés obtenus, règles déclenchées et leur force, étape par étape |
| **Commande Scout** | Niveau de 1 à 6 : un joueur (chaque mesure saisie comme valeur, intervalle ou catégorie), tous les arrières gauches, et les règles du système |
| **Comparer** | Jusqu'à trois joueurs côte à côte (notes et statistiques utilisées par les règles) |
| **Simulateur** | Curseurs « et si… ? » : évaluer un candidat hors référentiel ou modifier les statistiques d'un joueur, verdict recalculé en direct |
| **Règles** | Les six bases de règles en clair (étapes, règles, poids) et le vocabulaire flou (courbes de chaque terme) |
| **Sélection** | Liste de joueurs retenus (conservée dans le navigateur), export CSV |

## Structure du dépôt

```
fuzzy-left-back/
├── src/
│   ├── fuzzyengine/         moteur d'inférence floue générique (Python pur), inchangé
│   ├── fuzzyscout/          application de scouting (architecture hexagonale)
│   │   ├── domain/          Player, Position, filtres, ports, evaluate_player, command
│   │   ├── application/     EvaluatePlayer, RankPlayers, ScoutCommand, ScoutingService
│   │   ├── infrastructure/  dépôts CSV, catalogue et pipelines TOML, adaptateurs mémoire
│   │   ├── interfaces/      cli.py, api/ (FastAPI), web/ (interface web), presenters.py
│   │   ├── knowledge/       variables.toml, positions.toml, defense/ offensive/ technique/
│   │   │                    physique/ profil/ aptitude/ commande/
│   │   └── data/            joueurs_exemple.csv, observations_commande.csv (synthétiques)
│   └── fuzzyirrigation/     seconde application du moteur : contrôleur d'irrigation (inchangée)
├── tests/                   235 tests (moteur, scouting, irrigation) — couverture 96 %
├── docs/                    documentation détaillée (voir ci-dessous) + ADR
├── scripts/                 génération des jeux de données, lanceur Windows (scout.ps1)
├── scout.cmd / scout.sh     lanceurs : installation, interface web, tests, porte qualité
├── docker/                  Dockerfile, docker-compose.yml
└── pyproject.toml           paquet, extras, ruff, mypy strict, pytest
```

Les paquets Python gardent les mêmes noms que dans `fuzzy-scouting` (`fuzzyengine`, `fuzzyscout`),
ainsi que la commande `fuzzyscout` : les deux projets s'installent donc dans des environnements
virtuels distincts, ce que font les lanceurs.

## Documentation

| Document | Contenu |
|---|---|
| [01 — Problème et objectifs](docs/01-probleme-et-objectifs.md) | Besoin métier, périmètre, critères de succès, pourquoi la logique floue |
| [02 — Fondements théoriques](docs/02-fondements-theoriques.md) | Du cours de logique à la logique floue ; table de correspondance cours ↔ code |
| [03 — Architecture](docs/03-architecture.md) | Diagrammes (paquets, classes, séquences), SOLID/DRY, points d'extension |
| [04 — Moteur fuzzyengine](docs/04-moteur-fuzzyengine.md) | Référence de l'API, grammaire du langage de règles, format TOML, algorithmes |
| [05 — Application scouting](docs/05-application-scouting.md) | Données, variables linguistiques et bases de règles de l'arrière gauche, lecture des rapports |
| [06 — Application irrigation](docs/06-application-irrigation.md) | Seconde application : variables, règles, usage |
| [07 — Guide du développeur](docs/07-guide-developpeur.md) | Installation, commandes, conventions, comment étendre |
| [08 — Déploiement et exploitation](docs/08-deploiement.md) | CLI, API HTTP, configuration, Docker, journalisation, performances |
| [09 — Qualité et tests](docs/09-qualite-et-tests.md) | Stratégie de test, inventaire, propriétés vérifiées, analyse statique |
| [10 — Système de commande Scout](docs/10-commande-scout.md) | Vitesse, accélération et tacle déduits de mesures précises ou floues ; niveau de 1 à 6 |
| [Glossaire](docs/glossaire.md) · [ADR](docs/adr) | Vocabulaire et décisions d'architecture |

## Limites

Les seuils des fonctions d'appartenance sont des ordres de grandeur plausibles pour un latéral,
non calibrés sur des mesures réelles ; les données d'exemple sont synthétiques. Le détail des
limites et des pistes est dans [docs/05](docs/05-application-scouting.md#58-limites-connues-et-pistes).

## Licence

MIT — voir [LICENSE](LICENSE).
