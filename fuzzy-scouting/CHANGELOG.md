# Journal des modifications

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le versionnement
[SemVer](https://semver.org/lang/fr/).

## [Non publié]

### Ajouté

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

### Corrigé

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
