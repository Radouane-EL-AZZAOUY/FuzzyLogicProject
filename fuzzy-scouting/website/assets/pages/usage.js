/* Fuzzy Scouting — page « Utilisation » (fr / en / ar). */
(function () {
  "use strict";

  const T = (fr, en, ar) => ({ fr, en, ar });
  const ex = (path, label) => `<a href="#/explorer/${path}"><code>${label || path}</code></a>`;

  const OPT = T("Option", "Option", "الخيار");
  const ROLE = T("Rôle", "Role", "الدور");
  const DEF = T("Défaut", "Default", "القيمة الافتراضية");
  const FIELD = T("Champ", "Field", "الحقل");
  const TYPE = T("Type", "Type", "النوع");
  const NONE = "—";
  const JSON_OUT = T("Sortie JSON (indentée, UTF-8).", "JSON output (indented, UTF-8).", "مخرجات بصيغة JSON (منسَّقة، بترميز UTF-8).");

  window.FS_PAGES = window.FS_PAGES || {};
  window.FS_PAGES.usage = {
    title: T("Utilisation", "Usage", "الاستخدام"),
    intro: T(
      `Toutes les façons de se servir du projet : la ligne de commande <code>fuzzyscout</code>, l'API HTTP, l'interface web, la CLI <code>fuzzyirrigation</code> et le moteur comme bibliothèque Python — puis comment étendre le projet et déboguer une base de connaissances. L'installation est décrite dans <a href="#/setup">Installation</a>.`,
      `Every way to use the project: the <code>fuzzyscout</code> command line, the HTTP API, the web interface, the <code>fuzzyirrigation</code> CLI and the engine as a Python library — then how to extend the project and debug a knowledge base. Installation is covered in <a href="#/setup">Setup</a>.`,
      `كل طرق استخدام المشروع: سطر الأوامر <code>fuzzyscout</code>، وواجهة برمجة التطبيقات HTTP، وواجهة الويب، وسطر الأوامر <code>fuzzyirrigation</code>، والمحرك بوصفه مكتبة Python — ثم كيفية توسيع المشروع وتصحيح قاعدة معرفة. أما التثبيت فتشرحه صفحة <a href="#/setup">التثبيت</a>.`
    ),
    sections: [
      // ================================================================== vue d'ensemble
      {
        id: "overview",
        title: T("Vue d'ensemble", "Overview", "نظرة عامة"),
        blocks: [
          {
            cards: [
              {
                icon: "⌨️",
                title: T("CLI fuzzyscout", "fuzzyscout CLI", "سطر الأوامر fuzzyscout"),
                body: T(
                  "6 sous-commandes : <code>positions</code>, <code>rank</code>, <code>evaluate</code>, <code>level</code>, <code>validate</code>, <code>serve</code>.",
                  "6 sub-commands: <code>positions</code>, <code>rank</code>, <code>evaluate</code>, <code>level</code>, <code>validate</code>, <code>serve</code>.",
                  "ستة أوامر فرعية: <code>positions</code> و<code>rank</code> و<code>evaluate</code> و<code>level</code> و<code>validate</code> و<code>serve</code>."
                ),
              },
              {
                icon: "🔌",
                title: T("API HTTP", "HTTP API", "واجهة برمجة التطبيقات HTTP"),
                body: T(
                  "21 routes JSON (FastAPI), dont 7 pour l'éditeur des bases (<code>/editeur…</code>), documentées en direct sur <code>/docs</code> et <code>/redoc</code>.",
                  "21 JSON routes (FastAPI), 7 of them for the knowledge-base editor (<code>/editeur…</code>), live-documented at <code>/docs</code> and <code>/redoc</code>.",
                  "واحد وعشرون مسارًا بصيغة JSON (FastAPI)، منها سبعة لمحرّر قاعدة المعرفة (<code>/editeur…</code>)، موثَّقة مباشرة على <code>/docs</code> و<code>/redoc</code>."
                ),
              },
              {
                icon: "🧭",
                title: T("Interface web", "Web interface", "واجهة الويب"),
                body: T(
                  "Recherche, fiche joueur expliquée chiffres à l'appui, commande Scout, comparaison, simulateur, règles, sélection exportable, éditeur des connaissances, page « Comment ça marche » et une infobulle de calcul sur chaque valeur.",
                  "Search, player sheet explained with all the numbers, commande Scout, comparison, simulator, rules, exportable shortlist, knowledge editor, “Comment ça marche” (how it works) page and a computation tooltip on every value.",
                  "البحث، وبطاقة اللاعب المفسَّرة بالأرقام، وcommande Scout، والمقارنة، والمحاكي، والقواعد، والقائمة المختارة القابلة للتصدير، ومحرّر قاعدة المعرفة، وصفحة «Comment ça marche»، وتلميح بالحساب على كل قيمة."
                ),
              },
              {
                icon: "💧",
                title: T("CLI fuzzyirrigation", "fuzzyirrigation CLI", "سطر الأوامر fuzzyirrigation"),
                body: T(
                  "Seconde application : durée d'arrosage pour une mesure (<code>decide</code>) ou un CSV (<code>batch</code>).",
                  "Second application: watering time for one reading (<code>decide</code>) or a CSV (<code>batch</code>).",
                  "التطبيق الثاني: مدة الري لقراءة واحدة (<code>decide</code>) أو لملف CSV (<code>batch</code>)."
                ),
                link: "#/apps",
              },
              {
                icon: "🐍",
                title: T("Bibliothèque Python", "Python library", "مكتبة Python"),
                body: T(
                  "<code>FuzzySystemBuilder</code>, <code>load_system</code>, <code>load_pipeline</code>, observations floues, <code>explain_result</code>.",
                  "<code>FuzzySystemBuilder</code>, <code>load_system</code>, <code>load_pipeline</code>, fuzzy observations, <code>explain_result</code>.",
                  "<code>FuzzySystemBuilder</code> و<code>load_system</code> و<code>load_pipeline</code> والملاحظات الضبابية و<code>explain_result</code>."
                ),
              },
              {
                icon: "🧩",
                title: T("Étendre", "Extend", "التوسيع"),
                body: T(
                  "Postes, statistiques, formes, défuzzifieurs, sources de données, interfaces, domaines — les postes et les règles aussi depuis l'interface web.",
                  "Positions, statistics, shapes, defuzzifiers, data sources, interfaces, domains — positions and rules also from the web interface.",
                  "المراكز والإحصاءات وأشكال دوال الانتماء وطرق إزالة التضبيب ومصادر البيانات والواجهات والمجالات الجديدة — والمراكز والقواعد أيضًا من واجهة الويب."
                ),
                link: "#/knowledge",
              },
            ],
          },
        ],
      },

      // ================================================================== CLI
      {
        id: "cli",
        title: T("La ligne de commande fuzzyscout", "The fuzzyscout command line", "سطر الأوامر fuzzyscout"),
        blocks: [
          {
            p: T(
              `Installée par <code>pip install -e .</code> (point d'entrée ${ex("src/fuzzyscout/interfaces/cli.py::main", "main")} de ${ex("src/fuzzyscout/interfaces/cli.py")}), équivalente à <code>python -m fuzzyscout.interfaces.cli</code>. <code>-h</code> affiche l'aide générale, <code>fuzzyscout &lt;commande&gt; -h</code> celle d'une sous-commande.`,
              `Installed by <code>pip install -e .</code> (entry point ${ex("src/fuzzyscout/interfaces/cli.py::main", "main")} in ${ex("src/fuzzyscout/interfaces/cli.py")}), equivalent to <code>python -m fuzzyscout.interfaces.cli</code>. <code>-h</code> prints the general help, <code>fuzzyscout &lt;command&gt; -h</code> the help of a sub-command.`,
              `يُثبَّت بالأمر <code>pip install -e .</code> (نقطة الدخول ${ex("src/fuzzyscout/interfaces/cli.py::main", "main")} في ${ex("src/fuzzyscout/interfaces/cli.py")})، ويكافئ <code>python -m fuzzyscout.interfaces.cli</code>. ويعرض <code>-h</code> المساعدة العامة، و<code>fuzzyscout &lt;commande&gt; -h</code> مساعدة أمر فرعي.`
            ),
          },
          {
            code: "fuzzyscout [--players CSV] [--observations CSV] [--knowledge-dir DIR] [--log-level LEVEL]\n           {positions,rank,evaluate,level,validate,serve} [options]\nfuzzyscout --version\nfuzzyscout -h\nfuzzyscout <commande> -h",
            lang: "text",
            title: T("Synopsis", "Synopsis", "الصيغة العامة"),
          },
          { h3: T("Options globales", "Global options", "الخيارات العامة") },
          {
            table: {
              head: [OPT, ROLE, T("Variable d'environnement", "Environment variable", "متغير البيئة")],
              rows: [
                ["<code>--version</code>", T("Affiche <code>fuzzyscout 0.1.0</code> et quitte.", "Prints <code>fuzzyscout 0.1.0</code> and exits.", "يطبع <code>fuzzyscout 0.1.0</code> ثم يخرج."), NONE],
                ["<code>-h</code>, <code>--help</code>", T("Aide.", "Help.", "المساعدة."), NONE],
                [
                  "<code>--players CSV</code>",
                  T("Fichier CSV des joueurs.", "Players CSV file.", "ملف CSV للاعبين."),
                  "<code>FUZZYSCOUT_PLAYERS_CSV</code>",
                ],
                [
                  "<code>--observations CSV</code>",
                  T("Fichier CSV des observations (commande Scout).", "Observations CSV file (commande Scout).", "ملف CSV للملاحظات (commande Scout)."),
                  "<code>FUZZYSCOUT_OBSERVATIONS_CSV</code>",
                ],
                [
                  "<code>--knowledge-dir DIR</code>",
                  T("Répertoire des bases de connaissances.", "Knowledge-base directory.", "مجلد قواعد المعرفة."),
                  "<code>FUZZYSCOUT_KNOWLEDGE_DIR</code>",
                ],
                [
                  "<code>--log-level LEVEL</code>",
                  T(
                    "<code>DEBUG</code>, <code>INFO</code>, <code>WARNING</code>, <code>ERROR</code> ; en <code>DEBUG</code>, la pile des erreurs est journalisée.",
                    "<code>DEBUG</code>, <code>INFO</code>, <code>WARNING</code>, <code>ERROR</code>; in <code>DEBUG</code>, error stack traces are logged.",
                    "<code>DEBUG</code> أو <code>INFO</code> أو <code>WARNING</code> أو <code>ERROR</code>؛ وفي <code>DEBUG</code> يُسجَّل مكدّس الأخطاء."
                  ),
                  "<code>FUZZYSCOUT_LOG_LEVEL</code>",
                ],
              ],
            },
          },
          {
            callout: T(
              `Les options globales se placent <strong>avant</strong> la sous-commande : <code>fuzzyscout --players moi.csv rank --position attaquant</code>. Elles priment sur les variables d'environnement — sauf pour <code>serve</code>, dont le serveur ne lit que l'environnement.`,
              `Global options go <strong>before</strong> the sub-command: <code>fuzzyscout --players mine.csv rank --position attaquant</code>. They take precedence over environment variables — except for <code>serve</code>, whose server only reads the environment.`,
              `توضع الخيارات العامة <strong>قبل</strong> الأمر الفرعي: <code>fuzzyscout --players mine.csv rank --position attaquant</code>. وهي تتقدّم على متغيرات البيئة، باستثناء <code>serve</code> الذي لا يقرأ خادمه إلا البيئة.`
            ),
            kind: "warn",
          },
          { h3: T("Sous-commandes", "Sub-commands", "الأوامر الفرعية") },
          {
            table: {
              head: [T("Commande", "Command", "الأمر"), T("Usage", "Purpose", "الاستعمال")],
              rows: [
                ["<code>positions</code>", T("Lister les postes évaluables.", "List the positions that can be evaluated.", "سرد المراكز القابلة للتقييم.")],
                ["<code>rank</code>", T("Classer les joueurs du CSV pour un poste, avec filtres.", "Rank the CSV players for a position, with filters.", "ترتيب لاعبي ملف CSV لمركز معيّن مع عوامل تصفية.")],
                ["<code>evaluate</code>", T("Évaluer un joueur du CSV ou un candidat ad hoc pour un poste.", "Evaluate a CSV player or an ad-hoc candidate for a position.", "تقييم لاعب من ملف CSV أو مرشح مُعرَّف آنيًا لمركز معيّن.")],
                ["<code>level</code>", T("Commande Scout : niveau de 1 à 6 d'un joueur, ou classement des joueurs d'un poste.", "Commande Scout: level 1 to 6 of a player, or ranking of a position's players.", "commande Scout: مستوى من 1 إلى 6 للاعب، أو ترتيب لاعبي مركز.")],
                ["<code>validate</code>", T("Charger et valider toutes les bases de connaissances.", "Load and validate every knowledge base.", "تحميل كل قواعد المعرفة والتحقق منها.")],
                ["<code>serve</code>", T("Démarrer l'interface web et l'API HTTP (extra <code>[api]</code>).", "Start the web interface and the HTTP API (<code>[api]</code> extra).", "تشغيل واجهة الويب وواجهة برمجة التطبيقات HTTP (الحزمة الإضافية <code>[api]</code>).")],
              ],
            },
          },
          { h3: T("Codes de retour", "Exit codes", "رموز الخروج") },
          {
            table: {
              head: [T("Code", "Code", "الرمز"), T("Signification", "Meaning", "المعنى"), T("Exemples", "Examples", "أمثلة")],
              rows: [
                ["<code>0</code>", T("Succès.", "Success.", "نجاح."), NONE],
                [
                  "<code>1</code>",
                  T(
                    "Erreur métier, de connaissances ou de données : message « Erreur : … » sur la sortie d'erreur.",
                    "Domain, knowledge or data error: “Erreur : …” message on standard error.",
                    "خطأ في المجال أو المعرفة أو البيانات: رسالة «Erreur : …» على مجرى الأخطاء."
                  ),
                  T(
                    "poste ou joueur inconnu, statistiques manquantes, base TOML invalide, CSV introuvable, catégorie inconnue, attribut fourni deux fois",
                    "unknown position or player, missing statistics, invalid TOML base, CSV not found, unknown category, attribute given twice",
                    "مركز أو لاعب غير معروف، أو إحصاءات ناقصة، أو قاعدة TOML غير صالحة، أو ملف CSV غير موجود، أو فئة غير معروفة، أو خاصية مُعطاة مرتين"
                  ),
                ],
                [
                  "<code>2</code>",
                  T("Erreur d'usage (argparse).", "Usage error (argparse).", "خطأ في الاستعمال (argparse)."),
                  T(
                    "option obligatoire absente, options exclusives combinées, <code>--attr</code> ou <code>--obs</code> mal formé, intervalle inversé",
                    "missing required option, exclusive options combined, malformed <code>--attr</code> or <code>--obs</code>, inverted interval",
                    "غياب خيار إلزامي، أو الجمع بين خيارات متنافية، أو <code>--attr</code> أو <code>--obs</code> بصيغة خاطئة، أو مجال معكوس"
                  ),
                ],
              ],
            },
          },
          {
            terminal: [
              {
                cmd: 'fuzzyscout rank --position avant-centre; echo "code=$?"',
                out: "Erreur : Poste inconnu : 'avant-centre'. Postes connus : gardien, defenseur_central, lateral, milieu_defensif, milieu_central, milieu_offensif, ailier, attaquant.\ncode=1",
              },
              {
                cmd: 'fuzzyscout rank; echo "code=$?"',
                out: "usage: fuzzyscout rank [-h] --position POSITION [--top TOP]\n                       [--max-age MAX_AGE] [--max-value MAX_VALUE]\n                       [--min-minutes MIN_MINUTES] [--nationality NATIONALITY]\n                       [--natural-only] [--explain] [--json]\nfuzzyscout rank: error: the following arguments are required: --position\ncode=2",
              },
            ],
            title: "bash",
          },
          {
            p: T(
              `La sortie est forcée en UTF-8 (sûr sous Windows) ; <code>--json</code> produit un JSON indenté, accents conservés, identique à ce que renvoie l'API pour la même opération.`,
              `Output is forced to UTF-8 (safe on Windows); <code>--json</code> produces indented JSON, accents preserved, identical to what the API returns for the same operation.`,
              `تُفرض المخرجات بترميز UTF-8 (آمن على Windows)؛ وينتج <code>--json</code> نص JSON منسَّقًا مع الحفاظ على الحروف المُشكَّلة، مطابقًا لما تعيده واجهة برمجة التطبيقات للعملية نفسها.`
            ),
          },
        ],
      },

      // ------------------------------------------------------------------ positions
      {
        id: "cli-positions",
        title: T("fuzzyscout positions", "fuzzyscout positions", "fuzzyscout positions"),
        blocks: [
          {
            p: T(
              `Liste les postes du catalogue (<code>positions.toml</code>) : code, libellé, description et, en JSON, les fichiers d'étapes du pipeline. Les huit postes livrés couvrent un effectif en 4-3-3 ou 4-2-3-1 ; <code>lateral</code>, <code>milieu_defensif</code> et <code>milieu_offensif</code> sont les plus récents (le latéral droit et le gauche forment un seul poste : les données n'ont pas de pied fort).`,
              `Lists the positions of the catalogue (<code>positions.toml</code>): code, label, description and, in JSON, the pipeline stage files. The eight packaged positions cover a 4-3-3 or 4-2-3-1 squad; <code>lateral</code>, <code>milieu_defensif</code> and <code>milieu_offensif</code> are the newest ones (right and left full-backs form a single position: the data has no preferred foot).`,
              `يسرد مراكز الفهرس (<code>positions.toml</code>): الرمز والتسمية والوصف، وفي صيغة JSON ملفات مراحل خط المعالجة. وتغطي المراكز الثمانية المرفقة تشكيلة 4-3-3 أو 4-2-3-1، وأحدثها <code>lateral</code> و<code>milieu_defensif</code> و<code>milieu_offensif</code> (الظهير الأيمن والأيسر مركز واحد، إذ لا تتضمن البيانات القدم المفضّلة).`
            ),
          },
          { table: { head: [OPT, ROLE], rows: [["<code>--json</code>", JSON_OUT]] } },
          {
            terminal: [
              {
                cmd: "fuzzyscout positions",
                out: "Postes disponibles :\n  gardien            Gardien de but — Arrêts, buts encaissés, jeu au pied, envergure et domination aérienne.\n  defenseur_central  Défenseur central — Duels aériens, interceptions, tacles et qualité de relance.\n  lateral            Latéral (droit / gauche) — Défense du couloir (tacles, interceptions), soutien offensif (passes progressives, passes décisives), vitesse et volume de course.\n  milieu_defensif    Milieu défensif (sentinelle) — Récupération (interceptions, tacles), protection aérienne, relance sûre et progressive.\n  milieu_central     Milieu central — Précision et progression du jeu, création, récupération.\n  milieu_offensif    Milieu offensif (meneur de jeu, n°10) — Création d'occasions (passes clés, passes décisives), dribble et menace de but (xG).\n  ailier             Ailier — Dribble, percussion, passes décisives et apport offensif.\n  attaquant          Attaquant de pointe — Finition, volume d'occasions (xG), adresse et participation au jeu.",
              },
              {
                cmd: "fuzzyscout positions --json",
                out: '[\n  {\n    "code": "gardien",\n    "libelle": "Gardien de but",\n    "description": "Arrêts, buts encaissés, jeu au pied, envergure et domination aérienne.",\n    "etapes": [\n      "technique/gardien.toml",\n      "physique/gardien.toml",\n      "profil/commun.toml",\n      "aptitude/commun.toml"\n    ]\n  },\n  …',
              },
            ],
          },
        ],
      },

      // ------------------------------------------------------------------ rank
      {
        id: "cli-rank",
        title: T("fuzzyscout rank", "fuzzyscout rank", "fuzzyscout rank"),
        blocks: [
          {
            p: T(
              `Classe tous les joueurs du CSV pour un poste. Les <strong>contraintes</strong> (âge, budget, temps de jeu, nationalité, poste naturel) sont des filtres nets : un joueur est classé ou exclu, avec la raison. Les <strong>préférences</strong> vagues sont portées par les règles floues, qui calculent l'aptitude.`,
              `Ranks every CSV player for a position. <strong>Constraints</strong> (age, budget, playing time, nationality, natural position) are crisp filters: a player is ranked or excluded, with the reason. Vague <strong>preferences</strong> are carried by the fuzzy rules, which compute the aptitude.`,
              `يرتّب كل لاعبي ملف CSV لمركز معيّن. <strong>القيود</strong> (العمر والميزانية ووقت اللعب والجنسية والمركز الأصلي) عوامل تصفية حادّة: إما أن يُرتَّب اللاعب أو يُستبعد مع ذكر السبب. أما <strong>التفضيلات</strong> المبهمة فتحملها القواعد الضبابية التي تحسب درجة الملاءمة.`
            ),
          },
          {
            table: {
              head: [OPT, ROLE, DEF],
              rows: [
                ["<code>--position CODE</code>", T("<strong>Obligatoire.</strong> Code du poste (voir <code>positions</code>).", "<strong>Required.</strong> Position code (see <code>positions</code>).", "<strong>إلزامي.</strong> رمز المركز (انظر <code>positions</code>)."), NONE],
                ["<code>--top N</code>", T("Ne garder que les N premiers (N ≥ 1).", "Keep only the first N (N ≥ 1).", "الاحتفاظ بأول N فقط (N ≥ 1)."), T("tous", "all", "الكل")],
                ["<code>--max-age AGE</code>", T("Âge maximal.", "Maximum age.", "العمر الأقصى."), NONE],
                ["<code>--max-value M€</code>", T("Valeur marchande maximale, en millions d'euros (<code>valeur_marche_meur</code>).", "Maximum market value, in millions of euros (<code>valeur_marche_meur</code>).", "القيمة السوقية القصوى بملايين اليورو (<code>valeur_marche_meur</code>)."), NONE],
                ["<code>--min-minutes MIN</code>", T("Temps de jeu minimal (<code>minutes_jouees</code>).", "Minimum playing time (<code>minutes_jouees</code>).", "الحد الأدنى لوقت اللعب (<code>minutes_jouees</code>)."), NONE],
                ["<code>--nationality CODE</code>", T("Code nationalité, ex. <code>MA</code>.", "Nationality code, e.g. <code>MA</code>.", "رمز الجنسية، مثل <code>MA</code>."), NONE],
                ["<code>--natural-only</code>", T("Seulement les joueurs dont le poste naturel (colonne <code>poste</code>) est le poste évalué (casse ignorée).", "Only players whose natural position (<code>poste</code> column) is the evaluated one (case-insensitive).", "اللاعبون الذين مركزهم الأصلي (العمود <code>poste</code>) هو المركز المُقيَّم فقط (دون تمييز حالة الأحرف)."), T("désactivé", "off", "معطَّل")],
                ["<code>--explain</code>", T("Ajoute, après le tableau, l'explication complète de chaque joueur classé.", "Appends, after the table, the full explanation of every ranked player.", "يضيف بعد الجدول التفسير الكامل لكل لاعب مُرتَّب."), T("désactivé", "off", "معطَّل")],
                ["<code>--json</code>", T("Sortie JSON (même structure que <code>POST /rankings</code> ; avec <code>--explain</code>, chaque entrée contient <code>etapes</code>).", "JSON output (same structure as <code>POST /rankings</code>; with <code>--explain</code>, every entry contains <code>etapes</code>).", "مخرجات JSON (البنية نفسها لـ<code>POST /rankings</code>؛ ومع <code>--explain</code> يحتوي كل عنصر على <code>etapes</code>)."), T("désactivé", "off", "معطَّل")],
              ],
            },
          },
          {
            terminal: [
              {
                cmd: "fuzzyscout rank --position attaquant --top 5 --min-minutes 900",
                out: "Classement — Attaquant de pointe (attaquant)\n============================================\nCandidats : 50 | classés : 5 | exclus : 7\nFiltres : minutes ≥ 900\n\n  #  id     nom                    club                   poste               âge     M€   apt.  label       tech  phys  prof\n  1  P040   Walid Hajji            Union Chaouia          attaquant            25   28.1   83.2  excellente  81.6  59.8  87.6\n  2  P036   Rachid Haddad          Racing Sahara          attaquant            20   45.0   81.8  excellente  80.6  79.4  82.1\n  3  P035   Elias Slaoui           Olympique du Détroit   attaquant            24   19.7   77.6  bonne       77.1  55.3  70.0\n  4  P038   Hamza Ndiaye           Olympique du Détroit   attaquant            29   24.8   70.0  bonne       70.0  57.9  69.9\n  5  P028   Samir Ndiaye           Dynamo Zerhoun         ailier               28   25.2   51.8  moyenne     50.0  65.4  82.6\n\nExclus :\n  - Jonas Tazi [P001] : statistiques manquantes : buts_p90, xg_p90, tirs_cadres_pct, …\n  - Malik Dubois [P022] : temps de jeu 562 min < 900",
              },
              {
                cmd: "fuzzyscout rank --position lateral --natural-only",
                out: "Classement — Latéral (droit / gauche) (lateral)\n===============================================\nCandidats : 50 | classés : 4 | exclus : 46\nFiltres : poste naturel uniquement\n\n  #  id     nom                    club                   poste               âge     M€   apt.  label       tech  phys  prof\n  1  P043   Lucas Hajji            Stade Tensift          lateral              31   19.5   80.9  excellente  79.8  89.5  38.4\n  2  P044   Nassim Kabbaj          Dynamo Zerhoun         lateral              21   31.0   78.9  excellente  67.0  88.7  71.8\n  3  P042   Omar Slaoui            Union Chaouia          lateral              30    3.7   50.0  moyenne     48.3  50.0  59.2\n  4  P041   Moussa Chraibi         Stade Tensift          lateral              34    0.8   28.6  faible      35.1  50.0  33.0\n\nExclus :\n  - Jonas Tazi [P001] : poste naturel 'gardien' différent de 'lateral'\n  …\n  - Hamza Lahlou [P050] : poste naturel 'milieu_offensif' différent de 'lateral'",
              },
            ],
          },
          {
            list: [
              T(
                "<code>apt.</code> : aptitude sur 100 et son libellé (<code>faible</code>, <code>moyenne</code>, <code>bonne</code>, <code>excellente</code>) ; <code>tech</code>, <code>phys</code>, <code>prof</code> : notes intermédiaires technique, physique et profil ; <code>M€</code> : valeur marchande.",
                "<code>apt.</code>: aptitude out of 100 and its label (<code>faible</code>, <code>moyenne</code>, <code>bonne</code>, <code>excellente</code>); <code>tech</code>, <code>phys</code>, <code>prof</code>: intermediate technique, physique and profil scores; <code>M€</code>: market value.",
                "<code>apt.</code>: درجة الملاءمة من 100 وتسميتها (<code>faible</code> أو <code>moyenne</code> أو <code>bonne</code> أو <code>excellente</code>)؛ و<code>tech</code> و<code>phys</code> و<code>prof</code>: الدرجات الوسيطة التقنية والبدنية والملمح؛ و<code>M€</code>: القيمة السوقية."
              ),
              T(
                "Un gardien évalué comme attaquant est <em>exclu</em> (il n'a pas de <code>buts_p90</code>) ; un ailier est <em>évalué</em> hors poste (P028) — <code>--natural-only</code> l'écarterait. Le système ne confond pas « non éligible » et « faible ».",
                "A goalkeeper evaluated as a striker is <em>excluded</em> (no <code>buts_p90</code>); a winger is <em>evaluated</em> off-position (P028) — <code>--natural-only</code> would drop him. The system does not confuse “not eligible” with “weak”.",
                "حارس المرمى المُقيَّم مهاجمًا <em>يُستبعد</em> (لا يملك <code>buts_p90</code>)، أما الجناح فـ<em>يُقيَّم</em> خارج مركزه (P028)، وكان <code>--natural-only</code> سيستبعده. فالنظام لا يخلط بين «غير مؤهل» و«ضعيف»."
              ),
              T(
                "Le jeu d'exemple compte 50 joueurs (P001–P050), dont 4 latéraux (P041–P044), 3 milieux défensifs (P045–P047) et 3 milieux offensifs (P048–P050) : avec <code>--natural-only</code>, les 46 autres sont exclus avec la raison « poste naturel … différent de 'lateral' ».",
                "The sample dataset holds 50 players (P001–P050), including 4 full-backs (P041–P044), 3 defensive midfielders (P045–P047) and 3 attacking midfielders (P048–P050): with <code>--natural-only</code>, the 46 others are excluded with the reason “poste naturel … différent de 'lateral'”.",
                "تضم مجموعة المثال 50 لاعبًا (P001–P050)، منهم 4 أظهرة (P041–P044) و3 لاعبي وسط دفاعي (P045–P047) و3 لاعبي وسط هجومي (P048–P050)؛ ومع <code>--natural-only</code> يُستبعد اللاعبون الستة والأربعون الآخرون مع السبب «poste naturel … différent de 'lateral'»."
              ),
            ],
          },
          {
            code: "fuzzyscout rank --position defenseur_central --max-age 24 --max-value 15 --top 10\nfuzzyscout rank --position milieu_central --nationality MA --natural-only\nfuzzyscout rank --position milieu_defensif --natural-only --top 3\nfuzzyscout rank --position milieu_offensif --max-age 30 --top 5 --explain\nfuzzyscout rank --position attaquant --top 3 --explain\nfuzzyscout rank --position gardien --json > classement_gardiens.json",
            lang: "bash",
            title: T("Autres exemples", "More examples", "أمثلة أخرى"),
          },
        ],
      },

      // ------------------------------------------------------------------ evaluate
      {
        id: "cli-evaluate",
        title: T("fuzzyscout evaluate", "fuzzyscout evaluate", "fuzzyscout evaluate"),
        blocks: [
          {
            p: T(
              "Évalue un seul joueur pour un poste : soit un joueur du CSV (<code>--player</code>), soit un candidat absent du fichier décrit par ses statistiques (<code>--attr</code>, analyse « et si »).",
              "Evaluates one player for a position: either a CSV player (<code>--player</code>), or a candidate missing from the file described by their statistics (<code>--attr</code>, “what if” analysis).",
              "يقيّم لاعبًا واحدًا لمركز معيّن: إما لاعبًا من ملف CSV (<code>--player</code>)، وإما مرشحًا غير موجود في الملف تصفه إحصاءاته (<code>--attr</code>، تحليل «ماذا لو»)."
            ),
          },
          {
            table: {
              head: [OPT, ROLE, DEF],
              rows: [
                ["<code>--position CODE</code>", T("<strong>Obligatoire.</strong> Poste évalué.", "<strong>Required.</strong> Evaluated position.", "<strong>إلزامي.</strong> المركز المُقيَّم."), NONE],
                ["<code>--player ID</code>", T("Identifiant du joueur dans le CSV. Exclusif avec <code>--attr</code> ; l'un des deux est obligatoire.", "Player identifier in the CSV. Mutually exclusive with <code>--attr</code>; one of the two is required.", "معرّف اللاعب في ملف CSV. يتنافى مع <code>--attr</code>، ولا بد من أحدهما."), NONE],
                ["<code>--attr NOM=VALEUR</code>", T("Statistique d'un candidat ad hoc (répétable). Virgule décimale acceptée (<code>buts_p90=0,62</code>).", "Statistic of an ad-hoc candidate (repeatable). Decimal comma accepted (<code>buts_p90=0,62</code>).", "إحصائية لمرشح آني (قابل للتكرار). تُقبل الفاصلة العشرية (<code>buts_p90=0,62</code>)."), NONE],
                ["<code>--name NOM</code>", T("Nom du candidat ad hoc.", "Name of the ad-hoc candidate.", "اسم المرشح الآني."), "<code>Candidat ad hoc</code>"],
                ["<code>--explain</code>", T("Détaille, étape par étape, les degrés et les règles déclenchées.", "Details, stage by stage, the degrees and the fired rules.", "يفصّل، مرحلةً مرحلة، درجات الانتماء والقواعد المُفعَّلة."), T("désactivé", "off", "معطَّل")],
                ["<code>--json</code>", T("Sortie JSON (comme <code>POST /evaluations</code> ; avec <code>--explain</code>, <code>etapes</code> est rempli).", "JSON output (like <code>POST /evaluations</code>; with <code>--explain</code>, <code>etapes</code> is filled).", "مخرجات JSON (مثل <code>POST /evaluations</code>؛ ومع <code>--explain</code> يُملأ الحقل <code>etapes</code>)."), T("désactivé", "off", "معطَّل")],
              ],
            },
          },
          {
            terminal: [
              {
                cmd: "fuzzyscout evaluate --position attaquant --player P036",
                out: "Rachid Haddad [P036] — Racing Sahara — attaquant, 20 ans\nPoste évalué : Attaquant de pointe (attaquant)\nAptitude : 81.8/100 (excellente)\nDétail : technique=80.6 (excellente) | physique=79.4 (excellente) | profil=82.1 (excellente) | aptitude=81.8 (excellente)",
              },
              {
                cmd: "fuzzyscout evaluate --position lateral --player P043",
                out: "Lucas Hajji [P043] — Stade Tensift — lateral, 31 ans\nPoste évalué : Latéral (droit / gauche) (lateral)\nAptitude : 80.9/100 (excellente)\nDétail : technique=79.8 (excellente) | physique=89.5 (excellente) | profil=38.4 (moyenne) | aptitude=80.9 (excellente)",
              },
              {
                cmd: "fuzzyscout evaluate --position gardien --attr arrets_pct=76 --attr buts_encaisses_p90=0.9 --attr precision_passes_pct=80 --attr taille_cm=191 --attr sorties_aeriennes_p90=1.6 --attr age=27 --attr minutes_jouees=3000 --attr blessures_jours=4",
                out: "Candidat ad hoc [adhoc] — club ? — poste ?, 27 ans\nPoste évalué : Gardien de but (gardien)\nAptitude : 89.5/100 (excellente)\nDétail : technique=87.9 (excellente) | physique=78.3 (bonne) | profil=88.9 (excellente) | aptitude=89.5 (excellente)",
              },
            ],
          },
          {
            p: T(
              `Avec <code>--attr</code>, il faut fournir <strong>toutes</strong> les statistiques requises par le poste (sinon : « attribut(s) manquant(s) : … », code 1) ; les noms sont ceux des variables linguistiques. Les valeurs hors univers sont ramenées à la borne, avec un avertissement dans le rapport. Les entrées requises :`,
              `With <code>--attr</code>, you must provide <strong>every</strong> statistic required by the position (otherwise: “attribut(s) manquant(s) : …”, exit 1); names are the linguistic variable names. Out-of-universe values are clamped to the bound, with a warning in the report. Required inputs:`,
              `مع <code>--attr</code> يجب تقديم <strong>كل</strong> الإحصاءات التي يتطلبها المركز (وإلا ظهرت «attribut(s) manquant(s) : …» مع الرمز 1)؛ والأسماء هي أسماء المتغيرات اللغوية. وتُعاد القيم الواقعة خارج مجال الخطاب إلى الحدّ مع تحذير في التقرير. المدخلات المطلوبة:`
            ),
          },
          {
            table: {
              head: [T("Poste", "Position", "المركز"), T("Statistiques requises", "Required statistics", "الإحصاءات المطلوبة")],
              rows: [
                ["<code>gardien</code>", "<code>arrets_pct</code>, <code>buts_encaisses_p90</code>, <code>precision_passes_pct</code>, <code>taille_cm</code>, <code>sorties_aeriennes_p90</code>, <code>age</code>, <code>minutes_jouees</code>, <code>blessures_jours</code>"],
                ["<code>defenseur_central</code>", "<code>duels_aeriens_pct</code>, <code>interceptions_p90</code>, <code>tacles_p90</code>, <code>precision_passes_pct</code>, <code>vitesse_max_kmh</code>, <code>distance_km_p90</code>, <code>taille_cm</code>, <code>age</code>, <code>minutes_jouees</code>, <code>blessures_jours</code>"],
                ["<code>lateral</code>", "<code>tacles_p90</code>, <code>interceptions_p90</code>, <code>passes_progressives_p90</code>, <code>passes_decisives_p90</code>, <code>vitesse_max_kmh</code>, <code>distance_km_p90</code>, <code>age</code>, <code>minutes_jouees</code>, <code>blessures_jours</code>"],
                ["<code>milieu_defensif</code>", "<code>interceptions_p90</code>, <code>tacles_p90</code>, <code>duels_aeriens_pct</code>, <code>precision_passes_pct</code>, <code>passes_progressives_p90</code>, <code>vitesse_max_kmh</code>, <code>distance_km_p90</code>, <code>taille_cm</code>, <code>age</code>, <code>minutes_jouees</code>, <code>blessures_jours</code>"],
                ["<code>milieu_central</code>", "<code>precision_passes_pct</code>, <code>passes_progressives_p90</code>, <code>passes_cles_p90</code>, <code>interceptions_p90</code>, <code>vitesse_max_kmh</code>, <code>distance_km_p90</code>, <code>duels_aeriens_pct</code>, <code>taille_cm</code>, <code>age</code>, <code>minutes_jouees</code>, <code>blessures_jours</code>"],
                ["<code>milieu_offensif</code>", "<code>passes_cles_p90</code>, <code>passes_decisives_p90</code>, <code>dribbles_p90</code>, <code>dribbles_reussis_pct</code>, <code>xg_p90</code>, <code>vitesse_max_kmh</code>, <code>distance_km_p90</code>, <code>duels_aeriens_pct</code>, <code>taille_cm</code>, <code>age</code>, <code>minutes_jouees</code>, <code>blessures_jours</code>"],
                ["<code>ailier</code>", "<code>dribbles_p90</code>, <code>dribbles_reussis_pct</code>, <code>passes_decisives_p90</code>, <code>buts_p90</code>, <code>vitesse_max_kmh</code>, <code>distance_km_p90</code>, <code>duels_aeriens_pct</code>, <code>taille_cm</code>, <code>age</code>, <code>minutes_jouees</code>, <code>blessures_jours</code>"],
                ["<code>attaquant</code>", "<code>buts_p90</code>, <code>xg_p90</code>, <code>tirs_cadres_pct</code>, <code>passes_cles_p90</code>, <code>vitesse_max_kmh</code>, <code>distance_km_p90</code>, <code>duels_aeriens_pct</code>, <code>taille_cm</code>, <code>age</code>, <code>minutes_jouees</code>, <code>blessures_jours</code>"],
              ],
            },
          },
          {
            p: T(
              `Le latéral est le seul joueur de champ qui n'a besoin ni de <code>taille_cm</code> ni de <code>duels_aeriens_pct</code> : son étape physique ${ex("src/fuzzyscout/knowledge/physique/couloir.toml", "physique/couloir.toml")} ne croise que la vitesse de pointe et le volume de course. La liste exacte, toujours à jour, est donnée par <code>fuzzyscout validate</code> et <code>GET /knowledge</code>.`,
              `The full-back is the only outfield player that needs neither <code>taille_cm</code> nor <code>duels_aeriens_pct</code>: its physical stage ${ex("src/fuzzyscout/knowledge/physique/couloir.toml", "physique/couloir.toml")} only crosses top speed with running volume. The exact, always up-to-date list is given by <code>fuzzyscout validate</code> and <code>GET /knowledge</code>.`,
              `الظهير هو لاعب الميدان الوحيد الذي لا يحتاج إلى <code>taille_cm</code> ولا إلى <code>duels_aeriens_pct</code>، لأن مرحلته البدنية ${ex("src/fuzzyscout/knowledge/physique/couloir.toml", "physique/couloir.toml")} لا تجمع إلا بين السرعة القصوى وحجم الجري. وتعطي <code>fuzzyscout validate</code> و<code>GET /knowledge</code> القائمة الدقيقة المحدَّثة دائمًا.`
            ),
          },
          {
            callout: T(
              `Erreurs de <code>--attr</code> : forme autre que <code>nom=valeur</code> ou valeur non numérique → code 2 ; même attribut donné deux fois → code 1 (« attribut 'x' fourni plusieurs fois. ») ; <code>NaN</code>/<code>inf</code> refusés.`,
              `<code>--attr</code> errors: anything other than <code>name=value</code> or a non-numeric value → exit 2; the same attribute given twice → exit 1 (“attribut 'x' fourni plusieurs fois.”); <code>NaN</code>/<code>inf</code> rejected.`,
              `أخطاء <code>--attr</code>: أي صيغة غير <code>nom=valeur</code> أو قيمة غير عددية ← الرمز 2؛ وتكرار الخاصية نفسها ← الرمز 1 («attribut 'x' fourni plusieurs fois.»)؛ وتُرفض <code>NaN</code> و<code>inf</code>.`
            ),
            kind: "info",
          },
        ],
      },

      // ------------------------------------------------------------------ level
      {
        id: "cli-level",
        title: T("fuzzyscout level (commande Scout)", "fuzzyscout level (commande Scout)", "fuzzyscout level (commande Scout)"),
        blocks: [
          {
            p: T(
              `Le <strong>système de commande Scout</strong> attribue un <strong>niveau de 1 à 6</strong>. Trois variables linguistiques — <code>vitesse</code>, <code>acceleration</code>, <code>tacle</code> — ne sont pas saisies mais <em>déduites</em>, chacune de trois mesures précises ou floues, par sa propre étape ; une quatrième étape en déduit le niveau (4 × 27 = 108 règles, ${ex("src/fuzzyscout/knowledge/commande", "knowledge/commande/")}). Les conclusions intermédiaires passent à l'étape finale sous forme floue (degrés), sans défuzzification. Voir ${ex("src/fuzzyscout/application/scout_command.py::ScoutCommand", "ScoutCommand")} et la page <a href="#/apps">Applications</a>.`,
              `The <strong>commande Scout system</strong> assigns a <strong>level from 1 to 6</strong>. Three linguistic variables — <code>vitesse</code>, <code>acceleration</code>, <code>tacle</code> — are not entered but <em>deduced</em>, each from three precise or fuzzy measures, by its own stage; a fourth stage deduces the level (4 × 27 = 108 rules, ${ex("src/fuzzyscout/knowledge/commande", "knowledge/commande/")}). Intermediate conclusions reach the final stage in fuzzy form (degrees), with no defuzzification. See ${ex("src/fuzzyscout/application/scout_command.py::ScoutCommand", "ScoutCommand")} and the <a href="#/apps">Applications</a> page.`,
              `يمنح <strong>نظام commande Scout</strong> اللاعبَ <strong>مستوى من 1 إلى 6</strong>. فثلاثة متغيرات لغوية — <code>vitesse</code> و<code>acceleration</code> و<code>tacle</code> — لا تُدخَل بل <em>تُستنتج</em>، كلٌّ منها من ثلاثة قياسات دقيقة أو ضبابية بواسطة مرحلة خاصة به؛ ثم تستنتج مرحلة رابعة المستوى (4 × 27 = 108 قواعد، ${ex("src/fuzzyscout/knowledge/commande", "knowledge/commande/")}). وتنتقل الاستنتاجات الوسيطة إلى المرحلة الأخيرة في صورة ضبابية (درجات) دون إزالة التضبيب. انظر ${ex("src/fuzzyscout/application/scout_command.py::ScoutCommand", "ScoutCommand")} وصفحة <a href="#/apps">التطبيقات</a>.`
            ),
          },
          {
            table: {
              head: [OPT, ROLE, DEF],
              rows: [
                ["<code>--player ID</code>", T("<strong>Cas 1</strong> : un joueur du jeu de données. Ses statistiques sont complétées par ses observations (fichier d'observations), qui priment.", "<strong>Case 1</strong>: a player of the dataset. Their statistics are complemented by their observations (observations file), which take precedence.", "<strong>الحالة 1</strong>: لاعب من مجموعة البيانات. تُكمَّل إحصاءاته بملاحظاته (ملف الملاحظات) التي تتقدّم عليها."), NONE],
                ["<code>--obs NOM=OBSERVATION</code>", T("<strong>Cas 1</strong> : une observation d'un joueur libre (répétable) — valeur précise, intervalle ou catégorie.", "<strong>Case 1</strong>: one observation of a free player (repeatable) — precise value, interval or category.", "<strong>الحالة 1</strong>: ملاحظة واحدة عن لاعب حر (قابل للتكرار) — قيمة دقيقة أو مجال أو فئة."), NONE],
                ["<code>--position CODE</code>", T("<strong>Cas 2</strong> : classer les joueurs de ce poste par niveau. Sans <code>--player</code>, <code>--obs</code> ni <code>--position</code> : tous les joueurs.", "<strong>Case 2</strong>: rank this position's players by level. Without <code>--player</code>, <code>--obs</code> or <code>--position</code>: every player.", "<strong>الحالة 2</strong>: ترتيب لاعبي هذا المركز حسب المستوى. ودون <code>--player</code> أو <code>--obs</code> أو <code>--position</code>: كل اللاعبين."), T("tous les joueurs", "every player", "كل اللاعبين")],
                ["<code>--top N</code>", T("Cas 2 : ne garder que les N premiers.", "Case 2: keep only the first N.", "الحالة 2: الاحتفاظ بأول N فقط."), T("tous", "all", "الكل")],
                ["<code>--name NOM</code>", T("Nom du joueur libre (avec <code>--obs</code>).", "Name of the free player (with <code>--obs</code>).", "اسم اللاعب الحر (مع <code>--obs</code>)."), "<code>Joueur observé</code>"],
                ["<code>--explain</code>", T("Cas 1 : détaille le raisonnement de chaque étape.", "Case 1: details the reasoning of every stage.", "الحالة 1: يفصّل استدلال كل مرحلة."), T("désactivé", "off", "معطَّل")],
                ["<code>--json</code>", T("Sortie JSON (comme <code>/commande/evaluations</code> ou <code>/commande/classements</code>).", "JSON output (like <code>/commande/evaluations</code> or <code>/commande/classements</code>).", "مخرجات JSON (مثل <code>/commande/evaluations</code> أو <code>/commande/classements</code>)."), T("désactivé", "off", "معطَّل")],
              ],
            },
          },
          {
            callout: T(
              "<code>--player</code>, <code>--obs</code> et <code>--position</code> sont mutuellement exclusifs (sinon code 2). <code>--top</code> ne sert qu'au cas 2, <code>--name</code> qu'à <code>--obs</code>, <code>--explain</code> qu'au cas 1.",
              "<code>--player</code>, <code>--obs</code> and <code>--position</code> are mutually exclusive (otherwise exit 2). <code>--top</code> only applies to case 2, <code>--name</code> only to <code>--obs</code>, <code>--explain</code> only to case 1.",
              "الخيارات <code>--player</code> و<code>--obs</code> و<code>--position</code> متنافية (وإلا فالرمز 2). ولا يُستعمل <code>--top</code> إلا في الحالة 2، ولا <code>--name</code> إلا مع <code>--obs</code>، ولا <code>--explain</code> إلا في الحالة 1."
            ),
            kind: "info",
          },
          { h3: T("Écrire une observation", "Writing an observation", "كتابة ملاحظة") },
          {
            table: {
              head: [T("Forme", "Form", "الشكل"), T("Écriture", "Syntax", "الصيغة"), T("Exemple", "Example", "مثال"), T("Degré de chaque terme T", "Degree of each term T", "درجة كل حدّ لغوي T")],
              rows: [
                [T("Valeur précise", "Precise value", "قيمة دقيقة"), T("un nombre (virgule décimale acceptée)", "a number (decimal comma accepted)", "عدد (تُقبل الفاصلة العشرية)"), "<code>vitesse_max_kmh=34.6</code>", "μ_T(x)"],
                [T("Intervalle", "Interval", "مجال"), "<code>a..b</code>, <code>[a ; b]</code>", "<code>temps_30m_s=4.0..4.3</code>", T("meilleure appartenance dans [a, b] : sup μ_T(x)", "best membership within [a, b]: sup μ_T(x)", "أفضل درجة انتماء داخل [a, b]: sup μ_T(x)")],
                [T("Catégorie", "Category", "فئة"), T("un terme de la variable", "a term of the variable", "حدّ لغوي من حدود المتغير"), "<code>temps_reaction_s=court</code>", T("1 pour ce terme, 0 pour les autres", "1 for this term, 0 for the others", "1 لهذا الحدّ و0 لغيره")],
              ],
            },
          },
          { h3: T("Les neuf mesures", "The nine measures", "القياسات التسعة") },
          {
            table: {
              head: [T("Variable déduite", "Deduced variable", "المتغير المستنتَج"), T("Mesure", "Measure", "القياس"), T("Univers", "Universe", "مجال الخطاب"), T("Catégories", "Categories", "الفئات")],
              rows: [
                ["<code>vitesse</code>", T("<code>vitesse_max_kmh</code> — vitesse de pointe", "<code>vitesse_max_kmh</code> — top speed", "<code>vitesse_max_kmh</code> — السرعة القصوى"), "25–38 km/h", "<code>lente</code>, <code>moyenne</code>, <code>rapide</code>"],
                ["<code>vitesse</code>", T("<code>temps_30m_s</code> — temps sur 30 m lancé", "<code>temps_30m_s</code> — flying 30 m time", "<code>temps_30m_s</code> — زمن 30 م بانطلاق"), "3.5–5.5 s", "<code>court</code>, <code>moyen</code>, <code>long</code>"],
                ["<code>vitesse</code>", T("<code>sprints_p90</code> — sprints (&gt; 25 km/h) par 90 min", "<code>sprints_p90</code> — sprints (&gt; 25 km/h) per 90 min", "<code>sprints_p90</code> — عدد العدوات (&gt; 25 كم/س) لكل 90 دقيقة"), "0–40", "<code>faible</code>, <code>moyen</code>, <code>eleve</code>"],
                ["<code>acceleration</code>", T("<code>vitesse_changement_ms2</code> — variation de vitesse au démarrage", "<code>vitesse_changement_ms2</code> — speed change at start", "<code>vitesse_changement_ms2</code> — تغيّر السرعة عند الانطلاق"), "0–8 m/s²", "<code>faible</code>, <code>moyenne</code>, <code>elevee</code>"],
                ["<code>acceleration</code>", T("<code>distance_deplacement_m</code> — distance en 2 s, départ arrêté", "<code>distance_deplacement_m</code> — distance in 2 s from standstill", "<code>distance_deplacement_m</code> — المسافة في ثانيتين من الثبات"), "4–14 m", "<code>courte</code>, <code>moyenne</code>, <code>longue</code>"],
                ["<code>acceleration</code>", T("<code>temps_reaction_s</code> — temps de réaction à un signal", "<code>temps_reaction_s</code> — reaction time to a signal", "<code>temps_reaction_s</code> — زمن رد الفعل لإشارة"), "0.1–0.6 s", "<code>court</code>, <code>moyen</code>, <code>long</code>"],
                ["<code>tacle</code>", T("<code>tacles_p90</code> — tacles par 90 min", "<code>tacles_p90</code> — tackles per 90 min", "<code>tacles_p90</code> — التدخلات لكل 90 دقيقة"), "0–6", "<code>faible</code>, <code>moyen</code>, <code>eleve</code>"],
                ["<code>tacle</code>", T("<code>tacles_reussis_pct</code> — taux de tacles réussis", "<code>tacles_reussis_pct</code> — tackle success rate", "<code>tacles_reussis_pct</code> — نسبة التدخلات الناجحة"), "0–100 %", "<code>faible</code>, <code>moyen</code>, <code>eleve</code>"],
                ["<code>tacle</code>", T("<code>fautes_p90</code> — fautes par 90 min", "<code>fautes_p90</code> — fouls per 90 min", "<code>fautes_p90</code> — الأخطاء لكل 90 دقيقة"), "0–4", "<code>faible</code>, <code>moyen</code>, <code>eleve</code>"],
              ],
            },
          },
          {
            terminal: [
              {
                cmd: "fuzzyscout level --player P036",
                out: "Rachid Haddad [P036] — attaquant\nNiveau : 6 / 6 (valeur 5.57)\nVariables déduites : vitesse=67 (fort) | acceleration=81 (fort) | tacle=82 (fort)",
              },
              {
                cmd: "fuzzyscout level --obs vitesse_max_kmh=34.6 --obs temps_30m_s=4.0..4.3 --obs sprints_p90=eleve --obs vitesse_changement_ms2=4.5..5.5 --obs distance_deplacement_m=10.8 --obs temps_reaction_s=court --obs tacles_p90=2.9 --obs tacles_reussis_pct=68..76 --obs fautes_p90=1.1",
                out: "Joueur observé [adhoc]\nNiveau : 6 / 6 (valeur 5.65)\nVariables déduites : vitesse=80 (fort) | acceleration=79 (fort) | tacle=71 (fort)",
              },
              {
                cmd: "fuzzyscout level --position attaquant --top 5",
                out: "Commande Scout — joueurs : Attaquant de pointe (attaquant)\n==========================================================\nCandidats : 9 | classés : 5 | exclus : 0\n\n  #  id     nom                    poste              niveau valeur  vitesse       accélération  tacle\n  1  P036   Rachid Haddad          attaquant               6   5.57   67 fort       81 fort       82 fort\n  2  P038   Hamza Ndiaye           attaquant               4   3.68   70 fort       50 moyenne    50 moyenne\n  3  P040   Walid Hajji            attaquant               3   2.61   55 moyenne    60 moyenne    18 faible\n  4  P033   Soufiane Lambert       attaquant               3   2.61   39 moyenne    80 fort       18 faible\n  5  P035   Elias Slaoui           attaquant               3   2.50   31 faible     50 moyenne    50 moyenne",
              },
              {
                cmd: "fuzzyscout level --top 3",
                out: "Commande Scout — joueurs : tous\n===============================\nCandidats : 50 | classés : 3 | exclus : 0\n\n  #  id     nom                    poste              niveau valeur  vitesse       accélération  tacle\n  1  P044   Nassim Kabbaj          lateral                 6   6.00   82 fort       81 fort       80 fort\n  2  P028   Samir Ndiaye           ailier                  6   5.86   81 fort       76 fort       80 fort\n  3  P014   Karim Diallo           defenseur_central       6   5.80   81 fort       81 fort       74 fort",
              },
            ],
          },
          {
            list: [
              T(
                "La <em>valeur</em> (ex. 5.57) est le niveau défuzzifié par centroïde ; elle sert à classer. Le niveau affiché est l'entier le plus proche, borné à [1, 6].",
                "The <em>value</em> (e.g. 5.57) is the centroid-defuzzified level; it is used for ranking. The displayed level is the nearest integer, clamped to [1, 6].",
                "<em>القيمة</em> (مثل 5.57) هي المستوى بعد إزالة التضبيب بطريقة مركز الثقل، وتُستعمل للترتيب. أما المستوى المعروض فهو أقرب عدد صحيح، محصورًا في [1، 6]."
              ),
              T(
                "Les scores sur 100 des variables déduites (<code>vitesse=67</code>) ne servent qu'à l'affichage : c'est la conclusion floue (<code>fort=0.33</code>…) qui alimente la décision.",
                "The scores out of 100 of the deduced variables (<code>vitesse=67</code>) are for display only: it is the fuzzy conclusion (<code>fort=0.33</code>…) that feeds the decision.",
                "درجات المتغيرات المستنتَجة من 100 (<code>vitesse=67</code>) للعرض فقط؛ أما ما يغذّي القرار فهو الاستنتاج الضبابي (<code>fort=0.33</code>…)."
              ),
              T(
                "Un joueur à qui il manque une mesure n'est pas évalué : il est listé dans les exclus avec « observations manquantes : … ».",
                "A player missing a measure is not evaluated: they are listed among the excluded with “observations manquantes : …”.",
                "اللاعب الذي ينقصه قياس لا يُقيَّم، بل يُدرج ضمن المستبعدين مع «observations manquantes : …»."
              ),
              T(
                `Dans le shell, protégez la forme crochets : <code>--obs "temps_30m_s=[4.0 ; 4.3]"</code>.`,
                `In the shell, quote the bracket form: <code>--obs "temps_30m_s=[4.0 ; 4.3]"</code>.`,
                `في الصدفة ضع صيغة الأقواس بين علامتي اقتباس: <code>--obs "temps_30m_s=[4.0 ; 4.3]"</code>.`
              ),
            ],
          },
          {
            terminal: [
              {
                cmd: "fuzzyscout level --obs vitesse_max_kmh=34",
                out: "Erreur : Joueur 'adhoc' : attribut(s) manquant(s) : temps_30m_s, sprints_p90, vitesse_changement_ms2, distance_deplacement_m, temps_reaction_s, tacles_p90, tacles_reussis_pct, fautes_p90.",
              },
              {
                cmd: "fuzzyscout level --obs temps_30m_s=4.3..4.0",
                out: "usage: fuzzyscout level [-h] [--player PLAYER | --obs NOM=OBSERVATION |\n                        --position POSITION] [--top TOP] [--name NAME]\n                        [--explain] [--json]\nfuzzyscout level: error: argument --obs: 'temps_30m_s=4.3..4.0' : Intervalle invalide [4.3 ; 4] : la borne inférieure dépasse la borne supérieure.",
              },
            ],
            title: "bash",
          },
          {
            p: T(
              `Une catégorie inconnue (<code>temps_reaction_s=eclair</code>) est refusée à l'évaluation avec la liste des catégories possibles (code 1). Si le répertoire des bases ne contient pas de dossier <code>commande/</code> : « le système de commande Scout est absent du répertoire des bases de connaissances. » (code 1).`,
              `An unknown category (<code>temps_reaction_s=eclair</code>) is rejected at evaluation time with the list of possible categories (exit 1). If the knowledge directory has no <code>commande/</code> folder: “le système de commande Scout est absent du répertoire des bases de connaissances.” (exit 1).`,
              `تُرفض الفئة غير المعروفة (<code>temps_reaction_s=eclair</code>) عند التقييم مع سرد الفئات الممكنة (الرمز 1). وإذا خلا مجلد القواعد من المجلد <code>commande/</code> ظهرت «le système de commande Scout est absent du répertoire des bases de connaissances.» (الرمز 1).`
            ),
          },
        ],
      },

      // ------------------------------------------------------------------ validate
      {
        id: "cli-validate",
        title: T("fuzzyscout validate", "fuzzyscout validate", "fuzzyscout validate"),
        blocks: [
          {
            p: T(
              `Charge le pipeline de chacun des huit postes — variables, termes, règles, poids, ordre des étapes, une seule sortie finale — puis le système de commande Scout s'il existe. Au premier problème : code 1 et message localisé. À lancer après toute modification <em>à la main</em> d'une base ; la CI le fait à chaque push. (L'éditeur de l'interface web fait la même validation, sur toute la base, avant chaque enregistrement.)`,
              `Loads the pipeline of each of the eight positions — variables, terms, rules, weights, stage order, a single final output — then the commande Scout system if present. On the first problem: exit 1 and a located message. Run it after any <em>manual</em> change to a base; CI does it on every push. (The web interface's editor runs the same validation, on the whole base, before every save.)`,
              `يحمّل خط معالجة كل مركز من المراكز الثمانية — المتغيرات والحدود اللغوية والقواعد والأوزان وترتيب المراحل ووجود مخرج نهائي واحد — ثم نظام commande Scout إن وُجد. وعند أول مشكلة يعيد الرمز 1 مع رسالة تحدد الموضع. شغّله بعد أي تعديل <em>يدوي</em> لقاعدة؛ ويفعل التكامل المستمر ذلك عند كل دفع. (ويُجري محرّر واجهة الويب التحقق نفسه على القاعدة كلها قبل كل حفظ.)`
            ),
          },
          {
            table: {
              head: [OPT, ROLE],
              rows: [["<code>--json</code>", T("Sortie JSON : la liste des postes (étapes, entrées requises, nombre de règles), comme <code>GET /knowledge</code> ; la ligne de la commande Scout n'apparaît qu'en texte.", "JSON output: the list of positions (stages, required inputs, rule counts), like <code>GET /knowledge</code>; the commande Scout line only appears in text mode.", "مخرجات JSON: قائمة المراكز (المراحل والمدخلات المطلوبة وعدد القواعد) مثل <code>GET /knowledge</code>؛ ولا يظهر سطر commande Scout إلا في الوضع النصي.")]],
            },
          },
          {
            terminal: [
              {
                cmd: "fuzzyscout validate",
                out: "Bases de connaissances valides :\n  gardien : 4 étape(s), 47 règle(s), entrées requises : arrets_pct, buts_encaisses_p90, …\n      - technique_gardien : 3 entrée(s) -> technique (11 règles)\n      - physique_gardien : 2 entrée(s) -> physique (8 règles)\n      - profil_commun : 3 entrée(s) -> profil (12 règles)\n      - aptitude_commune : 3 entrée(s) -> aptitude (16 règles)\n  …\n  lateral : 4 étape(s), 52 règle(s), entrées requises : tacles_p90, interceptions_p90, passes_progressives_p90, …\n      - technique_lateral : 4 entrée(s) -> technique (15 règles)\n      - physique_couloir : 2 entrée(s) -> physique (9 règles)\n      - profil_commun : 3 entrée(s) -> profil (12 règles)\n      - aptitude_commune : 3 entrée(s) -> aptitude (16 règles)\n  milieu_defensif : 4 étape(s), 54 règle(s), entrées requises : interceptions_p90, tacles_p90, …\n  …\n  milieu_offensif : 4 étape(s), 54 règle(s), entrées requises : passes_cles_p90, passes_decisives_p90, …\n  …\n  attaquant : 4 étape(s), 53 règle(s), entrées requises : buts_p90, xg_p90, …\n      - technique_attaquant : 4 entrée(s) -> technique (13 règles)\n      - physique_joueur_de_champ : 4 entrée(s) -> physique (12 règles)\n      - profil_commun : 3 entrée(s) -> profil (12 règles)\n      - aptitude_commune : 3 entrée(s) -> aptitude (16 règles)\n  commande_scout : 4 étape(s), 108 règle(s)",
              },
            ],
          },
        ],
      },

      // ------------------------------------------------------------------ serve
      {
        id: "cli-serve",
        title: T("fuzzyscout serve", "fuzzyscout serve", "fuzzyscout serve"),
        blocks: [
          {
            p: T(
              `Démarre uvicorn sur la fabrique ${ex("src/fuzzyscout/interfaces/api/app.py::create_app", "create_app")} : l'API HTTP <strong>et</strong> l'interface web, sur le même port. Nécessite l'extra <code>[api]</code> (sinon : « L'API nécessite les dépendances optionnelles : pip install 'fuzzy-scouting[api]' », code 1). Au démarrage, toutes les bases sont validées et les joueurs chargés : un déploiement cassé échoue tout de suite.`,
              `Starts uvicorn on the ${ex("src/fuzzyscout/interfaces/api/app.py::create_app", "create_app")} factory: the HTTP API <strong>and</strong> the web interface, on the same port. Requires the <code>[api]</code> extra (otherwise: “L'API nécessite les dépendances optionnelles : pip install 'fuzzy-scouting[api]'”, exit 1). At start-up every base is validated and the players are loaded: a broken deployment fails right away.`,
              `يشغّل uvicorn على الدالة المُصنِّعة ${ex("src/fuzzyscout/interfaces/api/app.py::create_app", "create_app")}: واجهة برمجة التطبيقات HTTP <strong>و</strong>واجهة الويب على المنفذ نفسه. ويتطلب الحزمة الإضافية <code>[api]</code> (وإلا: «L'API nécessite les dépendances optionnelles : pip install 'fuzzy-scouting[api]'» مع الرمز 1). وعند الإقلاع تُتحقَّق كل القواعد ويُحمَّل اللاعبون، فيفشل النشر المعطوب فورًا.`
            ),
          },
          {
            table: {
              head: [OPT, ROLE, DEF],
              rows: [
                ["<code>--host HOST</code>", T("Adresse d'écoute ; <code>0.0.0.0</code> pour toutes les interfaces réseau.", "Listen address; <code>0.0.0.0</code> for every network interface.", "عنوان الاستماع؛ و<code>0.0.0.0</code> لكل واجهات الشبكة."), "<code>127.0.0.1</code>"],
                ["<code>--port PORT</code>", T("Port TCP.", "TCP port.", "منفذ TCP."), "<code>8000</code>"],
                ["<code>--reload</code>", T("Redémarrage automatique à chaque modification du code (développement).", "Automatic restart on every code change (development).", "إعادة تشغيل تلقائية عند كل تعديل للكود (للتطوير)."), T("désactivé", "off", "معطَّل")],
              ],
            },
          },
          {
            code: "fuzzyscout serve\nfuzzyscout serve --host 0.0.0.0 --port 8080\nfuzzyscout serve --reload\nuvicorn fuzzyscout.interfaces.api.app:create_app --factory --host 0.0.0.0 --port 8000",
            lang: "bash",
          },
          {
            terminal: [
              {
                cmd: "fuzzyscout serve",
                out: "INFO:     Started server process [17532]\nINFO:     Waiting for application startup.\nINFO:     Application startup complete.\nINFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)\nINFO:     127.0.0.1:52839 - \"GET /players/P036 HTTP/1.1\" 200 OK",
              },
            ],
          },
          {
            callout: T(
              `Le serveur lit sa configuration dans l'<strong>environnement</strong> (<code>FUZZYSCOUT_PLAYERS_CSV</code>, <code>FUZZYSCOUT_OBSERVATIONS_CSV</code>, <code>FUZZYSCOUT_KNOWLEDGE_DIR</code>, <code>FUZZYSCOUT_READ_ONLY</code>) : <code>fuzzyscout --players x.csv serve</code> sert les données embarquées. Avec <code>--host 0.0.0.0</code>, l'API — sans authentification — devient accessible depuis le réseau, <strong>éditeur des bases compris</strong> : n'importe qui pourrait modifier les règles. Démarrez alors avec <code>FUZZYSCOUT_READ_ONLY=1</code>, ou réservez <code>/editeur</code> aux administrateurs via une passerelle.`,
              `The server reads its configuration from the <strong>environment</strong> (<code>FUZZYSCOUT_PLAYERS_CSV</code>, <code>FUZZYSCOUT_OBSERVATIONS_CSV</code>, <code>FUZZYSCOUT_KNOWLEDGE_DIR</code>, <code>FUZZYSCOUT_READ_ONLY</code>): <code>fuzzyscout --players x.csv serve</code> serves the packaged data. With <code>--host 0.0.0.0</code>, the API — which has no authentication — becomes reachable from the network, <strong>knowledge-base editor included</strong>: anyone could change the rules. Then start with <code>FUZZYSCOUT_READ_ONLY=1</code>, or restrict <code>/editeur</code> to administrators through a gateway.`,
              `يقرأ الخادم إعداداته من <strong>البيئة</strong> (<code>FUZZYSCOUT_PLAYERS_CSV</code> و<code>FUZZYSCOUT_OBSERVATIONS_CSV</code> و<code>FUZZYSCOUT_KNOWLEDGE_DIR</code> و<code>FUZZYSCOUT_READ_ONLY</code>)؛ لذا فإن <code>fuzzyscout --players x.csv serve</code> يقدّم البيانات المضمَّنة. ومع <code>--host 0.0.0.0</code> تصبح واجهة برمجة التطبيقات — الخالية من المصادقة — متاحة من الشبكة، <strong>بما فيها محرّر قاعدة المعرفة</strong>، فيستطيع أي شخص تعديل القواعد. لذا شغّل الخادم عندئذ مع <code>FUZZYSCOUT_READ_ONLY=1</code>، أو اقصر <code>/editeur</code> على المسؤولين عبر بوابة.`
            ),
            kind: "warn",
          },
        ],
      },

      // ================================================================== explication
      {
        id: "explanation",
        title: T("Lire une explication (--explain)", "Reading an explanation (--explain)", "قراءة التفسير (--explain)"),
        blocks: [
          {
            p: T(
              `Chaque verdict est justifié. Voici la sortie de <code>fuzzyscout evaluate --position attaquant --player P036 --explain</code> (étapes « physique » et « profil » abrégées), produite par ${ex("src/fuzzyscout/interfaces/presenters.py::format_evaluation", "format_evaluation")} à partir des fonctions de ${ex("src/fuzzyengine/explanation.py")}.`,
              `Every verdict is justified. Here is the output of <code>fuzzyscout evaluate --position attaquant --player P036 --explain</code> (“physique” and “profil” stages shortened), produced by ${ex("src/fuzzyscout/interfaces/presenters.py::format_evaluation", "format_evaluation")} from the functions of ${ex("src/fuzzyengine/explanation.py")}.`,
              `كل حكم مُعلَّل. هذه مخرجات <code>fuzzyscout evaluate --position attaquant --player P036 --explain</code> (مع اختصار مرحلتي «physique» و«profil»)، تنتجها ${ex("src/fuzzyscout/interfaces/presenters.py::format_evaluation", "format_evaluation")} اعتمادًا على دوال ${ex("src/fuzzyengine/explanation.py")}.`
            ),
          },
          {
            code: "Rachid Haddad [P036] — Racing Sahara — attaquant, 20 ans\nPoste évalué : Attaquant de pointe (attaquant)\nAptitude : 81.8/100 (excellente)\nDétail : technique=80.6 (excellente) | physique=79.4 (excellente) | profil=82.1 (excellente) | aptitude=81.8 (excellente)\nPourquoi :\n  Étape « technique_attaquant »\n    buts_p90 = 0.95 -> faible=0.00, moyen=0.00, eleve=1.00\n    xg_p90 = 0.59 -> faible=0.00, moyen=0.30, eleve=0.16\n    tirs_cadres_pct = 53.3 -> faible=0.00, moyenne=0.00, bonne=0.57\n    passes_cles_p90 = 2.21 -> faible=0.00, moyen=0.74, eleve=0.00\n    - [T1] force=0.57 : SI buts_p90 EST eleve ET tirs_cadres_pct EST bonne ALORS technique EST excellente\n        (Buteur prolifique et adroit)\n    - [T2] force=0.43 : SI buts_p90 EST eleve ET tirs_cadres_pct N'EST PAS bonne ALORS technique EST bonne\n        (Efficace malgré une adresse perfectible)\n    => technique = 80.65 (excellente ; faible=0.00, moyenne=0.00, bonne=0.29, excellente=0.54)\n  Étape « physique_joueur_de_champ »\n    …\n  Étape « profil_commun »\n    …\n  Étape « aptitude_commune »\n    technique = 80.65 -> faible=0.00, moyenne=0.00, bonne=0.29, excellente=0.54\n    physique = 79.38 -> faible=0.00, moyenne=0.00, bonne=0.37, excellente=0.46\n    profil = 82.11 -> faible=0.00, moyenne=0.00, bonne=0.19, excellente=0.63\n    - [S1] force=0.54 : SI technique EST excellente ET physique N'EST PAS faible ET profil N'EST PAS faible ALORS aptitude EST excellente\n    - [S6] force=0.29 : SI technique EST bonne ET physique EST bonne ALORS aptitude EST bonne\n    - [S4] force=0.26 : SI technique EST bonne ET physique EST excellente ET profil N'EST PAS faible ALORS aptitude EST excellente\n    => aptitude = 81.85 (excellente ; faible=0.00, moyenne=0.00, bonne=0.21, excellente=0.62)",
            lang: "text",
            title: "evaluate --explain",
          },
          {
            list: [
              T(
                "<strong>En-tête</strong> : nom [id] — club — poste naturel, âge ; puis le poste évalué.",
                "<strong>Header</strong>: name [id] — club — natural position, age; then the evaluated position.",
                "<strong>الترويسة</strong>: الاسم [المعرّف] — النادي — المركز الأصلي والعمر؛ ثم المركز المُقيَّم."
              ),
              T(
                "<strong>Aptitude</strong> : note finale sur 100 et son libellé — le terme dans lequel la valeur nette a le plus fort degré.",
                "<strong>Aptitude</strong>: final score out of 100 and its label — the term in which the crisp value has the highest degree.",
                "<strong>درجة الملاءمة</strong>: النتيجة النهائية من 100 وتسميتها، أي الحدّ اللغوي الذي تبلغ فيه القيمة الحادّة أعلى درجة انتماء."
              ),
              T(
                "<strong>Détail</strong> : la sortie de chaque étape du pipeline (technique, physique, profil, puis l'agrégation).",
                "<strong>Détail</strong>: the output of every pipeline stage (technique, physique, profil, then the aggregation).",
                "<strong>Détail</strong>: مخرج كل مرحلة من خط المعالجة (technique وphysique وprofil ثم التجميع)."
              ),
              T(
                "<strong>Étape « … »</strong> : un bloc par système flou, dans l'ordre du pipeline.",
                "<strong>Étape « … »</strong>: one block per fuzzy system, in pipeline order.",
                "<strong>Étape « … »</strong>: كتلة لكل نظام ضبابي، بترتيب خط المعالجة."
              ),
              T(
                "<strong>Ligne d'entrée</strong> <code>buts_p90 = 0.95 -&gt; faible=0.00, moyen=0.00, eleve=1.00</code> : la valeur utilisée (ramenée dans l'univers si besoin) et son degré d'appartenance à chaque terme — la fuzzification.",
                "<strong>Input line</strong> <code>buts_p90 = 0.95 -&gt; faible=0.00, moyen=0.00, eleve=1.00</code>: the value used (clamped into the universe if needed) and its membership degree in every term — fuzzification.",
                "<strong>سطر المدخل</strong> <code>buts_p90 = 0.95 -&gt; faible=0.00, moyen=0.00, eleve=1.00</code>: القيمة المستعملة (بعد ردّها إلى مجال الخطاب عند الحاجة) ودرجة انتمائها إلى كل حدّ لغوي، أي التضبيب."
              ),
              T(
                "<strong>Ligne de règle</strong> <code>- [T1] force=0.57 : SI … ALORS …</code> : les règles déclenchées les plus fortes (3 au plus par étape), avec leur description entre parenthèses. Force = poids × vérité de l'antécédent ; avec les opérateurs de Zadeh, <code>ET</code> = min et <code>N'EST PAS</code> = 1 − degré (T1 : min(1.00, 0.57) = 0.57).",
                "<strong>Rule line</strong> <code>- [T1] force=0.57 : SI … ALORS …</code>: the strongest fired rules (at most 3 per stage), with their description in parentheses. Strength = weight × truth of the antecedent; with Zadeh operators, <code>ET</code> = min and <code>N'EST PAS</code> = 1 − degree (T1: min(1.00, 0.57) = 0.57).",
                "<strong>سطر القاعدة</strong> <code>- [T1] force=0.57 : SI … ALORS …</code>: أقوى القواعد المُفعَّلة (ثلاث على الأكثر لكل مرحلة) مع وصفها بين قوسين. قوة التفعيل = وزن القاعدة × صدق المقدَّم؛ ومع عوامل Zadeh يكون <code>ET</code> = الحد الأدنى و<code>N'EST PAS</code> = 1 − الدرجة (T1: min(1.00, 0.57) = 0.57)."
              ),
              T(
                "<strong>Conclusion</strong> <code>=&gt; technique = 80.65 (excellente ; …)</code> : valeur nette obtenue par défuzzification (centroïde), puis son degré dans chaque terme de sortie.",
                "<strong>Conclusion</strong> <code>=&gt; technique = 80.65 (excellente ; …)</code>: crisp value obtained by defuzzification (centroid), then its degree in every output term.",
                "<strong>الاستنتاج</strong> <code>=&gt; technique = 80.65 (excellente ; …)</code>: القيمة الحادّة الناتجة عن إزالة التضبيب (مركز الثقل)، ثم درجتها في كل حدّ لغوي للمخرج."
              ),
              T(
                "<strong>Étape suivante</strong> : les sorties précédentes deviennent des entrées (<code>technique = 80.65 -&gt; …</code>) — c'est le chaînage du pipeline.",
                "<strong>Next stage</strong>: previous outputs become inputs (<code>technique = 80.65 -&gt; …</code>) — this is pipeline chaining.",
                "<strong>المرحلة التالية</strong>: تصبح المخرجات السابقة مدخلات (<code>technique = 80.65 -&gt; …</code>)، وهذا هو التسلسل في خط المعالجة."
              ),
            ],
            ordered: true,
          },
          { h3: T("Explication de la commande Scout", "Commande Scout explanation", "تفسير commande Scout") },
          {
            code: "  Étape « commande_vitesse »\n    vitesse_max_kmh = 34.6 -> lente=0.00, moyenne=0.20, rapide=0.40\n    temps_30m_s = [4 ; 4.3] -> court=1.00, moyen=1.00, long=0.00\n    sprints_p90 = eleve -> faible=0.00, moyen=0.00, eleve=1.00\n    - [V1] force=0.40 : SI vitesse_max_kmh EST rapide ET temps_30m_s EST court ET sprints_p90 EST eleve ALORS vitesse EST fort\n    - [V4] force=0.40 : SI vitesse_max_kmh EST rapide ET temps_30m_s EST moyen ET sprints_p90 EST eleve ALORS vitesse EST fort\n    - [V10] force=0.20 : SI vitesse_max_kmh EST moyenne ET temps_30m_s EST court ET sprints_p90 EST eleve ALORS vitesse EST fort\n    => vitesse : fort=0.40\n  …\n  Étape « commande_niveau »\n    vitesse : faible=0.00, moyenne=0.00, fort=0.40 (conclusion de l'étape précédente)\n    acceleration : faible=0.00, moyenne=0.00, fort=0.30 (conclusion de l'étape précédente)\n    tacle : faible=0.00, moyenne=0.17, fort=0.40 (conclusion de l'étape précédente)\n    - [N1] force=0.30 : SI vitesse EST fort ET acceleration EST fort ET tacle EST fort ALORS niveau EST niveau_6\n    - [N2] force=0.17 : SI vitesse EST fort ET acceleration EST fort ET tacle EST moyenne ALORS niveau EST niveau_5\n    => niveau : niveau_5=0.17, niveau_6=0.30",
            lang: "text",
            title: "level --obs … --explain",
          },
          {
            list: [
              T(
                "Un intervalle s'affiche <code>[4 ; 4.3]</code> : chaque terme reçoit la meilleure appartenance atteinte dans l'intervalle (ici <code>court</code> et <code>moyen</code> valent tous deux 1).",
                "An interval is shown as <code>[4 ; 4.3]</code>: every term gets the best membership reached within the interval (here <code>court</code> and <code>moyen</code> are both 1).",
                "يُعرض المجال بالشكل <code>[4 ; 4.3]</code>: يأخذ كل حدّ لغوي أفضل درجة انتماء تتحقق داخل المجال (هنا <code>court</code> و<code>moyen</code> كلاهما 1)."
              ),
              T(
                "Une catégorie s'affiche par son terme (<code>sprints_p90 = eleve</code>) : ce terme vaut 1, les autres 0.",
                "A category is shown by its term (<code>sprints_p90 = eleve</code>): that term is 1, the others 0.",
                "تُعرض الفئة بحدّها اللغوي (<code>sprints_p90 = eleve</code>): قيمة هذا الحدّ 1 وقيمة غيره 0."
              ),
              T(
                "<code>=&gt; vitesse : fort=0.40</code> est une <em>conclusion floue</em> : le degré auquel les règles ont conclu chaque terme, transmis tel quel (« conclusion de l'étape précédente ») à l'étape finale, sans défuzzification intermédiaire.",
                "<code>=&gt; vitesse : fort=0.40</code> is a <em>fuzzy conclusion</em>: the degree to which the rules concluded each term, handed over as is (“conclusion de l'étape précédente”) to the final stage, with no intermediate defuzzification.",
                "<code>=&gt; vitesse : fort=0.40</code> <em>استنتاج ضبابي</em>: الدرجة التي استنتجت بها القواعد كل حدّ لغوي، وتُنقل كما هي («conclusion de l'étape précédente») إلى المرحلة الأخيرة دون إزالة تضبيب وسيطة."
              ),
            ],
          },
          {
            callout: T(
              `Le JSON (<code>--json</code> avec <code>--explain</code>, ou <code>"trace": true</code> dans l'API) contient davantage de règles déclenchées — les 5 plus fortes par étape (toutes pour la commande Scout), le total étant dans <code>nb_regles_declenchees</code> — avec, pour chacune, son poids et le degré de chaque atome, ainsi que la forme agrégée de chaque sortie et la valeur qu'en extrait le défuzzifieur (<code>explications_sorties</code>, voir <a href="#/usage/api-trace">La trace</a>). L'interface web dessine ces mêmes données sur la fiche joueur (voir <a href="#/usage/web-explain">Lire l'explication d'une note</a>).`,
              `The JSON (<code>--json</code> with <code>--explain</code>, or <code>"trace": true</code> in the API) contains more fired rules — the 5 strongest per stage (all of them for the commande Scout), the total being in <code>nb_regles_declenchees</code> — with, for each, its weight and the degree of every atom, plus the aggregated shape of every output and the value the defuzzifier extracts from it (<code>explications_sorties</code>, see <a href="#/usage/api-trace">The trace</a>). The web interface draws these very data on the player sheet (see <a href="#/usage/web-explain">Reading a score's explanation</a>).`,
              `يحتوي JSON (<code>--json</code> مع <code>--explain</code>، أو <code>"trace": true</code> في واجهة برمجة التطبيقات) على عدد أكبر من القواعد المُفعَّلة — أقوى خمس قواعد في كل مرحلة (وكلها في commande Scout)، والعدد الإجمالي في <code>nb_regles_declenchees</code> — مع وزن كل قاعدة ودرجة كل ذرّة فيها، وكذلك الشكل المجمَّع لكل مخرج والقيمة التي تستخرجها منه إزالة التضبيب (<code>explications_sorties</code>، انظر <a href="#/usage/api-trace">الأثر</a>). وترسم واجهة الويب هذه البيانات نفسها في بطاقة اللاعب (انظر <a href="#/usage/web-explain">قراءة تفسير درجة</a>).`
            ),
            kind: "tip",
          },
        ],
      },

      // ================================================================== API
      {
        id: "api",
        title: T("L'API HTTP", "The HTTP API", "واجهة برمجة التطبيقات HTTP"),
        blocks: [
          {
            p: T(
              `Application FastAPI définie dans ${ex("src/fuzzyscout/interfaces/api/app.py")} (schémas pydantic dans ${ex("src/fuzzyscout/interfaces/api/schemas.py")}). Démarrage : <code>fuzzyscout serve</code> (ou <code>scout</code>), puis <code>http://127.0.0.1:8000</code>. Les handlers sont synchrones et tournent dans le pool de threads : l'inférence ne bloque jamais la boucle d'événements. Les routes d'évaluation sont sans état : plusieurs réplicas peuvent tourner derrière un équilibreur. Seul l'éditeur (<code>/editeur…</code>) écrit dans le répertoire des bases ; il ne rafraîchit que les caches du processus qui a reçu la modification — avec plusieurs réplicas, passez-les en lecture seule et éditez sur une instance dédiée, puis redémarrez les autres.`,
              `FastAPI application defined in ${ex("src/fuzzyscout/interfaces/api/app.py")} (pydantic schemas in ${ex("src/fuzzyscout/interfaces/api/schemas.py")}). Start: <code>fuzzyscout serve</code> (or <code>scout</code>), then <code>http://127.0.0.1:8000</code>. Handlers are synchronous and run in the thread pool: inference never blocks the event loop. The evaluation routes are stateless: several replicas can run behind a load balancer. Only the editor (<code>/editeur…</code>) writes to the knowledge directory; it only refreshes the caches of the process that received the change — with several replicas, make them read-only and edit on a dedicated instance, then restart the others.`,
              `تطبيق FastAPI معرَّف في ${ex("src/fuzzyscout/interfaces/api/app.py")} (مخططات pydantic في ${ex("src/fuzzyscout/interfaces/api/schemas.py")}). التشغيل: <code>fuzzyscout serve</code> (أو <code>scout</code>)، ثم <code>http://127.0.0.1:8000</code>. المعالجات متزامنة وتعمل في مجمّع الخيوط، فلا يعطّل الاستدلال حلقة الأحداث أبدًا. ومسارات التقييم عديمة الحالة، فيمكن تشغيل عدة نسخ خلف موزّع أحمال. أما المحرّر (<code>/editeur…</code>) فهو وحده الذي يكتب في مجلد القواعد، ولا يحدّث إلا ذاكرة التخزين المؤقت للعملية التي تلقّت التعديل؛ فإن كانت هناك عدة نسخ فاجعلها للقراءة فقط وعدّل على نسخة مخصّصة، ثم أعد تشغيل النسخ الأخرى.`
            ),
          },
          {
            table: {
              head: [T("Adresse", "URL", "العنوان"), T("Contenu", "Contents", "المحتوى")],
              rows: [
                ["<code>/docs</code>", T("Swagger UI : toutes les routes, schémas et exemples ; bouton <em>Try it out</em> pour envoyer des requêtes.", "Swagger UI: every route, schema and example; <em>Try it out</em> button to send requests.", "Swagger UI: كل المسارات والمخططات والأمثلة، مع الزر <em>Try it out</em> لإرسال الطلبات.")],
                ["<code>/redoc</code>", T("La même documentation, présentée par ReDoc.", "The same documentation, rendered by ReDoc.", "التوثيق نفسه بعرض ReDoc.")],
                ["<code>/openapi.json</code>", T("Schéma OpenAPI (génération de clients).", "OpenAPI schema (client generation).", "مخطط OpenAPI (لتوليد العملاء).")],
                ["<code>/</code>", T("Interface web (<code>index.html</code>).", "Web interface (<code>index.html</code>).", "واجهة الويب (<code>index.html</code>).")],
                ["<code>/ui/…</code>", T("Fichiers statiques de l'interface (<code>app.js</code>, <code>app.css</code>, pour l'éditeur <code>editor.js</code>, <code>editor.css</code>, et pour les explications <code>explain.js</code>, <code>explain.css</code>).", "Static files of the interface (<code>app.js</code>, <code>app.css</code>, for the editor <code>editor.js</code>, <code>editor.css</code>, and for the explanations <code>explain.js</code>, <code>explain.css</code>).", "الملفات الثابتة للواجهة (<code>app.js</code> و<code>app.css</code>، وللمحرّر <code>editor.js</code> و<code>editor.css</code>، وللشروح <code>explain.js</code> و<code>explain.css</code>).")],
              ],
            },
          },
          { h3: T("Erreurs", "Errors", "الأخطاء") },
          {
            p: T(
              `Toute erreur est renvoyée en JSON <code>{"detail": "…"}</code> avec un message en français. Les erreurs de validation de pydantic gardent le format standard de FastAPI : <code>detail</code> est alors une liste.`,
              `Every error is returned as JSON <code>{"detail": "…"}</code> with a French message. pydantic validation errors keep FastAPI's standard format: <code>detail</code> is then a list.`,
              `يُعاد كل خطأ بصيغة JSON <code>{"detail": "…"}</code> مع رسالة بالفرنسية. أما أخطاء التحقق في pydantic فتحتفظ بصيغة FastAPI القياسية، فيكون <code>detail</code> عندئذ قائمة.`
            ),
          },
          {
            table: {
              head: [T("Code", "Code", "الرمز"), T("Quand", "When", "متى")],
              rows: [
                ["<code>200</code>", T("Succès.", "Success.", "نجاح.")],
                ["<code>404</code>", T("Joueur ou poste inconnu ; système de commande Scout absent (pas de dossier <code>commande/</code>) ; fichier de connaissances inconnu (éditeur).", "Unknown player or position; commande Scout system missing (no <code>commande/</code> folder); unknown knowledge file (editor).", "لاعب أو مركز غير معروف؛ أو غياب نظام commande Scout (لا يوجد المجلد <code>commande/</code>)؛ أو ملف معرفة غير معروف (المحرّر).")],
                ["<code>403</code>", T("Éditeur en lecture seule (<code>FUZZYSCOUT_READ_ONLY</code>) : toute écriture est refusée.", "Editor in read-only mode (<code>FUZZYSCOUT_READ_ONLY</code>): every write is refused.", "المحرّر في وضع القراءة فقط (<code>FUZZYSCOUT_READ_ONLY</code>): يُرفض كل تعديل.")],
                ["<code>422</code>", T("Statistiques ou mesures manquantes ; observation inutilisable (catégorie inconnue, intervalle inversé, valeur non numérique) ; invariant du domaine (nom vide…) ; validation pydantic (chaîne vide, <code>NaN</code>/<code>inf</code>, <code>limit</code> &lt; 1, type erroné) ; modification refusée par l'éditeur (TOML ou connaissance invalide, fichier utilisé ou indispensable, code de poste invalide ou déjà pris).", "Missing statistics or measures; unusable observation (unknown category, inverted interval, non-numeric value); domain invariant (blank name…); pydantic validation (empty string, <code>NaN</code>/<code>inf</code>, <code>limit</code> &lt; 1, wrong type); change refused by the editor (invalid TOML or knowledge, file in use or essential, invalid or taken position code).", "إحصاءات أو قياسات ناقصة؛ أو ملاحظة غير صالحة (فئة غير معروفة، مجال معكوس، قيمة غير عددية)؛ أو خرق لثابت من ثوابت المجال (اسم فارغ…)؛ أو فشل تحقق pydantic (سلسلة فارغة، <code>NaN</code>/<code>inf</code>، <code>limit</code> &lt; 1، نوع خاطئ)؛ أو تعديل رفضه المحرّر (TOML أو معرفة غير صالحة، أو ملف مستعمل أو لا غنى عنه، أو رمز مركز غير صالح أو مستعمل).")],
                ["<code>500</code>", T("Problème côté serveur : fichier de joueurs ou d'observations invalide (avec le diagnostic), « Erreur du moteur flou : … », ou répertoire des bases non modifiable lors d'un enregistrement.", "Server-side problem: invalid players or observations file (with the diagnosis), “Erreur du moteur flou : …”, or a knowledge directory that cannot be written when saving.", "مشكلة في الخادم: ملف لاعبين أو ملاحظات غير صالح (مع التشخيص)، أو «Erreur du moteur flou : …»، أو تعذّر الكتابة في مجلد القواعد عند الحفظ.")],
                ["<code>400</code>", T("Chemin de fichier invalide pour l'éditeur (hors du répertoire, <code>..</code>, absolu, autre chose qu'un <code>.toml</code>) ; toute autre erreur métier.", "Invalid file path for the editor (outside the directory, <code>..</code>, absolute, anything but a <code>.toml</code>); any other domain error.", "مسار ملف غير صالح للمحرّر (خارج المجلد، أو يحتوي <code>..</code>، أو مطلق، أو ليس ملف <code>.toml</code>)؛ وأي خطأ آخر في المجال.")],
              ],
            },
          },
          {
            code: '{"detail": "Joueur inconnu : \'P999\'."}\n\n{"detail": [{"type": "greater_than_equal", "loc": ["body", "limit"],\n             "msg": "Input should be greater than or equal to 1",\n             "input": 0, "ctx": {"ge": 1}}]}',
            lang: "json",
            title: T("Erreur métier (404) et erreur de validation (422)", "Domain error (404) and validation error (422)", "خطأ في المجال (404) وخطأ في التحقق (422)"),
          },
        ],
      },

      // ------------------------------------------------------------------ routes : référentiel et évaluation
      {
        id: "api-endpoints",
        title: T("Routes : référentiel et évaluation", "Routes: reference data and evaluation", "المسارات: البيانات المرجعية والتقييم"),
        blocks: [
          {
            endpoint: {
              method: "GET",
              path: "/health",
              desc: T("Sonde de santé (utilisée par les lanceurs et le HEALTHCHECK Docker).", "Health probe (used by the launchers and the Docker HEALTHCHECK).", "فحص السلامة (تستعمله المُشغِّلات وHEALTHCHECK في Docker)."),
              response: `{"status": "ok", "version": "0.1.0"}`,
              codes: "200",
            },
          },
          {
            endpoint: {
              method: "GET",
              path: "/positions",
              desc: T("Postes évaluables : code, libellé, description, fichiers d'étapes.", "Positions that can be evaluated: code, label, description, stage files.", "المراكز القابلة للتقييم: الرمز والتسمية والوصف وملفات المراحل."),
              response: `[{"code": "gardien", "libelle": "Gardien de but",
  "description": "Arrêts, buts encaissés, jeu au pied, envergure et domination aérienne.",
  "etapes": ["technique/gardien.toml", "physique/gardien.toml",
             "profil/commun.toml", "aptitude/commun.toml"]},
 "…"]`,
              codes: "200",
            },
          },
          {
            endpoint: {
              method: "GET",
              path: "/players",
              desc: T("Tous les joueurs du référentiel ; <code>attributs</code> ne contient que les statistiques mesurées.", "Every player of the reference data; <code>attributs</code> only holds the measured statistics.", "كل لاعبي البيانات المرجعية؛ ولا يحتوي <code>attributs</code> إلا على الإحصاءات المقيسة."),
              response: `[{"id": "P001", "nom": "Jonas Tazi", "club": "FC Atlas", "nationalite": "SN",
  "poste": "gardien",
  "attributs": {"age": 30.0, "taille_cm": 186.0, "minutes_jouees": 2718.0,
                "blessures_jours": 41.0, "contrat_mois_restants": 34.0,
                "valeur_marche_meur": 15.1, "precision_passes_pct": 82.7,
                "arrets_pct": 77.5, "buts_encaisses_p90": 0.79,
                "sorties_aeriennes_p90": 1.69}},
 "…"]`,
              codes: "200",
            },
          },
          {
            endpoint: {
              method: "GET",
              path: "/players/{player_id}",
              desc: T("Un joueur.", "One player.", "لاعب واحد."),
              response: `{"id": "P036", "nom": "Rachid Haddad", "club": "Racing Sahara",
 "nationalite": "EG", "poste": "attaquant",
 "attributs": {"age": 20.0, "taille_cm": 188.0, "minutes_jouees": 2686.0,
               "buts_p90": 0.95, "xg_p90": 0.59, "tirs_cadres_pct": 53.3,
               "…": "…"}}`,
              codes: "200 · 404",
            },
          },
          {
            endpoint: {
              method: "GET",
              path: "/knowledge",
              desc: T("Résumé validé des bases par poste : entrées requises, nombre de règles, étapes. Pratique pour vérifier à chaud les bases chargées.", "Validated summary of the bases per position: required inputs, rule count, stages. Handy to check the loaded bases live.", "ملخص القواعد بعد التحقق لكل مركز: المدخلات المطلوبة وعدد القواعد والمراحل. مفيد للتحقق مباشرة من القواعد المحمَّلة."),
              response: `[{"poste": "gardien",
  "entrees_requises": ["arrets_pct", "buts_encaisses_p90", "precision_passes_pct",
                       "taille_cm", "sorties_aeriennes_p90", "age",
                       "minutes_jouees", "blessures_jours"],
  "nb_regles": 47,
  "etapes": [{"nom": "technique_gardien",
              "entrees": ["arrets_pct", "buts_encaisses_p90", "precision_passes_pct"],
              "sorties": ["technique"], "regles": 11},
             "…"]},
 "…"]`,
              codes: "200 · 500",
            },
          },
          {
            endpoint: {
              method: "GET",
              path: "/knowledge/{position}",
              desc: T("Règles complètes d'un poste, étape par étape : texte, description, poids.", "Full rules of a position, stage by stage: text, description, weight.", "القواعد الكاملة لمركز، مرحلةً مرحلة: النص والوصف والوزن."),
              response: `{"poste": {"code": "attaquant", "libelle": "Attaquant de pointe", "…": "…"},
 "entrees_requises": ["buts_p90", "xg_p90", "tirs_cadres_pct", "…"],
 "etapes": [{"nom": "technique_attaquant",
             "description": "Score technique d'un attaquant de pointe",
             "entrees": ["buts_p90", "xg_p90", "tirs_cadres_pct", "passes_cles_p90"],
             "sorties": ["technique"],
             "regles": [{"id": "T1",
                         "regle": "SI buts_p90 EST eleve ET tirs_cadres_pct EST bonne ALORS technique EST excellente",
                         "description": "Buteur prolifique et adroit", "poids": 1.0},
                        "…"]},
            "…"]}`,
              codes: "200 · 404",
            },
          },
          {
            endpoint: {
              method: "GET",
              path: "/variables",
              desc: T("Variables linguistiques utilisées par les postes : univers, unité, et pour chaque terme sa forme (texte, <code>type</code> et <code>parametres</code> dans l'ordre du TOML) et sa courbe échantillonnée.", "Linguistic variables used by the positions: universe, unit and, for every term, its shape (text, <code>type</code> and <code>parametres</code> in TOML order) and sampled curve.", "المتغيرات اللغوية المستعملة في المراكز: مجال الخطاب والوحدة، ولكل حدّ لغوي شكله (نصًّا، و<code>type</code>، و<code>parametres</code> بترتيب ملف TOML) ومنحناه المُعايَن."),
              response: `[{"nom": "arrets_pct", "description": "Taux d'arrêts", "unite": "%",
  "univers": [50.0, 90.0],
  "termes": [{"label": "faible", "forme": "ramp_down(64, 69)",
              "type": "ramp_down", "parametres": [64.0, 69.0],
              "points": [[50.0, 1.0], [50.5, 1.0], "…", [69.0, 0.0], "…"]},
             "…"]},
 "…"]`,
              codes: "200",
            },
          },
          {
            endpoint: {
              method: "POST",
              path: "/evaluations",
              desc: T("Évaluer un joueur du référentiel pour un poste. Avec <code>\"trace\": true</code>, <code>etapes</code> détaille tout le raisonnement.", "Evaluate a reference player for a position. With <code>\"trace\": true</code>, <code>etapes</code> details the whole reasoning.", "تقييم لاعب من البيانات المرجعية لمركز معيّن. ومع <code>\"trace\": true</code> يفصّل الحقل <code>etapes</code> الاستدلال كله."),
              body: `{"position": "attaquant", "player_id": "P036", "trace": false}`,
              response: `{"joueur": {"id": "P036", "nom": "Rachid Haddad", "club": "Racing Sahara",
            "nationalite": "EG", "poste": "attaquant", "attributs": {"…": "…"}},
 "poste": "attaquant",
 "aptitude": 81.8475, "aptitude_label": "excellente",
 "scores": {"technique": 80.6457, "physique": 79.3769, "profil": 82.1135, "aptitude": 81.8475},
 "labels": {"technique": "excellente", "physique": "excellente",
            "profil": "excellente", "aptitude": "excellente"},
 "avertissements": [],
 "etapes": null}`,
              codes: "200 · 404 · 422",
            },
          },
          {
            endpoint: {
              method: "POST",
              path: "/evaluations/ad-hoc",
              desc: T("Évaluer un candidat transitoire décrit par ses statistiques (analyse « et si »).", "Evaluate a transient candidate described by their statistics (“what if” analysis).", "تقييم مرشح عابر تصفه إحصاءاته (تحليل «ماذا لو»)."),
              body: `{"position": "attaquant", "name": "Candidat test",
 "attributes": {"buts_p90": 0.62, "xg_p90": 0.55, "tirs_cadres_pct": 49,
                "passes_cles_p90": 1.4, "vitesse_max_kmh": 34.6,
                "distance_km_p90": 10.4, "duels_aeriens_pct": 52, "taille_cm": 184,
                "age": 24, "minutes_jouees": 2600, "blessures_jours": 10}}`,
              response: `{"joueur": {"id": "adhoc", "nom": "Candidat test", "club": "", "nationalite": "",
            "poste": "", "attributs": {"buts_p90": 0.62, "…": "…"}},
 "poste": "attaquant",
 "aptitude": 73.0291, "aptitude_label": "bonne",
 "scores": {"technique": 67.7465, "physique": 61.2943, "profil": 79.9906, "aptitude": 73.0291},
 "labels": {"technique": "bonne", "physique": "moyenne",
            "profil": "excellente", "aptitude": "bonne"},
 "avertissements": [], "etapes": null}`,
              codes: "200 · 404 · 422",
            },
          },
          {
            endpoint: {
              method: "POST",
              path: "/rankings",
              desc: T("Classer les joueurs pour un poste avec filtres nets ; renvoie aussi les exclus et leur raison.", "Rank the players for a position with crisp filters; also returns the excluded players and why.", "ترتيب اللاعبين لمركز معيّن مع عوامل تصفية حادّة؛ ويعيد أيضًا المستبعدين وسبب استبعادهم."),
              body: `{"position": "attaquant", "limit": 3, "max_age": 26, "min_minutes": 900}`,
              response: `{"poste": {"code": "attaquant", "libelle": "Attaquant de pointe", "…": "…"},
 "filtres": ["âge ≤ 26", "minutes ≥ 900"],
 "candidats": 50, "classes": 3,
 "classement": [{"rang": 1,
                 "joueur": {"id": "P040", "nom": "Walid Hajji", "…": "…"},
                 "poste": "attaquant", "aptitude": 83.223, "aptitude_label": "excellente",
                 "scores": {"technique": 81.56, "physique": 59.7793,
                            "profil": 87.5815, "aptitude": 83.223},
                 "labels": {"…": "…"}, "avertissements": [], "etapes": null},
                "…"],
 "exclus": [{"id": "P001", "nom": "Jonas Tazi", "raison": "âge 30 > 26"}, "…"]}`,
              codes: "200 · 404 · 422",
            },
          },
          { h3: T("Champs des corps de requête", "Request body fields", "حقول أجسام الطلبات") },
          {
            table: {
              head: [T("Route", "Route", "المسار"), FIELD, TYPE, DEF],
              rows: [
                ["<code>POST /evaluations</code>", "<code>position</code>", T("texte, obligatoire, non vide", "string, required, non-empty", "نص، إلزامي، غير فارغ"), NONE],
                ["", "<code>player_id</code>", T("texte, obligatoire, non vide", "string, required, non-empty", "نص، إلزامي، غير فارغ"), NONE],
                ["", "<code>trace</code>", T("booléen", "boolean", "منطقي"), "<code>false</code>"],
                ["<code>POST /evaluations/ad-hoc</code>", "<code>position</code>", T("texte, obligatoire", "string, required", "نص، إلزامي"), NONE],
                ["", "<code>attributes</code>", T("objet <code>{statistique: nombre}</code>, obligatoire", "object <code>{statistic: number}</code>, required", "كائن <code>{إحصائية: عدد}</code>، إلزامي"), NONE],
                ["", "<code>name</code>", T("texte non vide", "non-empty string", "نص غير فارغ"), "<code>\"Candidat ad hoc\"</code>"],
                ["", "<code>trace</code>", T("booléen", "boolean", "منطقي"), "<code>false</code>"],
                ["<code>POST /rankings</code>", "<code>position</code>", T("texte, obligatoire", "string, required", "نص، إلزامي"), NONE],
                ["", "<code>limit</code>", T("entier ≥ 1 ou <code>null</code>", "integer ≥ 1 or <code>null</code>", "عدد صحيح ≥ 1 أو <code>null</code>"), "<code>null</code>"],
                ["", "<code>max_age</code>, <code>max_market_value</code>, <code>min_minutes</code>", T("nombre ou <code>null</code>", "number or <code>null</code>", "عدد أو <code>null</code>"), "<code>null</code>"],
                ["", "<code>natural_position_only</code>", T("booléen", "boolean", "منطقي"), "<code>false</code>"],
                ["", "<code>nationality</code>", T("texte ou <code>null</code>", "string or <code>null</code>", "نص أو <code>null</code>"), "<code>null</code>"],
                ["", "<code>trace</code>", T("booléen", "boolean", "منطقي"), "<code>false</code>"],
              ],
            },
          },
          {
            p: T(
              "Les chaînes sont débarrassées des espaces en bordure ; <code>NaN</code> et <code>inf</code> sont refusés partout (422). Les notes renvoyées (<code>aptitude</code>, <code>scores</code>) sont arrondies à <strong>4 décimales</strong> : un client ne les arrondit qu'une fois pour l'affichage (81,8475 → « 81,8 », comme la CLI), sans le double arrondi qui donnait autrefois « 81,9 ».",
              "Strings are stripped of surrounding whitespace; <code>NaN</code> and <code>inf</code> are rejected everywhere (422). The returned scores (<code>aptitude</code>, <code>scores</code>) are rounded to <strong>4 decimals</strong>: a client rounds them only once for display (81.8475 → “81.8”, like the CLI), without the double rounding that used to give “81.9”.",
              "تُزال المسافات المحيطة بالسلاسل النصية، وتُرفض <code>NaN</code> و<code>inf</code> في كل مكان (422). وتُقرَّب الدرجات المُعادة (<code>aptitude</code> و<code>scores</code>) إلى <strong>4 منازل عشرية</strong>، فلا يقرّبها العميل إلا مرة واحدة عند العرض (81.8475 ← «81.8» كما في سطر الأوامر)، دون التقريب المزدوج الذي كان يعطي «81.9» سابقًا."
            ),
          },
        ],
      },

      // ------------------------------------------------------------------ routes : commande Scout
      {
        id: "api-commande",
        title: T("Routes : commande Scout", "Routes: commande Scout", "المسارات: commande Scout"),
        blocks: [
          {
            p: T(
              `Quatre routes exposent le système de commande Scout. Toutes répondent 404 (« Le système de commande Scout n'est pas disponible… ») si le répertoire des bases ne contient pas de dossier <code>commande/</code>.`,
              `Four routes expose the commande Scout system. All of them answer 404 (“Le système de commande Scout n'est pas disponible…”) if the knowledge directory has no <code>commande/</code> folder.`,
              `تعرض أربعة مسارات نظام commande Scout، وكلها تجيب بالرمز 404 («Le système de commande Scout n'est pas disponible…») إذا خلا مجلد القواعد من المجلد <code>commande/</code>.`
            ),
          },
          {
            endpoint: {
              method: "GET",
              path: "/commande",
              desc: T("Le système : chaînage, nombre de niveaux, variables déduites, entrées requises, étapes avec leurs règles lisibles, variables linguistiques (courbes échantillonnées).", "The system: chaining, number of levels, deduced variables, required inputs, stages with their readable rules, linguistic variables (sampled curves).", "النظام: نوع التسلسل وعدد المستويات والمتغيرات المستنتَجة والمدخلات المطلوبة والمراحل بقواعدها المقروءة والمتغيرات اللغوية (منحنيات مُعايَنة)."),
              response: `{"code": "commande_scout", "libelle": "Système de commande Scout",
 "chainage": "fuzzy", "niveaux": 6, "sortie": "niveau",
 "variables_deduites": ["vitesse", "acceleration", "tacle"],
 "entrees_requises": ["vitesse_max_kmh", "temps_30m_s", "sprints_p90",
                      "vitesse_changement_ms2", "distance_deplacement_m",
                      "temps_reaction_s", "tacles_p90", "tacles_reussis_pct",
                      "fautes_p90"],
 "etapes": [{"nom": "commande_vitesse",
             "description": "Vitesse du joueur déduite de trois mesures",
             "entrees": ["vitesse_max_kmh", "temps_30m_s", "sprints_p90"],
             "sorties": ["vitesse"],
             "regles": [{"id": "V1",
                         "regle": "SI vitesse_max_kmh EST rapide ET temps_30m_s EST court ET sprints_p90 EST eleve ALORS vitesse EST fort",
                         "description": "", "poids": 1.0}, "…"]},
            "…"],
 "variables": ["…"]}`,
              codes: "200 · 404",
            },
          },
          {
            endpoint: {
              method: "POST",
              path: "/commande/evaluations",
              desc: T("Cas 1 : un joueur décrit par ses observations, précises ou floues. <code>trace</code> vaut <strong>true</strong> par défaut sur cette route.", "Case 1: a player described by their observations, precise or fuzzy. <code>trace</code> defaults to <strong>true</strong> on this route.", "الحالة 1: لاعب تصفه ملاحظاته الدقيقة أو الضبابية. وقيمة <code>trace</code> الافتراضية في هذا المسار هي <strong>true</strong>."),
              body: `{"name": "Joueur observé",
 "observations": {"vitesse_max_kmh": 34.6, "temps_30m_s": "4.0..4.3",
                  "sprints_p90": "eleve", "vitesse_changement_ms2": [4.5, 5.5],
                  "distance_deplacement_m": 10.8, "temps_reaction_s": "court",
                  "tacles_p90": 2.9, "tacles_reussis_pct": {"min": 68, "max": 76},
                  "fautes_p90": 1.1},
 "trace": false}`,
              response: `{"joueur": {"id": "adhoc", "nom": "Joueur observé", "club": "",
            "nationalite": "", "poste": ""},
 "niveau": 6, "niveau_valeur": 5.65,
 "variables": {"vitesse": {"valeur": 79.9, "label": "fort",
                           "degres": {"faible": 0.0, "moyenne": 0.0, "fort": 0.4}},
               "acceleration": {"valeur": 79.4, "label": "fort",
                                "degres": {"faible": 0.0, "moyenne": 0.0, "fort": 0.3}},
               "tacle": {"valeur": 70.9, "label": "fort",
                         "degres": {"faible": 0.0, "moyenne": 0.1667, "fort": 0.4}}},
 "degres_niveau": {"niveau_1": 0.0, "niveau_2": 0.0, "niveau_3": 0.0,
                   "niveau_4": 0.0, "niveau_5": 0.1667, "niveau_6": 0.3},
 "observations": {"temps_30m_s": {"type": "intervalle", "texte": "[4 ; 4.3]",
                                  "valeur": null, "min": 4.0, "max": 4.3,
                                  "terme": null, "degres": null},
                  "sprints_p90": {"type": "categorie", "texte": "eleve",
                                  "valeur": null, "min": null, "max": null,
                                  "terme": "eleve", "degres": null},
                  "…": "…"},
 "avertissements": [], "etapes": null}`,
              codes: "200 · 404 · 422",
            },
          },
          {
            endpoint: {
              method: "GET",
              path: "/commande/joueurs/{player_id}",
              desc: T("Cas 1 : un joueur du jeu de données (statistiques + observations), toujours avec le raisonnement complet (<code>etapes</code>).", "Case 1: a dataset player (statistics + observations), always with the full reasoning (<code>etapes</code>).", "الحالة 1: لاعب من مجموعة البيانات (الإحصاءات + الملاحظات)، مع الاستدلال الكامل دائمًا (<code>etapes</code>)."),
              response: `{"joueur": {"id": "P036", "nom": "Rachid Haddad", "club": "Racing Sahara",
            "nationalite": "EG", "poste": "attaquant"},
 "niveau": 6, "niveau_valeur": 5.57,
 "variables": {"vitesse": {"valeur": 66.6, "label": "fort",
                           "degres": {"faible": 0.0, "moyenne": 0.25, "fort": 0.3333}},
               "acceleration": {"valeur": 81.1, "label": "fort",
                                "degres": {"faible": 0.0, "moyenne": 0.0, "fort": 0.6}},
               "tacle": {"valeur": 81.8, "label": "fort",
                         "degres": {"faible": 0.0, "moyenne": 0.0, "fort": 0.75}}},
 "degres_niveau": {"niveau_1": 0.0, "niveau_2": 0.0, "niveau_3": 0.0,
                   "niveau_4": 0.0, "niveau_5": 0.25, "niveau_6": 0.3333},
 "observations": {"vitesse_max_kmh": {"type": "valeur", "texte": "34.5",
                                      "valeur": 34.5, "min": null, "max": null,
                                      "terme": null, "degres": null},
                  "…": "…"},
 "avertissements": [],
 "etapes": [{"systeme": "commande_vitesse", "…": "…"}, "…"]}`,
              codes: "200 · 404 · 422",
            },
          },
          {
            endpoint: {
              method: "POST",
              path: "/commande/classements",
              desc: T("Cas 2 : les joueurs d'un poste classés par niveau (valeur défuzzifiée décroissante), et ceux qui n'ont pas pu être évalués avec la raison. <code>position</code> absent, <code>null</code> ou vide : tous les joueurs.", "Case 2: a position's players ranked by level (decreasing defuzzified value), and those that could not be evaluated with the reason. <code>position</code> missing, <code>null</code> or empty: every player.", "الحالة 2: لاعبو مركز مرتَّبون حسب المستوى (القيمة بعد إزالة التضبيب تنازليًا)، ومن تعذّر تقييمهم مع السبب. وإذا غاب <code>position</code> أو كان <code>null</code> أو فارغًا: كل اللاعبين."),
              body: `{"position": "attaquant", "limit": 2}`,
              response: `{"poste": {"code": "attaquant", "libelle": "Attaquant de pointe", "…": "…"},
 "candidats": 9, "classes": 2,
 "classement": [{"rang": 1,
                 "joueur": {"id": "P036", "nom": "Rachid Haddad", "…": "…"},
                 "niveau": 6, "niveau_valeur": 5.57, "variables": {"…": "…"},
                 "degres_niveau": {"…": "…"}, "observations": {"…": "…"},
                 "avertissements": [], "etapes": null},
                {"rang": 2,
                 "joueur": {"id": "P038", "nom": "Hamza Ndiaye", "…": "…"},
                 "niveau": 4, "niveau_valeur": 3.68, "…": "…"}],
 "exclus": []}`,
              codes: "200 · 404 · 422",
            },
          },
          { h3: T("Champs et formats d'observation", "Fields and observation formats", "الحقول وصيغ الملاحظات") },
          {
            table: {
              head: [T("Route", "Route", "المسار"), FIELD, TYPE, DEF],
              rows: [
                ["<code>POST /commande/evaluations</code>", "<code>observations</code>", T("objet <code>{mesure: observation}</code>, obligatoire", "object <code>{measure: observation}</code>, required", "كائن <code>{قياس: ملاحظة}</code>، إلزامي"), NONE],
                ["", "<code>name</code>", T("texte non vide", "non-empty string", "نص غير فارغ"), "<code>\"Joueur observé\"</code>"],
                ["", "<code>trace</code>", T("booléen", "boolean", "منطقي"), "<code>true</code>"],
                ["<code>POST /commande/classements</code>", "<code>position</code>", T("texte ou <code>null</code> (vide = tous)", "string or <code>null</code> (empty = all)", "نص أو <code>null</code> (الفارغ = الكل)"), "<code>null</code>"],
                ["", "<code>limit</code>", T("entier ≥ 1 ou <code>null</code>", "integer ≥ 1 or <code>null</code>", "عدد صحيح ≥ 1 أو <code>null</code>"), "<code>null</code>"],
              ],
            },
          },
          {
            table: {
              head: [T("Observation JSON", "JSON observation", "الملاحظة بصيغة JSON"), T("Exemple", "Example", "مثال"), T("Lue comme", "Read as", "تُقرأ على أنها")],
              rows: [
                [T("nombre", "number", "عدد"), "<code>34.6</code>", T("valeur précise", "precise value", "قيمة دقيقة")],
                [T("texte numérique", "numeric string", "نص عددي"), "<code>\"34,6\"</code>", T("valeur précise", "precise value", "قيمة دقيقة")],
                [T("texte intervalle", "interval string", "نص مجال"), "<code>\"4.0..4.3\"</code>, <code>\"[4.0 ; 4.3]\"</code>", T("intervalle", "interval", "مجال")],
                [T("paire", "pair", "زوج"), "<code>[4.5, 5.5]</code>", T("intervalle", "interval", "مجال")],
                [T("objet min/max", "min/max object", "كائن min/max"), "<code>{\"min\": 68, \"max\": 76}</code>", T("intervalle", "interval", "مجال")],
                [T("texte", "string", "نص"), "<code>\"court\"</code>", T("catégorie (terme de la variable)", "category (term of the variable)", "فئة (حدّ لغوي للمتغير)")],
                [T("objet de degrés", "degrees object", "كائن درجات"), "<code>{\"fort\": 0.7, \"moyenne\": 0.3}</code>", T("degrés explicites dans [0, 1] (termes absents = 0)", "explicit degrees in [0, 1] (missing terms = 0)", "درجات صريحة في [0، 1] (الحدود الغائبة = 0)")],
              ],
            },
          },
        ],
      },

      // ------------------------------------------------------------------ routes : éditeur des bases
      {
        id: "api-editeur",
        title: T("Routes : éditeur des bases de connaissances", "Routes: knowledge-base editor", "المسارات: محرّر قاعدة المعرفة"),
        blocks: [
          {
            p: T(
              `Sept routes (étiquette OpenAPI « édition des connaissances ») lisent et modifient les fichiers TOML du répertoire des bases ; ce sont elles que sert l'onglet <a href="#/usage/web-editor">Connaissances</a>. Chaîne d'appel : ${ex("src/fuzzyscout/interfaces/api/app.py::create_app.editor_save", "create_app.editor_save")} (et ses voisines) → le cas d'utilisation ${ex("src/fuzzyscout/application/edit_knowledge.py::EditKnowledge", "EditKnowledge")} → le port <code>KnowledgeRepository</code> → l'adaptateur ${ex("src/fuzzyscout/infrastructure/file_knowledge_repository.py::FileKnowledgeRepository", "FileKnowledgeRepository")}, branché par ${ex("src/fuzzyscout/bootstrap.py::build_service", "build_service")}.`,
              `Seven routes (OpenAPI tag “édition des connaissances”) read and change the TOML files of the knowledge directory; they are what the <a href="#/usage/web-editor">Connaissances</a> tab uses. Call chain: ${ex("src/fuzzyscout/interfaces/api/app.py::create_app.editor_save", "create_app.editor_save")} (and its siblings) → the ${ex("src/fuzzyscout/application/edit_knowledge.py::EditKnowledge", "EditKnowledge")} use case → the <code>KnowledgeRepository</code> port → the ${ex("src/fuzzyscout/infrastructure/file_knowledge_repository.py::FileKnowledgeRepository", "FileKnowledgeRepository")} adapter, wired by ${ex("src/fuzzyscout/bootstrap.py::build_service", "build_service")}.`,
              `تقرأ سبعة مسارات (وسم OpenAPI «édition des connaissances») ملفات TOML في مجلد القواعد وتعدّلها، وهي التي يستعملها تبويب <a href="#/usage/web-editor">Connaissances</a>. سلسلة الاستدعاء: ${ex("src/fuzzyscout/interfaces/api/app.py::create_app.editor_save", "create_app.editor_save")} (ونظيراتها) ← حالة الاستخدام ${ex("src/fuzzyscout/application/edit_knowledge.py::EditKnowledge", "EditKnowledge")} ← المنفذ <code>KnowledgeRepository</code> ← المُحوِّل ${ex("src/fuzzyscout/infrastructure/file_knowledge_repository.py::FileKnowledgeRepository", "FileKnowledgeRepository")} الذي تربطه ${ex("src/fuzzyscout/bootstrap.py::build_service", "build_service")}.`
            ),
          },
          {
            steps: [
              {
                title: T("Préparer le changement", "Prepare the change", "تحضير التعديل"),
                body: T(
                  `La requête devient un <em>jeu de changements</em> {chemin → nouveau texte, ou suppression}. Un <code>document</code> structuré est réécrit en TOML par ${ex("src/fuzzyscout/infrastructure/toml_writer.py::dumps", "toml_writer.dumps")}, en gardant le bloc de commentaires d'en-tête du fichier.`,
                  `The request becomes a <em>change set</em> {path → new text, or deletion}. A structured <code>document</code> is written back to TOML by ${ex("src/fuzzyscout/infrastructure/toml_writer.py::dumps", "toml_writer.dumps")}, keeping the file's leading comment block.`,
                  `يتحوّل الطلب إلى <em>مجموعة تغييرات</em> {مسار ← نص جديد أو حذف}. ويُعاد كتابة <code>document</code> المهيكل بصيغة TOML بواسطة ${ex("src/fuzzyscout/infrastructure/toml_writer.py::dumps", "toml_writer.dumps")} مع الحفاظ على كتلة التعليقات في رأس الملف.`
                ),
              },
              {
                title: T("Valider toute la base dans un bac à sable", "Validate the whole base in a sandbox", "التحقق من القاعدة كلها في بيئة معزولة"),
                body: T(
                  `${ex("src/fuzzyscout/infrastructure/file_knowledge_repository.py::FileKnowledgeRepository.check", "check")} copie tout le répertoire dans un dossier temporaire, y applique les changements et charge tout comme l'application : syntaxe de chaque fichier, catalogue, bibliothèque, pipeline de chaque poste, système de commande Scout, et chaque fichier d'étape modifié même s'il n'est encore utilisé par aucun poste. À la moindre erreur : 422, message préfixé par le fichier fautif (<code>[physique/couloir.toml] …</code>), et <strong>rien n'est écrit</strong>.`,
                  `${ex("src/fuzzyscout/infrastructure/file_knowledge_repository.py::FileKnowledgeRepository.check", "check")} copies the whole directory to a temporary folder, applies the changes there and loads everything like the application does: syntax of every file, catalogue, library, every position's pipeline, the commande Scout system, and every changed stage file even if no position uses it yet. On the slightest error: 422, a message prefixed with the faulty file (<code>[physique/couloir.toml] …</code>), and <strong>nothing is written</strong>.`,
                  `تنسخ ${ex("src/fuzzyscout/infrastructure/file_knowledge_repository.py::FileKnowledgeRepository.check", "check")} المجلد كله إلى مجلد مؤقت، وتطبّق فيه التغييرات، ثم تحمّل كل شيء كما يفعل التطبيق: صياغة كل ملف، والفهرس، والمكتبة، وخط معالجة كل مركز، ونظام commande Scout، وكل ملف مرحلة معدَّل حتى لو لم يستعمله أي مركز بعد. وعند أدنى خطأ: الرمز 422 مع رسالة تبدأ باسم الملف المعيب (<code>[physique/couloir.toml] …</code>)، و<strong>لا يُكتب شيء</strong>.`
                ),
              },
              {
                title: T("Écrire, sauvegarder, rafraîchir", "Write, back up, refresh", "الكتابة والنسخ الاحتياطي والتحديث"),
                body: T(
                  `${ex("src/fuzzyscout/infrastructure/file_knowledge_repository.py::FileKnowledgeRepository.apply", "apply")} copie l'ancienne version dans <code>.backups/&lt;chemin&gt;.&lt;horodatage&gt;.bak</code> (20 versions gardées par fichier), écrit un fichier temporaire puis le substitue atomiquement (<code>os.replace</code>) en conservant ses fins de ligne (CRLF ou LF). Enfin les caches des pipelines et du catalogue sont vidés : la requête suivante utilise la nouvelle connaissance, sans redémarrage.`,
                  `${ex("src/fuzzyscout/infrastructure/file_knowledge_repository.py::FileKnowledgeRepository.apply", "apply")} copies the old version to <code>.backups/&lt;path&gt;.&lt;timestamp&gt;.bak</code> (20 versions kept per file), writes a temporary file then swaps it in atomically (<code>os.replace</code>), keeping its line endings (CRLF or LF). Finally the pipeline and catalogue caches are cleared: the next request uses the new knowledge, with no restart.`,
                  `تنسخ ${ex("src/fuzzyscout/infrastructure/file_knowledge_repository.py::FileKnowledgeRepository.apply", "apply")} النسخة القديمة إلى <code>.backups/&lt;chemin&gt;.&lt;horodatage&gt;.bak</code> (يُحتفظ بعشرين نسخة لكل ملف)، ثم تكتب ملفًا مؤقتًا وتستبدله بالأصلي استبدالًا ذريًا (<code>os.replace</code>) مع الحفاظ على نهايات أسطره (CRLF أو LF). وأخيرًا تُفرَّغ ذاكرة التخزين المؤقت لخطوط المعالجة والفهرس، فيستعمل الطلب التالي المعرفة الجديدة دون إعادة تشغيل.`
                ),
              },
            ],
          },
          {
            endpoint: {
              method: "GET",
              path: "/editeur",
              desc: T(
                "Ce qu'il faut pour construire un éditeur : mode lecture seule, répertoire, chaque fichier éditable (type <code>bibliotheque</code>, <code>catalogue</code>, <code>etape</code> ou <code>commande</code>, taille en octets, postes qui l'utilisent), les formes d'appartenance et leurs paramètres, les options des systèmes et les mots-clés du langage de règles.",
                "What it takes to build an editor: read-only mode, directory, every editable file (type <code>bibliotheque</code>, <code>catalogue</code>, <code>etape</code> or <code>commande</code>, size in bytes, positions that use it), the membership shapes and their parameters, the system options and the rule-language keywords.",
                "ما يلزم لبناء محرّر: وضع القراءة فقط، والمجلد، وكل ملف قابل للتعديل (النوع <code>bibliotheque</code> أو <code>catalogue</code> أو <code>etape</code> أو <code>commande</code>، والحجم بالبايت، والمراكز التي تستعمله)، وأشكال دوال الانتماء ومعاملاتها، وخيارات الأنظمة، والكلمات المفتاحية للغة القواعد."
              ),
              response: `{"lecture_seule": false,
 "repertoire": "…/src/fuzzyscout/knowledge",
 "fichiers": [{"chemin": "aptitude/commun.toml", "type": "etape", "taille": 2800,
               "postes": ["gardien", "defenseur_central", "lateral", "milieu_defensif",
                          "milieu_central", "milieu_offensif", "ailier", "attaquant"]},
              {"chemin": "commande/acceleration.toml", "type": "commande",
               "taille": 5178, "postes": []},
              {"chemin": "physique/couloir.toml", "type": "etape", "taille": 1858,
               "postes": ["lateral"]},
              {"chemin": "positions.toml", "type": "catalogue", "taille": 2731, "postes": []},
              {"chemin": "variables.toml", "type": "bibliotheque", "taille": 13462, "postes": []},
              "…"],
 "formes": {"triangle": ["a", "b", "c"], "trapezoid": ["a", "b", "c", "d"],
            "ramp_up": ["a", "b"], "ramp_down": ["a", "b"],
            "gaussian": ["moyenne", "sigma"], "singleton": ["valeur"]},
 "options": {"operators": ["zadeh", "probabilistic", "lukasiewicz"],
             "implication": ["min", "product"],
             "aggregation": ["max", "probabilistic_sum", "bounded_sum"],
             "defuzzifier": ["centroid", "bisector", "mom"]},
 "mots_cles": ["SI", "ALORS", "ET", "OU", "NON", "EST", "N'EST PAS",
               "très", "assez", "plutôt", "extrêmement"]}`,
              codes: "200",
            },
          },
          {
            endpoint: {
              method: "GET",
              path: "/editeur/fichiers/{chemin}",
              desc: T(
                "Un fichier : son texte TOML brut (commentaires compris) et le même contenu en <code>document</code> structuré. <code>chemin</code> est relatif au répertoire des bases, avec des <code>/</code>.",
                "One file: its raw TOML text (comments included) and the same content as a structured <code>document</code>. <code>chemin</code> is relative to the knowledge directory, with <code>/</code> separators.",
                "ملف واحد: نصّه الخام بصيغة TOML (مع التعليقات) والمحتوى نفسه في صورة <code>document</code> مهيكل. و<code>chemin</code> نسبي إلى مجلد القواعد ويُكتب بالفاصل <code>/</code>."
              ),
              response: `{"chemin": "physique/couloir.toml", "type": "etape",
 "texte": "# Physique des joueurs de couloir (latéraux) : …\\n\\n[system]\\nname = \\"physique_couloir\\"\\n…",
 "document": {"system": {"name": "physique_couloir",
                         "description": "Score physique d'un joueur de couloir"},
              "inputs": [{"ref": "vitesse_max_kmh"}, {"ref": "distance_km_p90"}],
              "outputs": [{"ref": "physique"}],
              "rules": [{"id": "PC1",
                         "text": "SI vitesse_max_kmh EST rapide ET distance_km_p90 EST elevee ALORS physique EST excellente",
                         "description": "Rapide et infatigable : couvre tout le couloir"},
                        "…"]}}`,
              codes: "200 · 400 · 404",
            },
          },
          {
            endpoint: {
              method: "POST",
              path: "/editeur/valider",
              desc: T(
                "Valide <strong>toute</strong> la base avec cette version du fichier, sans rien écrire (permis même en lecture seule). Fournir exactement un de <code>texte</code> (TOML brut) ou <code>document</code>. La réponse donne le texte qui serait écrit et le document relu : de quoi passer du formulaire au TOML et inversement. En cas d'erreur (422), <code>detail</code> est accompagné de <code>texte</code> et <code>document</code> dès que le fichier se lit.",
                "Validates the <strong>whole</strong> base with this version of the file, writing nothing (allowed even in read-only mode). Give exactly one of <code>texte</code> (raw TOML) or <code>document</code>. The response gives the text that would be written and the document read back: enough to switch from the form to the TOML and back. On error (422), <code>detail</code> comes with <code>texte</code> and <code>document</code> whenever the file can be read.",
                "يتحقق من القاعدة <strong>كلها</strong> مع هذه النسخة من الملف دون كتابة أي شيء (مسموح حتى في وضع القراءة فقط). قدّم واحدًا فقط من <code>texte</code> (TOML خام) أو <code>document</code>. ويعيد الرد النص الذي سيُكتب والمستند بعد إعادة قراءته، وهذا يكفي للتنقل بين النموذج وTOML. وعند الخطأ (422) يرافق <code>detail</code> الحقلان <code>texte</code> و<code>document</code> متى أمكنت قراءة الملف."
              ),
              body: `{"chemin": "physique/couloir.toml",
 "document": {"system": {"name": "physique_couloir", "…": "…"},
              "inputs": ["…"], "outputs": ["…"],
              "rules": [{"id": "PC1", "text": "SI vitesse_max_kmh EST rapide ET distance_km_p90 EST elevee ALORS physique EST excellente"},
                        "…"]}}`,
              response: `{"valide": true,
 "texte": "# Physique des joueurs de couloir (latéraux) : …\\n\\n[system]\\n…",
 "document": {"system": {"…": "…"}, "inputs": ["…"], "outputs": ["…"], "rules": ["…"]}}`,
              codes: "200 · 400 · 422",
            },
          },
          {
            endpoint: {
              method: "PUT",
              path: "/editeur/fichiers/{chemin}",
              desc: T(
                "Crée ou remplace un fichier : même validation que <code>/editeur/valider</code>, puis écriture atomique, sauvegarde de la version précédente dans <code>.backups/</code> et rafraîchissement des caches. Répond le fichier relu (comme <code>GET</code>). Envoyer <code>texte</code> garde tous les commentaires ; avec <code>document</code>, seul le bloc d'en-tête est conservé.",
                "Creates or replaces a file: same validation as <code>/editeur/valider</code>, then atomic write, backup of the previous version in <code>.backups/</code> and cache refresh. Answers with the file read back (like <code>GET</code>). Sending <code>texte</code> keeps every comment; with <code>document</code>, only the header block is kept.",
                "ينشئ ملفًا أو يستبدله: التحقق نفسه الذي يجريه <code>/editeur/valider</code>، ثم كتابة ذرية، ونسخ احتياطي للنسخة السابقة في <code>.backups/</code>، وتحديث ذاكرة التخزين المؤقت. ويعيد الملف بعد إعادة قراءته (مثل <code>GET</code>). وإرسال <code>texte</code> يحفظ كل التعليقات، أما مع <code>document</code> فلا تُحفظ إلا كتلة الرأس."
              ),
              body: `{"texte": "# Physique des joueurs de couloir (latéraux) : …\\n[system]\\nname = \\"physique_couloir\\"\\n…"}`,
              response: `{"chemin": "physique/couloir.toml", "type": "etape",
 "texte": "…", "document": {"…": "…"}}`,
              codes: "200 · 400 · 403 · 422 · 500",
            },
          },
          {
            endpoint: {
              method: "DELETE",
              path: "/editeur/fichiers/{chemin}",
              desc: T(
                "Supprime un fichier d'étape qu'aucun poste n'utilise (une sauvegarde est gardée). <code>variables.toml</code> et <code>positions.toml</code> sont indispensables (422).",
                "Deletes a stage file that no position uses (a backup is kept). <code>variables.toml</code> and <code>positions.toml</code> are essential (422).",
                "يحذف ملف مرحلة لا يستعمله أي مركز (مع الاحتفاظ بنسخة احتياطية). أما <code>variables.toml</code> و<code>positions.toml</code> فلا غنى عنهما (422)."
              ),
              response: `{"supprime": "technique/piston.toml"}`,
              codes: "200 · 400 · 403 · 404 · 422",
            },
          },
          {
            endpoint: {
              method: "POST",
              path: "/editeur/postes",
              desc: T(
                "Ajoute un poste au catalogue en une seule opération validée. Sans <code>etapes</code>, crée <code>technique/&lt;code&gt;.toml</code> en copiant <code>modele</code> (système renommé <code>technique_&lt;code&gt;</code>), puis enchaîne les étapes communes <code>physique/joueur_de_champ.toml</code>, <code>profil/commun.toml</code>, <code>aptitude/commun.toml</code>. Avec <code>etapes</code>, utilise ces fichiers existants. Code : minuscules, chiffres et <code>_</code>, commençant par une lettre.",
                "Adds a position to the catalogue in one validated operation. Without <code>etapes</code>, creates <code>technique/&lt;code&gt;.toml</code> by copying <code>modele</code> (system renamed <code>technique_&lt;code&gt;</code>), then chains the shared stages <code>physique/joueur_de_champ.toml</code>, <code>profil/commun.toml</code>, <code>aptitude/commun.toml</code>. With <code>etapes</code>, uses those existing files. Code: lowercase letters, digits and <code>_</code>, starting with a letter.",
                "يضيف مركزًا إلى الفهرس في عملية واحدة مُتحقَّق منها. ودون <code>etapes</code> ينشئ <code>technique/&lt;code&gt;.toml</code> بنسخ <code>modele</code> (مع إعادة تسمية النظام إلى <code>technique_&lt;code&gt;</code>)، ثم يسلسل المراحل المشتركة <code>physique/joueur_de_champ.toml</code> و<code>profil/commun.toml</code> و<code>aptitude/commun.toml</code>. ومع <code>etapes</code> يستعمل تلك الملفات الموجودة. والرمز: حروف صغيرة وأرقام و<code>_</code>، ويبدأ بحرف."
              ),
              body: `{"code": "piston", "libelle": "Piston", "description": "Latéral offensif"}`,
              response: `{"poste": {"code": "piston", "libelle": "Piston",
           "description": "Latéral offensif",
           "etapes": ["technique/piston.toml", "physique/joueur_de_champ.toml",
                      "profil/commun.toml", "aptitude/commun.toml"]},
 "fichiers_crees": ["technique/piston.toml"]}`,
              codes: "200 · 403 · 422",
            },
          },
          {
            endpoint: {
              method: "DELETE",
              path: "/editeur/postes/{code}",
              desc: T(
                "Retire un poste du catalogue ; ses fichiers d'étapes sont conservés. Poste inconnu, ou dernier poste du catalogue : 422.",
                "Removes a position from the catalogue; its stage files are kept. Unknown position, or last position of the catalogue: 422.",
                "يزيل مركزًا من الفهرس مع الإبقاء على ملفات مراحله. والمركز غير المعروف أو آخر مركز في الفهرس: 422."
              ),
              response: `{"supprime": "piston"}`,
              codes: "200 · 403 · 422",
            },
          },
          { h3: T("Champs des corps de requête", "Request body fields", "حقول أجسام الطلبات") },
          {
            table: {
              head: [T("Route", "Route", "المسار"), FIELD, TYPE, DEF],
              rows: [
                ["<code>POST /editeur/valider</code>", "<code>chemin</code>", T("texte, obligatoire (ex. <code>technique/attaquant.toml</code>)", "string, required (e.g. <code>technique/attaquant.toml</code>)", "نص، إلزامي (مثل <code>technique/attaquant.toml</code>)"), NONE],
                [T("<code>POST /editeur/valider</code>, <code>PUT /editeur/fichiers/…</code>", "<code>POST /editeur/valider</code>, <code>PUT /editeur/fichiers/…</code>", "<code>POST /editeur/valider</code> و<code>PUT /editeur/fichiers/…</code>"), "<code>texte</code>", T("TOML brut, ou <code>null</code>", "raw TOML, or <code>null</code>", "TOML خام أو <code>null</code>"), "<code>null</code>"],
                ["", "<code>document</code>", T("objet (comme renvoyé par <code>GET</code>), ou <code>null</code> — exactement un des deux", "object (as returned by <code>GET</code>), or <code>null</code> — exactly one of the two", "كائن (كما يعيده <code>GET</code>) أو <code>null</code> — واحد فقط من الاثنين"), "<code>null</code>"],
                ["<code>POST /editeur/postes</code>", "<code>code</code>", T("texte, obligatoire, <code>^[a-z][a-z0-9_]*$</code>", "string, required, <code>^[a-z][a-z0-9_]*$</code>", "نص، إلزامي، <code>^[a-z][a-z0-9_]*$</code>"), NONE],
                ["", "<code>libelle</code>", T("texte, obligatoire, non vide", "string, required, non-empty", "نص، إلزامي، غير فارغ"), NONE],
                ["", "<code>description</code>", T("texte", "string", "نص"), "<code>\"\"</code>"],
                ["", "<code>etapes</code>", T("liste de fichiers d'étapes, ou <code>null</code>", "list of stage files, or <code>null</code>", "قائمة ملفات مراحل أو <code>null</code>"), "<code>null</code>"],
                ["", "<code>modele</code>", T("fichier technique à copier", "technique file to copy", "ملف التقنية المراد نسخه"), "<code>\"technique/milieu_central.toml\"</code>"],
              ],
            },
          },
          {
            code: `{"detail": "[physique/couloir.toml] Règle 'PC1' : terme inconnu 'supersonique' pour la variable d'entrée 'vitesse_max_kmh' (termes : lente, moyenne, rapide).",
 "texte": "…", "document": {"…": "…"}}

{"detail": "[physique/couloir.toml] TOML invalide : Invalid value (at line 1, column 5)"}

{"detail": "Fournissez soit « texte » (TOML brut), soit « document »."}

{"detail": "'physique/couloir.toml' est utilisé par : lateral. Retirez-le de ces postes d'abord."}

{"detail": "Chemin invalide : 'technique/../variables.toml'. Attendu un fichier .toml du répertoire des connaissances, par exemple « technique/attaquant.toml »."}

{"detail": "Les bases de connaissances sont en lecture seule (FUZZYSCOUT_READ_ONLY) : aucune modification n'est possible."}`,
            lang: "json",
            title: T("Réponses d'erreur réelles : 422 (connaissance, TOML, corps, fichier utilisé), 400 (chemin), 403 (lecture seule)", "Real error answers: 422 (knowledge, TOML, body, file in use), 400 (path), 403 (read-only)", "ردود أخطاء فعلية: 422 (المعرفة، TOML، جسم الطلب، ملف مستعمل)، 400 (المسار)، 403 (القراءة فقط)"),
          },
          {
            callout: T(
              `Les chemins sont confinés au répertoire des bases : relatifs, uniquement des fichiers <code>.toml</code>, chaque segment fait de lettres, chiffres, <code>_</code>, <code>.</code> ou <code>-</code> sans commencer par un point — ni <code>..</code>, ni chemin absolu, ni accès à <code>.backups/</code>. Le répertoire doit être modifiable par le serveur (sinon 500 « Impossible d'écrire … »).`,
              `Paths are confined to the knowledge directory: relative, <code>.toml</code> files only, every segment made of letters, digits, <code>_</code>, <code>.</code> or <code>-</code> and not starting with a dot — no <code>..</code>, no absolute path, no access to <code>.backups/</code>. The directory must be writable by the server (otherwise 500 “Impossible d'écrire …”).`,
              `المسارات محصورة في مجلد القواعد: نسبية، وملفات <code>.toml</code> فقط، وكل مقطع مكوَّن من حروف وأرقام و<code>_</code> و<code>.</code> و<code>-</code> ولا يبدأ بنقطة — فلا <code>..</code> ولا مسار مطلق ولا وصول إلى <code>.backups/</code>. ويجب أن يكون المجلد قابلًا للكتابة من الخادم (وإلا فالرمز 500 «Impossible d'écrire …»).`
            ),
            kind: "warn",
          },
        ],
      },

      // ------------------------------------------------------------------ la trace
      {
        id: "api-trace",
        title: T("La trace (trace=true)", "The trace (trace=true)", "الأثر (trace=true)"),
        blocks: [
          {
            p: T(
              `Avec <code>"trace": true</code> (et toujours pour <code>GET /commande/joueurs/{id}</code>), chaque évaluation contient <code>etapes</code> : un objet par système flou du pipeline.`,
              `With <code>"trace": true</code> (and always for <code>GET /commande/joueurs/{id}</code>), every evaluation contains <code>etapes</code>: one object per fuzzy system of the pipeline.`,
              `مع <code>"trace": true</code> (ودائمًا في <code>GET /commande/joueurs/{id}</code>) يحتوي كل تقييم على <code>etapes</code>: كائن لكل نظام ضبابي في خط المعالجة.`
            ),
          },
          {
            table: {
              head: [FIELD, T("Contenu", "Contents", "المحتوى")],
              rows: [
                ["<code>systeme</code>", T("Nom du système (ex. <code>technique_attaquant</code>).", "System name (e.g. <code>technique_attaquant</code>).", "اسم النظام (مثل <code>technique_attaquant</code>).")],
                ["<code>entrees</code>", T("Entrées précises utilisées (après bornage) ; les entrées imprécises n'y figurent pas.", "Precise inputs used (after clamping); imprecise inputs are absent.", "المدخلات الدقيقة المستعملة (بعد الحصر)؛ ولا تظهر فيها المدخلات غير الدقيقة.")],
                ["<code>observations</code>", T("Chaque entrée telle qu'utilisée : <code>type</code> (<code>valeur</code>, <code>intervalle</code>, <code>categorie</code>, <code>degres</code>), <code>texte</code>, <code>valeur</code>, <code>min</code>, <code>max</code>, <code>terme</code>, <code>degres</code>.", "Every input as used: <code>type</code> (<code>valeur</code>, <code>intervalle</code>, <code>categorie</code>, <code>degres</code>), <code>texte</code>, <code>valeur</code>, <code>min</code>, <code>max</code>, <code>terme</code>, <code>degres</code>.", "كل مدخل كما استُعمل: <code>type</code> (<code>valeur</code> أو <code>intervalle</code> أو <code>categorie</code> أو <code>degres</code>) و<code>texte</code> و<code>valeur</code> و<code>min</code> و<code>max</code> و<code>terme</code> و<code>degres</code>.")],
                ["<code>entrees_floues</code>", T("Degré de chaque entrée dans chaque terme (fuzzification).", "Degree of every input in every term (fuzzification).", "درجة كل مدخل في كل حدّ لغوي (التضبيب).")],
                ["<code>regles_declenchees</code>", T("Les règles de force &gt; 0, par force décroissante (les 5 plus fortes par étape pour une évaluation de poste, toutes pour la commande Scout) : <code>id</code>, <code>force</code> (= <code>poids</code> × <code>verite_antecedent</code>), <code>verite_antecedent</code>, <code>poids</code>, <code>regle</code>, <code>description</code>, <code>atomes</code> (<code>[{atome, degre}]</code>).", "Rules with strength &gt; 0, strongest first (the 5 strongest per stage for a position evaluation, all of them for the commande Scout): <code>id</code>, <code>force</code> (= <code>poids</code> × <code>verite_antecedent</code>), <code>verite_antecedent</code>, <code>poids</code>, <code>regle</code>, <code>description</code>, <code>atomes</code> (<code>[{atome, degre}]</code>).", "القواعد ذات القوة &gt; 0 مرتّبة تنازليًا (أقوى خمس قواعد في كل مرحلة عند تقييم مركز، وكلها في commande Scout): <code>id</code> و<code>force</code> (= <code>poids</code> × <code>verite_antecedent</code>) و<code>verite_antecedent</code> و<code>poids</code> و<code>regle</code> و<code>description</code> و<code>atomes</code> (<code>[{atome, degre}]</code>).")],
                ["<code>nb_regles_declenchees</code>, <code>nb_regles</code>", T("Règles déclenchées / règles de la base.", "Fired rules / rules in the base.", "القواعد المُفعَّلة / مجموع قواعد القاعدة.")],
                ["<code>conclusions</code>", T("Degré auquel les règles ont conclu chaque terme de sortie, avant défuzzification.", "Degree to which the rules concluded each output term, before defuzzification.", "الدرجة التي استنتجت بها القواعد كل حدّ لغوي للمخرج، قبل إزالة التضبيب.")],
                ["<code>sorties</code>, <code>sorties_floues</code>", T("Valeur nette de chaque sortie, puis son degré dans chaque terme.", "Crisp value of every output, then its degree in every term.", "القيمة الحادّة لكل مخرج، ثم درجتها في كل حدّ لغوي.")],
                ["<code>avertissements</code>", T("Bornage d'une entrée hors univers, ensemble de sortie vide…", "Out-of-universe input clamped, empty output set…", "حصر مدخل خارج مجال الخطاب، أو مجموعة مخرج فارغة…")],
                ["<code>explications_sorties</code>", T(
                  `<strong>Comment la note est calculée</strong>, pour chaque sortie : <code>methode</code> (défuzzifieur : <code>centroid</code>, <code>bisector</code> ou <code>mom</code>), <code>valeur</code> (la note nette), <code>univers</code>, <code>points</code> — l'ensemble flou agrégé (termes coupés à la force de leurs règles, puis maximum) échantillonné sur 101 points plus les sommets des termes — et <code>calcul</code>, les nombres du défuzzifieur sur sa propre grille (centroïde : <code>points</code>, <code>somme_mu</code>, <code>somme_x_mu</code>, la note valant <code>somme_x_mu / somme_mu</code> ; bissectrice : <code>aire</code>, <code>moitie</code> ; moyenne des maxima : <code>hauteur</code>, <code>de</code>, <code>a</code>, <code>nb_maxima</code> ; vide si aucune règle n'a conclu). Produit par ${ex("src/fuzzyscout/interfaces/presenters.py::output_distribution_to_dict", "output_distribution_to_dict")} à partir de <code>EvaluationResult.distributions</code>, <code>.defuzzifier</code> et <code>.resolution</code>.`,
                  `<strong>How the score is computed</strong>, for every output: <code>methode</code> (defuzzifier: <code>centroid</code>, <code>bisector</code> or <code>mom</code>), <code>valeur</code> (the crisp score), <code>univers</code>, <code>points</code> — the aggregated fuzzy set (terms cut at the strength of their rules, then maximum) sampled on 101 points plus the terms' corners — and <code>calcul</code>, the defuzzifier's numbers on its own grid (centroid: <code>points</code>, <code>somme_mu</code>, <code>somme_x_mu</code>, the score being <code>somme_x_mu / somme_mu</code>; bisector: <code>aire</code>, <code>moitie</code>; mean of maxima: <code>hauteur</code>, <code>de</code>, <code>a</code>, <code>nb_maxima</code>; empty when no rule concluded). Produced by ${ex("src/fuzzyscout/interfaces/presenters.py::output_distribution_to_dict", "output_distribution_to_dict")} from <code>EvaluationResult.distributions</code>, <code>.defuzzifier</code> and <code>.resolution</code>.`,
                  `<strong>كيف تُحسب الدرجة</strong> لكل مخرج: <code>methode</code> (طريقة إزالة التضبيب: <code>centroid</code> أو <code>bisector</code> أو <code>mom</code>) و<code>valeur</code> (الدرجة الحادّة) و<code>univers</code> و<code>points</code>، أي المجموعة الضبابية المجمَّعة (الحدود اللغوية مقصوصة عند قوة قواعدها ثم الحد الأقصى) مُعايَنةً على 101 نقطة إضافة إلى رؤوس الحدود، و<code>calcul</code>، أي أعداد مُزيل التضبيب على شبكته الخاصة (مركز الثقل: <code>points</code> و<code>somme_mu</code> و<code>somme_x_mu</code>، والدرجة تساوي <code>somme_x_mu / somme_mu</code>؛ المنصِّف: <code>aire</code> و<code>moitie</code>؛ متوسط القيم العظمى: <code>hauteur</code> و<code>de</code> و<code>a</code> و<code>nb_maxima</code>؛ وهو فارغ إذا لم تستنتج أي قاعدة شيئًا). تنتجها ${ex("src/fuzzyscout/interfaces/presenters.py::output_distribution_to_dict", "output_distribution_to_dict")} انطلاقًا من <code>EvaluationResult.distributions</code> و<code>.defuzzifier</code> و<code>.resolution</code>.`
                )],
              ],
            },
          },
          {
            code: `{"systeme": "technique_attaquant",
 "entrees": {"buts_p90": 0.95, "xg_p90": 0.59, "tirs_cadres_pct": 53.3, "passes_cles_p90": 2.21},
 "entrees_floues": {"buts_p90": {"faible": 0.0, "moyen": 0.0, "eleve": 1.0}, "…": "…"},
 "conclusions": {"technique": {"faible": 0.0, "moyenne": 0.0, "bonne": 0.4273, "excellente": 0.5727}},
 "regles_declenchees": [
   {"id": "T1", "force": 0.5727, "verite_antecedent": 0.5727, "poids": 1.0,
    "regle": "SI buts_p90 EST eleve ET tirs_cadres_pct EST bonne ALORS technique EST excellente",
    "description": "Buteur prolifique et adroit",
    "atomes": [{"atome": "buts_p90 EST eleve", "degre": 1.0},
               {"atome": "tirs_cadres_pct EST bonne", "degre": 0.5727}]},
   "…"],
 "sorties": {"technique": 80.6457},
 "explications_sorties": {
   "technique": {"methode": "centroid", "valeur": 80.6457, "univers": [0.0, 100.0],
                 "points": [[0.0, 0.0], "…", [56.0, 0.0667], [57.0, 0.1333], "…",
                            [62.0, 0.4273], "…", [98.0, 0.5727], [99.0, 0.5727],
                            [100.0, 0.5727]],
                 "calcul": {"points": 501.0, "somme_mu": 104.118939, "somme_x_mu": 8396.74403}}},
 "…": "…"}`,
            lang: "json",
            title: T("Extrait d'une étape (POST /evaluations, P036, trace=true)", "Excerpt of one stage (POST /evaluations, P036, trace=true)", "مقتطف من مرحلة (POST /evaluations، P036، trace=true)"),
          },
          {
            p: T(
              `Lecture : les règles concluent <code>bonne</code> à 0,4273 et <code>excellente</code> à 0,5727 (<code>conclusions</code>) ; chaque terme est coupé à cette hauteur et l'on garde le maximum en chaque point — d'où les plateaux 0,4273 puis 0,5727 de <code>points</code>. Le centre de gravité de cette forme, Σ x·μ(x) / Σ μ(x) = 8396,74403 / 104,118939 (les deux sommes de <code>calcul</code>, sur 501 points), vaut <code>80.6457</code> : c'est la note technique. Ces données suffisent à redessiner le calcul ; c'est ce que fait l'interface web (<a href="#/usage/web-explain">Lire l'explication d'une note</a>) et que détaille la page <a href="#/scores">Scores expliqués</a>.`,
              `Reading: the rules conclude <code>bonne</code> at 0.4273 and <code>excellente</code> at 0.5727 (<code>conclusions</code>); every term is cut at that height and the maximum is kept at each point — hence the 0.4273 then 0.5727 plateaus of <code>points</code>. The centre of gravity of that shape, Σ x·μ(x) / Σ μ(x) = 8396.74403 / 104.118939 (the two sums of <code>calcul</code>, over 501 points), is <code>80.6457</code>: that is the technique score. These data are enough to redraw the computation; the web interface does exactly that (<a href="#/usage/web-explain">Reading a score's explanation</a>) and the <a href="#/scores">Scores explained</a> page details it.`,
              `القراءة: تستنتج القواعد <code>bonne</code> بدرجة 0.4273 و<code>excellente</code> بدرجة 0.5727 (<code>conclusions</code>)؛ فيُقصّ كل حدّ لغوي عند هذا الارتفاع ويُحتفظ بالحد الأقصى في كل نقطة، ومن هنا الهضبتان 0.4273 ثم 0.5727 في <code>points</code>. ومركز ثقل هذا الشكل Σ x·μ(x) / Σ μ(x) = 8396.74403 / 104.118939 (المجموعان الواردان في <code>calcul</code>، على 501 نقطة) يساوي <code>80.6457</code>، وهو الدرجة التقنية. وتكفي هذه البيانات لإعادة رسم الحساب، وهذا ما تفعله واجهة الويب (<a href="#/usage/web-explain">قراءة تفسير درجة</a>) وما تفصّله صفحة <a href="#/scores">شرح الدرجات</a>.`
            ),
          },
        ],
      },

      // ------------------------------------------------------------------ curl
      {
        id: "api-examples",
        title: T("Appeler l'API : curl, PowerShell, Python", "Calling the API: curl, PowerShell, Python", "استدعاء الواجهة: curl وPowerShell وPython"),
        blocks: [
          {
            tabs: [
              {
                label: "curl",
                blocks: [
                  {
                    code: 'curl -s http://127.0.0.1:8000/health\n\ncurl -s -X POST http://127.0.0.1:8000/rankings \\\n  -H "Content-Type: application/json" \\\n  -d \'{"position": "attaquant", "limit": 3, "max_age": 26, "min_minutes": 900}\'\n\ncurl -s -X POST http://127.0.0.1:8000/commande/evaluations \\\n  -H "Content-Type: application/json" \\\n  -d \'{"observations": {"vitesse_max_kmh": 34.6, "temps_30m_s": "4.0..4.3",\n       "sprints_p90": "eleve", "vitesse_changement_ms2": [4.5, 5.5],\n       "distance_deplacement_m": 10.8, "temps_reaction_s": "court",\n       "tacles_p90": 2.9, "tacles_reussis_pct": {"min": 68, "max": 76},\n       "fautes_p90": 1.1}, "trace": false}\'\n\n# éditeur des bases : lire un fichier, puis valider une version sans l\'écrire\ncurl -s http://127.0.0.1:8000/editeur/fichiers/physique/couloir.toml\ncurl -s -X POST http://127.0.0.1:8000/editeur/valider \\\n  -H "Content-Type: application/json" \\\n  -d \'{"chemin": "technique/attaquant.toml", "texte": "[system]\\nname = \\"x\\""}\'\n# 422 {"detail": "[technique/attaquant.toml] Le système \'x\' doit déclarer au moins une entrée et une sortie.", "texte": …, "document": …}',
                    lang: "bash",
                  },
                ],
              },
              {
                label: "PowerShell",
                blocks: [
                  {
                    code: 'Invoke-RestMethod http://127.0.0.1:8000/health\n\n$body = @{ position = "attaquant"; limit = 3; max_age = 26; min_minutes = 900 } | ConvertTo-Json\nInvoke-RestMethod -Method Post -Uri http://127.0.0.1:8000/rankings `\n  -ContentType "application/json" -Body $body',
                    lang: "powershell",
                  },
                  {
                    p: T(
                      "Dans Windows PowerShell 5.1, <code>curl</code> est un alias d'<code>Invoke-WebRequest</code> : pour le vrai curl, tapez <code>curl.exe</code>.",
                      "In Windows PowerShell 5.1, <code>curl</code> is an alias of <code>Invoke-WebRequest</code>: for the real curl, type <code>curl.exe</code>.",
                      "في Windows PowerShell 5.1 يكون <code>curl</code> اسمًا مستعارًا لـ<code>Invoke-WebRequest</code>؛ فلاستعمال curl الحقيقي اكتب <code>curl.exe</code>."
                    ),
                  },
                ],
              },
              {
                label: "Python",
                blocks: [
                  {
                    code: 'import json\nimport urllib.request\n\nrequest = urllib.request.Request(\n    "http://127.0.0.1:8000/evaluations",\n    data=json.dumps({"position": "attaquant", "player_id": "P036", "trace": True}).encode(),\n    headers={"Content-Type": "application/json"},\n)\nwith urllib.request.urlopen(request) as response:\n    evaluation = json.load(response)\n\nprint(evaluation["aptitude"], evaluation["aptitude_label"])   # 81.8475 excellente\nfor stage in evaluation["etapes"]:\n    print(stage["systeme"], stage["sorties"])\n    for name, how in stage["explications_sorties"].items():\n        print("  ", name, how["methode"], how["valeur"], len(how["points"]), "points")',
                    lang: "python",
                  },
                ],
              },
            ],
          },
          {
            terminal: [
              { cmd: "curl -s http://127.0.0.1:8000/health", out: '{"status":"ok","version":"0.1.0"}' },
              { cmd: "curl -s http://127.0.0.1:8000/players/P999", out: "{\"detail\":\"Joueur inconnu : 'P999'.\"}" },
              { cmd: "curl -s http://127.0.0.1:8000/knowledge/xx", out: "{\"detail\":\"Poste inconnu : 'xx'. Postes connus : gardien, defenseur_central, lateral, milieu_defensif, milieu_central, milieu_offensif, ailier, attaquant.\"}" },
              { cmd: "curl -s http://127.0.0.1:8000/editeur/fichiers/technique/x.txt", out: "{\"detail\":\"Chemin invalide : 'technique/x.txt'. Attendu un fichier .toml du répertoire des connaissances, par exemple « technique/attaquant.toml ».\"}" },
              { cmd: "curl -s -X DELETE http://127.0.0.1:8000/editeur/fichiers/variables.toml", out: "{\"detail\":\"'variables.toml' est indispensable et ne peut pas être supprimé.\"}" },
            ],
            title: "bash",
          },
        ],
      },

      // ================================================================== web
      {
        id: "web",
        title: T("L'interface web", "The web interface", "واجهة الويب"),
        blocks: [
          {
            p: T(
              `<code>scout</code> ou <code>fuzzyscout serve</code>, puis <code>http://127.0.0.1:8000</code>. Une page unique en HTML/CSS/JavaScript sans dépendance (${ex("src/fuzzyscout/interfaces/web/index.html", "index.html")}, ${ex("src/fuzzyscout/interfaces/web/app.js", "app.js")}, ${ex("src/fuzzyscout/interfaces/web/app.css", "app.css")}, et pour l'éditeur ${ex("src/fuzzyscout/interfaces/web/editor.js", "editor.js")}, ${ex("src/fuzzyscout/interfaces/web/editor.css", "editor.css")}) qui ne fait <strong>aucune inférence</strong> : toutes les notes sont calculées par l'API (l'éditeur ne recalcule localement que les courbes d'appartenance, pour l'aperçu, et les graphiques ne font que réécrire le calcul de chaque degré avec les formules du moteur, les degrés de l'API faisant foi). Au chargement — et après chaque modification faite dans l'éditeur — ${ex("src/fuzzyscout/interfaces/web/app.js::reloadReference", "reloadReference")} lit <code>/positions</code>, <code>/players</code>, <code>/variables</code> et <code>/knowledge</code>. Chaque onglet a son adresse (<code>#/recherche</code>, <code>#/commande</code>, <code>#/connaissances</code>…) ; les onglets Comparer et Sélection affichent un compteur. Partout, survoler (ou cliquer) une valeur affiche son calcul avec les vrais nombres, et un bouton « ? » explique une notion ; ces explications et la page « Comment ça marche » viennent de ${ex("src/fuzzyscout/interfaces/web/explain.js", "explain.js")} et ${ex("src/fuzzyscout/interfaces/web/explain.css", "explain.css")}.`,
              `<code>scout</code> or <code>fuzzyscout serve</code>, then <code>http://127.0.0.1:8000</code>. A single page in plain HTML/CSS/JavaScript (${ex("src/fuzzyscout/interfaces/web/index.html", "index.html")}, ${ex("src/fuzzyscout/interfaces/web/app.js", "app.js")}, ${ex("src/fuzzyscout/interfaces/web/app.css", "app.css")}, and for the editor ${ex("src/fuzzyscout/interfaces/web/editor.js", "editor.js")}, ${ex("src/fuzzyscout/interfaces/web/editor.css", "editor.css")}) that performs <strong>no inference</strong>: every score is computed by the API (the editor only recomputes membership curves locally, for the preview, and the charts only write out each degree's computation with the engine's formulas, the API's degrees being authoritative). On load — and after every change made in the editor — ${ex("src/fuzzyscout/interfaces/web/app.js::reloadReference", "reloadReference")} reads <code>/positions</code>, <code>/players</code>, <code>/variables</code> and <code>/knowledge</code>. Every tab has its own address (<code>#/recherche</code>, <code>#/commande</code>, <code>#/connaissances</code>…); the Comparer and Sélection tabs show a counter. Everywhere, hovering over (or clicking) a value shows its computation with the real numbers, and a “?” button explains a notion; these explanations and the “Comment ça marche” page come from ${ex("src/fuzzyscout/interfaces/web/explain.js", "explain.js")} and ${ex("src/fuzzyscout/interfaces/web/explain.css", "explain.css")}.`,
              `شغّل <code>scout</code> أو <code>fuzzyscout serve</code> ثم افتح <code>http://127.0.0.1:8000</code>. صفحة واحدة بـHTML/CSS/JavaScript دون أي اعتمادية (${ex("src/fuzzyscout/interfaces/web/index.html", "index.html")} و${ex("src/fuzzyscout/interfaces/web/app.js", "app.js")} و${ex("src/fuzzyscout/interfaces/web/app.css", "app.css")}، وللمحرّر ${ex("src/fuzzyscout/interfaces/web/editor.js", "editor.js")} و${ex("src/fuzzyscout/interfaces/web/editor.css", "editor.css")})، و<strong>لا تُجري أي استدلال</strong>: فكل الدرجات تحسبها واجهة برمجة التطبيقات (ولا يعيد المحرّر محليًا إلا حساب منحنيات الانتماء للمعاينة، ولا تفعل الرسوم سوى كتابة حساب كل درجة بصيغ المحرك، والمرجع درجات واجهة برمجة التطبيقات). وعند التحميل — وبعد كل تعديل في المحرّر — تقرأ ${ex("src/fuzzyscout/interfaces/web/app.js::reloadReference", "reloadReference")} المسارات <code>/positions</code> و<code>/players</code> و<code>/variables</code> و<code>/knowledge</code>. ولكل تبويب عنوانه (<code>#/recherche</code> و<code>#/commande</code> و<code>#/connaissances</code>…)، ويعرض تبويبا Comparer وSélection عدّادًا. وفي كل مكان، يُظهر التمرير فوق قيمة (أو النقر عليها) حسابَها بالأرقام الفعلية، ويشرح زر «?» مفهومًا ما؛ وتأتي هذه الشروح وصفحة «Comment ça marche» من ${ex("src/fuzzyscout/interfaces/web/explain.js", "explain.js")} و${ex("src/fuzzyscout/interfaces/web/explain.css", "explain.css")}.`
            ),
          },
          {
            table: {
              head: [T("Écran", "Screen", "الشاشة"), T("Adresse", "Address", "العنوان"), T("Routes API", "API routes", "مسارات الواجهة")],
              rows: [
                [T("Recherche", "Recherche (search)", "Recherche (البحث)"), "<code>#/recherche</code>", "<code>POST /rankings</code>"],
                [T("Fiche joueur (fenêtre)", "Player sheet (dialog)", "بطاقة اللاعب (نافذة)"), "—", "<code>POST /evaluations</code> (<code>trace</code>)"],
                [T("Commande Scout", "Commande Scout", "Commande Scout"), "<code>#/commande</code>", "<code>GET /commande</code>, <code>POST /commande/evaluations</code>, <code>GET /commande/joueurs/{id}</code>, <code>POST /commande/classements</code>"],
                [T("Comparer", "Comparer (compare)", "Comparer (المقارنة)"), "<code>#/comparer</code>", "<code>POST /evaluations</code>"],
                [T("Simulateur", "Simulateur (simulator)", "Simulateur (المحاكي)"), "<code>#/simulateur</code>", "<code>POST /evaluations/ad-hoc</code> (<code>trace</code>)"],
                [T("Règles", "Règles (rules)", "Règles (القواعد)"), "<code>#/regles</code>", "<code>GET /knowledge/{poste}</code>, <code>GET /variables</code>"],
                [T("Sélection", "Sélection (shortlist)", "Sélection (القائمة المختارة)"), "<code>#/selection</code>", "<code>POST /evaluations</code>"],
                [T("Connaissances", "Connaissances (knowledge editor)", "Connaissances (محرّر المعرفة)"), "<code>#/connaissances</code>", "<code>GET /editeur</code>, <code>GET</code> / <code>PUT</code> / <code>DELETE /editeur/fichiers/{chemin}</code>, <code>POST /editeur/valider</code>, <code>POST /editeur/postes</code>, <code>DELETE /editeur/postes/{code}</code>"],
                [T("Comment ça marche", "Comment ça marche (how it works)", "Comment ça marche (كيف يعمل)"), "<code>#/guide</code>, <code>#/guide/&lt;section&gt;</code>", "<code>POST /rankings</code>, <code>POST /evaluations</code> (<code>trace</code>), <code>GET /commande</code>"],
              ],
            },
          },
          { h3: T("Recherche", "Recherche (search)", "Recherche (البحث)") },
          {
            list: [
              T("Choisir un poste parmi les cartes (libellé + description) ; attaquant par défaut.", "Pick a position among the cards (label + description); striker by default.", "اختيار مركز من البطاقات (التسمية + الوصف)؛ والمهاجم افتراضيًا."),
              T("Poser les contraintes : budget maximum (M€), âge maximum (17 à 40 ans, 40 = sans limite), temps de jeu minimum (0 à 3 000 min), nationalité, « Poste naturel uniquement » ; bouton « Réinitialiser ». Le classement se recalcule à chaque changement.", "Set the constraints: maximum budget (M€), maximum age (17 to 40, 40 = no limit), minimum playing time (0 to 3,000 min), nationality, “Poste naturel uniquement” (natural position only); “Réinitialiser” button. The ranking is recomputed on every change.", "ضبط القيود: الميزانية القصوى (مليون يورو)، والعمر الأقصى (من 17 إلى 40، و40 = دون حد)، والحد الأدنى لوقت اللعب (من 0 إلى 3000 دقيقة)، والجنسية، و«Poste naturel uniquement» (المركز الأصلي فقط)؛ مع زر «Réinitialiser». ويُعاد حساب الترتيب عند كل تغيير."),
              T("Lire le résumé (classés / candidats / exclus), filtrer par nom ou club, trier en cliquant sur les en-têtes (#, joueur, âge, valeur, aptitude, technique, physique, profil).", "Read the summary (ranked / candidates / excluded), filter by name or club, sort by clicking the headers (#, player, age, value, aptitude, technique, physique, profil).", "قراءة الملخص (المرتَّبون / المرشحون / المستبعدون)، والتصفية بالاسم أو النادي، والفرز بالنقر على رؤوس الأعمدة (#، اللاعب، العمر، القيمة، الملاءمة، التقنية، البدنية، الملمح)."),
              T("Par ligne : ☆ ajoute à la sélection (pour ce poste), ⇄ ajoute à la comparaison ; un clic (ou <code>Entrée</code>) ouvre la fiche joueur.", "Per row: ☆ adds to the shortlist (for this position), ⇄ adds to the comparison; a click (or <code>Enter</code>) opens the player sheet.", "لكل سطر: ☆ يضيف إلى القائمة المختارة (لهذا المركز)، و⇄ يضيف إلى المقارنة؛ والنقر (أو <code>Enter</code>) يفتح بطاقة اللاعب."),
              T("« N joueur(s) exclu(s) — voir pourquoi » liste les exclus et la raison (statistiques manquantes, contrainte non respectée).", "“N joueur(s) exclu(s) — voir pourquoi” lists the excluded players and the reason (missing statistics, constraint not met).", "يسرد «N joueur(s) exclu(s) — voir pourquoi» المستبعدين وسبب الاستبعاد (إحصاءات ناقصة أو قيد غير مستوفى)."),
            ],
          },
          { h3: T("Fiche joueur", "Player sheet", "بطاقة اللاعب") },
          {
            list: [
              T("Identité et faits : âge, taille, valeur, contrat restant, temps de jeu, jours de blessure.", "Identity and facts: age, height, value, remaining contract, playing time, injury days.", "الهوية والمعطيات: العمر والطول والقيمة والمدة المتبقية من العقد ووقت اللعب وأيام الإصابة."),
              T("Sélecteur « Poste évalué » : réévaluer le même joueur à un autre poste.", "“Poste évalué” selector: re-evaluate the same player at another position.", "منتقي «Poste évalué»: إعادة تقييم اللاعب نفسه في مركز آخر."),
              T("Boutons ☆ Sélectionner, ⇄ Comparer et « Et si… ? » (ouvre le simulateur prérempli avec ce joueur à ce poste).", "Buttons ☆ Sélectionner, ⇄ Comparer and “Et si… ?” (opens the simulator pre-filled with this player at this position).", "الأزرار ☆ Sélectionner و⇄ Comparer و«Et si… ?» (يفتح المحاكي مملوءًا مسبقًا بهذا اللاعب في هذا المركز)."),
              T("Aptitude et notes technique / physique / profil, puis « Pourquoi ce verdict ? », <strong>avec toutes les valeurs</strong> : la vue d'ensemble « notes intermédiaires → aptitude », puis pour chaque étape les courbes d'appartenance — degrés 0 / 0,5 / 1 en ordonnée, paramètres des formes en abscisse, valeur du joueur et degré atteint sur chaque courbe — avec, sous chacune, la forme, les paramètres et le calcul du degré de chaque terme, les règles déclenchées avec le calcul de leur force, et la forme agrégée dont le centre de gravité, chiffré (Σ x·μ / Σ μ), donne la note (détail ci-dessous, <a href=\"#/usage/web-explain\">Lire l'explication d'une note</a>).", "Aptitude and technique / physique / profil scores, then “Pourquoi ce verdict ?”, <strong>with every value</strong>: the “intermediate scores → aptitude” overview, then for every stage the membership curves — degrees 0 / 0.5 / 1 on the y-axis, shape parameters on the x-axis, the player's value and the degree reached on each curve — with, under each one, the shape, parameters and degree computation of every term, the fired rules with the computation of their strength, and the aggregated shape whose centre of gravity, with its numbers (Σ x·μ / Σ μ), gives the score (details below, <a href=\"#/usage/web-explain\">Reading a score's explanation</a>).", "درجة الملاءمة والدرجات التقنية والبدنية والملمح، ثم «Pourquoi ce verdict ?» <strong>بكل القيم</strong>: النظرة العامة «الدرجات الوسيطة ← الملاءمة»، ثم لكل مرحلة منحنيات الانتماء — الدرجات 0 و0.5 و1 على المحور العمودي، ومعاملات الأشكال على المحور الأفقي، وقيمة اللاعب والدرجة المبلوغة على كل منحنى — وتحت كل منها شكل كل حدّ لغوي ومعاملاته وحساب درجته، ثم القواعد المُفعَّلة مع حساب قوتها، والشكل المجمَّع الذي يعطي مركز ثقله، بأرقامه (Σ x·μ / Σ μ)، الدرجة (التفاصيل أدناه في <a href=\"#/usage/web-explain\">قراءة تفسير درجة</a>)."),
              T("Joueur non évaluable à ce poste : message d'erreur et invitation à compléter ses statistiques dans le simulateur. Fermer : ✕, clic sur le fond ou <code>Échap</code>.", "Player not evaluable at this position: error message and a hint to complete their statistics in the simulator. Close: ✕, click on the backdrop or <code>Esc</code>.", "إذا تعذّر تقييم اللاعب في هذا المركز: رسالة خطأ ودعوة إلى إكمال إحصاءاته في المحاكي. الإغلاق: ✕ أو النقر على الخلفية أو <code>Esc</code>."),
            ],
          },
          { h3: T("Commande Scout", "Commande Scout", "Commande Scout") },
          {
            list: [
              T("<strong>Un joueur (cas 1)</strong> : pour chacune des neuf mesures, groupées par variable déduite, choisir la forme — <em>Valeur</em> (curseur), <em>Intervalle</em> (bornes « de » / « à ») ou <em>Catégorie</em> (boutons des termes) ; chaque mesure est une carte dont la courbe montre la valeur, la bande ou le terme avec tous leurs nombres, et dont la liste donne la forme, les paramètres et le calcul du degré de chaque terme (formule pour une valeur, meilleur degré atteint dans l'intervalle, 1 ou 0 pour une catégorie). Le bandeau collant (niveau 1 à 6, jauge à six crans, valeur défuzzifiée, et les trois variables déduites avec leur score et leur terme) et le raisonnement étape par étape — calcul de la force de chaque règle, puis forme agrégée et défuzzification de chaque étape (les termes de la dernière étape nommés « Niveau 1 » à « Niveau 6 ») — se mettent à jour en direct.", "<strong>Un joueur (case 1)</strong>: for each of the nine measures, grouped by deduced variable, choose the form — <em>Valeur</em> (slider), <em>Intervalle</em> (“de” / “à” bounds) or <em>Catégorie</em> (term buttons); each measure is a card whose curve shows the value, the band or the term with all their numbers, and whose list gives the shape, parameters and degree computation of every term (formula for a value, best degree reached inside the interval, 1 or 0 for a category). The sticky bar (level 1 to 6, six-notch gauge, defuzzified value, and the three deduced variables with their score and term) and the stage-by-stage reasoning — strength computation of every rule, then aggregated shape and defuzzification of every stage (the last stage's terms named “Niveau 1” to “Niveau 6”) — update live.", "<strong>Un joueur (الحالة 1)</strong>: لكل قياس من القياسات التسعة، مجمَّعة حسب المتغير المستنتَج، يُختار الشكل — <em>Valeur</em> (منزلق) أو <em>Intervalle</em> (حدّان «de» و«à») أو <em>Catégorie</em> (أزرار الحدود اللغوية)؛ وكل قياس بطاقةٌ يعرض منحناها القيمة أو الشريط أو الحدّ بكل أرقامها، وتعطي قائمتها شكل كل حدّ ومعاملاته وحساب درجته (الصيغة للقيمة، وأفضل درجة داخل المجال، و1 أو 0 للفئة). ويتحدّث مباشرةً كلٌّ من الشريط الثابت (المستوى من 1 إلى 6 بمقياس من ست درجات، والقيمة بعد إزالة التضبيب، والمتغيرات المستنتَجة الثلاثة بدرجتها وحدّها) والاستدلال مرحلةً مرحلة — حساب قوة كل قاعدة، ثم الشكل المجمَّع وإزالة التضبيب في كل مرحلة (مع تسمية حدود المرحلة الأخيرة «Niveau 1» إلى «Niveau 6»)."),
              T("« Partir d'un joueur du jeu de données » reprend ses observations (intervalles et catégories compris) ; « Réinitialiser » revient à une saisie libre.", "“Partir d'un joueur du jeu de données” loads a player's observations (intervals and categories included); “Réinitialiser” returns to free input.", "«Partir d'un joueur du jeu de données» يستورد ملاحظات لاعب (بما فيها المجالات والفئات)؛ و«Réinitialiser» يعيد إلى الإدخال الحر."),
              T("<strong>Joueurs d'un même poste (cas 2)</strong> : choisir un poste (ou tous) ; tableau classé par niveau avec les trois variables déduites et le nombre d'observations floues de chaque joueur ; les non-évaluables sont listés avec la raison. Un clic ouvre le raisonnement complet du joueur, d'où « Modifier ses observations » renvoie au cas 1.", "<strong>Joueurs d'un même poste (case 2)</strong>: pick a position (or all); table ranked by level with the three deduced variables and each player's number of fuzzy observations; non-evaluable players are listed with the reason. A click opens the player's full reasoning, from which “Modifier ses observations” goes back to case 1.", "<strong>Joueurs d'un même poste (الحالة 2)</strong>: اختيار مركز (أو الكل)؛ جدول مرتَّب حسب المستوى مع المتغيرات المستنتَجة الثلاثة وعدد الملاحظات الضبابية لكل لاعب؛ ويُسرد من تعذّر تقييمهم مع السبب. والنقر يفتح الاستدلال الكامل للاعب، ومنه يعيد «Modifier ses observations» إلى الحالة 1."),
              T("<strong>Règles du système</strong> : enchaînement des étapes, barème des points (favorable 2, intermédiaire 1, défavorable 0), les 108 règles en clair et le vocabulaire (courbes de chaque terme).", "<strong>Règles du système</strong>: stage flow, points scale (favourable 2, intermediate 1, unfavourable 0), the 108 rules in plain text and the vocabulary (curves of every term).", "<strong>Règles du système</strong>: تسلسل المراحل، وسلّم النقاط (المواتي 2، والمتوسط 1، وغير المواتي 0)، والقواعد الـ108 بلغة واضحة، والمفردات (منحنيات كل حدّ لغوي)."),
            ],
          },
          { h3: T("Comparer", "Comparer (compare)", "Comparer (المقارنة)") },
          {
            list: [
              T("Jusqu'à 3 joueurs côte à côte, évalués au même poste (sélecteur) par les mêmes règles ; ajout par la liste ou par ⇄, retrait par ✕.", "Up to 3 players side by side, evaluated at the same position (selector) by the same rules; add from the list or with ⇄, remove with ✕.", "حتى ثلاثة لاعبين جنبًا إلى جنب، يُقيَّمون في المركز نفسه (منتقٍ) بالقواعد نفسها؛ والإضافة من القائمة أو بالزر ⇄، والإزالة بـ✕."),
              T("Barres pour l'aptitude, la technique, le physique et le profil ; tableau des statistiques utilisées par les règles (plus valeur marchande et contrat), « manquant » si absente ; un joueur non évaluable est signalé.", "Bars for aptitude, technique, physique and profil; table of the statistics used by the rules (plus market value and contract), “manquant” if absent; a non-evaluable player is flagged.", "أشرطة للملاءمة والتقنية والبدنية والملمح؛ وجدول للإحصاءات التي تستعملها القواعد (مع القيمة السوقية والعقد)، و«manquant» عند الغياب؛ ويُنبَّه إلى اللاعب غير القابل للتقييم."),
            ],
          },
          { h3: T("Simulateur", "Simulateur (simulator)", "Simulateur (المحاكي)") },
          {
            list: [
              T("Choisir le poste, partir d'un joueur ou d'aucun (milieu des échelles). Sous la barre d'outils, un <strong>bandeau collant</strong> garde en vue l'aptitude et les notes technique / physique / profil pendant qu'on fait défiler la page.", "Pick the position, start from a player or from none (middle of the scales). Under the toolbar, a <strong>sticky bar</strong> keeps the aptitude and the technique / physique / profil scores in view while the page scrolls.", "اختيار المركز، والانطلاق من لاعب أو من لا أحد (منتصف المقاييس). وتحت شريط الأدوات <strong>شريط ثابت</strong> يُبقي الملاءمة والدرجات التقنية والبدنية والملمح ظاهرةً أثناء تمرير الصفحة."),
              T("Une section par étape (technique, physique, profil), avec sa note en direct dans son en-tête et une grille de <strong>cartes</strong>, une par statistique requise : curseur borné à l'univers, courbes avec la valeur et toutes leurs graduations, puis la liste des termes avec leur forme, leurs paramètres et le calcul du degré (ex. « (0,69 − 0,55) / (0,8 − 0,55) = 0,56 »). Courbes et calculs suivent le curseur pendant le glissement ; les degrés renvoyés par l'API les confirment dès la réponse. « (valeur par défaut) » signale une statistique absente du joueur.", "One section per stage (technique, physique, profil), with its live score in its header and a grid of <strong>cards</strong>, one per required statistic: slider bounded to the universe, curves with the value and all their graduations, then the list of terms with their shape, parameters and degree computation (e.g. « (0,69 − 0,55) / (0,8 − 0,55) = 0,56 »). Curves and computations follow the slider while it moves; the degrees returned by the API confirm them as soon as the response arrives. “(valeur par défaut)” flags a statistic the player lacks.", "قسم لكل مرحلة (التقنية والبدنية والملمح) تظهر درجته المباشرة في ترويسته، وفيه شبكة من <strong>البطاقات</strong>، بطاقة لكل إحصائية مطلوبة: منزلق محصور في مجال خطابها، ومنحنيات تحمل القيمة وكل تدريجاتها، ثم قائمة الحدود اللغوية بشكلها ومعاملاتها وحساب درجتها (مثل « (0,69 − 0,55) / (0,8 − 0,55) = 0,56 »). وتتبع المنحنياتُ والحساباتُ المنزلقَ أثناء تحريكه، ثم تؤكّدها الدرجات التي تعيدها واجهة برمجة التطبيقات فور وصول الرد. وتشير «(valeur par défaut)» إلى إحصائية لا يملكها اللاعب."),
              T("Sous les cartes, le panneau pleine largeur « Comment la note finale est calculée » : vue d'ensemble du pipeline puis, étape par étape, règles avec le calcul de leur force et forme agrégée de la note avec ses deux sommes (côte à côte sur un écran large) ; il n'y a plus de colonne de résultat ni de barre de défilement intérieure. « Réinitialiser » recharge les valeurs de départ.", "Below the cards, the full-width “Comment la note finale est calculée” panel: pipeline overview then, stage by stage, rules with their strength computation and the score's aggregated shape with its two sums (side by side on a wide screen); there is no result column or inner scrollbar any more. “Réinitialiser” reloads the starting values.", "وتحت البطاقات لوحة بعرض الصفحة «Comment la note finale est calculée»: نظرة عامة على خط المعالجة ثم، مرحلةً مرحلة، القواعد مع حساب قوتها والشكل المجمَّع للدرجة مع مجموعيه (جنبًا إلى جنب على الشاشة العريضة)؛ ولم يعد ثمة عمود للنتيجة ولا شريط تمرير داخلي. ويعيد «Réinitialiser» تحميل القيم الابتدائية."),
            ],
          },
          { h3: T("Règles", "Règles (rules)", "Règles (القواعد)") },
          {
            list: [
              T("Pour un poste : l'enchaînement des quatre étapes (entrées, nombre de règles), puis chaque base en clair — identifiant, règle mise en forme, poids s'il est inférieur à 1, description.", "For a position: the flow of the four stages (inputs, rule count), then every base in plain text — identifier, formatted rule, weight when below 1, description.", "لمركز معيّن: تسلسل المراحل الأربع (المدخلات وعدد القواعد)، ثم كل قاعدة بلغة واضحة — المعرّف والقاعدة المنسَّقة والوزن إن كان دون 1 والوصف."),
              T("« Vocabulaire » : une carte par variable avec les courbes de ses termes, graduées aux paramètres de chaque forme, et la liste de ses termes avec leur forme, leurs paramètres et ce qu'ils disent (« vaut 1 en 28, 0 hors de ]23 ; 32[ ») ; survoler une courbe affiche les degrés. Pour modifier ces règles et ces courbes, l'onglet <a href=\"#/usage/web-editor\">Connaissances</a>.", "“Vocabulaire”: one card per variable with the curves of its terms, graduated at every shape's parameters, and the list of its terms with their shape, parameters and what they say (« vaut 1 en 28, 0 hors de ]23 ; 32[ »); hovering a curve shows the degrees. To change these rules and curves, use the <a href=\"#/usage/web-editor\">Connaissances</a> tab.", "«Vocabulaire»: بطاقة لكل متغير مع منحنيات حدوده اللغوية مدرَّجةً عند معاملات كل شكل، وقائمة حدوده بشكلها ومعاملاتها وما تعنيه (« vaut 1 en 28, 0 hors de ]23 ; 32[ »)؛ وتمرير المؤشر على المنحنى يعرض الدرجات. ولتعديل هذه القواعد والمنحنيات استعمل تبويب <a href=\"#/usage/web-editor\">Connaissances</a>."),
            ],
          },
          { h3: T("Sélection", "Sélection (shortlist)", "Sélection (القائمة المختارة)") },
          {
            list: [
              T("Les joueurs retenus avec ☆, chacun au poste pour lequel il a été repéré, réévalués et triés par aptitude ; ★ retire un joueur.", "Players kept with ☆, each at the position they were spotted for, re-evaluated and sorted by aptitude; ★ removes a player.", "اللاعبون المختارون بـ☆، كلٌّ في المركز الذي رُصد له، يُعاد تقييمهم ويُرتَّبون حسب الملاءمة؛ ويزيل ★ اللاعب."),
              T("« Exporter en CSV » télécharge <code>selection-fuzzy-scouting.csv</code> (séparateur <code>;</code>, UTF-8 avec BOM pour Excel) : <code>id;nom;club;nationalite;poste_vise;age;valeur_marche_meur;aptitude;niveau;technique;physique;profil</code> (<code>niveau</code> = libellé de l'aptitude).", "“Exporter en CSV” downloads <code>selection-fuzzy-scouting.csv</code> (<code>;</code> separator, UTF-8 with BOM for Excel): <code>id;nom;club;nationalite;poste_vise;age;valeur_marche_meur;aptitude;niveau;technique;physique;profil</code> (<code>niveau</code> = aptitude label).", "ينزّل «Exporter en CSV» الملف <code>selection-fuzzy-scouting.csv</code> (الفاصل <code>;</code>، وUTF-8 مع BOM لأجل Excel): <code>id;nom;club;nationalite;poste_vise;age;valeur_marche_meur;aptitude;niveau;technique;physique;profil</code> (<code>niveau</code> = تسمية الملاءمة)."),
              T("La sélection et la comparaison sont conservées dans le navigateur (<code>localStorage</code>, clés <code>fuzzyscout.shortlist</code> et <code>fuzzyscout.compare</code>) ; la page fonctionne aussi sans stockage.", "The shortlist and the comparison are kept in the browser (<code>localStorage</code>, keys <code>fuzzyscout.shortlist</code> and <code>fuzzyscout.compare</code>); the page also works without storage.", "تُحفظ القائمة المختارة والمقارنة في المتصفح (<code>localStorage</code> بالمفتاحين <code>fuzzyscout.shortlist</code> و<code>fuzzyscout.compare</code>)، وتعمل الصفحة أيضًا دون تخزين."),
            ],
          },
          {
            callout: T(
              "Ouverte directement depuis le disque (<code>file://</code>), la page affiche « Cette page doit être ouverte via le serveur » ; si le serveur ne répond pas : « Impossible de joindre l'API ».",
              "Opened straight from disk (<code>file://</code>), the page shows “Cette page doit être ouverte via le serveur”; if the server does not answer: “Impossible de joindre l'API”.",
              "إذا فُتحت الصفحة من القرص مباشرة (<code>file://</code>) عرضت «Cette page doit être ouverte via le serveur»؛ وإذا لم يُجب الخادم: «Impossible de joindre l'API»."
            ),
            kind: "info",
          },
        ],
      },

      // ------------------------------------------------------------------ explication d'une note (web)
      {
        id: "web-explain",
        title: T("Lire l'explication d'une note", "Reading a score's explanation", "قراءة تفسير درجة"),
        blocks: [
          {
            p: T(
              `La fiche joueur (« Pourquoi ce verdict ? »), le simulateur (« Comment la note finale est calculée ») et la commande Scout montrent <strong>comment</strong> chaque note est obtenue, chiffres à l'appui. Aucune inférence n'est refaite dans le navigateur : les nombres viennent de la trace de l'API (<code>entrees_floues</code>, <code>regles_declenchees</code> avec <code>poids</code>, <code>conclusions</code>, <code>explications_sorties</code> et son <code>calcul</code>) et des formes de <code>/variables</code> (<code>type</code>, <code>parametres</code>) — le navigateur réécrit seulement le calcul de chaque degré avec les formules du moteur, les degrés de l'API faisant foi —, mis en forme par cinq fonctions de ${ex("src/fuzzyscout/interfaces/web/app.js", "app.js")}.`,
              `The player sheet (“Pourquoi ce verdict ?”), the simulator (“Comment la note finale est calculée”) and the commande Scout show <strong>how</strong> each score is obtained, numbers included. No inference is redone in the browser: the numbers come from the API trace (<code>entrees_floues</code>, <code>regles_declenchees</code> with <code>poids</code>, <code>conclusions</code>, <code>explications_sorties</code> and its <code>calcul</code>) and from the shapes of <code>/variables</code> (<code>type</code>, <code>parametres</code>) — the browser only writes out each degree's computation with the engine's formulas, the API's degrees being authoritative —, laid out by five functions of ${ex("src/fuzzyscout/interfaces/web/app.js", "app.js")}.`,
              `تُظهر بطاقة اللاعب («Pourquoi ce verdict ?») والمحاكي («Comment la note finale est calculée») وcommande Scout <strong>كيف</strong> تُحسب كل درجة بالأرقام. ولا يُعاد أي استدلال في المتصفح: فالأرقام تأتي من أثر واجهة برمجة التطبيقات (<code>entrees_floues</code> و<code>regles_declenchees</code> مع <code>poids</code> و<code>conclusions</code> و<code>explications_sorties</code> وحقلها <code>calcul</code>) ومن أشكال <code>/variables</code> (<code>type</code> و<code>parametres</code>) — ولا يفعل المتصفح سوى كتابة حساب كل درجة بصيغ المحرك، والمرجع درجات واجهة برمجة التطبيقات —، وتنسّقها خمس دوال في ${ex("src/fuzzyscout/interfaces/web/app.js", "app.js")}.`
            ),
          },
          {
            steps: [
              {
                title: T("Vue d'ensemble du pipeline", "Pipeline overview", "نظرة عامة على خط المعالجة"),
                body: T(
                  `${ex("src/fuzzyscout/interfaces/web/app.js::pipelineHtml", "pipelineHtml")} : une case par note intermédiaire (technique, physique, profil) avec sa valeur, son terme et sa jauge, une flèche « notes transmises » qui nomme les entrées de la dernière étape, puis la case finale <em>Aptitude</em> et la phrase « Aptitude = combinaison des notes par 16 règles (N déclenchées) ».`,
                  `${ex("src/fuzzyscout/interfaces/web/app.js::pipelineHtml", "pipelineHtml")}: one box per intermediate score (technique, physique, profil) with its value, its term and its gauge, a “notes transmises” arrow naming the last stage's inputs, then the final <em>Aptitude</em> box and the sentence “Aptitude = combinaison des notes par 16 règles (N déclenchées)”.`,
                  `${ex("src/fuzzyscout/interfaces/web/app.js::pipelineHtml", "pipelineHtml")}: خانة لكل درجة وسيطة (technique وphysique وprofil) بقيمتها وحدّها اللغوي ومقياسها، وسهم «notes transmises» يسمّي مدخلات المرحلة الأخيرة، ثم الخانة النهائية <em>Aptitude</em> والعبارة «Aptitude = combinaison des notes par 16 règles (N déclenchées)».`
                ),
              },
              {
                title: T("Des courbes qui portent leurs valeurs", "Curves that carry their values", "منحنيات تحمل قيمها"),
                body: T(
                  `${ex("src/fuzzyscout/interfaces/web/app.js::mfChart", "mfChart")}<code>(variable, valeur, {values: true})</code> affiche toutes les valeurs : degrés 0 / 0,5 / 1 en ordonnée sur une grille pointillée ; en abscisse, les bornes de l'univers et chaque paramètre des formes (${ex("src/fuzzyscout/interfaces/web/app.js::breakpoints", "breakpoints")}, sur deux lignes qui ne se chevauchent pas) ; au-dessus, la valeur mesurée et son unité, l'intervalle <code>[a ; b]</code> ou la catégorie ; sur chaque courbe, une pastille au degré atteint, reliée à l'axe des degrés par un pointillé (pour un intervalle, au meilleur degré dans la bande). Sous le graphique, ${ex("src/fuzzyscout/interfaces/web/app.js::mfValuesHtml", "mfValuesHtml")} liste chaque terme : forme et paramètres (« rampe montante (0,55 ; 0,8) »), degré et calcul — « (0,69 − 0,55) / (0,8 − 0,55) = 0,56 », « 0,69 hors de ]0,25 ; 0,65[ → 0 », « meilleur degré sur [a ; b], atteint en … » pour un intervalle (possibilité Π = sup μ), « catégorie observée → 1 » pour une catégorie.`,
                  `${ex("src/fuzzyscout/interfaces/web/app.js::mfChart", "mfChart")}<code>(variable, value, {values: true})</code> shows every value: degrees 0 / 0.5 / 1 on the y-axis over a dashed grid; on the x-axis, the universe bounds and every shape parameter (${ex("src/fuzzyscout/interfaces/web/app.js::breakpoints", "breakpoints")}, on two rows that never overlap); on top, the measured value and its unit, the interval <code>[a ; b]</code> or the category; on each curve, a dot at the degree reached, joined to the degree axis by a dotted line (for an interval, at the best degree inside the band). Under the chart, ${ex("src/fuzzyscout/interfaces/web/app.js::mfValuesHtml", "mfValuesHtml")} lists every term: shape and parameters (« rampe montante (0,55 ; 0,8) »), degree and computation — « (0,69 − 0,55) / (0,8 − 0,55) = 0,56 », « 0,69 hors de ]0,25 ; 0,65[ → 0 », « meilleur degré sur [a ; b], atteint en … » for an interval (possibility Π = sup μ), « catégorie observée → 1 » for a category.`,
                  `تعرض ${ex("src/fuzzyscout/interfaces/web/app.js::mfChart", "mfChart")}<code>(variable, value, {values: true})</code> كل القيم: الدرجات 0 و0.5 و1 على المحور العمودي فوق شبكة متقطعة؛ وعلى المحور الأفقي حدَّي مجال الخطاب وكل معاملات الأشكال (${ex("src/fuzzyscout/interfaces/web/app.js::breakpoints", "breakpoints")}، على سطرين لا يتراكبان)؛ وفي الأعلى القيمة المقيسة ووحدتها أو المجال <code>[a ; b]</code> أو الفئة؛ وعلى كل منحنى نقطة عند الدرجة المبلوغة موصولة بمحور الدرجات بخط منقّط (وللمجال عند أفضل درجة داخل الشريط). وتحت الرسم تسرد ${ex("src/fuzzyscout/interfaces/web/app.js::mfValuesHtml", "mfValuesHtml")} كل حدّ لغوي: الشكل والمعاملات (« rampe montante (0,55 ; 0,8) »)، والدرجة والحساب — « (0,69 − 0,55) / (0,8 − 0,55) = 0,56 » و« 0,69 hors de ]0,25 ; 0,65[ → 0 »، و« meilleur degré sur [a ; b], atteint en … » للمجال (الإمكان Π = sup μ)، و« catégorie observée → 1 » للفئة.`
                ),
              },
              {
                title: T("Le calcul de la force de chaque règle", "Each rule's strength computation", "حساب قوة كل قاعدة"),
                body: T(
                  `${ex("src/fuzzyscout/interfaces/web/app.js::ruleCalcHtml", "ruleCalcHtml")} affiche le degré de chaque condition, puis la combinaison : « ET = min(1,00 ; 0,57) = 0,57 » pour une règle en ET seuls, « condition (ET = min, OU = max, NON = 1 − x) = … » dès qu'il y a un OU ou une négation, « × poids 0,4 » si le poids n'est pas 1, et enfin la <strong>force</strong>.`,
                  `${ex("src/fuzzyscout/interfaces/web/app.js::ruleCalcHtml", "ruleCalcHtml")} shows the degree of each condition, then the combination: “ET = min(1,00 ; 0,57) = 0,57” for an AND-only rule, “condition (ET = min, OU = max, NON = 1 − x) = …” as soon as there is an OR or a negation, “× poids 0,4” when the weight is not 1, and finally the <strong>strength</strong>.`,
                  `تعرض ${ex("src/fuzzyscout/interfaces/web/app.js::ruleCalcHtml", "ruleCalcHtml")} درجة كل شرط ثم طريقة الجمع: «ET = min(1,00 ; 0,57) = 0,57» للقاعدة المكوَّنة من ET فقط، و«condition (ET = min, OU = max, NON = 1 − x) = …» متى وُجد OU أو نفي، و«× poids 0,4» إن لم يكن الوزن 1، وأخيرًا <strong>القوة</strong>.`
                ),
              },
              {
                title: T("De la forme agrégée à la note", "From the aggregated shape to the score", "من الشكل المجمَّع إلى الدرجة"),
                body: T(
                  `${ex("src/fuzzyscout/interfaces/web/app.js::outputExplainHtml", "outputExplainHtml")}, pour chaque étape : (1) chaque terme conclu est <em>coupé</em> à la force de ses règles (pastilles et traits pointillés) ; (2) on garde en chaque point la plus haute des formes coupées, la <em>zone colorée</em> tracée depuis <code>explications_sorties.points</code> ; (3) la méthode de défuzzification (${ex("src/fuzzyscout/interfaces/web/app.js::METHODS", "METHODS")} : centre de gravité <code>Σ x·μ(x) / Σ μ(x)</code>, bissectrice ou moyenne des maxima) donne la note, repérée par une ligne verticale, et son terme (${ex("src/fuzzyscout/interfaces/web/app.js::stageLabel", "stageLabel")}). Sous le graphique, gradué aux paramètres des formes, chaque terme de sortie est listé avec sa forme, ses paramètres et sa hauteur de coupe (« μ(x) = min(μ<sub>bonne</sub>(x) ; 0,43) »), puis ${ex("src/fuzzyscout/interfaces/web/app.js::defuzzCalcHtml", "defuzzCalcHtml")} écrit le calcul avec les nombres du moteur (champ <code>calcul</code>) : « Σ x·μ(x) = 8 396,74 et Σ μ(x) = 104,12 (501 points de 0 à 100) → note = 8 396,74 / 104,12 = 80,65 ». Sans aucune règle déclenchée : « note par défaut : milieu de l'échelle ».`,
                  `${ex("src/fuzzyscout/interfaces/web/app.js::outputExplainHtml", "outputExplainHtml")}, for every stage: (1) each concluded term is <em>cut</em> at the strength of its rules (chips and dashed lines); (2) the highest cut shape is kept at each point, the <em>coloured area</em> drawn from <code>explications_sorties.points</code>; (3) the defuzzification method (${ex("src/fuzzyscout/interfaces/web/app.js::METHODS", "METHODS")}: centre of gravity <code>Σ x·μ(x) / Σ μ(x)</code>, bisector or mean of maxima) gives the score, marked by a vertical line, and its term (${ex("src/fuzzyscout/interfaces/web/app.js::stageLabel", "stageLabel")}). Under the chart, graduated at the shape parameters, every output term is listed with its shape, parameters and cut height (« μ(x) = min(μ<sub>bonne</sub>(x) ; 0,43) »), then ${ex("src/fuzzyscout/interfaces/web/app.js::defuzzCalcHtml", "defuzzCalcHtml")} writes the computation with the engine's numbers (the <code>calcul</code> field): « Σ x·μ(x) = 8 396,74 et Σ μ(x) = 104,12 (501 points de 0 à 100) → note = 8 396,74 / 104,12 = 80,65 ». With no rule fired: “note par défaut : milieu de l'échelle”.`,
                  `${ex("src/fuzzyscout/interfaces/web/app.js::outputExplainHtml", "outputExplainHtml")} لكل مرحلة: (1) يُقصّ كل حدّ لغوي مُستنتَج عند قوة قواعده (شارات وخطوط متقطعة)؛ (2) يُحتفظ في كل نقطة بأعلى الأشكال المقصوصة، وهي <em>المنطقة الملوّنة</em> المرسومة من <code>explications_sorties.points</code>؛ (3) تعطي طريقة إزالة التضبيب (${ex("src/fuzzyscout/interfaces/web/app.js::METHODS", "METHODS")}: مركز الثقل <code>Σ x·μ(x) / Σ μ(x)</code> أو المنصِّف أو متوسط القيم العظمى) الدرجةَ، ويحددها خط عمودي، مع حدّها اللغوي (${ex("src/fuzzyscout/interfaces/web/app.js::stageLabel", "stageLabel")}). وتحت الرسم، المدرَّج عند معاملات الأشكال، يُسرد كل حدّ إخراج بشكله ومعاملاته وارتفاع قصّه (« μ(x) = min(μ<sub>bonne</sub>(x) ; 0,43) »)، ثم تكتب ${ex("src/fuzzyscout/interfaces/web/app.js::defuzzCalcHtml", "defuzzCalcHtml")} الحساب بأرقام المحرك (الحقل <code>calcul</code>): « Σ x·μ(x) = 8 396,74 et Σ μ(x) = 104,12 (501 points de 0 à 100) → note = 8 396,74 / 104,12 = 80,65 ». وإن لم تُفعَّل أي قاعدة: «note par défaut : milieu de l'échelle».`
                ),
              },
            ],
          },
          {
            callout: T(
              `Exemple, P036 au poste d'attaquant, étape technique : <code>tirs_cadres_pct</code> = 53,3 est « bonne » à (53,3 − 47) / (58 − 47) = 0,57 ; <code>bonne</code> est coupé à 0,43 et <code>excellente</code> à 0,57 ; Σ x·μ(x) = 8 396,74 et Σ μ(x) = 104,12, d'où un centre de gravité de 80,6 → « excellente ». Les mêmes chiffres se lisent dans la trace JSON (<a href="#/usage/api-trace">La trace</a>) et se manipulent sur la page <a href="#/scores">Scores expliqués</a>.`,
              `Example, P036 as a striker, technique stage: <code>tirs_cadres_pct</code> = 53.3 is “bonne” to (53.3 − 47) / (58 − 47) = 0.57; <code>bonne</code> is cut at 0.43 and <code>excellente</code> at 0.57; Σ x·μ(x) = 8,396.74 and Σ μ(x) = 104.12, hence a centre of gravity of 80.6 → “excellente”. The same numbers can be read in the JSON trace (<a href="#/usage/api-trace">The trace</a>) and played with on the <a href="#/scores">Scores explained</a> page.`,
              `مثال: P036 في مركز المهاجم، المرحلة التقنية: <code>tirs_cadres_pct</code> = 53.3 درجته في «bonne» هي (53.3 − 47) / (58 − 47) = 0.57؛ و<code>bonne</code> مقصوص عند 0.43 و<code>excellente</code> عند 0.57؛ وΣ x·μ(x) = 8396.74 وΣ μ(x) = 104.12، ومن ثَمّ فمركز ثقل المنطقة الملوّنة 80.6 ← «excellente». وتُقرأ الأرقام نفسها في أثر JSON (<a href="#/usage/api-trace">الأثر</a>) ويمكن التحكم فيها في صفحة <a href="#/scores">شرح الدرجات</a>.`
            ),
            kind: "tip",
          },
        ],
      },

      // ------------------------------------------------------------------ éditeur des connaissances (web)
      {
        id: "web-editor",
        title: T("L'écran Connaissances (éditeur des bases)", "The Connaissances screen (knowledge editor)", "شاشة Connaissances (محرّر القواعد)"),
        blocks: [
          {
            p: T(
              `L'onglet <strong>Connaissances</strong> (<code>#/connaissances</code>) permet de modifier <strong>toute l'expertise sans toucher au code</strong> : variables linguistiques, postes, étapes, règles et système de commande Scout. Il est fourni par ${ex("src/fuzzyscout/interfaces/web/editor.js", "editor.js")}, chargé à côté d'<code>app.js</code> dont il réutilise les outils (<code>window.FS_APP</code> : appels API, courbes, rechargement des données), et ne parle qu'aux routes <a href="#/usage/api-editeur"><code>/editeur…</code></a>. À gauche, la liste des fichiers : bibliothèque, catalogue, étapes par dossier (technique, physique, profil, aptitude), commande Scout, chacun avec les postes qui l'utilisent ; à droite, l'éditeur du fichier ouvert.`,
              `The <strong>Connaissances</strong> tab (<code>#/connaissances</code>) lets you change <strong>all the expertise without touching the code</strong>: linguistic variables, positions, stages, rules and the commande Scout system. It is provided by ${ex("src/fuzzyscout/interfaces/web/editor.js", "editor.js")}, loaded next to <code>app.js</code> whose tools it reuses (<code>window.FS_APP</code>: API calls, curves, data reload), and only talks to the <a href="#/usage/api-editeur"><code>/editeur…</code></a> routes. On the left, the list of files: library, catalogue, stages per folder (technique, physique, profil, aptitude), commande Scout, each with the positions that use it; on the right, the editor of the open file.`,
              `يتيح تبويب <strong>Connaissances</strong> (<code>#/connaissances</code>) تعديل <strong>الخبرة كلها دون لمس الكود</strong>: المتغيرات اللغوية والمراكز والمراحل والقواعد ونظام commande Scout. ويوفّره ${ex("src/fuzzyscout/interfaces/web/editor.js", "editor.js")} الذي يُحمَّل إلى جانب <code>app.js</code> ويعيد استعمال أدواته (<code>window.FS_APP</code>: استدعاءات الواجهة والمنحنيات وإعادة تحميل البيانات)، ولا يتخاطب إلا مع المسارات <a href="#/usage/api-editeur"><code>/editeur…</code></a>. وعلى اليسار قائمة الملفات: المكتبة والفهرس والمراحل حسب المجلد (technique وphysique وprofil وaptitude) وcommande Scout، مع المراكز التي تستعمل كل ملف؛ وعلى اليمين محرّر الملف المفتوح.`
            ),
          },
          {
            table: {
              head: [T("Fichier", "File", "الملف"), T("Ce que le formulaire permet", "What the form allows", "ما يتيحه النموذج")],
              rows: [
                [
                  "<code>variables.toml</code>",
                  T(
                    "Liste des variables avec recherche ; ajouter, dupliquer, supprimer, réordonner. Pour chacune : nom, unité, description, univers min / max et ses termes — libellé, forme (triangle, trapèze, rampes, gaussienne, singleton) et paramètres ; changer de forme garde à peu près le même support. Les courbes se redessinent à chaque frappe, « Degrés pour la valeur » donne le degré de chaque terme pour une valeur saisie, et la fiche indique quels postes utilisent la variable.",
                    "Searchable list of variables; add, duplicate, delete, reorder. For each: name, unit, description, universe min / max and its terms — label, shape (triangle, trapezoid, ramps, gaussian, singleton) and parameters; changing the shape keeps roughly the same support. Curves are redrawn at every keystroke, “Degrés pour la valeur” gives each term's degree for a typed value, and the card tells which positions use the variable.",
                    "قائمة المتغيرات مع البحث؛ والإضافة والتكرار والحذف وإعادة الترتيب. ولكل متغير: الاسم والوحدة والوصف والحدّان الأدنى والأعلى لمجال الخطاب وحدوده اللغوية — التسمية والشكل (مثلث، شبه منحرف، منحدرات، غاوسي، مفرد) والمعاملات؛ وتغيير الشكل يحافظ تقريبًا على الحامل نفسه. وتُعاد رسم المنحنيات مع كل نقرة مفتاح، ويعطي «Degrés pour la valeur» درجة كل حدّ لغوي لقيمة مُدخلة، وتبيّن البطاقة المراكز التي تستعمل المتغير."
                  ),
                ],
                [
                  "<code>positions.toml</code>",
                  T(
                    "Chaque poste : code, libellé, description et ses étapes dans l'ordre (choisies parmi les fichiers d'étapes existants). « + Nouveau poste » crée <code>technique/&lt;code&gt;.toml</code> en copiant un fichier technique puis ajoute les étapes communes, ou enchaîne des étapes existantes ; « Supprimer » retire le poste en gardant ses fichiers.",
                    "Each position: code, label, description and its stages in order (picked among the existing stage files). “+ Nouveau poste” creates <code>technique/&lt;code&gt;.toml</code> by copying a technique file then adds the shared stages, or chains existing stages; “Supprimer” removes the position and keeps its files.",
                    "لكل مركز: الرمز والتسمية والوصف ومراحله بالترتيب (تُختار من ملفات المراحل الموجودة). وينشئ «+ Nouveau poste» الملف <code>technique/&lt;code&gt;.toml</code> بنسخ ملف تقنية ثم يضيف المراحل المشتركة، أو يسلسل مراحل موجودة؛ ويزيل «Supprimer» المركز مع الإبقاء على ملفاته."
                  ),
                ],
                [
                  T("Étapes (<code>technique/</code>, <code>physique/</code>, <code>profil/</code>, <code>aptitude/</code>) et <code>commande/</code>", "Stages (<code>technique/</code>, <code>physique/</code>, <code>profil/</code>, <code>aptitude/</code>) and <code>commande/</code>", "المراحل (<code>technique/</code> و<code>physique/</code> و<code>profil/</code> و<code>aptitude/</code>) و<code>commande/</code>"),
                  T(
                    "Système : nom, description, opérateurs ET / OU, implication, agrégation, défuzzification, résolution (vide = défaut : zadeh, min, max, centroid). Entrées et sorties : une variable de la bibliothèque (ses termes et sa courbe s'affichent) ou une variable locale définie dans le fichier. Règles : identifiant, poids dans ]0 ; 1] (vide = 1), description et texte, avec une aide à la saisie — un clic sur un mot-clé ou sur « variable EST terme » l'insère au curseur ; monter, descendre, dupliquer, supprimer.",
                    "System: name, description, AND / OR operators, implication, aggregation, defuzzification, resolution (empty = default: zadeh, min, max, centroid). Inputs and outputs: a library variable (its terms and curve are shown) or a local variable defined in the file. Rules: identifier, weight in ]0 ; 1] (empty = 1), description and text, with typing help — a click on a keyword or on “variable EST terme” inserts it at the cursor; move up, down, duplicate, delete.",
                    "النظام: الاسم والوصف وعوامل ET / OU والاستلزام والتجميع وإزالة التضبيب والدقة (الفارغ = الافتراضي: zadeh وmin وmax وcentroid). المدخلات والمخرجات: متغير من المكتبة (تظهر حدوده ومنحناه) أو متغير محلي معرَّف في الملف. القواعد: المعرّف والوزن في ]0 ; 1] (الفارغ = 1) والوصف والنص، مع مساعدة في الكتابة — فالنقر على كلمة مفتاحية أو على «variable EST terme» يُدرجها عند المؤشر؛ مع الرفع والخفض والتكرار والحذف."
                  ),
                ],
                [
                  T("Nouveau fichier", "New file", "ملف جديد"),
                  T(
                    "« + Nouveau fichier » : dossier et nom, partant d'un modèle vide ou de la copie d'une étape existante. C'est un brouillon tant qu'il n'est pas enregistré ; un fichier d'étape qu'aucun poste n'utilise peut être supprimé (✕).",
                    "“+ Nouveau fichier”: folder and name, starting from an empty template or a copy of an existing stage. It stays a draft until it is saved; a stage file no position uses can be deleted (✕).",
                    "«+ Nouveau fichier»: المجلد والاسم، انطلاقًا من قالب فارغ أو من نسخة مرحلة موجودة. ويبقى مسودة إلى أن يُحفظ؛ ويمكن حذف ملف المرحلة الذي لا يستعمله أي مركز (✕)."
                  ),
                ],
              ],
            },
          },
          {
            p: T(
              `Deux vues du même fichier : <strong>Formulaire</strong> et <strong>TOML brut</strong> (lignes numérotées, ligne fautive surlignée). Passer de l'une à l'autre demande au serveur de rendre le TOML du formulaire ou de relire le TOML (<code>POST /editeur/valider</code>) : les deux restent synchronisés, même quand le fichier est encore invalide. Le formulaire ne garde que le commentaire d'en-tête du fichier ; pour conserver les autres commentaires, enregistrez depuis le TOML brut.`,
              `Two views of the same file: <strong>Formulaire</strong> (form) and <strong>TOML brut</strong> (raw TOML, numbered lines, faulty line highlighted). Switching asks the server to render the form's TOML or to read the TOML back (<code>POST /editeur/valider</code>): both stay in sync, even while the file is still invalid. The form only keeps the file's header comment; to keep the other comments, save from the raw TOML.`,
              `عرضان للملف نفسه: <strong>Formulaire</strong> (النموذج) و<strong>TOML brut</strong> (TOML الخام بأسطر مرقَّمة وتمييز السطر المعيب). والتنقل بينهما يطلب من الخادم توليد TOML النموذج أو إعادة قراءة TOML (<code>POST /editeur/valider</code>)، فيبقى العرضان متزامنين حتى لو كان الملف غير صالح بعد. ولا يحتفظ النموذج إلا بتعليق رأس الملف؛ وللحفاظ على التعليقات الأخرى احفظ من عرض TOML الخام.`
            ),
          },
          {
            steps: [
              {
                title: T("Contrôles immédiats", "Immediate checks", "فحوص فورية"),
                body: T(
                  "Pendant la saisie, le navigateur signale sous chaque élément : nom invalide ou mot-clé, univers min ≥ max, libellé en double, paramètres d'une forme manquants ou mal ordonnés, paramètre hors univers, terme qui n'atteint jamais 1, zone de l'univers couverte par aucun terme, variable inconnue de la bibliothèque, règle mal écrite (même grammaire que le moteur), poids hors ]0 ; 1], identifiant en double, étape introuvable, dernière étape d'un poste qui ne produit pas l'aptitude.",
                  "While typing, the browser flags under each element: invalid name or keyword, universe min ≥ max, duplicate label, missing or misordered shape parameters, parameter outside the universe, term that never reaches 1, part of the universe covered by no term, variable unknown to the library, badly written rule (same grammar as the engine), weight outside ]0 ; 1], duplicate identifier, stage file not found, last stage of a position that does not produce the aptitude.",
                  "أثناء الكتابة ينبّه المتصفح تحت كل عنصر إلى: اسم غير صالح أو كلمة مفتاحية، ومجال خطاب حدّه الأدنى ≥ الأعلى، وتسمية مكررة، ومعاملات شكل ناقصة أو سيئة الترتيب، ومعامل خارج مجال الخطاب، وحدّ لغوي لا يبلغ 1 أبدًا، وجزء من مجال الخطاب لا يغطيه أي حدّ، ومتغير مجهول في المكتبة، وقاعدة مكتوبة خطأً (بالنحو نفسه الذي يعتمده المحرك)، ووزن خارج ]0 ; 1]، ومعرّف مكرر، وملف مرحلة غير موجود، ومرحلة أخيرة لمركز لا تنتج الملاءمة."
                ),
              },
              {
                title: T("Vérifier", "Vérifier (check)", "Vérifier (التحقق)"),
                body: T(
                  "« Vérifier » revalide <strong>toute la base</strong> sur le serveur avec ce fichier, sans rien écrire. Une erreur est localisée : l'éditeur fait défiler jusqu'à la règle, la variable, le terme, le poste ou la ligne en cause ; si c'est un <em>autre</em> fichier qui deviendrait invalide (par exemple une règle qui utilise un terme que vous venez de renommer), un lien permet de l'ouvrir.",
                  "“Vérifier” revalidates <strong>the whole base</strong> on the server with this file, writing nothing. An error is located: the editor scrolls to the offending rule, variable, term, position or line; if it is <em>another</em> file that would become invalid (for instance a rule using a term you just renamed), a link opens it.",
                  "يعيد «Vérifier» التحقق من <strong>القاعدة كلها</strong> على الخادم مع هذا الملف دون كتابة أي شيء. ويُحدَّد موضع الخطأ: إذ ينتقل المحرّر إلى القاعدة أو المتغير أو الحدّ أو المركز أو السطر المعني؛ وإن كان ملف <em>آخر</em> هو الذي سيصبح غير صالح (كقاعدة تستعمل حدًّا غيّرت اسمه للتو) ظهر رابط لفتحه."
                ),
              },
              {
                title: T("Enregistrer", "Enregistrer (save)", "Enregistrer (الحفظ)"),
                body: T(
                  "« Enregistrer » (ou <code>Ctrl+S</code>) refait la même validation, écrit le fichier atomiquement et garde la version précédente dans <code>.backups/</code> (20 par fichier). L'application recharge aussitôt postes, joueurs, variables et résumé des bases (<code>reloadReference</code>) : Recherche, Simulateur ou Règles utilisent déjà la nouvelle connaissance. « Annuler les modifications » recharge le fichier du serveur.",
                  "“Enregistrer” (or <code>Ctrl+S</code>) runs the same validation, writes the file atomically and keeps the previous version in <code>.backups/</code> (20 per file). The application immediately reloads positions, players, variables and the knowledge summary (<code>reloadReference</code>): Recherche, Simulateur or Règles already use the new knowledge. “Annuler les modifications” reloads the file from the server.",
                  "يعيد «Enregistrer» (أو <code>Ctrl+S</code>) التحقق نفسه، ويكتب الملف كتابة ذرية، ويحتفظ بالنسخة السابقة في <code>.backups/</code> (عشرون نسخة لكل ملف). ثم يعيد التطبيق فورًا تحميل المراكز واللاعبين والمتغيرات وملخص القواعد (<code>reloadReference</code>)، فتستعمل Recherche وSimulateur وRègles المعرفة الجديدة مباشرة. ويعيد «Annuler les modifications» تحميل الملف من الخادم."
                ),
              },
            ],
          },
          {
            callout: T(
              `<strong>Lecture seule</strong> : avec <code>FUZZYSCOUT_READ_ONLY=1</code>, un bandeau l'annonce ; on peut parcourir les fichiers et <em>vérifier</em> des modifications, mais pas enregistrer, créer ni supprimer (boutons désactivés, et le serveur répond 403 de toute façon).`,
              `<strong>Read-only</strong>: with <code>FUZZYSCOUT_READ_ONLY=1</code>, a banner says so; you can browse the files and <em>check</em> changes, but not save, create or delete (buttons disabled, and the server answers 403 anyway).`,
              `<strong>القراءة فقط</strong>: مع <code>FUZZYSCOUT_READ_ONLY=1</code> يعلن ذلك شريط في أعلى الصفحة؛ ويمكن تصفح الملفات و<em>التحقق</em> من التعديلات، دون الحفظ أو الإنشاء أو الحذف (الأزرار معطَّلة، ويجيب الخادم بالرمز 403 في كل الأحوال).`
            ),
            kind: "info",
          },
          {
            callout: T(
              "Rien ne se perd par mégarde : quitter l'onglet, fermer la page ou ouvrir un autre fichier avec des modifications non enregistrées demande confirmation, et le dernier fichier ouvert est rouvert à la visite suivante. Le répertoire des bases doit être modifiable par le serveur : installation éditable, ou <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> vers un dossier à vous.",
              "Nothing gets lost by accident: leaving the tab, closing the page or opening another file with unsaved changes asks for confirmation, and the last opened file is reopened on the next visit. The knowledge directory must be writable by the server: editable install, or <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> pointing to a folder of yours.",
              "لا يضيع شيء سهوًا: فمغادرة التبويب أو إغلاق الصفحة أو فتح ملف آخر مع وجود تعديلات غير محفوظة يطلب التأكيد، ويُعاد فتح آخر ملف مفتوح في الزيارة التالية. ويجب أن يكون مجلد القواعد قابلًا للكتابة من الخادم: تثبيت قابل للتعديل، أو توجيه <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> إلى مجلد خاص بك."
            ),
            kind: "tip",
          },
        ],
      },

      // ================================================================== irrigation
      {
        id: "irrigation",
        title: T("La CLI fuzzyirrigation", "The fuzzyirrigation CLI", "سطر الأوامر fuzzyirrigation"),
        blocks: [
          {
            p: T(
              `Seconde application, qui prouve que le moteur est indépendant du domaine : un contrôleur flou (13 règles, ${ex("src/fuzzyirrigation/knowledge/irrigation.toml", "irrigation.toml")}) décide de la durée d'arrosage d'une parcelle. Source : ${ex("src/fuzzyirrigation/cli.py")} ; équivalent <code>python -m fuzzyirrigation.cli</code>.`,
              `Second application, proving that the engine is domain-independent: a fuzzy controller (13 rules, ${ex("src/fuzzyirrigation/knowledge/irrigation.toml", "irrigation.toml")}) decides how long to water a plot. Source: ${ex("src/fuzzyirrigation/cli.py")}; equivalent <code>python -m fuzzyirrigation.cli</code>.`,
              `تطبيق ثانٍ يثبت أن المحرك مستقل عن المجال: متحكم ضبابي (13 قاعدة، ${ex("src/fuzzyirrigation/knowledge/irrigation.toml", "irrigation.toml")}) يقرر مدة ري قطعة أرض. المصدر: ${ex("src/fuzzyirrigation/cli.py")}؛ والمكافئ <code>python -m fuzzyirrigation.cli</code>.`
            ),
          },
          {
            code: "fuzzyirrigation [--knowledge TOML] decide --humidite-sol X --temperature X --humidite-air X\n                [--pluie-prevue X] [--explain] [--json]\nfuzzyirrigation [--knowledge TOML] batch MESURES.csv [--json]\nfuzzyirrigation --version",
            lang: "text",
            title: T("Synopsis", "Synopsis", "الصيغة العامة"),
          },
          {
            table: {
              head: [T("Commande", "Command", "الأمر"), OPT, ROLE, DEF],
              rows: [
                [T("(globale)", "(global)", "(عام)"), "<code>--version</code>", T("Affiche <code>fuzzyirrigation 0.1.0</code>.", "Prints <code>fuzzyirrigation 0.1.0</code>.", "يطبع <code>fuzzyirrigation 0.1.0</code>."), NONE],
                [T("(globale)", "(global)", "(عام)"), "<code>--knowledge TOML</code>", T("Base de connaissances alternative.", "Alternative knowledge base.", "قاعدة معرفة بديلة."), T("base embarquée", "packaged base", "القاعدة المضمَّنة")],
                ["<code>decide</code>", "<code>--humidite-sol X</code>", T("<strong>Obligatoire.</strong> Humidité du sol, % (0 à 100).", "<strong>Required.</strong> Soil moisture, % (0 to 100).", "<strong>إلزامي.</strong> رطوبة التربة بالنسبة المئوية (0 إلى 100)."), NONE],
                ["<code>decide</code>", "<code>--temperature X</code>", T("<strong>Obligatoire.</strong> Température, °C (univers −5 à 50).", "<strong>Required.</strong> Temperature, °C (universe −5 to 50).", "<strong>إلزامي.</strong> درجة الحرارة بالدرجة المئوية (مجال الخطاب من −5 إلى 50)."), NONE],
                ["<code>decide</code>", "<code>--humidite-air X</code>", T("<strong>Obligatoire.</strong> Humidité de l'air, % (0 à 100).", "<strong>Required.</strong> Air humidity, % (0 to 100).", "<strong>إلزامي.</strong> رطوبة الهواء بالنسبة المئوية (0 إلى 100)."), NONE],
                ["<code>decide</code>", "<code>--pluie-prevue X</code>", T("Pluie prévue sur 24 h, mm (≥ 0).", "Rain forecast over 24 h, mm (≥ 0).", "الأمطار المتوقعة خلال 24 ساعة بالمليمتر (≥ 0)."), "<code>0</code>"],
                ["<code>decide</code>", "<code>--explain</code>", T("Ajoute l'explication (entrées, règles, conclusion).", "Adds the explanation (inputs, rules, conclusion).", "يضيف التفسير (المدخلات والقواعد والاستنتاج)."), T("désactivé", "off", "معطَّل")],
                ["<code>decide</code>", "<code>--json</code>", JSON_OUT, T("désactivé", "off", "معطَّل")],
                ["<code>batch</code>", "<code>CSV</code>", T("<strong>Positionnel.</strong> Fichier de mesures (voir ci-dessous).", "<strong>Positional.</strong> Readings file (see below).", "<strong>موضعي.</strong> ملف القياسات (انظر أدناه)."), NONE],
                ["<code>batch</code>", "<code>--json</code>", T("Liste JSON des décisions.", "JSON list of the decisions.", "قائمة JSON بالقرارات."), T("désactivé", "off", "معطَّل")],
              ],
            },
          },
          { h3: T("Format du CSV de batch", "batch CSV format", "صيغة ملف CSV للأمر batch") },
          {
            table: {
              head: [T("Colonne", "Column", "العمود"), T("Requise ?", "Required?", "مطلوب؟"), ROLE],
              rows: [
                ["<code>humidite_sol</code>", T("Oui", "Yes", "نعم"), T("Humidité du sol, %.", "Soil moisture, %.", "رطوبة التربة بالنسبة المئوية.")],
                ["<code>temperature</code>", T("Oui", "Yes", "نعم"), T("Température, °C.", "Temperature, °C.", "درجة الحرارة بالدرجة المئوية.")],
                ["<code>humidite_air</code>", T("Oui", "Yes", "نعم"), T("Humidité de l'air, %.", "Air humidity, %.", "رطوبة الهواء بالنسبة المئوية.")],
                ["<code>pluie_prevue_mm</code>", T("Non", "No", "لا"), T("Pluie prévue, mm ; vide ou absente = 0.", "Rain forecast, mm; empty or missing = 0.", "الأمطار المتوقعة بالمليمتر؛ الفارغ أو الغائب = 0.")],
                ["<code>parcelle</code>", T("Non", "No", "لا"), T("Nom de la parcelle ; défaut « ligne N ».", "Plot name; default “ligne N”.", "اسم القطعة؛ افتراضيًا «ligne N».")],
              ],
            },
          },
          {
            code: "parcelle,humidite_sol,temperature,humidite_air,pluie_prevue_mm\nnord,18,34,28,0\nsud,40,25,55,8\nserre,70,22,60,",
            lang: "text",
            title: "mesures.csv",
          },
          {
            p: T(
              "Séparateur virgule, UTF-8 (BOM toléré). Colonne requise absente ou valeur invalide : erreur avec le numéro de ligne, code 1.",
              "Comma separator, UTF-8 (BOM tolerated). Missing required column or invalid value: error with the line number, exit 1.",
              "الفاصل فاصلة، والترميز UTF-8 (يُتسامح مع BOM). وعند غياب عمود مطلوب أو وجود قيمة غير صالحة: خطأ مع رقم السطر والرمز 1."
            ),
          },
          {
            terminal: [
              {
                cmd: "fuzzyirrigation decide --humidite-sol 18 --temperature 34 --humidite-air 28 --explain",
                out: "parcelle : arroser — 51 min (longue)\nSystème « irrigation »\n  Entrées :\n    humidite_sol = 18 -> sec=1.00, moyen=0.00, humide=0.00\n    temperature = 34 -> froide=0.00, douce=0.00, chaude=0.75\n    humidite_air = 28 -> faible=1.00, moyenne=0.00, elevee=0.00\n    pluie_prevue_mm = 0 -> nulle=1.00, legere=0.00, forte=0.00\n  Règles déclenchées (2/13), par force :\n  - [I12] force=0.80 : SI humidite_sol EST sec ET humidite_air EST faible ET pluie_prevue_mm EST nulle ALORS duree_arrosage EST longue\n  - [I9] force=0.75 : SI humidite_sol EST sec ET temperature EST chaude ET pluie_prevue_mm EST nulle ALORS duree_arrosage EST longue\n  Conclusions :\n    duree_arrosage = 51.21 (longue ; nulle=0.00, courte=0.00, moyenne=0.00, longue=1.00)",
              },
              {
                cmd: "fuzzyirrigation batch mesures.csv",
                out: "nord : arroser — 51 min (longue)\nsud : ne pas arroser — 2 min (nulle)\nserre : ne pas arroser — 2 min (nulle)",
              },
              {
                cmd: "fuzzyirrigation decide --humidite-sol 120 --temperature 20 --humidite-air 50",
                out: "Erreur : humidite_sol doit être un pourcentage entre 0 et 100 (reçu 120.0).",
              },
            ],
          },
          {
            code: '{\n  "parcelle": "parcelle",\n  "mesures": {"humidite_sol": 70.0, "temperature": 22.0, "humidite_air": 60.0, "pluie_prevue_mm": 0.0},\n  "duree_minutes": 2.1,\n  "label": "nulle",\n  "arroser": false,\n  "regles": [{"id": "I4", "force": 1.0}],\n  "avertissements": []\n}',
            lang: "json",
            title: "fuzzyirrigation decide --humidite-sol 70 --temperature 22 --humidite-air 60 --json",
          },
          {
            list: [
              T("« arroser » si la durée atteint le seuil de déclenchement de la pompe (5 min), sinon « ne pas arroser ».", "“arroser” (water) if the duration reaches the pump threshold (5 min), otherwise “ne pas arroser”.", "«arroser» (اسقِ) إذا بلغت المدة عتبة تشغيل المضخة (5 دقائق)، وإلا «ne pas arroser»."),
              T("Codes de retour : 0 succès ; 1 mesure invalide (humidité hors [0, 100], pluie négative), base ou fichier illisible ; 2 erreur d'usage. Une température hors univers est ramenée à la borne avec un avertissement.", "Exit codes: 0 success; 1 invalid reading (humidity outside [0, 100], negative rain), unreadable base or file; 2 usage error. An out-of-universe temperature is clamped with a warning.", "رموز الخروج: 0 نجاح؛ و1 قياس غير صالح (رطوبة خارج [0، 100] أو أمطار سالبة) أو قاعدة أو ملف غير مقروء؛ و2 خطأ في الاستعمال. وتُعاد درجة الحرارة الواقعة خارج مجال الخطاب إلى الحدّ مع تحذير."),
            ],
          },
          {
            code: "from fuzzyirrigation.advisor import IrrigationAdvisor\nfrom fuzzyirrigation.domain import SensorReading\n\nadvisor = IrrigationAdvisor.from_file()            # from_file(\"ma_base.toml\", minimum_minutes=5.0)\ndecision = advisor.decide(SensorReading(humidite_sol=25, temperature=31,\n                                        humidite_air=35, pluie_prevue_mm=0))\nprint(decision.duration_minutes, decision.label, decision.should_irrigate)",
            lang: "python",
            title: T("En Python", "In Python", "في Python"),
          },
        ],
      },

      // ================================================================== bibliothèque
      {
        id: "library",
        title: T("Le moteur comme bibliothèque Python", "The engine as a Python library", "المحرك بوصفه مكتبة Python"),
        blocks: [
          {
            p: T(
              `<code>pip install -e .</code> suffit (aucune dépendance). L'API publique stable est celle de ${ex("src/fuzzyengine/__init__.py")} (<code>__all__</code>) : tout s'importe depuis <code>fuzzyengine</code>.`,
              `<code>pip install -e .</code> is enough (no dependency). The stable public API is that of ${ex("src/fuzzyengine/__init__.py")} (<code>__all__</code>): everything is imported from <code>fuzzyengine</code>.`,
              `يكفي <code>pip install -e .</code> (دون اعتماديات). وواجهة البرمجة العامة المستقرة هي ما يصدّره ${ex("src/fuzzyengine/__init__.py")} (<code>__all__</code>): فكل شيء يُستورد من <code>fuzzyengine</code>.`
            ),
          },
          { h3: T("Construire un système en code", "Building a system in code", "بناء نظام بالكود") },
          {
            p: T(
              `${ex("src/fuzzyengine/system.py::FuzzySystemBuilder", "FuzzySystemBuilder")} assemble variables et règles ; <code>parse_rule(texte, identifiant, poids=1.0, description="")</code> lit le langage de règles (français <code>SI/EST/ET/OU/NON/ALORS</code> ou anglais <code>IF/IS/AND/OR/NOT/THEN</code>). Par défaut : inférence de Mamdani (Zadeh) et centroïde.`,
              `${ex("src/fuzzyengine/system.py::FuzzySystemBuilder", "FuzzySystemBuilder")} assembles variables and rules; <code>parse_rule(text, identifier, weight=1.0, description="")</code> reads the rule language (French <code>SI/EST/ET/OU/NON/ALORS</code> or English <code>IF/IS/AND/OR/NOT/THEN</code>). Defaults: Mamdani inference (Zadeh) and centroid.`,
              `يجمع ${ex("src/fuzzyengine/system.py::FuzzySystemBuilder", "FuzzySystemBuilder")} المتغيرات والقواعد؛ وتقرأ <code>parse_rule(text, identifier, weight=1.0, description="")</code> لغة القواعد (بالفرنسية <code>SI/EST/ET/OU/NON/ALORS</code> أو بالإنجليزية <code>IF/IS/AND/OR/NOT/THEN</code>). والافتراضي: استدلال Mamdani (عوامل Zadeh) ومركز الثقل.`
            ),
          },
          {
            code: 'from fuzzyengine import (\n    FuzzySet, FuzzySystemBuilder, LinguisticVariable, RampDown, RampUp,\n    Trapezoidal, Triangular, Universe, explain_result, parse_rule,\n)\n\nvitesse = LinguisticVariable("vitesse", Universe(0, 100), (\n    FuzzySet("lente", RampDown(20, 40)),\n    FuzzySet("moyenne", Triangular(30, 50, 70)),\n    FuzzySet("rapide", RampUp(60, 80)),\n))\nscore = LinguisticVariable("score", Universe(0, 100), (\n    FuzzySet("faible", Trapezoidal(0, 0, 25, 45)),\n    FuzzySet("bon", Trapezoidal(55, 75, 100, 100)),\n))\nsystem = (\n    FuzzySystemBuilder("demo")\n    .add_input(vitesse).add_output(score)\n    .add_rule(parse_rule("SI vitesse EST rapide ALORS score EST bon", "R1"))\n    .add_rule(parse_rule("SI vitesse EST lente ALORS score EST faible", "R2"))\n    .build()\n)\nresult = system.evaluate({"vitesse": 72})\nprint(result.outputs["score"], result.label("score"))\nprint(explain_result(result))',
            lang: "python",
            title: "demo.py",
          },
          {
            terminal: [
              {
                cmd: "python demo.py",
                out: "80.39658994032395 bon\nSystème « demo »\n  Entrées :\n    vitesse = 72 -> lente=0.00, moyenne=0.00, rapide=0.60\n  Règles déclenchées (1/2), par force :\n  - [R1] force=0.60 : SI vitesse EST rapide ALORS score EST bon\n  Conclusions :\n    score = 80.40 (bon ; faible=0.00, bon=1.00)",
              },
            ],
          },
          { h3: T("Entrées précises ou floues", "Precise or fuzzy inputs", "مدخلات دقيقة أو ضبابية") },
          {
            code: 'from fuzzyengine import Category, Degrees, Interval, parse_observation\n\nsystem.evaluate({"vitesse": Interval(55, 65)}).outputs["score"]        # 78.78…  (moyenne=0.75, rapide=0.25)\nsystem.evaluate({"vitesse": Category("rapide")}).outputs["score"]      # 82.08…  (rapide=1.0)\nsystem.evaluate({"vitesse": Degrees({"rapide": 0.7, "moyenne": 0.3})})  # rapide=0.7, moyenne=0.3\n\nparse_observation("55..65")                 # Interval(lower=55.0, upper=65.0)\nparse_observation("[55 ; 65]")              # Interval(lower=55.0, upper=65.0)\nparse_observation({"min": 55, "max": 65})   # Interval(lower=55.0, upper=65.0)\nparse_observation("rapide")                 # Category(term=\'rapide\')\nparse_observation("34,5")                   # 34.5',
            lang: "python",
          },
          {
            p: T(
              `<code>evaluate()</code> accepte un dictionnaire <code>{entrée: observation}</code> (clés en trop ignorées). Une valeur hors univers est ramenée à la borne avec un avertissement dans <code>result.warnings</code> ; une entrée manquante ou <code>NaN</code> lève <code>EvaluationError</code>. Le résultat (${ex("src/fuzzyengine/system.py::EvaluationResult", "EvaluationResult")}) expose <code>outputs</code>, <code>label(sortie)</code>, <code>fired_rules(minimum_strength=0.0)</code>, <code>inputs</code>, <code>fuzzified_inputs</code>, <code>fuzzified_outputs</code>, <code>observations</code>, <code>conclusions</code>, <code>warnings</code>, ainsi que <code>distributions</code> (l'ensemble flou agrégé de chaque sortie, celui que le défuzzifieur a résumé) et <code>defuzzifier</code> (le nom de la méthode : <code>centroid</code>, <code>bisector</code>, <code>mom</code>…) — de quoi expliquer d'où vient chaque nombre.`,
              `<code>evaluate()</code> takes a <code>{input: observation}</code> dictionary (extra keys ignored). An out-of-universe value is clamped with a warning in <code>result.warnings</code>; a missing or <code>NaN</code> input raises <code>EvaluationError</code>. The result (${ex("src/fuzzyengine/system.py::EvaluationResult", "EvaluationResult")}) exposes <code>outputs</code>, <code>label(output)</code>, <code>fired_rules(minimum_strength=0.0)</code>, <code>inputs</code>, <code>fuzzified_inputs</code>, <code>fuzzified_outputs</code>, <code>observations</code>, <code>conclusions</code>, <code>warnings</code>, plus <code>distributions</code> (the aggregated fuzzy set of every output, the one the defuzzifier summarised) and <code>defuzzifier</code> (the method's name: <code>centroid</code>, <code>bisector</code>, <code>mom</code>…) — enough to explain where every number comes from.`,
              `تقبل <code>evaluate()</code> قاموسًا <code>{مدخل: ملاحظة}</code> (وتُتجاهل المفاتيح الزائدة). وتُعاد القيمة الواقعة خارج مجال الخطاب إلى الحدّ مع تحذير في <code>result.warnings</code>، ويرفع المدخل الغائب أو <code>NaN</code> الاستثناء <code>EvaluationError</code>. وتعرض النتيجة (${ex("src/fuzzyengine/system.py::EvaluationResult", "EvaluationResult")}) الحقول <code>outputs</code> و<code>label(output)</code> و<code>fired_rules(minimum_strength=0.0)</code> و<code>inputs</code> و<code>fuzzified_inputs</code> و<code>fuzzified_outputs</code> و<code>observations</code> و<code>conclusions</code> و<code>warnings</code>، إضافة إلى <code>distributions</code> (المجموعة الضبابية المجمَّعة لكل مخرج، وهي التي لخّصتها إزالة التضبيب) و<code>defuzzifier</code> (اسم الطريقة: <code>centroid</code> أو <code>bisector</code> أو <code>mom</code>…)، وهذا يكفي لتفسير مصدر كل عدد.`
            ),
          },
          { h3: T("Charger un système TOML", "Loading a TOML system", "تحميل نظام من TOML") },
          {
            code: 'from fuzzyengine import explain_result, load_system\n\nsystem = load_system("src/fuzzyirrigation/knowledge/irrigation.toml")\nresult = system.evaluate({"humidite_sol": 18, "temperature": 34,\n                          "humidite_air": 28, "pluie_prevue_mm": 0})\nprint(round(result.outputs["duree_arrosage"], 1), result.label("duree_arrosage"))  # 51.2 longue\nfor activation in result.fired_rules():\n    print(activation.rule.identifier, round(activation.strength, 2))           # I12 0.8 / I9 0.75\nprint(explain_result(result, limit=None))',
            lang: "python",
          },
          {
            p: T(
              `Signatures : ${ex("src/fuzzyengine/loaders/toml_loader.py::load_system", "load_system")}<code>(path, library=None)</code>, <code>load_system_from_dict(data, source="&lt;dict&gt;", library=None)</code>, <code>load_library(path)</code>, ${ex("src/fuzzyengine/explanation.py::explain_result", "explain_result")}<code>(result, syntax=FRENCH, limit=5)</code>. Le format TOML est décrit sur la page <a href="#/knowledge">Bases de connaissances</a>.`,
              `Signatures: ${ex("src/fuzzyengine/loaders/toml_loader.py::load_system", "load_system")}<code>(path, library=None)</code>, <code>load_system_from_dict(data, source="&lt;dict&gt;", library=None)</code>, <code>load_library(path)</code>, ${ex("src/fuzzyengine/explanation.py::explain_result", "explain_result")}<code>(result, syntax=FRENCH, limit=5)</code>. The TOML format is described on the <a href="#/knowledge">Knowledge bases</a> page.`,
              `التواقيع: ${ex("src/fuzzyengine/loaders/toml_loader.py::load_system", "load_system")}<code>(path, library=None)</code> و<code>load_system_from_dict(data, source="&lt;dict&gt;", library=None)</code> و<code>load_library(path)</code> و${ex("src/fuzzyengine/explanation.py::explain_result", "explain_result")}<code>(result, syntax=FRENCH, limit=5)</code>. وتصف صفحة <a href="#/knowledge">قواعد المعرفة</a> صيغة TOML.`
            ),
          },
          { h3: T("Chaîner des systèmes : pipelines", "Chaining systems: pipelines", "تسلسل الأنظمة: خطوط المعالجة") },
          {
            code: 'from fuzzyengine import explain_pipeline, load_library, load_pipeline\n\nK = "src/fuzzyscout/knowledge/"\nlibrary = load_library(K + "variables.toml")\npipeline = load_pipeline(\n    "attaquant",\n    [K + "technique/attaquant.toml", K + "physique/joueur_de_champ.toml",\n     K + "profil/commun.toml", K + "aptitude/commun.toml"],\n    library=library,\n)\nprint(pipeline.required_inputs, pipeline.final_outputs)\nresult = pipeline.evaluate({\n    "buts_p90": 0.62, "xg_p90": 0.55, "tirs_cadres_pct": 49, "passes_cles_p90": 1.4,\n    "vitesse_max_kmh": 34.6, "distance_km_p90": 10.4, "duels_aeriens_pct": 52,\n    "taille_cm": 184, "age": 24, "minutes_jouees": 2600, "blessures_jours": 10,\n})\nprint(round(result.outputs["aptitude"], 2), result.labels["aptitude"])   # 73.03 bonne\nprint(explain_pipeline(result))',
            lang: "python",
          },
          {
            p: T(
              `${ex("src/fuzzyengine/loaders/toml_loader.py::load_pipeline", "load_pipeline")}<code>(name, paths, description="", library=None, chaining="crisp")</code> : les sorties d'une étape deviennent des entrées des suivantes ; <code>chaining="fuzzy"</code> transmet la conclusion floue (des <code>Degrees</code>) au lieu du nombre défuzzifié, comme la commande Scout. <code>PipelineResult</code> donne <code>outputs</code>, <code>labels</code>, <code>warnings</code> et <code>stage(nom)</code>.`,
              `${ex("src/fuzzyengine/loaders/toml_loader.py::load_pipeline", "load_pipeline")}<code>(name, paths, description="", library=None, chaining="crisp")</code>: a stage's outputs become inputs of the following ones; <code>chaining="fuzzy"</code> hands over the fuzzy conclusion (<code>Degrees</code>) instead of the defuzzified number, like the commande Scout. <code>PipelineResult</code> gives <code>outputs</code>, <code>labels</code>, <code>warnings</code> and <code>stage(name)</code>.`,
              `${ex("src/fuzzyengine/loaders/toml_loader.py::load_pipeline", "load_pipeline")}<code>(name, paths, description="", library=None, chaining="crisp")</code>: تصبح مخرجات مرحلة مدخلاتٍ للمراحل التالية؛ ويمرّر <code>chaining="fuzzy"</code> الاستنتاج الضبابي (<code>Degrees</code>) بدل العدد الناتج عن إزالة التضبيب، كما في commande Scout. وتوفّر <code>PipelineResult</code> الحقول <code>outputs</code> و<code>labels</code> و<code>warnings</code> والدالة <code>stage(name)</code>.`
            ),
          },
          { h3: T("Utiliser fuzzyscout depuis Python", "Using fuzzyscout from Python", "استعمال fuzzyscout من Python") },
          {
            code: 'from pathlib import Path\n\nfrom fuzzyscout.application.rank_players import RankingRequest\nfrom fuzzyscout.bootstrap import build_service\nfrom fuzzyscout.config import Settings\nfrom fuzzyscout.domain.filters import RankingFilters\n\nservice = build_service()\ncustom = build_service(Settings(players_csv=Path("joueurs.csv")))\n\nevaluation = service.evaluate("attaquant", "P036")\nprint(round(evaluation.aptitude, 1), evaluation.aptitude_label)   # 81.8 excellente\n\nreport = service.rank(RankingRequest("attaquant", RankingFilters(max_age=26, min_minutes=900), limit=3))\nfor entry in report.entries:\n    print(entry.rank, entry.evaluation.player.name, round(entry.evaluation.aptitude, 1))\nfor skipped in report.skipped:\n    print(skipped.player.name, skipped.reason)                    # Jonas Tazi âge 30 > 26 …\n\nlevel = service.command.evaluate_player("P036")\nprint(level.level, round(level.level_value, 2), level.labels)     # 6 5.57 {\'vitesse\': \'fort\', …}',
            lang: "python",
          },
          {
            p: T(
              `${ex("src/fuzzyscout/bootstrap.py::build_service", "build_service")} est la racine de composition ; ${ex("src/fuzzyscout/application/scouting_service.py::ScoutingService", "ScoutingService")} offre <code>positions()</code>, <code>players()</code>, <code>player(id)</code>, <code>evaluate(poste, id)</code>, <code>evaluate_attributes(poste, attributs, nom)</code>, <code>rank(requête)</code>, <code>pipeline(poste)</code>, <code>variables()</code>, <code>validate_knowledge()</code>, <code>command</code> (commande Scout : <code>evaluate_player</code>, <code>evaluate_observations</code>, <code>rank(poste, limite)</code>, ou <code>None</code> si absente) et <code>editor</code> (${ex("src/fuzzyscout/application/edit_knowledge.py::EditKnowledge", "EditKnowledge")} : <code>files()</code>, <code>read(chemin)</code>, <code>preview(…)</code>, <code>save(…)</code>, <code>delete(chemin)</code>, <code>add_position(…)</code>, <code>remove_position(code)</code>).`,
              `${ex("src/fuzzyscout/bootstrap.py::build_service", "build_service")} is the composition root; ${ex("src/fuzzyscout/application/scouting_service.py::ScoutingService", "ScoutingService")} offers <code>positions()</code>, <code>players()</code>, <code>player(id)</code>, <code>evaluate(position, id)</code>, <code>evaluate_attributes(position, attributes, name)</code>, <code>rank(request)</code>, <code>pipeline(position)</code>, <code>variables()</code>, <code>validate_knowledge()</code>, <code>command</code> (commande Scout: <code>evaluate_player</code>, <code>evaluate_observations</code>, <code>rank(position, limit)</code>, or <code>None</code> when missing) and <code>editor</code> (${ex("src/fuzzyscout/application/edit_knowledge.py::EditKnowledge", "EditKnowledge")}: <code>files()</code>, <code>read(path)</code>, <code>preview(…)</code>, <code>save(…)</code>, <code>delete(path)</code>, <code>add_position(…)</code>, <code>remove_position(code)</code>).`,
              `${ex("src/fuzzyscout/bootstrap.py::build_service", "build_service")} هي جذر التركيب؛ وتوفّر ${ex("src/fuzzyscout/application/scouting_service.py::ScoutingService", "ScoutingService")} الدوال <code>positions()</code> و<code>players()</code> و<code>player(id)</code> و<code>evaluate(position, id)</code> و<code>evaluate_attributes(position, attributes, name)</code> و<code>rank(request)</code> و<code>pipeline(position)</code> و<code>variables()</code> و<code>validate_knowledge()</code>، والخاصية <code>command</code> (لـcommande Scout: <code>evaluate_player</code> و<code>evaluate_observations</code> و<code>rank(position, limit)</code>، أو <code>None</code> إن غاب النظام)، والخاصية <code>editor</code> (${ex("src/fuzzyscout/application/edit_knowledge.py::EditKnowledge", "EditKnowledge")}: <code>files()</code> و<code>read(path)</code> و<code>preview(…)</code> و<code>save(…)</code> و<code>delete(path)</code> و<code>add_position(…)</code> و<code>remove_position(code)</code>).`
            ),
          },
          { h3: T("Modifier la connaissance depuis Python", "Changing the knowledge from Python", "تعديل المعرفة من Python") },
          {
            code: T(
              'from pathlib import Path\n\nfrom fuzzyscout.bootstrap import build_service\nfrom fuzzyscout.config import Settings\nfrom fuzzyscout.domain.errors import KnowledgeEditError\n\nservice = build_service(Settings(knowledge_dir=Path("ma_base")))   # une copie de knowledge/\neditor = service.editor\n\ndoc = editor.read("physique/couloir.toml")          # .path, .kind ("etape"), .text, .document\ndoc.document["rules"][0]["weight"] = 0.5\neditor.save("physique/couloir.toml", document=doc.document)   # validé, écrit, sauvegardé\nprint(round(service.evaluate("lateral", "P043").aptitude, 1))  # 80.7 (au lieu de 80.9)\n\ntry:\n    editor.save("physique/couloir.toml", text=doc.text.replace("EST rapide", "EST supersonique", 1))\nexcept KnowledgeEditError as error:        # rien n\'a été écrit\n    print(error)   # [physique/couloir.toml] Règle \'PC1\' : terme inconnu \'supersonique\' …\n\nentry, created = editor.add_position("piston", "Piston", "Latéral offensif")\nprint(created)     # [\'technique/piston.toml\']',
              'from pathlib import Path\n\nfrom fuzzyscout.bootstrap import build_service\nfrom fuzzyscout.config import Settings\nfrom fuzzyscout.domain.errors import KnowledgeEditError\n\nservice = build_service(Settings(knowledge_dir=Path("my_base")))   # a copy of knowledge/\neditor = service.editor\n\ndoc = editor.read("physique/couloir.toml")          # .path, .kind ("etape"), .text, .document\ndoc.document["rules"][0]["weight"] = 0.5\neditor.save("physique/couloir.toml", document=doc.document)   # validated, written, backed up\nprint(round(service.evaluate("lateral", "P043").aptitude, 1))  # 80.7 (instead of 80.9)\n\ntry:\n    editor.save("physique/couloir.toml", text=doc.text.replace("EST rapide", "EST supersonique", 1))\nexcept KnowledgeEditError as error:        # nothing was written\n    print(error)   # [physique/couloir.toml] Règle \'PC1\' : terme inconnu \'supersonique\' …\n\nentry, created = editor.add_position("piston", "Piston", "Latéral offensif")\nprint(created)     # [\'technique/piston.toml\']',
              'from pathlib import Path\n\nfrom fuzzyscout.bootstrap import build_service\nfrom fuzzyscout.config import Settings\nfrom fuzzyscout.domain.errors import KnowledgeEditError\n\nservice = build_service(Settings(knowledge_dir=Path("my_base")))   # نسخة من knowledge/\neditor = service.editor\n\ndoc = editor.read("physique/couloir.toml")          # .path و.kind ("etape") و.text و.document\ndoc.document["rules"][0]["weight"] = 0.5\neditor.save("physique/couloir.toml", document=doc.document)   # تحقق ثم كتابة ثم نسخة احتياطية\nprint(round(service.evaluate("lateral", "P043").aptitude, 1))  # 80.7 (بدل 80.9)\n\ntry:\n    editor.save("physique/couloir.toml", text=doc.text.replace("EST rapide", "EST supersonique", 1))\nexcept KnowledgeEditError as error:        # لم يُكتب شيء\n    print(error)   # [physique/couloir.toml] Règle \'PC1\' : terme inconnu \'supersonique\' …\n\nentry, created = editor.add_position("piston", "Piston", "Latéral offensif")\nprint(created)     # [\'technique/piston.toml\']'
            ),
            lang: "python",
          },
          {
            p: T(
              `Chaque écriture passe par ${ex("src/fuzzyscout/application/edit_knowledge.py::EditKnowledge._commit", "EditKnowledge._commit")} : validation de toute la base, écriture, puis rappel <code>on_change</code> — ${ex("src/fuzzyscout/bootstrap.py::build_service.refresh", "refresh")} dans <code>build_service</code> vide les caches des pipelines et du catalogue, d'où l'aptitude recalculée aussitôt. <code>Settings(read_only=True)</code> lève <code>ReadOnlyKnowledgeError</code> à toute écriture.`,
              `Every write goes through ${ex("src/fuzzyscout/application/edit_knowledge.py::EditKnowledge._commit", "EditKnowledge._commit")}: validation of the whole base, write, then the <code>on_change</code> callback — ${ex("src/fuzzyscout/bootstrap.py::build_service.refresh", "refresh")} in <code>build_service</code> clears the pipeline and catalogue caches, hence the aptitude recomputed right away. <code>Settings(read_only=True)</code> raises <code>ReadOnlyKnowledgeError</code> on every write.`,
              `تمرّ كل كتابة عبر ${ex("src/fuzzyscout/application/edit_knowledge.py::EditKnowledge._commit", "EditKnowledge._commit")}: التحقق من القاعدة كلها ثم الكتابة ثم استدعاء <code>on_change</code> — إذ تفرّغ ${ex("src/fuzzyscout/bootstrap.py::build_service.refresh", "refresh")} داخل <code>build_service</code> ذاكرة التخزين المؤقت لخطوط المعالجة والفهرس، ومن هنا إعادة حساب الملاءمة فورًا. ومع <code>Settings(read_only=True)</code> يُرفع <code>ReadOnlyKnowledgeError</code> عند أي كتابة.`
            ),
          },
          { h3: T("API publique de fuzzyengine", "fuzzyengine public API", "واجهة البرمجة العامة لـfuzzyengine") },
          {
            table: {
              head: [T("Famille", "Family", "الفئة"), T("Noms exportés", "Exported names", "الأسماء المصدَّرة")],
              rows: [
                [T("Définitions", "Definitions", "التعريفات"), "<code>Universe</code>, <code>MembershipFunction</code>, <code>Triangular</code>, <code>Trapezoidal</code>, <code>RampUp</code>, <code>RampDown</code>, <code>Gaussian</code>, <code>Singleton</code>, <code>membership_from_spec</code>, <code>FuzzySet</code>, <code>LinguisticVariable</code>"],
                [T("Logique", "Logic", "المنطق"), "<code>Atom</code>, <code>Not</code>, <code>And</code>, <code>Or</code>, <code>Formula</code>, <code>Interpretation</code>, <code>Rule</code>, <code>RuleBase</code>, <code>Consequent</code>, <code>FuzzyOperators</code>, <code>ZADEH</code>, <code>PROBABILISTIC</code>, <code>LUKASIEWICZ</code>"],
                [T("Exécution", "Execution", "التنفيذ"), "<code>FuzzySystem</code>, <code>FuzzySystemBuilder</code>, <code>EvaluationResult</code>, <code>FuzzyPipeline</code>, <code>PipelineResult</code>, <code>InferenceMethod</code>, <code>MamdaniInference</code>, <code>RuleActivation</code>, <code>Defuzzifier</code>, <code>Centroid</code>, <code>Bisector</code>, <code>MeanOfMaximum</code>"],
                [T("Observations", "Observations", "الملاحظات"), "<code>Observation</code>, <code>Interval</code>, <code>Category</code>, <code>Degrees</code>, <code>parse_observation</code>"],
                [T("Texte et chargement", "Text and loading", "النص والتحميل"), "<code>parse_rule</code>, <code>parse_formula</code>, <code>Syntax</code>, <code>FRENCH</code>, <code>ENGLISH</code>, <code>load_system</code>, <code>load_system_from_dict</code>, <code>load_library</code>, <code>load_library_from_dict</code>, <code>load_pipeline</code>, <code>explain_result</code>, <code>explain_pipeline</code>"],
                [T("Erreurs", "Errors", "الأخطاء"), "<code>FuzzyEngineError</code>, <code>DefinitionError</code>, <code>EvaluationError</code>, <code>KnowledgeBaseError</code>, <code>ParseError</code>"],
              ],
            },
          },
        ],
      },

      // ================================================================== étendre
      {
        id: "extending",
        title: T("Étendre le projet", "Extending the project", "توسيع المشروع"),
        blocks: [
          {
            p: T(
              `Le moteur et l'application sont ouverts à l'extension sans modification (registres, abstractions, ports). La plupart des évolutions métier ne touchent <strong>aucun code</strong> : seulement les fichiers TOML. Points d'extension détaillés : page <a href="#/architecture">Architecture</a> ; ${ex("docs/07-guide-developpeur.md")}.`,
              `The engine and the application are open for extension without modification (registries, abstractions, ports). Most business changes touch <strong>no code</strong>: only the TOML files. Detailed extension points: <a href="#/architecture">Architecture</a> page; ${ex("docs/07-guide-developpeur.md")}.`,
              `المحرك والتطبيق مفتوحان للتوسيع دون تعديل (السجلات والتجريدات والمنافذ). ولا يمسّ معظم التطوير الوظيفي <strong>أي كود</strong>، بل ملفات TOML فقط. ونقاط التوسيع مفصّلة في صفحة <a href="#/architecture">البنية</a> وفي ${ex("docs/07-guide-developpeur.md")}.`
            ),
          },
          {
            table: {
              head: [T("Besoin", "Need", "الحاجة"), T("Où intervenir", "Where", "أين"), T("Code", "Code", "الكود")],
              rows: [
                [T("Nouveau poste", "New position", "مركز جديد"), T("<code>positions.toml</code> + <code>technique/&lt;poste&gt;.toml</code> — à la main, ou onglet Connaissances / <code>POST /editeur/postes</code>", "<code>positions.toml</code> + <code>technique/&lt;position&gt;.toml</code> — by hand, or Connaissances tab / <code>POST /editeur/postes</code>", "<code>positions.toml</code> + <code>technique/&lt;poste&gt;.toml</code> — يدويًا، أو عبر تبويب Connaissances / <code>POST /editeur/postes</code>"), T("aucun", "none", "لا شيء")],
                [T("Nouvelle statistique", "New statistic", "إحصائية جديدة"), "<code>variables.toml</code> + " + "CSV", T("aucun", "none", "لا شيء")],
                [T("Seuils, règles, poids", "Thresholds, rules, weights", "العتبات والقواعد والأوزان"), T("fichiers TOML, à la main ou dans l'onglet Connaissances", "TOML files, by hand or in the Connaissances tab", "ملفات TOML، يدويًا أو في تبويب Connaissances"), T("aucun", "none", "لا شيء")],
                [T("Stockage de la connaissance (base de données…)", "Knowledge storage (database…)", "تخزين المعرفة (قاعدة بيانات…)"), "<code>KnowledgeRepository</code> + <code>bootstrap.py</code>", T("1 classe + 1 ligne", "1 class + 1 line", "صنف واحد + سطر واحد")],
                [T("Forme d'appartenance", "Membership shape", "شكل دالة انتماء"), "<code>MembershipFunction</code> + <code>MEMBERSHIP_REGISTRY</code>", T("1 classe", "1 class", "صنف واحد")],
                [T("Défuzzification", "Defuzzification", "إزالة التضبيب"), "<code>Defuzzifier</code> + <code>DEFUZZIFIERS</code>", T("1 classe", "1 class", "صنف واحد")],
                [T("Opérateurs, implication, agrégation", "Operators, implication, aggregation", "العوامل والاستلزام والتجميع"), "<code>OPERATOR_FAMILIES</code>, <code>IMPLICATIONS</code>, <code>AGGREGATIONS</code>", T("1 classe", "1 class", "صنف واحد")],
                [T("Méthode d'inférence (Sugeno…)", "Inference method (Sugeno…)", "طريقة استدلال (Sugeno…)"), "<code>InferenceMethod</code>", T("1 classe", "1 class", "صنف واحد")],
                [T("Source de données", "Data source", "مصدر بيانات"), "<code>PlayerRepository</code> / <code>ObservationRepository</code> + <code>bootstrap.py</code>", T("1 classe + 1 ligne", "1 class + 1 line", "صنف واحد + سطر واحد")],
                [T("Interface", "Interface", "واجهة"), "<code>interfaces/</code>", T("1 module", "1 module", "وحدة واحدة")],
                [T("Nouveau domaine", "New domain", "مجال جديد"), T("paquet sur le modèle de <code>fuzzyirrigation</code>", "package modelled on <code>fuzzyirrigation</code>", "حزمة على غرار <code>fuzzyirrigation</code>"), T("base TOML + domaine mince", "TOML base + thin domain", "قاعدة TOML + مجال رقيق")],
              ],
            },
          },
          { h3: T("Ajouter un poste (sans code)", "Adding a position (no code)", "إضافة مركز (دون كود)") },
          {
            p: T(
              `C'est ainsi qu'ont été ajoutés <code>lateral</code>, <code>milieu_defensif</code> et <code>milieu_offensif</code> : trois fichiers ${ex("src/fuzzyscout/knowledge/technique/lateral.toml", "technique/lateral.toml")}, ${ex("src/fuzzyscout/knowledge/technique/milieu_defensif.toml", "milieu_defensif.toml")}, ${ex("src/fuzzyscout/knowledge/technique/milieu_offensif.toml", "milieu_offensif.toml")}, une étape physique propre au latéral (${ex("src/fuzzyscout/knowledge/physique/couloir.toml", "physique/couloir.toml")}, vitesse × volume de course) et trois entrées du catalogue — sans nouvelle variable ni ligne de Python. L'exemple ci-dessous ajoute un « piston » (latéral très offensif).`,
              `This is how <code>lateral</code>, <code>milieu_defensif</code> and <code>milieu_offensif</code> were added: three files ${ex("src/fuzzyscout/knowledge/technique/lateral.toml", "technique/lateral.toml")}, ${ex("src/fuzzyscout/knowledge/technique/milieu_defensif.toml", "milieu_defensif.toml")}, ${ex("src/fuzzyscout/knowledge/technique/milieu_offensif.toml", "milieu_offensif.toml")}, a full-back-specific physical stage (${ex("src/fuzzyscout/knowledge/physique/couloir.toml", "physique/couloir.toml")}, speed × running volume) and three catalogue entries — with no new variable and no line of Python. The example below adds a “piston” (a very attacking wing-back).`,
              `بهذه الطريقة أُضيفت المراكز <code>lateral</code> و<code>milieu_defensif</code> و<code>milieu_offensif</code>: ثلاثة ملفات ${ex("src/fuzzyscout/knowledge/technique/lateral.toml", "technique/lateral.toml")} و${ex("src/fuzzyscout/knowledge/technique/milieu_defensif.toml", "milieu_defensif.toml")} و${ex("src/fuzzyscout/knowledge/technique/milieu_offensif.toml", "milieu_offensif.toml")}، ومرحلة بدنية خاصة بالظهير (${ex("src/fuzzyscout/knowledge/physique/couloir.toml", "physique/couloir.toml")}، السرعة × حجم الجري)، وثلاثة مدخلات في الفهرس — دون متغير جديد ولا سطر Python واحد. ويضيف المثال أدناه مركز «piston» (ظهير هجومي جدًا).`
            ),
          },
          {
            steps: [
              {
                title: T("Écrire la base technique", "Write the technique base", "كتابة القاعدة التقنية"),
                body: T(
                  `Créer <code>knowledge/technique/&lt;poste&gt;.toml</code> sur le modèle de ${ex("src/fuzzyscout/knowledge/technique/lateral.toml", "technique/lateral.toml")} : référencer les variables existantes (<code>ref = "…"</code>) ou en ajouter dans <code>variables.toml</code>.`,
                  `Create <code>knowledge/technique/&lt;position&gt;.toml</code> modelled on ${ex("src/fuzzyscout/knowledge/technique/lateral.toml", "technique/lateral.toml")}: reference existing variables (<code>ref = "…"</code>) or add some to <code>variables.toml</code>.`,
                  `أنشئ <code>knowledge/technique/&lt;poste&gt;.toml</code> على غرار ${ex("src/fuzzyscout/knowledge/technique/lateral.toml", "technique/lateral.toml")}: أشِر إلى المتغيرات الموجودة (<code>ref = "…"</code>) أو أضف متغيرات جديدة إلى <code>variables.toml</code>.`
                ),
              },
              {
                title: T("Déclarer le poste", "Declare the position", "التصريح بالمركز"),
                body: T(
                  `Ajouter une entrée <code>[[positions]]</code> dans ${ex("src/fuzzyscout/knowledge/positions.toml", "positions.toml")} avec ses quatre étapes ; la dernière doit produire une seule sortie (l'aptitude).`,
                  `Add a <code>[[positions]]</code> entry to ${ex("src/fuzzyscout/knowledge/positions.toml", "positions.toml")} with its four stages; the last one must produce a single output (the aptitude).`,
                  `أضف مدخلًا <code>[[positions]]</code> إلى ${ex("src/fuzzyscout/knowledge/positions.toml", "positions.toml")} مع مراحله الأربع؛ ويجب أن تنتج المرحلة الأخيرة مخرجًا واحدًا (درجة الملاءمة).`
                ),
                code: '[[positions]]\ncode = "piston"\nlabel = "Piston (latéral offensif)"\ndescription = "Centres, courses, projection permanente."\nstages = [\n  "technique/piston.toml",\n  "physique/couloir.toml",\n  "profil/commun.toml",\n  "aptitude/commun.toml",\n]',
                lang: "toml",
              },
              {
                title: T("Valider", "Validate", "التحقق"),
                body: T(
                  "La base est chargée, chaque règle vérifiée (variables, termes, poids).",
                  "The base is loaded, every rule checked (variables, terms, weights).",
                  "تُحمَّل القاعدة وتُفحص كل قاعدة فيها (المتغيرات والحدود اللغوية والأوزان)."
                ),
                code: "fuzzyscout validate",
                lang: "bash",
              },
              {
                title: T("Couvrir par les tests", "Cover with tests", "التغطية بالاختبارات"),
                body: T(
                  `Ajouter le code du poste à <code>EXPECTED_POSITIONS</code> dans ${ex("tests/scouting/test_knowledge.py")} : le test de couverture de l'espace d'entrée s'appliquera automatiquement.`,
                  `Add the position code to <code>EXPECTED_POSITIONS</code> in ${ex("tests/scouting/test_knowledge.py")}: the input-space coverage test will apply automatically.`,
                  `أضف رمز المركز إلى <code>EXPECTED_POSITIONS</code> في ${ex("tests/scouting/test_knowledge.py")}، فيُطبَّق اختبار تغطية فضاء المدخلات تلقائيًا.`
                ),
                code: "python -m pytest tests/scouting/test_knowledge.py",
                lang: "bash",
              },
            ],
          },
          {
            callout: T(
              `<strong>Depuis l'interface, en une opération</strong> : onglet Connaissances → <code>positions.toml</code> → « + Nouveau poste » (ou <code>POST /editeur/postes</code>, voir <a href="#/usage/api-editeur">Routes : éditeur</a>). Sans liste d'étapes, ${ex("src/fuzzyscout/application/edit_knowledge.py::EditKnowledge.add_position", "add_position")} copie le fichier technique choisi (par défaut <code>technique/milieu_central.toml</code>) en <code>technique/&lt;code&gt;.toml</code>, le fait suivre de <code>physique/joueur_de_champ.toml</code>, <code>profil/commun.toml</code> et <code>aptitude/commun.toml</code>, valide le tout et recharge le catalogue : le poste est aussitôt évaluable. Il reste à adapter les entrées et les règles de sa technique — puis, pour le garder, à l'ajouter aux tests.`,
              `<strong>From the interface, in one operation</strong>: Connaissances tab → <code>positions.toml</code> → “+ Nouveau poste” (or <code>POST /editeur/postes</code>, see <a href="#/usage/api-editeur">Routes: editor</a>). Without a stage list, ${ex("src/fuzzyscout/application/edit_knowledge.py::EditKnowledge.add_position", "add_position")} copies the chosen technique file (by default <code>technique/milieu_central.toml</code>) to <code>technique/&lt;code&gt;.toml</code>, follows it with <code>physique/joueur_de_champ.toml</code>, <code>profil/commun.toml</code> and <code>aptitude/commun.toml</code>, validates everything and reloads the catalogue: the position can be evaluated at once. What remains is to adapt its technique's inputs and rules — then, to keep it, to add it to the tests.`,
              `<strong>من الواجهة وفي عملية واحدة</strong>: تبويب Connaissances ← <code>positions.toml</code> ← «+ Nouveau poste» (أو <code>POST /editeur/postes</code>، انظر <a href="#/usage/api-editeur">المسارات: المحرّر</a>). ودون قائمة مراحل تنسخ ${ex("src/fuzzyscout/application/edit_knowledge.py::EditKnowledge.add_position", "add_position")} ملف التقنية المختار (افتراضيًا <code>technique/milieu_central.toml</code>) إلى <code>technique/&lt;code&gt;.toml</code>، وتُتبعه بالملفات <code>physique/joueur_de_champ.toml</code> و<code>profil/commun.toml</code> و<code>aptitude/commun.toml</code>، ثم تتحقق من الكل وتعيد تحميل الفهرس، فيصبح المركز قابلًا للتقييم فورًا. ويبقى تكييف مدخلات تقنيته وقواعدها، ثم إضافته إلى الاختبارات للاحتفاظ به.`
            ),
            kind: "tip",
          },
          { h3: T("Ajouter une statistique", "Adding a statistic", "إضافة إحصائية") },
          {
            list: [
              T("Nouvelle colonne dans le CSV des joueurs (nom de colonne = nom de variable).", "New column in the players CSV (column name = variable name).", "عمود جديد في ملف CSV للاعبين (اسم العمود = اسم المتغير)."),
              T("Nouvelle entrée <code>[[variables]]</code> dans <code>variables.toml</code> : univers et termes qui se recouvrent.", "New <code>[[variables]]</code> entry in <code>variables.toml</code>: universe and overlapping terms.", "مدخل <code>[[variables]]</code> جديد في <code>variables.toml</code>: مجال الخطاب وحدود لغوية متداخلة."),
              T("L'utiliser dans les règles ; <code>fuzzyscout validate</code> signale toute faute de frappe.", "Use it in the rules; <code>fuzzyscout validate</code> reports any typo.", "استعملها في القواعد؛ وينبّه <code>fuzzyscout validate</code> إلى أي خطأ إملائي."),
            ],
            ordered: true,
          },
          {
            code: '[[variables]]\nname = "centres_reussis_pct"\ndescription = "Centres réussis"\nunit = "%"\nuniverse = [0, 100]\n[variables.terms]\nfaible = { kind = "ramp_down", params = [20, 30] }\nmoyen  = { kind = "triangle",  params = [25, 35, 45] }\neleve  = { kind = "ramp_up",   params = [40, 50] }',
            lang: "toml",
            title: "variables.toml",
          },
          { h3: T("Ajouter une forme de fonction d'appartenance", "Adding a membership shape", "إضافة شكل لدالة الانتماء") },
          {
            code: T(
              'import math\nfrom dataclasses import dataclass\nfrom typing import ClassVar\n\nfrom fuzzyengine.membership import MEMBERSHIP_REGISTRY, MembershipFunction\n\n\n@dataclass(frozen=True, slots=True)\nclass Sigmoid(MembershipFunction):\n    center: float\n    slope: float\n    kind: ClassVar[str] = "sigmoid"\n\n    def __call__(self, x: float) -> float:\n        return 1.0 / (1.0 + math.exp(-self.slope * (x - self.center)))\n\n    def parameters(self) -> tuple[float, ...]:\n        return (self.center, self.slope)\n\n\nMEMBERSHIP_REGISTRY["sigmoid"] = Sigmoid   # TOML : rapide = { kind = "sigmoid", params = [70, 0.2] }',
              'import math\nfrom dataclasses import dataclass\nfrom typing import ClassVar\n\nfrom fuzzyengine.membership import MEMBERSHIP_REGISTRY, MembershipFunction\n\n\n@dataclass(frozen=True, slots=True)\nclass Sigmoid(MembershipFunction):\n    center: float\n    slope: float\n    kind: ClassVar[str] = "sigmoid"\n\n    def __call__(self, x: float) -> float:\n        return 1.0 / (1.0 + math.exp(-self.slope * (x - self.center)))\n\n    def parameters(self) -> tuple[float, ...]:\n        return (self.center, self.slope)\n\n\nMEMBERSHIP_REGISTRY["sigmoid"] = Sigmoid   # TOML: rapide = { kind = "sigmoid", params = [70, 0.2] }',
              'import math\nfrom dataclasses import dataclass\nfrom typing import ClassVar\n\nfrom fuzzyengine.membership import MEMBERSHIP_REGISTRY, MembershipFunction\n\n\n@dataclass(frozen=True, slots=True)\nclass Sigmoid(MembershipFunction):\n    center: float\n    slope: float\n    kind: ClassVar[str] = "sigmoid"\n\n    def __call__(self, x: float) -> float:\n        return 1.0 / (1.0 + math.exp(-self.slope * (x - self.center)))\n\n    def parameters(self) -> tuple[float, ...]:\n        return (self.center, self.slope)\n\n\nMEMBERSHIP_REGISTRY["sigmoid"] = Sigmoid   # في TOML: rapide = { kind = "sigmoid", params = [70, 0.2] }'
            ),
            lang: "python",
          },
          {
            p: T(
              `Les paramètres TOML (<code>params</code>) sont passés au constructeur dans l'ordre de <code>parameters()</code> (${ex("src/fuzzyengine/membership.py::membership_from_spec", "membership_from_spec")}). L'enregistrement doit être exécuté avant le chargement des bases.`,
              `TOML parameters (<code>params</code>) are passed to the constructor in the order of <code>parameters()</code> (${ex("src/fuzzyengine/membership.py::membership_from_spec", "membership_from_spec")}). The registration must run before the bases are loaded.`,
              `تُمرَّر معاملات TOML (<code>params</code>) إلى المُنشئ بترتيب <code>parameters()</code> (${ex("src/fuzzyengine/membership.py::membership_from_spec", "membership_from_spec")}). ويجب أن يُنفَّذ التسجيل قبل تحميل القواعد.`
            ),
          },
          { h3: T("Défuzzifieur, famille d'opérateurs, inférence", "Defuzzifier, operator family, inference", "طريقة إزالة التضبيب وعائلة العوامل والاستدلال") },
          {
            code: 'from dataclasses import dataclass\nfrom typing import ClassVar\n\nfrom fuzzyengine import Defuzzifier, Universe\nfrom fuzzyengine.defuzzification import DEFUZZIFIERS\nfrom fuzzyengine.operators import OPERATOR_FAMILIES, FuzzyOperators, StandardComplement\n\n\n@dataclass(frozen=True, slots=True)\nclass LargestOfMaximum(Defuzzifier):\n    resolution: int = 501\n    name: ClassVar[str] = "lom"\n\n    def defuzzify(self, membership, universe: Universe) -> float | None:\n        xs = universe.grid(self.resolution)\n        mus = [membership(x) for x in xs]\n        peak = max(mus)\n        if peak <= 0.0:\n            return None\n        return max(x for x, mu in zip(xs, mus) if abs(mu - peak) < 1e-12)\n\n\nDEFUZZIFIERS[LargestOfMaximum.name] = LargestOfMaximum   # TOML: defuzzifier = "lom"\n\n\nclass HamacherProduct:\n    name = "hamacher_product"\n    def __call__(self, a: float, b: float) -> float:\n        return 0.0 if a == b == 0 else a * b / (a + b - a * b)\n\n\nclass HamacherSum:\n    name = "hamacher_sum"\n    def __call__(self, a: float, b: float) -> float:\n        return 1.0 if a == b == 1 else (a + b - 2 * a * b) / (1 - a * b)\n\n\nOPERATOR_FAMILIES["hamacher"] = FuzzyOperators(          # TOML: operators = "hamacher"\n    HamacherProduct(), HamacherSum(), StandardComplement(), name="hamacher"\n)',
            lang: "python",
          },
          {
            p: T(
              `Même principe pour <code>IMPLICATIONS</code> (clé TOML <code>implication</code>) et <code>AGGREGATIONS</code> (<code>aggregation</code>). Une autre méthode d'inférence (Sugeno…) implémente ${ex("src/fuzzyengine/inference.py::InferenceMethod", "InferenceMethod")}<code>.infer(rule_base, interpretation, outputs)</code> et s'injecte en code : <code>FuzzySystemBuilder(…).with_inference(MaMethode())</code> ou <code>FuzzySystem(…, inference=…)</code> — le chargeur TOML construit toujours un <code>MamdaniInference</code>. Les tests du moteur, écrits contre les abstractions, servent de spécification.`,
              `Same principle for <code>IMPLICATIONS</code> (TOML key <code>implication</code>) and <code>AGGREGATIONS</code> (<code>aggregation</code>). Another inference method (Sugeno…) implements ${ex("src/fuzzyengine/inference.py::InferenceMethod", "InferenceMethod")}<code>.infer(rule_base, interpretation, outputs)</code> and is injected in code: <code>FuzzySystemBuilder(…).with_inference(MyMethod())</code> or <code>FuzzySystem(…, inference=…)</code> — the TOML loader always builds a <code>MamdaniInference</code>. The engine tests, written against the abstractions, act as the specification.`,
              `المبدأ نفسه مع <code>IMPLICATIONS</code> (المفتاح <code>implication</code> في TOML) و<code>AGGREGATIONS</code> (<code>aggregation</code>). أما طريقة استدلال أخرى (Sugeno…) فتنفّذ ${ex("src/fuzzyengine/inference.py::InferenceMethod", "InferenceMethod")}<code>.infer(rule_base, interpretation, outputs)</code> وتُحقن بالكود: <code>FuzzySystemBuilder(…).with_inference(MyMethod())</code> أو <code>FuzzySystem(…, inference=…)</code>، لأن محمّل TOML يبني دائمًا <code>MamdaniInference</code>. وتؤدي اختبارات المحرك، المكتوبة على التجريدات، دور المواصفات.`
            ),
          },
          { h3: T("Brancher une autre source de données", "Plugging in another data source", "ربط مصدر بيانات آخر") },
          {
            code: T(
              'from collections.abc import Mapping, Sequence\n\nfrom fuzzyengine import Observation\nfrom fuzzyscout.domain.errors import PlayerNotFoundError\nfrom fuzzyscout.domain.player import Player\n\n\nclass SqlPlayerRepository:                  # aucun héritage : c\'est un Protocol\n    def __init__(self, dsn: str) -> None: ...\n    def all(self) -> Sequence[Player]: ...\n    def get(self, identifier: str) -> Player: ...   # lève PlayerNotFoundError\n\n\nclass SqlObservationRepository:             # commande Scout\n    def for_player(self, identifier: str) -> Mapping[str, Observation]: ...',
              'from collections.abc import Mapping, Sequence\n\nfrom fuzzyengine import Observation\nfrom fuzzyscout.domain.errors import PlayerNotFoundError\nfrom fuzzyscout.domain.player import Player\n\n\nclass SqlPlayerRepository:                  # no inheritance: it is a Protocol\n    def __init__(self, dsn: str) -> None: ...\n    def all(self) -> Sequence[Player]: ...\n    def get(self, identifier: str) -> Player: ...   # raises PlayerNotFoundError\n\n\nclass SqlObservationRepository:             # commande Scout\n    def for_player(self, identifier: str) -> Mapping[str, Observation]: ...',
              'from collections.abc import Mapping, Sequence\n\nfrom fuzzyengine import Observation\nfrom fuzzyscout.domain.errors import PlayerNotFoundError\nfrom fuzzyscout.domain.player import Player\n\n\nclass SqlPlayerRepository:                  # دون وراثة: إنه Protocol\n    def __init__(self, dsn: str) -> None: ...\n    def all(self) -> Sequence[Player]: ...\n    def get(self, identifier: str) -> Player: ...   # يرفع PlayerNotFoundError\n\n\nclass SqlObservationRepository:             # commande Scout\n    def for_player(self, identifier: str) -> Mapping[str, Observation]: ...'
            ),
            lang: "python",
          },
          {
            p: T(
              `Les ports sont des <code>Protocol</code> de ${ex("src/fuzzyscout/domain/ports.py")} (<code>PlayerRepository</code>, <code>PositionCatalog</code>, <code>PipelineProvider</code>, <code>ObservationRepository</code>, et pour l'éditeur <code>KnowledgeRepository</code>). Il suffit ensuite de remplacer l'adaptateur dans ${ex("src/fuzzyscout/bootstrap.py::build_service", "build_service")} : <code>players = SqlPlayerRepository(dsn)</code> au lieu de <code>CsvPlayerRepository(players_csv)</code>. Pour les tests, ${ex("src/fuzzyscout/infrastructure/memory.py")} fournit <code>InMemoryPlayerRepository</code> et <code>InMemoryPositionCatalog</code>.`,
              `Ports are <code>Protocol</code>s from ${ex("src/fuzzyscout/domain/ports.py")} (<code>PlayerRepository</code>, <code>PositionCatalog</code>, <code>PipelineProvider</code>, <code>ObservationRepository</code>, and for the editor <code>KnowledgeRepository</code>). Then just swap the adapter in ${ex("src/fuzzyscout/bootstrap.py::build_service", "build_service")}: <code>players = SqlPlayerRepository(dsn)</code> instead of <code>CsvPlayerRepository(players_csv)</code>. For tests, ${ex("src/fuzzyscout/infrastructure/memory.py")} provides <code>InMemoryPlayerRepository</code> and <code>InMemoryPositionCatalog</code>.`,
              `المنافذ أصناف <code>Protocol</code> في ${ex("src/fuzzyscout/domain/ports.py")} (<code>PlayerRepository</code> و<code>PositionCatalog</code> و<code>PipelineProvider</code> و<code>ObservationRepository</code>، وللمحرّر <code>KnowledgeRepository</code>). ثم يكفي استبدال المُحوِّل في ${ex("src/fuzzyscout/bootstrap.py::build_service", "build_service")}: <code>players = SqlPlayerRepository(dsn)</code> بدل <code>CsvPlayerRepository(players_csv)</code>. وللاختبارات يوفّر ${ex("src/fuzzyscout/infrastructure/memory.py")} الصنفين <code>InMemoryPlayerRepository</code> و<code>InMemoryPositionCatalog</code>.`
            ),
          },
          { h3: T("Ajouter une interface", "Adding an interface", "إضافة واجهة") },
          {
            p: T(
              `Un module dans <code>interfaces/</code> qui reçoit un <code>ScoutingService</code> (via <code>build_service()</code>) et utilise ${ex("src/fuzzyscout/interfaces/presenters.py")} pour la sortie (<code>evaluation_to_dict</code>, <code>ranking_to_dict</code>, <code>format_evaluation</code>…). La CLI et l'API en sont les deux exemples ; un bot ou un tableau de bord suivrait le même schéma.`,
              `A module in <code>interfaces/</code> that receives a <code>ScoutingService</code> (via <code>build_service()</code>) and uses ${ex("src/fuzzyscout/interfaces/presenters.py")} for output (<code>evaluation_to_dict</code>, <code>ranking_to_dict</code>, <code>format_evaluation</code>…). The CLI and the API are the two examples; a bot or a dashboard would follow the same pattern.`,
              `وحدة في <code>interfaces/</code> تستقبل <code>ScoutingService</code> (عبر <code>build_service()</code>) وتستعمل ${ex("src/fuzzyscout/interfaces/presenters.py")} للإخراج (<code>evaluation_to_dict</code> و<code>ranking_to_dict</code> و<code>format_evaluation</code>…). وسطر الأوامر وواجهة برمجة التطبيقات مثالان على ذلك، ويتبع روبوت محادثة أو لوحة قيادة النمط نفسه.`
            ),
          },
          { h3: T("Créer un nouveau domaine", "Creating a new domain", "إنشاء مجال جديد") },
          {
            p: T(
              `Copier la structure de ${ex("src/fuzzyirrigation", "fuzzyirrigation")} : une base TOML, un module <code>domain</code> (mesure d'entrée, décision), un service qui charge le système avec <code>load_system</code> et l'évalue, une interface (CLI). Le moteur n'est pas modifié.`,
              `Copy the structure of ${ex("src/fuzzyirrigation", "fuzzyirrigation")}: a TOML base, a <code>domain</code> module (input reading, decision), a service that loads the system with <code>load_system</code> and evaluates it, an interface (CLI). The engine is not modified.`,
              `انسخ بنية ${ex("src/fuzzyirrigation", "fuzzyirrigation")}: قاعدة TOML، ووحدة <code>domain</code> (القياس المُدخَل والقرار)، وخدمة تحمّل النظام بـ<code>load_system</code> وتقيّمه، وواجهة (سطر أوامر). ولا يُعدَّل المحرك.`
            ),
          },
          {
            callout: T(
              `Pour adapter la commande Scout, modifiez — à la main ou dans l'onglet Connaissances — les quatre fichiers de <code>knowledge/commande/</code> (<code>vitesse.toml</code>, <code>acceleration.toml</code>, <code>tacle.toml</code>, <code>niveau.toml</code> — noms fixés par ${ex("src/fuzzyscout/infrastructure/toml_pipeline_provider.py::TomlPipelineProvider", "TomlPipelineProvider")}) ; la dernière étape doit produire exactement une sortie, le niveau.`,
              `To adapt the commande Scout, edit — by hand or in the Connaissances tab — the four files of <code>knowledge/commande/</code> (<code>vitesse.toml</code>, <code>acceleration.toml</code>, <code>tacle.toml</code>, <code>niveau.toml</code> — names fixed by ${ex("src/fuzzyscout/infrastructure/toml_pipeline_provider.py::TomlPipelineProvider", "TomlPipelineProvider")}); the last stage must produce exactly one output, the level.`,
              `لتكييف commande Scout عدّل — يدويًا أو في تبويب Connaissances — الملفات الأربعة في <code>knowledge/commande/</code> (<code>vitesse.toml</code> و<code>acceleration.toml</code> و<code>tacle.toml</code> و<code>niveau.toml</code>، وهي أسماء يثبّتها ${ex("src/fuzzyscout/infrastructure/toml_pipeline_provider.py::TomlPipelineProvider", "TomlPipelineProvider")})؛ ويجب أن تنتج المرحلة الأخيرة مخرجًا واحدًا بالضبط هو المستوى.`
            ),
            kind: "info",
          },
        ],
      },

      // ================================================================== déboguer
      {
        id: "debugging",
        title: T("Déboguer une base de connaissances", "Debugging a knowledge base", "تصحيح قاعدة معرفة"),
        blocks: [
          {
            steps: [
              {
                title: T("Valider", "Validate", "التحقق"),
                body: T(
                  "<code>fuzzyscout validate</code> liste étapes, règles et entrées requises, ou s'arrête à la première erreur : une erreur de syntaxe donne le fichier, l'index et l'identifiant de la règle avec la ligne et la colonne ; un terme ou une variable inconnus donnent la règle et les termes possibles.",
                  "<code>fuzzyscout validate</code> lists stages, rules and required inputs, or stops at the first error: a syntax error gives the file, the index and the identifier of the rule with line and column; an unknown term or variable gives the rule and the possible terms.",
                  "يسرد <code>fuzzyscout validate</code> المراحل والقواعد والمدخلات المطلوبة، أو يتوقف عند أول خطأ: فالخطأ النحوي يحدد الملف وفهرس القاعدة ومعرّفها مع السطر والعمود، والحدّ أو المتغير غير المعروف يحدد القاعدة والحدود الممكنة."
                ),
                code: "fuzzyscout --knowledge-dir ma_base validate",
                lang: "bash",
              },
              {
                title: T("Expliquer", "Explain", "التفسير"),
                body: T(
                  "<code>fuzzyscout evaluate … --explain</code> montre le degré de chaque entrée dans chaque terme : une règle attendue qui ne se déclenche pas est presque toujours une question de recouvrement des termes.",
                  "<code>fuzzyscout evaluate … --explain</code> shows the degree of every input in every term: an expected rule that does not fire is almost always a matter of term overlap.",
                  "يُظهر <code>fuzzyscout evaluate … --explain</code> درجة كل مدخل في كل حدّ لغوي: فالقاعدة المنتظرة التي لا تُفعَّل ترجع في الغالب إلى مسألة تداخل الحدود اللغوية."
                ),
                code: "fuzzyscout evaluate --position attaquant --attr buts_p90=0.5 … --explain",
                lang: "bash",
              },
              {
                title: T("Combler les trous", "Fill the gaps", "سدّ الثغرات"),
                body: T(
                  `L'avertissement « Aucune règle n'a conclu sur '…' (ensemble de sortie vide) : valeur par défaut (milieu de l'univers) utilisée. » signale un trou de couverture : ajouter une règle de couverture à faible poids (voir ${ex("src/fuzzyscout/knowledge/technique/attaquant.toml", "technique/attaquant.toml")}, règles T12-T13).`,
                  `The warning “Aucune règle n'a conclu sur '…' (ensemble de sortie vide) : valeur par défaut (milieu de l'univers) utilisée.” signals a coverage gap: add a low-weight coverage rule (see ${ex("src/fuzzyscout/knowledge/technique/attaquant.toml", "technique/attaquant.toml")}, rules T12-T13).`,
                  `يشير التحذير «Aucune règle n'a conclu sur '…' (ensemble de sortie vide) : valeur par défaut (milieu de l'univers) utilisée.» إلى ثغرة في التغطية: أضف قاعدة تغطية بوزن منخفض (انظر ${ex("src/fuzzyscout/knowledge/technique/attaquant.toml", "technique/attaquant.toml")}، القاعدتين T12 وT13).`
                ),
              },
              {
                title: T("Tester toute la couverture", "Test the whole coverage", "اختبار التغطية كاملة"),
                body: T(
                  "<code>test_rule_bases_cover_the_whole_input_space</code> tire 300 points aléatoires par poste et échoue sur le premier trou, en affichant les valeurs d'entrée.",
                  "<code>test_rule_bases_cover_the_whole_input_space</code> draws 300 random points per position and fails on the first gap, printing the input values.",
                  "يسحب <code>test_rule_bases_cover_the_whole_input_space</code> ثلاثمئة نقطة عشوائية لكل مركز ويفشل عند أول ثغرة مع طباعة قيم المدخلات."
                ),
                code: "python -m pytest tests/scouting/test_knowledge.py -k cover",
                lang: "bash",
              },
              {
                title: T("Vérifier à chaud", "Check live", "التحقق أثناء التشغيل"),
                body: T(
                  "Sur un serveur en marche, <code>GET /knowledge</code> (ou l'onglet Règles) confirme que les bases chargées sont celles attendues (nombre de règles par étape). Après une modification <em>à la main</em> des fichiers, redémarrer le serveur : les pipelines sont en cache. Une modification faite dans l'éditeur, elle, vide ces caches aussitôt.",
                  "On a running server, <code>GET /knowledge</code> (or the Règles tab) confirms that the loaded bases are the expected ones (rule count per stage). After a <em>manual</em> change to the files, restart the server: pipelines are cached. A change made in the editor, on the other hand, clears those caches at once.",
                  "على خادم قيد التشغيل يؤكد <code>GET /knowledge</code> (أو تبويب Règles) أن القواعد المحمَّلة هي المنتظرة (عدد القواعد في كل مرحلة). وبعد أي تعديل <em>يدوي</em> للملفات أعد تشغيل الخادم لأن خطوط المعالجة مخزَّنة مؤقتًا؛ أما التعديل الذي يتم في المحرّر فيفرّغ هذه الذاكرة فورًا."
                ),
              },
              {
                title: T("Corriger dans l'éditeur", "Fix it in the editor", "التصحيح في المحرّر"),
                body: T(
                  "L'onglet Connaissances valide la base à chaque « Vérifier » et refuse d'écrire une version cassée. Ses messages sont toujours préfixés par le fichier en cause — même pour un terme inconnu, que <code>validate</code> signale sans nom de fichier — et l'éditeur saute à la règle, au terme ou à la ligne fautive. Une version précédente est dans <code>.backups/</code> si un enregistrement valide donne pourtant de mauvais résultats.",
                  "The Connaissances tab validates the base on every “Vérifier” and refuses to write a broken version. Its messages are always prefixed with the file at fault — even for an unknown term, which <code>validate</code> reports without a file name — and the editor jumps to the faulty rule, term or line. A previous version is in <code>.backups/</code> if a valid save still gives bad results.",
                  "يتحقق تبويب Connaissances من القاعدة عند كل «Vérifier» ويرفض كتابة نسخة معطوبة. وتبدأ رسائله دائمًا باسم الملف المعني — حتى للحدّ اللغوي المجهول الذي يذكره <code>validate</code> دون اسم ملف — وينتقل المحرّر إلى القاعدة أو الحدّ أو السطر المعيب. وتوجد نسخة سابقة في <code>.backups/</code> إن أعطى حفظٌ صالحٌ نتائج سيئة مع ذلك."
                ),
              },
            ],
          },
          {
            terminal: [
              {
                cmd: "fuzzyscout --knowledge-dir ma_base validate",
                out: "Erreur : [ma_base/technique/attaquant.toml.rules[3]] règle 'T4' invalide : Mot-clé THEN/ALORS attendu, trouvé identifiant 'ALOR' (ligne 1, colonne 43)",
              },
              {
                cmd: "fuzzyscout --knowledge-dir ma_base validate",
                out: "Erreur : Règle 'T4' : terme inconnu 'elevé' pour la variable d'entrée 'xg_p90' (termes : faible, moyen, eleve).",
              },
              {
                cmd: "fuzzyscout --knowledge-dir ma_base --log-level DEBUG validate",
                out: "… DEBUG fuzzyscout.interfaces.cli: échec de la commande\nTraceback (most recent call last):\n  …\nErreur : Règle 'T4' : terme inconnu 'elevé' pour la variable d'entrée 'xg_p90' (termes : faible, moyen, eleve).",
              },
              {
                cmd: "curl -s -X POST http://127.0.0.1:8000/editeur/valider -H \"Content-Type: application/json\" -d @couloir_modifie.json",
                out: "{\"detail\":\"[physique/couloir.toml] Règle 'PC1' : terme inconnu 'supersonique' pour la variable d'entrée 'vitesse_max_kmh' (termes : lente, moyenne, rapide).\",\"texte\":\"…\",\"document\":{…}}",
              },
            ],
            title: "bash",
          },
          {
            callout: T(
              "Une règle valide mais jamais déclenchée n'est pas une erreur pour <code>validate</code> : seuls <code>--explain</code> (degrés nuls) et le test de couverture la révèlent. Passez aussi la porte qualité (<code>scout check</code>) après toute modification d'une base.",
              "A valid rule that never fires is not an error for <code>validate</code>: only <code>--explain</code> (zero degrees) and the coverage test reveal it. Also run the quality gate (<code>scout check</code>) after any change to a base.",
              "القاعدة الصالحة التي لا تُفعَّل أبدًا ليست خطأً في نظر <code>validate</code>؛ ولا يكشفها إلا <code>--explain</code> (درجات منعدمة) واختبار التغطية. ومرّر أيضًا بوابة الجودة (<code>scout check</code>) بعد أي تعديل لقاعدة."
            ),
            kind: "tip",
          },
        ],
      },
    ],
  };
})();
