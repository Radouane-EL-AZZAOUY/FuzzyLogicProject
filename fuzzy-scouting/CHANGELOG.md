# Journal des modifications

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le versionnement
[SemVer](https://semver.org/lang/fr/).

## [Non publié]

### Ajouté

- Explication de chaque valeur dans l'interface web, de l'entrée à la sortie, sans rien chercher
  ailleurs. Nouveau module `web/explain.js` (+ `explain.css`), chargé avant `app.js` :
  - infobulles sur toutes les valeurs (classement, fiche, comparaison, simulateur, règles,
    sélection, commande Scout) : ce qu'est la valeur, son calcul avec les vrais nombres, son
    échelle de référence, son libellé ; boutons « ? » sur les notions (glossaire `HELP` de 41
    entrées, formules comprises), épinglables d'un clic, au clavier (Entrée, Échap) et au toucher ;
  - page « Comment ça marche » (`#/guide`, une adresse par section) : un vrai joueur suivi en neuf
    étapes — données, contraintes, fuzzification, règles et force, implication et agrégation,
    défuzzification (extrait des 501 points du centroïde), libellé, chaînage, classement —, la
    commande Scout, les formes des courbes, toutes les formules et le glossaire ; la fiche joueur
    y mène avec son joueur (« suivre ce joueur pas à pas »).
- API : chaque étape de la trace donne ses opérateurs (`methodes` : famille, ET, OU, NON,
  implication, agrégation, défuzzification, résolution ; moteur : `EvaluationResult.methods`,
  `inference_methods`) et chaque sortie les règles qui la concluent avec leur force
  (`explications_sorties.*.contributions`). Les explications affichent ainsi les formules
  réellement utilisées (ET = produit si la base est éditée en famille probabiliste, etc.).
- Éditeur des bases de connaissances dans l'interface web (onglet « Connaissances ») et l'API
  (`/editeur`) : tous les fichiers TOML — variables, catalogue des postes, étapes, règles, système
  de commande — sont modifiables en formulaire ou en TOML brut ; ajout et retrait de postes.
  Chaque modification est validée sur la base entière dans un bac à sable (rien n'est écrit si
  elle casse une règle, une variable ou un poste), écrite atomiquement, et la version précédente
  est gardée dans `.backups/` ; les caches sont rafraîchis aussitôt. `FUZZYSCOUT_READ_ONLY=1`
  interdit toute modification. Nouveaux modules `application/edit_knowledge.py`,
  `infrastructure/file_knowledge_repository.py` et `infrastructure/toml_writer.py` (rédacteur
  TOML, aller-retour exact sur toutes les bases livrées), port `KnowledgeRepository`.
- Explication chiffrée de la note : `EvaluationResult.distributions` et `.defuzzifier` dans le
  moteur ; la trace de l'API ajoute `explications_sorties` (forme agrégée échantillonnée,
  méthode, valeur) et le poids de chaque règle. L'interface affiche les valeurs sur les
  graphiques (graduations, valeur mesurée, degré de chaque terme), le calcul de la force de
  chaque règle, la forme agrégée avec ses niveaux de coupe et son centre de gravité, et une vue
  d'ensemble « notes intermédiaires → aptitude ».
- Toutes les valeurs sur tous les graphiques d'appartenance (fiche joueur, simulateur, commande
  Scout, règles) : degrés 0 / 0,5 / 1 en ordonnée, paramètres de chaque forme en abscisse,
  degré atteint relié à l'axe ; sous chaque graphique, la forme et les paramètres de chaque
  terme et le calcul de son degré (`(x − a) / (b − a)`, plateau, hors support, meilleur degré
  d'un intervalle, catégorie). La défuzzification est chiffrée : `Defuzzifier.details()` dans
  le moteur (Σ μ et Σ x·μ du centroïde, aire de la bissectrice, maxima de la MOM),
  `EvaluationResult.resolution`, champ `calcul` de `explications_sorties` ; `/variables` donne
  `type` et `parametres` de chaque terme.
- Trois postes, pour un effectif complet en 4-3-3 ou 4-2-3-1 (huit postes) : `lateral` (latéral
  droit ou gauche), `milieu_defensif` (sentinelle) et `milieu_offensif` (meneur de jeu, n°10).
  Nouvelles bases `technique/lateral.toml` (15 règles), `technique/milieu_defensif.toml` (14),
  `technique/milieu_offensif.toml` (14) et `physique/couloir.toml` (9, vitesse × volume de
  course) ; les deux milieux réutilisent `physique/joueur_de_champ.toml`. Aucune nouvelle
  variable : seules les statistiques déjà présentes dans le CSV sont utilisées.
- Jeu de données d'exemple : 10 joueurs synthétiques de ces postes (P041 à P050, soit 50
  joueurs) et leurs observations de commande Scout. Ils sont tirés après les 40 premiers avec une
  graine distincte (`EXTENSION_SEED`) : P001 à P040 sont inchangés.
- Système de commande Scout : la vitesse, l'accélération et le tacle sont déduits chacun de trois
  mesures, puis déterminent un niveau de 1 à 6 (108 règles, `knowledge/commande/`). Disponible
  pour un joueur ou pour les joueurs d'un même poste : onglet « Commande Scout », commande
  `fuzzyscout level`, routes `/commande…`. Voir `docs/10-commande-scout.md`.
- `fuzzyengine` : entrées floues (`Interval`, `Category`, `Degrees`, `parse_observation`) et
  chaînage flou des pipelines (`chaining="fuzzy"`), qui transmet la conclusion d'une étape à la
  suivante sans défuzzification.
- Observations d'exemple `observations_commande.csv` (valeurs, intervalles, catégories) et script
  `scripts/generate_command_observations.py`.
- Interface web de scouting servie par `fuzzyscout serve` (`/`) : recherche et classement par
  poste avec contraintes, fiche joueur expliquée (courbes d'appartenance, règles déclenchées),
  comparaison, simulateur « et si… ? », consultation des règles, sélection exportable en CSV.
- Lanceurs `scout.cmd` / `scout.sh` : installation, interface web (ouverture du navigateur),
  tests, porte qualité et démonstration en une commande.
- API : `GET /variables` (variables linguistiques et courbes échantillonnées) et
  `GET /knowledge/{poste}` (règles détaillées d'un poste).

### Modifié

- Simulateur « et si… ? » réorganisé, et la commande Scout (« Un joueur ») de la même façon :
  bandeau collant avec le verdict (aptitude et trois notes, ou niveau et trois variables
  déduites), une rangée de cartes par étape (curseur ou observation, courbes avec la valeur,
  calcul de chaque degré, mis à jour pendant le glissement), puis le calcul complet de la note
  en pleine largeur. Les deux colonnes d'avant — dont celle du résultat, avec sa propre barre
  de défilement, débordait horizontalement — disparaissent ; une étape assez large place ses
  règles et le calcul de sa note côte à côte.

### Corrigé

- Survol des graphiques : l'infobulle des courbes s'affiche aussi dans la fiche joueur, et les
  graphiques de forme agrégée (calcul de chaque note : fiche, simulateur, commande Scout, guide)
  ont maintenant la leur — réticule, point sur la zone, hauteur de la zone en x et part de chaque
  terme (`min(μ ; force)`), puis la note. Les courbes construites pour le guide sont lues telles
  qu'elles sont dessinées.
- Les fichiers de l'interface sont envoyés avec `Cache-Control: no-cache` : après une mise à jour
  et un redémarrage, le navigateur ne ressert plus un ancien `app.js` depuis son cache.
- Fiche joueur : l'infobulle de survol des courbes (degré de chaque terme sous le curseur)
  restait cachée derrière la fiche, une boîte de dialogue modale qui passe au-dessus du reste de
  la page ; elle est désormais placée dans la fiche quand on survole son contenu.
- Comparer : le poste comparé était toujours « Attaquant de pointe » au chargement, quels que
  soient les joueurs — un gardien y apparaissait « non évaluable » avec l'erreur brute de l'API.
  Le poste est désormais choisi d'après les joueurs (le plus de joueurs évaluables, puis leur
  poste naturel) ou repris du classement / de la fiche d'où on les ajoute ; le sélecteur indique
  combien sont évaluables à chaque poste, la liste d'ajout sépare les joueurs selon qu'ils ont ou
  non les statistiques du poste, et un joueur non évaluable est signalé avec les statistiques qui
  lui manquent et des boutons « Comparer à son poste » / « Retirer ».
- Double arrondi des notes dans l'interface web (81,85 → « 81,9 » alors que la CLI affiche 81,8) :
  l'API renvoie désormais `aptitude` et `scores` à 4 décimales et l'affichage n'arrondit qu'une fois.

## [0.1.0] — 2026-10-13

### Ajouté

- `fuzzyengine` : moteur d'inférence floue sans dépendance (fonctions d'appartenance, variables
  linguistiques, formules, opérateurs de Zadeh / probabilistes / Łukasiewicz, modificateurs,
  inférence de Mamdani, défuzzification centroïde / bissectrice / moyenne des maxima, pipelines,
  langage de règles bilingue, chargeur TOML avec bibliothèque de variables, explications).
- `fuzzyscout` : application de scouting (5 postes, 9 bases de connaissances, filtres nets,
  classement et évaluation avec trace, dépôt CSV, CLI `fuzzyscout`, API HTTP FastAPI).
- `fuzzyirrigation` : contrôleur flou d'irrigation (base de 13 règles, CLI `fuzzyirrigation`).
- Jeu de données synthétique de 40 joueurs et script de génération reproductible.
- Documentation complète (fondements, architecture, référence du moteur, applications, guide
  développeur, déploiement, qualité, ADR, glossaire), Dockerfile et docker-compose.
- Robustesse aux frontières (suite à revue de code) : rejet des valeurs `NaN`/`inf` dans le CSV,
  le domaine et l'API (422), normalisation de toutes les erreurs d'E/S en erreurs métier, repli
  Windows-1252 pour les CSV Excel, ensembles de sortie vides signalés par le défuzzifieur,
  pipelines mal ordonnés refusés au chargement, API synchrone en pool de threads avec validation
  des bases au démarrage, règle S15 rendue cohérente avec S2/S3.
