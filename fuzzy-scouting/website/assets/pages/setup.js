/* Fuzzy Scouting — page « Installation et mise en route » (fr / en / ar). */
(function () {
  "use strict";

  const T = (fr, en, ar) => ({ fr, en, ar });
  const ex = (path, label) => `<a href="#/explorer/${path}"><code>${label || path}</code></a>`;

  const YES = T("Oui", "Yes", "نعم");
  const NO = T("Non", "No", "لا");

  window.FS_PAGES = window.FS_PAGES || {};
  window.FS_PAGES.setup = {
    title: T("Installation et mise en route", "Installation and setup", "التثبيت والتشغيل"),
    intro: T(
      `Tout ce qu'il faut pour faire tourner Fuzzy Scouting sur votre machine : prérequis, lanceurs en une commande, installation manuelle, vérification, configuration, données d'exemple, Docker, intégration continue et dépannage. Pour <em>se servir</em> du projet une fois installé, voir la page <a href="#/usage">Utilisation</a>.`,
      `Everything you need to run Fuzzy Scouting on your machine: prerequisites, one-command launchers, manual installation, verification, configuration, sample data, Docker, continuous integration and troubleshooting. To <em>use</em> the project once it is installed, see the <a href="#/usage">Usage</a> page.`,
      `كل ما تحتاجه لتشغيل Fuzzy Scouting على جهازك: المتطلبات المسبقة، والمُشغِّلات بأمر واحد، والتثبيت اليدوي، والتحقق، والإعداد، وبيانات المثال، وDocker، والتكامل المستمر، واستكشاف الأخطاء وإصلاحها. أما <em>استخدام</em> المشروع بعد تثبيته فتشرحه صفحة <a href="#/usage">الاستخدام</a>.`
    ),
    sections: [
      // ------------------------------------------------------------------ prérequis
      {
        id: "prerequisites",
        title: T("Prérequis", "Prerequisites", "المتطلبات المسبقة"),
        blocks: [
          {
            p: T(
              `Le projet est écrit en <strong>Python pur</strong>. Le moteur <code>fuzzyengine</code> et les deux applications en ligne de commande n'ont <strong>aucune dépendance externe</strong> (<code>dependencies = []</code> dans ${ex("pyproject.toml")}) ; seules l'API HTTP, l'interface web et les outils de développement ajoutent des paquets, sous forme d'<em>extras</em> optionnels. Aucune dépendance système n'est requise : ni compilateur, ni base de données, ni Node.js.`,
              `The project is written in <strong>pure Python</strong>. The <code>fuzzyengine</code> engine and both command-line applications have <strong>no external dependency</strong> (<code>dependencies = []</code> in ${ex("pyproject.toml")}); only the HTTP API, the web interface and the development tools add packages, as optional <em>extras</em>. No system dependency is required: no compiler, no database, no Node.js.`,
              `المشروع مكتوب بلغة <strong>Python خالصة</strong>. لا يعتمد المحرك <code>fuzzyengine</code> ولا تطبيقا سطر الأوامر على <strong>أي حزمة خارجية</strong> (<code>dependencies = []</code> في ${ex("pyproject.toml")})؛ ولا تُضاف حزم إلا لواجهة برمجة التطبيقات HTTP وواجهة الويب وأدوات التطوير، وذلك في صورة <em>extras</em> اختيارية. ولا يتطلب المشروع أي اعتمادية على مستوى النظام: لا مُترجِم (compiler)، ولا قاعدة بيانات، ولا Node.js.`
            ),
          },
          {
            table: {
              head: [
                T("Outil", "Tool", "الأداة"),
                T("Version", "Version", "الإصدار"),
                T("Requis ?", "Required?", "إلزامي؟"),
                T("Pourquoi", "Why", "لماذا"),
              ],
              rows: [
                [
                  "<code>Python</code>",
                  "<strong>≥ 3.11</strong>",
                  YES,
                  T(
                    `<code>tomllib</code> (lecture des bases de connaissances TOML) n'est dans la bibliothèque standard que depuis Python 3.11. Le code utilise aussi <code>@dataclass(frozen=True, slots=True)</code>, <code>itertools.pairwise</code> et <code>isinstance(x, A | B)</code> (Python 3.10+). La CI teste 3.11, 3.12 et 3.13 (voir <code>requires-python = "&gt;=3.11"</code>).`,
                    `<code>tomllib</code> (reading the TOML knowledge bases) is only in the standard library since Python 3.11. The code also uses <code>@dataclass(frozen=True, slots=True)</code>, <code>itertools.pairwise</code> and <code>isinstance(x, A | B)</code> (Python 3.10+). CI tests 3.11, 3.12 and 3.13 (see <code>requires-python = "&gt;=3.11"</code>).`,
                    `الوحدة <code>tomllib</code> (لقراءة قواعد المعرفة بصيغة TOML) لم تدخل المكتبة القياسية إلا منذ Python 3.11. كما يستعمل الكود <code>@dataclass(frozen=True, slots=True)</code> و<code>itertools.pairwise</code> و<code>isinstance(x, A | B)</code> (منذ Python 3.10). ويختبر التكامل المستمر الإصدارات 3.11 و3.12 و3.13 (انظر <code>requires-python = "&gt;=3.11"</code>).`
                  ),
                ],
                [
                  "<code>pip</code>",
                  T("récent", "recent", "حديث"),
                  T("Oui (fourni avec Python)", "Yes (ships with Python)", "نعم (مرفق مع Python)"),
                  T(
                    `Installation éditable (<code>pip install -e</code>) d'un projet décrit uniquement par <code>pyproject.toml</code> (PEP 660, pip ≥ 21.3). Le paquet est construit avec <code>setuptools ≥ 69</code>, que pip télécharge lui-même.`,
                    `Editable install (<code>pip install -e</code>) of a project described only by <code>pyproject.toml</code> (PEP 660, pip ≥ 21.3). The package is built with <code>setuptools ≥ 69</code>, which pip downloads by itself.`,
                    `التثبيت القابل للتعديل (<code>pip install -e</code>) لمشروع موصوف فقط بالملف <code>pyproject.toml</code> (PEP 660، أي pip ≥ 21.3). وتُبنى الحزمة بواسطة <code>setuptools ≥ 69</code> الذي ينزّله pip تلقائيًا.`
                  ),
                ],
                [
                  "<code>git</code>",
                  "—",
                  NO,
                  T(
                    "Cloner le dépôt (sinon : archive ZIP).",
                    "Clone the repository (otherwise: ZIP archive).",
                    "استنساخ المستودع (وإلا فأرشيف ZIP)."
                  ),
                ],
                [
                  "<code>make</code>",
                  "—",
                  NO,
                  T(
                    `Raccourcis du ${ex("Makefile")}. Les lanceurs <code>scout</code> couvrent l'essentiel sans <code>make</code>, notamment sous Windows.`,
                    `Shortcuts of the ${ex("Makefile")}. The <code>scout</code> launchers cover the essentials without <code>make</code>, especially on Windows.`,
                    `اختصارات الملف ${ex("Makefile")}. وتغطي مُشغِّلات <code>scout</code> الأساسيَّ دون الحاجة إلى <code>make</code>، ولا سيما على Windows.`
                  ),
                ],
                [
                  "Docker",
                  "—",
                  NO,
                  T(
                    "Exécuter l'API et l'interface web dans un conteneur.",
                    "Run the API and the web interface in a container.",
                    "تشغيل واجهة برمجة التطبيقات وواجهة الويب داخل حاوية."
                  ),
                ],
                [
                  T("Navigateur web", "Web browser", "متصفح ويب"),
                  T("récent", "recent", "حديث"),
                  T("Pour l'interface web", "For the web UI", "لواجهة الويب"),
                  T(
                    "L'interface est en HTML/CSS/JavaScript, sans dépendance ni étape de build ; toute la logique floue est calculée par l'API.",
                    "The interface is plain HTML/CSS/JavaScript, with no dependency and no build step; all the fuzzy logic is computed by the API.",
                    "الواجهة مكتوبة بـHTML/CSS/JavaScript دون أي اعتمادية أو مرحلة بناء؛ وكل حسابات المنطق الضبابي تجريها واجهة برمجة التطبيقات."
                  ),
                ],
                [
                  T("Dépendances système", "System dependencies", "اعتماديات النظام"),
                  "—",
                  T("Aucune", "None", "لا شيء"),
                  T(
                    "Pas de compilateur, de base de données ni de service externe : tout tourne hors ligne une fois les paquets installés.",
                    "No compiler, database or external service: everything runs offline once the packages are installed.",
                    "لا مُترجِم ولا قاعدة بيانات ولا خدمة خارجية: يعمل كل شيء دون اتصال بعد تثبيت الحزم."
                  ),
                ],
              ],
            },
          },
          {
            tabs: [
              {
                label: "Windows",
                blocks: [
                  { code: "py -0p\npython --version", lang: "powershell" },
                  {
                    p: T(
                      `<code>py -0p</code> (lanceur officiel <code>py</code>) liste toutes les installations de Python avec leur chemin ; vérifiez qu'au moins une est en 3.11 ou plus.`,
                      `<code>py -0p</code> (the official <code>py</code> launcher) lists every Python installation with its path; check that at least one is 3.11 or newer.`,
                      `يعرض الأمر <code>py -0p</code> (المُشغِّل الرسمي <code>py</code>) كل نسخ Python المثبتة مع مساراتها؛ تأكد من أن إحداها على الأقل بالإصدار 3.11 أو أحدث.`
                    ),
                  },
                ],
              },
              {
                label: "Linux / macOS",
                blocks: [
                  { code: "python3 --version", lang: "bash" },
                  {
                    p: T(
                      `Sous Debian/Ubuntu, le module <code>venv</code> est parfois livré à part : <code>sudo apt install python3-venv</code>.`,
                      `On Debian/Ubuntu, the <code>venv</code> module is sometimes shipped separately: <code>sudo apt install python3-venv</code>.`,
                      `في Debian/Ubuntu تُوزَّع الوحدة <code>venv</code> أحيانًا في حزمة مستقلة: <code>sudo apt install python3-venv</code>.`
                    ),
                  },
                ],
              },
            ],
          },
        ],
      },

      // ------------------------------------------------------------------ code source
      {
        id: "get-code",
        title: T("Obtenir le code", "Getting the code", "الحصول على الشيفرة المصدرية"),
        blocks: [
          {
            p: T(
              `Le projet se trouve dans le dossier <code>fuzzy-scouting/</code> du dépôt Git <code>FuzzyLogicProject</code> (qui contient aussi <code>fuzzy-prolog/</code>). <strong>Toutes les commandes de ce site se lancent depuis <code>fuzzy-scouting/</code></strong>.`,
              `The project lives in the <code>fuzzy-scouting/</code> folder of the <code>FuzzyLogicProject</code> Git repository (which also contains <code>fuzzy-prolog/</code>). <strong>Every command on this site is run from <code>fuzzy-scouting/</code></strong>.`,
              `يقع المشروع في المجلد <code>fuzzy-scouting/</code> من مستودع Git المسمى <code>FuzzyLogicProject</code> (الذي يضم أيضًا <code>fuzzy-prolog/</code>). <strong>تُنفَّذ كل أوامر هذا الموقع من داخل <code>fuzzy-scouting/</code></strong>.`
            ),
          },
          {
            code: "git clone https://github.com/Radouane-EL-AZZAOUY/FuzzyLogicProject.git\ncd FuzzyLogicProject/fuzzy-scouting",
            lang: "bash",
          },
          {
            callout: T(
              `Sans Git : sur la page GitHub du dépôt, <em>Code → Download ZIP</em>, décompresser l'archive puis ouvrir le dossier <code>fuzzy-scouting</code>. Les fichiers générés localement (<code>.venv/</code>, caches, <code>.coverage</code>, <code>.env</code>) sont ignorés par ${ex(".gitignore")}.`,
              `Without Git: on the repository's GitHub page, <em>Code → Download ZIP</em>, extract the archive and open the <code>fuzzy-scouting</code> folder. Locally generated files (<code>.venv/</code>, caches, <code>.coverage</code>, <code>.env</code>) are ignored by ${ex(".gitignore")}.`,
              `دون Git: من صفحة المستودع على GitHub اختر <em>Code → Download ZIP</em>، ثم فُكَّ ضغط الأرشيف وافتح المجلد <code>fuzzy-scouting</code>. ويتجاهل الملف ${ex(".gitignore")} الملفات المولَّدة محليًا (<code>.venv/</code> وملفات التخزين المؤقت و<code>.coverage</code> و<code>.env</code>).`
            ),
            kind: "info",
          },
        ],
      },

      // ------------------------------------------------------------------ lanceurs
      {
        id: "launchers",
        title: T("Démarrage en une commande : les lanceurs scout", "One-command start: the scout launchers", "التشغيل بأمر واحد: مُشغِّلات scout"),
        blocks: [
          {
            p: T(
              `Le plus simple. Au premier appel, le lanceur crée l'environnement virtuel <code>.venv</code>, installe le projet avec ses extras <code>[api,dev]</code>, démarre le serveur et ouvre l'interface web dans le navigateur. Aux appels suivants, il démarre directement. Trois fichiers : ${ex("scout.cmd")} (Windows, à la racine), qui délègue à ${ex("scripts/scout.ps1")} (PowerShell 5.1+), et ${ex("scout.sh")} (Linux / macOS, Bash).`,
              `The easiest way. On first use, the launcher creates the <code>.venv</code> virtual environment, installs the project with its <code>[api,dev]</code> extras, starts the server and opens the web interface in the browser. On later runs it starts right away. Three files: ${ex("scout.cmd")} (Windows, at the root), which delegates to ${ex("scripts/scout.ps1")} (PowerShell 5.1+), and ${ex("scout.sh")} (Linux / macOS, Bash).`,
              `هذه أبسط طريقة. عند أول استدعاء يُنشئ المُشغِّل البيئة الافتراضية <code>.venv</code>، ويثبّت المشروع مع الحزم الإضافية <code>[api,dev]</code>، ثم يشغّل الخادم ويفتح واجهة الويب في المتصفح؛ وفي المرات التالية يبدأ التشغيل مباشرة. ويتكوّن من ثلاثة ملفات: ${ex("scout.cmd")} (لـWindows، في جذر المشروع) الذي يُحيل إلى ${ex("scripts/scout.ps1")} (PowerShell 5.1 فما فوق)، و${ex("scout.sh")} (لـLinux وmacOS عبر Bash).`
            ),
          },
          {
            tabs: [
              {
                label: "Windows",
                blocks: [
                  {
                    code: "scout\nscout web -Port 8080\nscout web -NoBrowser\nscout setup\nscout test\nscout check\nscout demo\nscout help",
                    lang: "batch",
                  },
                  {
                    p: T(
                      `Dans l'invite de commandes, depuis <code>fuzzy-scouting</code>. Dans PowerShell, préfixer par <code>.\\</code> : <code>.\\scout web -Port 8080</code>. Un double-clic sur <code>scout.cmd</code> dans l'Explorateur équivaut à <code>scout</code>.`,
                      `In the command prompt, from <code>fuzzy-scouting</code>. In PowerShell, prefix with <code>.\\</code>: <code>.\\scout web -Port 8080</code>. Double-clicking <code>scout.cmd</code> in Explorer is the same as <code>scout</code>.`,
                      `في موجّه الأوامر، من داخل <code>fuzzy-scouting</code>. وفي PowerShell أضف البادئة <code>.\\</code>: <code>.\\scout web -Port 8080</code>. والنقر المزدوج على <code>scout.cmd</code> في مستكشف الملفات يكافئ الأمر <code>scout</code>.`
                    ),
                  },
                ],
              },
              {
                label: "Linux / macOS",
                blocks: [
                  {
                    code: "./scout.sh\nPORT=8080 ./scout.sh web\nNO_BROWSER=1 ./scout.sh\nADDRESS=0.0.0.0 ./scout.sh web\n./scout.sh setup\n./scout.sh test\n./scout.sh check\n./scout.sh demo\n./scout.sh help",
                    lang: "bash",
                  },
                  {
                    p: T(
                      `Si le bit exécutable a été perdu (archive ZIP, copie depuis Windows) : <code>chmod +x scout.sh</code>, ou <code>bash scout.sh</code>.`,
                      `If the executable bit was lost (ZIP archive, copy from Windows): <code>chmod +x scout.sh</code>, or <code>bash scout.sh</code>.`,
                      `إذا فُقدت صلاحية التنفيذ (أرشيف ZIP أو نسخ من Windows): <code>chmod +x scout.sh</code>، أو <code>bash scout.sh</code>.`
                    ),
                  },
                ],
              },
            ],
          },
          { h3: T("Sous-commandes", "Sub-commands", "الأوامر الفرعية") },
          {
            table: {
              head: [
                T("Sous-commande", "Sub-command", "الأمر الفرعي"),
                "Windows",
                "Linux / macOS",
                T("Effet", "Effect", "الأثر"),
              ],
              rows: [
                [
                  T("<code>web</code> (par défaut)", "<code>web</code> (default)", "<code>web</code> (افتراضي)"),
                  "<code>scout</code>, <code>scout web</code>",
                  "<code>./scout.sh</code>, <code>./scout.sh web</code>",
                  T(
                    "Installe si besoin, démarre l'interface web et l'API sur <code>http://127.0.0.1:8000</code>, ouvre le navigateur.",
                    "Installs if needed, starts the web interface and the API on <code>http://127.0.0.1:8000</code>, opens the browser.",
                    "يثبّت المشروع عند الحاجة، ثم يشغّل واجهة الويب وواجهة برمجة التطبيقات على <code>http://127.0.0.1:8000</code> ويفتح المتصفح."
                  ),
                ],
                [
                  "<code>setup</code>",
                  "<code>scout setup</code>",
                  "<code>./scout.sh setup</code>",
                  T(
                    "Crée <code>.venv</code> s'il n'existe pas, puis (ré)installe <strong>toujours</strong> le projet : <code>pip install -e \".[api,dev]\"</code>. Utile après un changement de <code>pyproject.toml</code>.",
                    "Creates <code>.venv</code> if missing, then <strong>always</strong> (re)installs the project: <code>pip install -e \".[api,dev]\"</code>. Useful after a change to <code>pyproject.toml</code>.",
                    "يُنشئ <code>.venv</code> إن لم تكن موجودة، ثم يعيد تثبيت المشروع <strong>دائمًا</strong>: <code>pip install -e \".[api,dev]\"</code>. وهو مفيد بعد تعديل <code>pyproject.toml</code>."
                  ),
                ],
                [
                  "<code>test</code>",
                  "<code>scout test</code>",
                  "<code>./scout.sh test</code>",
                  T(
                    "Installe si besoin, puis lance la suite de tests : <code>python -m pytest</code>.",
                    "Installs if needed, then runs the test suite: <code>python -m pytest</code>.",
                    "يثبّت عند الحاجة، ثم يشغّل مجموعة الاختبارات: <code>python -m pytest</code>."
                  ),
                ],
                [
                  "<code>check</code>",
                  "<code>scout check</code>",
                  "<code>./scout.sh check</code>",
                  T(
                    "Porte qualité : <code>ruff format --check src tests scripts</code>, <code>ruff check src tests scripts</code>, <code>mypy</code> (strict), <code>pytest</code> ; s'arrête à la première étape en échec, sinon affiche « Porte qualité verte ».",
                    "Quality gate: <code>ruff format --check src tests scripts</code>, <code>ruff check src tests scripts</code>, <code>mypy</code> (strict), <code>pytest</code>; stops at the first failing step, otherwise prints “Porte qualité verte” (quality gate green).",
                    "بوابة الجودة: <code>ruff format --check src tests scripts</code> ثم <code>ruff check src tests scripts</code> ثم <code>mypy</code> (الوضع الصارم) ثم <code>pytest</code>؛ ويتوقف عند أول خطوة فاشلة، وإلا طبع الرسالة «Porte qualité verte» (بوابة الجودة خضراء)."
                  ),
                ],
                [
                  "<code>demo</code>",
                  "<code>scout demo</code>",
                  "<code>./scout.sh demo</code>",
                  T(
                    "Classement de démonstration dans le terminal : <code>rank --position attaquant --top 10 --min-minutes 900</code>.",
                    "Demo ranking in the terminal: <code>rank --position attaquant --top 10 --min-minutes 900</code>.",
                    "ترتيب تجريبي في الطرفية: <code>rank --position attaquant --top 10 --min-minutes 900</code>."
                  ),
                ],
                [
                  "<code>help</code>",
                  "<code>scout help</code>",
                  "<code>./scout.sh help</code>",
                  T(
                    "Affiche le mode d'emploi (les lignes de commentaire en tête du script).",
                    "Prints the usage summary (the comment lines at the top of the script).",
                    "يعرض دليل الاستخدام (أسطر التعليق في رأس السكربت)."
                  ),
                ],
                [
                  T("autre", "other", "غير ذلك"),
                  "<code>scout foo</code>",
                  "<code>./scout.sh foo</code>",
                  T(
                    "Erreur « Commande inconnue : foo », code de retour 1.",
                    "Error “Commande inconnue : foo” (unknown command), exit code 1.",
                    "خطأ «Commande inconnue : foo» (أمر غير معروف) مع رمز الخروج 1."
                  ),
                ],
              ],
            },
          },
          { h3: T("Options", "Options", "الخيارات") },
          {
            table: {
              head: [
                T("Réglage", "Setting", "الإعداد"),
                T("Windows (paramètre)", "Windows (parameter)", "Windows (وسيط)"),
                T("Linux / macOS (variable)", "Linux / macOS (variable)", "Linux / macOS (متغير)"),
                T("Défaut", "Default", "القيمة الافتراضية"),
              ],
              rows: [
                [
                  T("Port du serveur", "Server port", "منفذ الخادم الشبكي"),
                  "<code>-Port 8080</code>",
                  "<code>PORT=8080</code>",
                  "<code>8000</code>",
                ],
                [
                  T("Adresse d'écoute", "Listen address", "عنوان الاستماع"),
                  "<code>-Address 0.0.0.0</code>",
                  "<code>ADDRESS=0.0.0.0</code>",
                  "<code>127.0.0.1</code>",
                ],
                [
                  T("Ne pas ouvrir le navigateur", "Do not open the browser", "عدم فتح المتصفح"),
                  "<code>-NoBrowser</code>",
                  "<code>NO_BROWSER=1</code>",
                  T("navigateur ouvert", "browser opened", "يُفتح المتصفح"),
                ],
              ],
            },
          },
          {
            h3: T(
              "Ce que fait scout (web), étape par étape",
              "What scout (web) does, step by step",
              "ما الذي يفعله scout (web) خطوةً بخطوة"
            ),
          },
          {
            steps: [
              {
                title: T("Se placer dans le projet", "Move into the project", "الانتقال إلى مجلد المشروع"),
                body: T(
                  `<code>scout.cmd</code> exécute <code>powershell -NoProfile -ExecutionPolicy Bypass -File scripts\\scout.ps1</code> en transmettant tous les arguments. Le script — comme <code>scout.sh</code> — se place à la racine du projet, quel que soit le dossier courant.`,
                  `<code>scout.cmd</code> runs <code>powershell -NoProfile -ExecutionPolicy Bypass -File scripts\\scout.ps1</code>, forwarding every argument. The script — like <code>scout.sh</code> — moves to the project root, whatever the current folder.`,
                  `يُنفِّذ <code>scout.cmd</code> الأمر <code>powershell -NoProfile -ExecutionPolicy Bypass -File scripts\\scout.ps1</code> ممررًا إليه كل الوسائط. ثم ينتقل السكربت — مثل <code>scout.sh</code> — إلى جذر المشروع أيًّا كان المجلد الحالي.`
                ),
              },
              {
                title: T("Détecter une installation valide", "Detect a valid installation", "التحقق من وجود تثبيت صالح"),
                body: T(
                  `Le projet est jugé installé si <code>.venv</code> existe et que son Python importe <code>fuzzyscout</code>, <code>fastapi</code>, <code>uvicorn</code> et <code>pytest</code>, <strong>et</strong> que <code>fuzzyscout</code> provient de <em>ce</em> dossier : un environnement créé avant un déplacement du projet (qui pointe encore vers l'ancien chemin) est ainsi détecté et réinstallé.`,
                  `The project counts as installed if <code>.venv</code> exists and its Python imports <code>fuzzyscout</code>, <code>fastapi</code>, <code>uvicorn</code> and <code>pytest</code>, <strong>and</strong> <code>fuzzyscout</code> comes from <em>this</em> folder: an environment created before the project was moved (still pointing to the old path) is detected and reinstalled.`,
                  `يُعَدّ المشروع مثبَّتًا إذا وُجدت <code>.venv</code> وكان مفسّر Python فيها يستورد <code>fuzzyscout</code> و<code>fastapi</code> و<code>uvicorn</code> و<code>pytest</code>، <strong>وكان</strong> <code>fuzzyscout</code> مستوردًا من <em>هذا</em> المجلد نفسه؛ وبذلك تُكتشف البيئة التي أُنشئت قبل نقل المشروع (وما زالت تشير إلى المسار القديم) ويُعاد تثبيتها.`
                ),
              },
              {
                title: T("Créer .venv et installer si besoin", "Create .venv and install if needed", "إنشاء .venv والتثبيت عند الحاجة"),
                body: T(
                  `Windows : <code>py -3 -m venv .venv</code> (lanceur officiel), à défaut <code>python -m venv .venv</code> ; Linux/macOS : <code>python3 -m venv .venv</code>. En cas d'échec : « Python 3.11 ou plus récent est requis ». Puis installation silencieuse du projet et de ses extras.`,
                  `Windows: <code>py -3 -m venv .venv</code> (official launcher), otherwise <code>python -m venv .venv</code>; Linux/macOS: <code>python3 -m venv .venv</code>. On failure: “Python 3.11 ou plus récent est requis” (Python 3.11+ required). Then a quiet install of the project and its extras.`,
                  `على Windows: <code>py -3 -m venv .venv</code> (المُشغِّل الرسمي)، وإلا <code>python -m venv .venv</code>؛ وعلى Linux/macOS: <code>python3 -m venv .venv</code>. وعند الفشل تظهر الرسالة «Python 3.11 ou plus récent est requis» (يلزم Python 3.11 أو أحدث). ثم يُثبَّت المشروع وحزمه الإضافية بصمت.`
                ),
                code: 'python -m pip install --quiet --disable-pip-version-check -e ".[api,dev]"',
                lang: "bash",
              },
              {
                title: T("Vérifier le port", "Check the port", "فحص المنفذ الشبكي"),
                body: T(
                  `Si <code>/health</code> répond déjà <code>{"status": "ok"}</code>, le serveur tourne : le lanceur se contente d'ouvrir le navigateur. Sous Windows, si le port est occupé par <em>un autre</em> programme, il s'arrête avec « Le port 8000 est occupe par un autre programme. Essayez : scout web -Port 8080 ». (<code>scout.sh</code> ne fait pas cette distinction : c'est alors uvicorn qui échoue avec <em>address already in use</em>.)`,
                  `If <code>/health</code> already answers <code>{"status": "ok"}</code>, the server is running: the launcher only opens the browser. On Windows, if the port is taken by <em>another</em> program, it stops with “Le port 8000 est occupe par un autre programme. Essayez : scout web -Port 8080”. (<code>scout.sh</code> does not make this distinction: uvicorn then fails with <em>address already in use</em>.)`,
                  `إذا كانت <code>/health</code> تجيب أصلًا بـ<code>{"status": "ok"}</code> فالخادم يعمل، فيكتفي المُشغِّل بفتح المتصفح. وعلى Windows، إذا كان المنفذ مشغولًا ببرنامج <em>آخر</em> يتوقف برسالة «Le port 8000 est occupe par un autre programme. Essayez : scout web -Port 8080». (أما <code>scout.sh</code> فلا يميّز هذه الحالة، فيفشل uvicorn برسالة <em>address already in use</em>.)`
                ),
              },
              {
                title: T("Ouvrir le navigateur dès que prêt", "Open the browser once ready", "فتح المتصفح فور الجاهزية"),
                body: T(
                  `Une tâche en arrière-plan interroge <code>/health</code> toutes les 0,5 s pendant au plus 30 s, puis ouvre l'URL (<code>Start-Process</code> sous Windows, <code>xdg-open</code> ou <code>open</code> ailleurs). Désactivé par <code>-NoBrowser</code> / <code>NO_BROWSER=1</code>.`,
                  `A background job polls <code>/health</code> every 0.5 s for at most 30 s, then opens the URL (<code>Start-Process</code> on Windows, <code>xdg-open</code> or <code>open</code> elsewhere). Disabled by <code>-NoBrowser</code> / <code>NO_BROWSER=1</code>.`,
                  `تستعلم مهمة في الخلفية عن <code>/health</code> كل 0.5 ثانية لمدة أقصاها 30 ثانية، ثم تفتح العنوان (<code>Start-Process</code> على Windows، و<code>xdg-open</code> أو <code>open</code> في غيره). ويُعطَّل ذلك بـ<code>-NoBrowser</code> أو <code>NO_BROWSER=1</code>.`
                ),
              },
              {
                title: T("Démarrer le serveur", "Start the server", "تشغيل الخادم"),
                body: T(
                  `Le serveur tourne au premier plan ; <code>Ctrl</code>+<code>C</code> l'arrête. Son code de retour est celui du lanceur.`,
                  `The server runs in the foreground; <code>Ctrl</code>+<code>C</code> stops it. Its exit code becomes the launcher's.`,
                  `يعمل الخادم في الواجهة الأمامية، ويوقفه <code>Ctrl</code>+<code>C</code>؛ ويُعاد رمز خروجه بوصفه رمز خروج المُشغِّل.`
                ),
                code: "python -m fuzzyscout.interfaces.cli serve --host 127.0.0.1 --port 8000",
                lang: "bash",
              },
            ],
          },
          {
            terminal: [
              {
                cmd: "scout",
                out: "[fuzzy-scouting] Creation de l'environnement virtuel (.venv)...\n[fuzzy-scouting] Installation du projet et de ses dependances...\n[fuzzy-scouting] Installation terminee.\n[fuzzy-scouting] Interface web : http://127.0.0.1:8000   (Ctrl+C pour arreter)\nINFO:     Started server process [17532]\nINFO:     Waiting for application startup.\nINFO:     Application startup complete.\nINFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)",
              },
            ],
            title: "scout.cmd",
          },
          {
            callout: T(
              `Double-clic sur <code>scout.cmd</code> : si une erreur survient, la fenêtre reste ouverte (<code>pause</code>) pour que le message reste lisible. Les messages de <code>scout.ps1</code> sont volontairement sans accents : Windows PowerShell 5.1 lit les scripts sans BOM en ANSI.`,
              `Double-clicking <code>scout.cmd</code>: if an error occurs, the window stays open (<code>pause</code>) so the message can be read. The messages of <code>scout.ps1</code> are deliberately unaccented: Windows PowerShell 5.1 reads BOM-less scripts as ANSI.`,
              `عند النقر المزدوج على <code>scout.cmd</code>: إذا وقع خطأ تبقى النافذة مفتوحة (<code>pause</code>) لتتمكن من قراءة الرسالة. ورسائل <code>scout.ps1</code> مكتوبة عمدًا دون حروف فرنسية مُشكَّلة لأن Windows PowerShell 5.1 يقرأ السكربتات الخالية من BOM بترميز ANSI.`
            ),
            kind: "info",
          },
        ],
      },

      // ------------------------------------------------------------------ installation manuelle
      {
        id: "manual-install",
        title: T("Installation manuelle", "Manual installation", "التثبيت اليدوي"),
        blocks: [
          {
            p: T(
              `Pour garder la main sur chaque étape (ou travailler sur le code), installez le projet vous-même dans un environnement virtuel.`,
              `To keep control over every step (or to work on the code), install the project yourself in a virtual environment.`,
              `للتحكم في كل خطوة (أو للعمل على الكود)، ثبّت المشروع بنفسك داخل بيئة افتراضية.`
            ),
          },
          {
            tabs: [
              {
                label: "Windows",
                blocks: [
                  {
                    steps: [
                      {
                        title: T("Créer l'environnement virtuel", "Create the virtual environment", "إنشاء البيئة الافتراضية"),
                        body: T(
                          `Crée <code>.venv/</code> dans le dossier du projet. Si plusieurs Python sont installés, choisissez la version explicitement : <code>py -3.13 -m venv .venv</code>.`,
                          `Creates <code>.venv/</code> in the project folder. If several Pythons are installed, choose the version explicitly: <code>py -3.13 -m venv .venv</code>.`,
                          `يُنشئ المجلد <code>.venv/</code> داخل مجلد المشروع. وإذا كانت لديك عدة نسخ من Python فاختر الإصدار صراحةً: <code>py -3.13 -m venv .venv</code>.`
                        ),
                        code: "python -m venv .venv",
                        lang: "powershell",
                      },
                      {
                        title: T("Activer l'environnement", "Activate the environment", "تفعيل البيئة"),
                        body: T(
                          `Dans PowerShell, cela exécute <code>Activate.ps1</code> (voir le dépannage si la stratégie d'exécution le bloque) ; dans l'invite de commandes, <code>activate.bat</code>. L'invite affiche alors <code>(.venv)</code>. <code>deactivate</code> en sort.`,
                          `In PowerShell this runs <code>Activate.ps1</code> (see troubleshooting if the execution policy blocks it); in the command prompt, <code>activate.bat</code>. The prompt then shows <code>(.venv)</code>. <code>deactivate</code> leaves it.`,
                          `في PowerShell يُنفَّذ بذلك <code>Activate.ps1</code> (انظر قسم استكشاف الأخطاء إذا منعته سياسة التنفيذ)، وفي موجّه الأوامر <code>activate.bat</code>. ويظهر عندئذ <code>(.venv)</code> في الموجّه، ويُخرج منه الأمر <code>deactivate</code>.`
                        ),
                        code: ".venv\\Scripts\\activate",
                        lang: "powershell",
                      },
                      {
                        title: T("Mettre pip à jour", "Upgrade pip", "تحديث pip"),
                        body: T(
                          "Un pip récent est nécessaire pour l'installation éditable d'un projet <code>pyproject.toml</code>.",
                          "A recent pip is needed for the editable install of a <code>pyproject.toml</code> project.",
                          "يلزم pip حديث للتثبيت القابل للتعديل لمشروع يعتمد <code>pyproject.toml</code>."
                        ),
                        code: "python -m pip install --upgrade pip",
                        lang: "powershell",
                      },
                      {
                        title: T("Installer le projet", "Install the project", "تثبيت المشروع"),
                        body: T(
                          "Mode éditable avec l'API et les outils de développement.",
                          "Editable mode with the API and the development tools.",
                          "في الوضع القابل للتعديل مع واجهة برمجة التطبيقات وأدوات التطوير."
                        ),
                        code: 'pip install -e ".[api,dev]"',
                        lang: "powershell",
                      },
                    ],
                  },
                ],
              },
              {
                label: "Linux / macOS",
                blocks: [
                  {
                    steps: [
                      {
                        title: T("Créer l'environnement virtuel", "Create the virtual environment", "إنشاء البيئة الافتراضية"),
                        body: T(
                          `Ou avec une version précise : <code>python3.13 -m venv .venv</code>.`,
                          `Or with a specific version: <code>python3.13 -m venv .venv</code>.`,
                          `أو بإصدار محدد: <code>python3.13 -m venv .venv</code>.`
                        ),
                        code: "python3 -m venv .venv",
                        lang: "bash",
                      },
                      {
                        title: T("Activer l'environnement", "Activate the environment", "تفعيل البيئة"),
                        body: T(
                          "L'invite affiche <code>(.venv)</code> ; <code>deactivate</code> en sort.",
                          "The prompt shows <code>(.venv)</code>; <code>deactivate</code> leaves it.",
                          "يظهر <code>(.venv)</code> في الموجّه، ويُخرج منه الأمر <code>deactivate</code>."
                        ),
                        code: "source .venv/bin/activate",
                        lang: "bash",
                      },
                      {
                        title: T("Mettre pip à jour", "Upgrade pip", "تحديث pip"),
                        body: T(
                          "Un pip récent est nécessaire pour l'installation éditable.",
                          "A recent pip is needed for the editable install.",
                          "يلزم pip حديث للتثبيت القابل للتعديل."
                        ),
                        code: "python -m pip install --upgrade pip",
                        lang: "bash",
                      },
                      {
                        title: T("Installer le projet", "Install the project", "تثبيت المشروع"),
                        body: T(
                          `Les guillemets sont <strong>obligatoires</strong> sous zsh (macOS) : les crochets y sont des caractères génériques.`,
                          `The quotes are <strong>mandatory</strong> in zsh (macOS): brackets are glob characters there.`,
                          `علامات الاقتباس <strong>إلزامية</strong> في zsh (macOS) لأن الأقواس المعقوفة فيها رموز توسيع أسماء الملفات.`
                        ),
                        code: 'pip install -e ".[api,dev]"',
                        lang: "bash",
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            p: T(
              `<code>-e</code> (<em>editable</em>) installe le paquet « par lien » : le code de <code>src/</code> est utilisé tel quel, toute modification est prise en compte sans réinstaller. L'installation crée aussi les deux commandes <code>fuzzyscout</code> et <code>fuzzyirrigation</code> (section <code>[project.scripts]</code>) et embarque les données du paquet : bases TOML (<code>knowledge/*.toml</code>, <code>knowledge/*/*.toml</code>), CSV d'exemple (<code>data/*.csv</code>) et fichiers de l'interface web.`,
              `<code>-e</code> (<em>editable</em>) installs the package “by link”: the code under <code>src/</code> is used as is, and any change is picked up without reinstalling. The install also creates the two commands <code>fuzzyscout</code> and <code>fuzzyirrigation</code> (<code>[project.scripts]</code> section) and ships the package data: TOML bases (<code>knowledge/*.toml</code>, <code>knowledge/*/*.toml</code>), sample CSV files (<code>data/*.csv</code>) and the web interface files.`,
              `يثبّت الخيار <code>-e</code> (<em>editable</em>) الحزمةَ «بالربط»: يُستعمل كود <code>src/</code> كما هو، ويُؤخذ أي تعديل بعين الاعتبار دون إعادة التثبيت. وينشئ التثبيت أيضًا الأمرين <code>fuzzyscout</code> و<code>fuzzyirrigation</code> (القسم <code>[project.scripts]</code>)، ويضم بيانات الحزمة: قواعد TOML (<code>knowledge/*.toml</code> و<code>knowledge/*/*.toml</code>) وملفات CSV النموذجية (<code>data/*.csv</code>) وملفات واجهة الويب.`
            ),
          },
          {
            table: {
              head: [
                T("Extra", "Extra", "الحزمة الإضافية"),
                T("Paquets", "Packages", "الحزم"),
                T("Sert à", "Used for", "الغرض"),
              ],
              rows: [
                [
                  T("(aucun)", "(none)", "(بلا)"),
                  "—",
                  T(
                    "Moteur <code>fuzzyengine</code>, CLI <code>fuzzyscout</code> (sauf <code>serve</code>) et <code>fuzzyirrigation</code> : bibliothèque standard uniquement.",
                    "The <code>fuzzyengine</code> engine, the <code>fuzzyscout</code> CLI (except <code>serve</code>) and <code>fuzzyirrigation</code>: standard library only.",
                    "المحرك <code>fuzzyengine</code>، وسطر الأوامر <code>fuzzyscout</code> (عدا <code>serve</code>)، و<code>fuzzyirrigation</code>: المكتبة القياسية فقط."
                  ),
                ],
                [
                  "<code>[api]</code>",
                  "<code>fastapi&gt;=0.110</code>, <code>uvicorn[standard]&gt;=0.29</code>, <code>pydantic&gt;=2.6</code>",
                  T(
                    "<code>fuzzyscout serve</code> : API HTTP, documentation interactive et interface web.",
                    "<code>fuzzyscout serve</code>: HTTP API, interactive documentation and web interface.",
                    "<code>fuzzyscout serve</code>: واجهة برمجة التطبيقات HTTP والتوثيق التفاعلي وواجهة الويب."
                  ),
                ],
                [
                  "<code>[dev]</code>",
                  "<code>pytest&gt;=8</code>, <code>pytest-cov&gt;=5</code>, <code>httpx&gt;=0.27</code>, <code>ruff&gt;=0.5</code>, <code>mypy&gt;=1.10</code>",
                  T(
                    "Tests, couverture, client de test de l'API, style et formatage, typage strict.",
                    "Tests, coverage, API test client, linting and formatting, strict typing.",
                    "الاختبارات، والتغطية، وعميل اختبار واجهة برمجة التطبيقات، وفحص الأسلوب والتنسيق، والتحقق الصارم من الأنواع."
                  ),
                ],
              ],
            },
          },
          {
            code: T(
              'pip install -e .              # moteur + CLI, aucune dépendance\npip install -e ".[api]"       # + API HTTP et interface web\npip install -e ".[dev]"       # + tests et outils qualité\npip install ".[api]"          # installation figée (non éditable)',
              'pip install -e .              # engine + CLIs, no dependency\npip install -e ".[api]"       # + HTTP API and web interface\npip install -e ".[dev]"       # + tests and quality tools\npip install ".[api]"          # frozen (non-editable) install',
              'pip install -e .              # المحرك + سطر الأوامر، بلا اعتماديات\npip install -e ".[api]"       # + واجهة HTTP وواجهة الويب\npip install -e ".[dev]"       # + الاختبارات وأدوات الجودة\npip install ".[api]"          # تثبيت ثابت (غير قابل للتعديل)'
            ),
            lang: "bash",
            title: T("Variantes", "Variants", "بدائل"),
          },
          {
            callout: T(
              `<strong>Windows et plusieurs Python</strong> (QGIS, Anaconda, Microsoft Store…) : <code>python</code> peut désigner une installation trop ancienne ou incomplète. Créez le venv avec le lanceur officiel en fixant la version — <code>py -3.13 -m venv .venv</code> — puis continuez normalement ; <code>scout setup</code> réutilise un <code>.venv</code> existant. Après l'installation éditable, <code>fuzzyscout</code> et <code>fuzzyirrigation</code> sont disponibles dans le venv activé.`,
              `<strong>Windows with several Pythons</strong> (QGIS, Anaconda, Microsoft Store…): <code>python</code> may point to a too old or incomplete installation. Create the venv with the official launcher and a pinned version — <code>py -3.13 -m venv .venv</code> — then carry on as usual; <code>scout setup</code> reuses an existing <code>.venv</code>. After the editable install, <code>fuzzyscout</code> and <code>fuzzyirrigation</code> are available in the activated venv.`,
              `<strong>Windows مع عدة نسخ من Python</strong> (QGIS أو Anaconda أو Microsoft Store…): قد يشير الأمر <code>python</code> إلى نسخة قديمة أو ناقصة. أنشئ البيئة الافتراضية بالمُشغِّل الرسمي مع تحديد الإصدار — <code>py -3.13 -m venv .venv</code> — ثم تابع كالمعتاد؛ إذ يعيد <code>scout setup</code> استعمال <code>.venv</code> الموجودة. وبعد التثبيت القابل للتعديل يصبح الأمران <code>fuzzyscout</code> و<code>fuzzyirrigation</code> متاحين في البيئة المفعَّلة.`
            ),
            kind: "tip",
          },
          {
            callout: T(
              `Sans activer le venv, appelez ses exécutables directement : <code>.venv\\Scripts\\fuzzyscout</code> (Windows), <code>.venv/bin/fuzzyscout</code> (Linux/macOS), ou <code>python -m fuzzyscout.interfaces.cli</code> / <code>python -m fuzzyirrigation.cli</code> avec le Python du venv.`,
              `Without activating the venv, call its executables directly: <code>.venv\\Scripts\\fuzzyscout</code> (Windows), <code>.venv/bin/fuzzyscout</code> (Linux/macOS), or <code>python -m fuzzyscout.interfaces.cli</code> / <code>python -m fuzzyirrigation.cli</code> with the venv's Python.`,
              `دون تفعيل البيئة الافتراضية، استدعِ ملفاتها التنفيذية مباشرة: <code>.venv\\Scripts\\fuzzyscout</code> (Windows) أو <code>.venv/bin/fuzzyscout</code> (Linux/macOS)، أو <code>python -m fuzzyscout.interfaces.cli</code> و<code>python -m fuzzyirrigation.cli</code> بمفسّر Python الخاص بالبيئة.`
            ),
            kind: "info",
          },
        ],
      },

      // ------------------------------------------------------------------ vérification
      {
        id: "verify",
        title: T("Vérifier l'installation", "Verifying the installation", "التحقق من التثبيت"),
        blocks: [
          {
            p: T(
              "Quatre commandes, venv activé, confirment que tout est en place.",
              "Four commands, with the venv activated, confirm that everything is in place.",
              "أربعة أوامر، والبيئة الافتراضية مفعَّلة، تؤكد أن كل شيء في مكانه."
            ),
          },
          {
            terminal: [
              { cmd: "fuzzyscout --version", out: "fuzzyscout 0.1.0" },
              {
                cmd: "fuzzyscout validate",
                out: "Bases de connaissances valides :\n  gardien : 4 étape(s), 47 règle(s), entrées requises : arrets_pct, buts_encaisses_p90, …\n      - technique_gardien : 3 entrée(s) -> technique (11 règles)\n      - physique_gardien : 2 entrée(s) -> physique (8 règles)\n      - profil_commun : 3 entrée(s) -> profil (12 règles)\n      - aptitude_commune : 3 entrée(s) -> aptitude (16 règles)\n  …\n  lateral : 4 étape(s), 52 règle(s), entrées requises : tacles_p90, interceptions_p90, …\n  …\n  attaquant : 4 étape(s), 53 règle(s), entrées requises : buts_p90, xg_p90, …\n  commande_scout : 4 étape(s), 108 règle(s)",
              },
              {
                cmd: "fuzzyscout positions",
                out: "Postes disponibles :\n  gardien            Gardien de but — Arrêts, buts encaissés, jeu au pied, envergure et domination aérienne.\n  defenseur_central  Défenseur central — Duels aériens, interceptions, tacles et qualité de relance.\n  lateral            Latéral (droit / gauche) — Défense du couloir (tacles, interceptions), soutien offensif (passes progressives, passes décisives), vitesse et volume de course.\n  milieu_defensif    Milieu défensif (sentinelle) — Récupération (interceptions, tacles), protection aérienne, relance sûre et progressive.\n  milieu_central     Milieu central — Précision et progression du jeu, création, récupération.\n  milieu_offensif    Milieu offensif (meneur de jeu, n°10) — Création d'occasions (passes clés, passes décisives), dribble et menace de but (xG).\n  ailier             Ailier — Dribble, percussion, passes décisives et apport offensif.\n  attaquant          Attaquant de pointe — Finition, volume d'occasions (xG), adresse et participation au jeu.",
              },
              {
                cmd: "python -m pytest",
                out: "........................................................................ [ 24%]\n........................................................................ [ 49%]\n........................................................................ [ 74%]\n........................................................................ [ 99%]\n.                                                                        [100%]\n289 passed, 1 warning in 20.43s",
              },
            ],
            title: "fuzzy-scouting",
          },
          {
            table: {
              head: [T("Commande", "Command", "الأمر"), T("Ce qu'elle vérifie", "What it checks", "ما الذي يتحقق منه")],
              rows: [
                [
                  "<code>fuzzyscout --version</code>",
                  T(
                    "La commande est installée dans l'environnement actif.",
                    "The command is installed in the active environment.",
                    "أن الأمر مثبَّت في البيئة النشطة."
                  ),
                ],
                [
                  "<code>fuzzyscout validate</code>",
                  T(
                    "Charge et valide toutes les bases : les 8 postes (variables, termes, règles, poids, ordre des étapes) et le système de commande Scout. Code de retour 1 et message localisé (fichier, règle) en cas d'erreur.",
                    "Loads and validates every base: the 8 positions (variables, terms, rules, weights, stage order) and the commande Scout system. Exit code 1 and a located message (file, rule) on error.",
                    "يحمّل كل القواعد ويتحقق منها: المراكز الثمانية (المتغيرات والحدود اللغوية والقواعد والأوزان وترتيب المراحل) ونظام commande Scout. وعند الخطأ يعيد الرمز 1 مع رسالة تحدد الموضع (الملف والقاعدة)."
                  ),
                ],
                [
                  "<code>fuzzyscout positions</code>",
                  T(
                    "Le catalogue des postes embarqué est lisible.",
                    "The packaged position catalogue is readable.",
                    "أن فهرس المراكز المضمَّن في الحزمة مقروء."
                  ),
                ],
                [
                  "<code>python -m pytest</code>",
                  T(
                    "Les 289 tests (moteur, scouting, irrigation, commande Scout, éditeur des bases) passent, en 10 à 20 secondes selon la machine, sans réseau.",
                    "The 289 tests (engine, scouting, irrigation, commande Scout, knowledge-base editor) pass in 10 to 20 seconds depending on the machine, with no network.",
                    "أن الاختبارات الـ289 (المحرك، والاستكشاف، والري، وcommande Scout، ومحرّر قاعدة المعرفة) تنجح في 10 إلى 20 ثانية بحسب الجهاز ودون شبكة."
                  ),
                ],
                [
                  "<code>fuzzyirrigation --version</code>",
                  T("La seconde application est installée.", "The second application is installed.", "أن التطبيق الثاني مثبَّت."),
                ],
                [
                  "<code>fuzzyscout serve</code>",
                  T(
                    "Puis <code>http://127.0.0.1:8000</code> (interface web), <code>/health</code> et <code>/docs</code> : l'extra <code>[api]</code> fonctionne.",
                    "Then <code>http://127.0.0.1:8000</code> (web UI), <code>/health</code> and <code>/docs</code>: the <code>[api]</code> extra works.",
                    "ثم افتح <code>http://127.0.0.1:8000</code> (واجهة الويب) و<code>/health</code> و<code>/docs</code>: للتأكد من عمل الحزمة الإضافية <code>[api]</code>."
                  ),
                ],
              ],
            },
          },
        ],
      },

      // ------------------------------------------------------------------ organisation
      {
        id: "layout",
        title: T("Organisation du projet", "Project layout", "تنظيم المشروع"),
        blocks: [
          {
            p: T(
              `Vue d'ensemble ; chaque fichier est consultable, avec ses classes et fonctions, dans l'<a href="#/explorer">explorateur de code</a>, et l'<a href="#/architecture">architecture</a> explique comment les couches s'articulent.`,
              `Overview; every file, with its classes and functions, can be browsed in the <a href="#/explorer">code explorer</a>, and the <a href="#/architecture">architecture</a> page explains how the layers fit together.`,
              `نظرة عامة؛ ويمكن تصفح كل ملف، بأصنافه ودواله، في <a href="#/explorer">مستكشف الكود</a>، وتشرح صفحة <a href="#/architecture">البنية</a> كيف تترابط الطبقات.`
            ),
          },
          {
            table: {
              head: [T("Chemin", "Path", "المسار"), T("Contenu", "Contents", "المحتوى")],
              rows: [
                [
                  ex("src/fuzzyengine"),
                  T(
                    "Moteur d'inférence floue générique, Python pur : fonctions d'appartenance, variables, formules, règles, Mamdani, défuzzification, pipelines, langage de règles, chargeur TOML, observations floues, explications.",
                    "Generic fuzzy inference engine, pure Python: membership functions, variables, formulas, rules, Mamdani, defuzzification, pipelines, rule language, TOML loader, fuzzy observations, explanations.",
                    "محرك استدلال ضبابي عام بلغة Python خالصة: دوال الانتماء، والمتغيرات، والصيغ، والقواعد، وطريقة Mamdani، وإزالة التضبيب، وخطوط المعالجة، ولغة القواعد، ومحمّل TOML، والملاحظات الضبابية، والتفسيرات."
                  ),
                ],
                [
                  ex("src/fuzzyscout"),
                  T(
                    `Application de scouting en architecture hexagonale : <code>domain/</code>, <code>application/</code>, <code>infrastructure/</code>, <code>interfaces/</code> (CLI, API, web), <code>knowledge/</code> (bases TOML), <code>data/</code> (CSV synthétiques), ${ex("src/fuzzyscout/config.py", "config.py")}, ${ex("src/fuzzyscout/bootstrap.py", "bootstrap.py")}.`,
                    `Scouting application in hexagonal architecture: <code>domain/</code>, <code>application/</code>, <code>infrastructure/</code>, <code>interfaces/</code> (CLI, API, web), <code>knowledge/</code> (TOML bases), <code>data/</code> (synthetic CSV), ${ex("src/fuzzyscout/config.py", "config.py")}, ${ex("src/fuzzyscout/bootstrap.py", "bootstrap.py")}.`,
                    `تطبيق استكشاف المواهب وفق البنية السداسية: <code>domain/</code> و<code>application/</code> و<code>infrastructure/</code> و<code>interfaces/</code> (سطر الأوامر وواجهة برمجة التطبيقات والويب) و<code>knowledge/</code> (قواعد TOML) و<code>data/</code> (ملفات CSV اصطناعية)، إضافة إلى ${ex("src/fuzzyscout/config.py", "config.py")} و${ex("src/fuzzyscout/bootstrap.py", "bootstrap.py")}.`
                  ),
                ],
                [
                  ex("src/fuzzyirrigation"),
                  T(
                    "Seconde application : contrôleur flou d'irrigation (13 règles).",
                    "Second application: fuzzy irrigation controller (13 rules).",
                    "التطبيق الثاني: متحكم ضبابي في الري (13 قاعدة)."
                  ),
                ],
                [
                  "<code>tests/</code>",
                  T(
                    "289 tests : <code>engine/</code>, <code>scouting/</code> (dont l'éditeur des bases), <code>irrigation/</code> (+ <code>conftest.py</code>).",
                    "289 tests: <code>engine/</code>, <code>scouting/</code> (including the knowledge-base editor), <code>irrigation/</code> (+ <code>conftest.py</code>).",
                    "289 اختبارًا: <code>engine/</code> و<code>scouting/</code> (ومنها اختبارات محرّر قاعدة المعرفة) و<code>irrigation/</code> (مع <code>conftest.py</code>)."
                  ),
                ],
                [
                  "<code>docs/</code>",
                  T(
                    "Chapitres 01 à 10, décisions d'architecture (ADR), glossaire.",
                    "Chapters 01 to 10, architecture decision records (ADR), glossary.",
                    "الفصول من 01 إلى 10، وسجلات قرارات البنية (ADR)، والمسرد."
                  ),
                ],
                [
                  "<code>scripts/</code>",
                  T(
                    `Générateurs de données (${ex("scripts/generate_sample_players.py", "generate_sample_players.py")}, ${ex("scripts/generate_command_observations.py", "generate_command_observations.py")}) et lanceur ${ex("scripts/scout.ps1", "scout.ps1")}.`,
                    `Data generators (${ex("scripts/generate_sample_players.py", "generate_sample_players.py")}, ${ex("scripts/generate_command_observations.py", "generate_command_observations.py")}) and the ${ex("scripts/scout.ps1", "scout.ps1")} launcher.`,
                    `مولِّدات البيانات (${ex("scripts/generate_sample_players.py", "generate_sample_players.py")} و${ex("scripts/generate_command_observations.py", "generate_command_observations.py")}) والمُشغِّل ${ex("scripts/scout.ps1", "scout.ps1")}.`
                  ),
                ],
                [
                  `${ex("scout.cmd")} · ${ex("scout.sh")}`,
                  T("Lanceurs en une commande.", "One-command launchers.", "مُشغِّلات بأمر واحد."),
                ],
                [
                  ex("docker", "docker/"),
                  T("<code>Dockerfile</code> et <code>docker-compose.yml</code>.", "<code>Dockerfile</code> and <code>docker-compose.yml</code>.", "الملفان <code>Dockerfile</code> و<code>docker-compose.yml</code>."),
                ],
                [
                  ex(".github/workflows/ci.yml"),
                  T("Intégration continue GitHub Actions.", "GitHub Actions continuous integration.", "التكامل المستمر عبر GitHub Actions."),
                ],
                [
                  `${ex("pyproject.toml")} · ${ex("Makefile")} · ${ex(".env.example")}`,
                  T(
                    "Paquet, extras, configuration de ruff / mypy / pytest / coverage ; raccourcis ; variables d'environnement documentées.",
                    "Package, extras, ruff / mypy / pytest / coverage configuration; shortcuts; documented environment variables.",
                    "تعريف الحزمة والحزم الإضافية وإعدادات ruff وmypy وpytest وcoverage؛ والاختصارات؛ ومتغيرات البيئة الموثَّقة."
                  ),
                ],
              ],
            },
          },
        ],
      },

      // ------------------------------------------------------------------ configuration
      {
        id: "configuration",
        title: T("Configuration", "Configuration", "الإعداد"),
        blocks: [
          {
            p: T(
              `Sans aucune configuration, l'application utilise les bases de connaissances et les données d'exemple embarquées dans le paquet, et l'éditeur des bases est actif. Cinq variables d'environnement, lues par ${ex("src/fuzzyscout/config.py::Settings.from_env", "Settings.from_env")}, permettent de brancher vos fichiers, de régler les journaux et d'interdire l'édition ; une valeur vide équivaut à « non définie ».`,
              `With no configuration at all, the application uses the knowledge bases and the sample data shipped inside the package, and the knowledge-base editor is enabled. Five environment variables, read by ${ex("src/fuzzyscout/config.py::Settings.from_env", "Settings.from_env")}, let you plug in your own files, set the logs and forbid editing; an empty value means “not set”.`,
              `دون أي إعداد، يستعمل التطبيق قواعد المعرفة وبيانات المثال المضمَّنة في الحزمة، ويكون محرّر القواعد مفعَّلًا. وتتيح خمسة متغيرات بيئة، تقرؤها ${ex("src/fuzzyscout/config.py::Settings.from_env", "Settings.from_env")}، ربط ملفاتك الخاصة وضبط السجلات ومنع التعديل؛ والقيمة الفارغة تعادل «غير معرَّف».`
            ),
          },
          {
            table: {
              head: [
                T("Variable d'environnement", "Environment variable", "متغير البيئة"),
                T("Rôle", "Role", "الدور"),
                T("Défaut", "Default", "القيمة الافتراضية"),
                T("Option CLI", "CLI option", "خيار سطر الأوامر"),
              ],
              rows: [
                [
                  "<code>FUZZYSCOUT_KNOWLEDGE_DIR</code>",
                  T(
                    "Répertoire des bases de connaissances : <code>variables.toml</code>, <code>positions.toml</code>, <code>technique/</code>, <code>physique/</code>, <code>profil/</code>, <code>aptitude/</code> et, facultatif, <code>commande/</code>.",
                    "Knowledge-base directory: <code>variables.toml</code>, <code>positions.toml</code>, <code>technique/</code>, <code>physique/</code>, <code>profil/</code>, <code>aptitude/</code> and, optionally, <code>commande/</code>.",
                    "مجلد قواعد المعرفة: <code>variables.toml</code> و<code>positions.toml</code> و<code>technique/</code> و<code>physique/</code> و<code>profil/</code> و<code>aptitude/</code>، و<code>commande/</code> اختياريًا."
                  ),
                  T("bases embarquées (<code>src/fuzzyscout/knowledge/</code>)", "packaged bases (<code>src/fuzzyscout/knowledge/</code>)", "القواعد المضمَّنة (<code>src/fuzzyscout/knowledge/</code>)"),
                  "<code>--knowledge-dir DIR</code>",
                ],
                [
                  "<code>FUZZYSCOUT_PLAYERS_CSV</code>",
                  T(
                    "Fichier CSV des joueurs (colonnes <code>id</code>, <code>nom</code> obligatoires, puis une colonne par statistique).",
                    "Players CSV file (<code>id</code> and <code>nom</code> columns mandatory, then one column per statistic).",
                    "ملف CSV للاعبين (العمودان <code>id</code> و<code>nom</code> إلزاميان، ثم عمود لكل إحصائية)."
                  ),
                  T("<code>joueurs_exemple.csv</code> (50 joueurs synthétiques)", "<code>joueurs_exemple.csv</code> (50 synthetic players)", "<code>joueurs_exemple.csv</code> (50 لاعبًا اصطناعيًا)"),
                  "<code>--players CSV</code>",
                ],
                [
                  "<code>FUZZYSCOUT_OBSERVATIONS_CSV</code>",
                  T(
                    "Observations du système de commande Scout : colonne <code>id</code> puis une colonne par mesure ; une cellule contient une valeur (<code>4.12</code>), un intervalle (<code>4.0..4.3</code>) ou une catégorie (<code>court</code>), vide = non observé. Elles complètent les statistiques du fichier des joueurs et priment sur elles.",
                    "Observations of the commande Scout system: an <code>id</code> column then one column per measure; a cell holds a value (<code>4.12</code>), an interval (<code>4.0..4.3</code>) or a category (<code>court</code>), empty = not observed. They complement the statistics of the players file and take precedence over them.",
                    "ملاحظات نظام commande Scout: عمود <code>id</code> ثم عمود لكل قياس؛ تحتوي الخلية قيمة (<code>4.12</code>) أو مجالًا (<code>4.0..4.3</code>) أو فئة (<code>court</code>)، والخلية الفارغة تعني «لم يُلاحَظ». وهي تكمّل إحصاءات ملف اللاعبين وتتقدّم عليها."
                  ),
                  T(
                    "<code>observations_commande.csv</code> si le fichier des joueurs est celui d'exemple ; <strong>aucune</strong> sinon",
                    "<code>observations_commande.csv</code> if the players file is the sample one; <strong>none</strong> otherwise",
                    "<code>observations_commande.csv</code> إذا كان ملف اللاعبين هو ملف المثال؛ و<strong>لا شيء</strong> في غير ذلك"
                  ),
                  "<code>--observations CSV</code>",
                ],
                [
                  "<code>FUZZYSCOUT_LOG_LEVEL</code>",
                  T(
                    "Niveau de journalisation : <code>DEBUG</code>, <code>INFO</code>, <code>WARNING</code>, <code>ERROR</code> (insensible à la casse). En <code>DEBUG</code>, la CLI journalise la pile des erreurs.",
                    "Log level: <code>DEBUG</code>, <code>INFO</code>, <code>WARNING</code>, <code>ERROR</code> (case-insensitive). In <code>DEBUG</code>, the CLI logs the error stack trace.",
                    "مستوى السجل: <code>DEBUG</code> أو <code>INFO</code> أو <code>WARNING</code> أو <code>ERROR</code> (دون تمييز حالة الأحرف). وفي <code>DEBUG</code> يسجّل سطر الأوامر مكدّس الأخطاء."
                  ),
                  "<code>INFO</code>",
                  "<code>--log-level LEVEL</code>",
                ],
                [
                  "<code>FUZZYSCOUT_READ_ONLY</code>",
                  T(
                    `Interdit toute modification des bases par l'éditeur (onglet Connaissances, routes <code>/editeur…</code>) : <code>1</code>, <code>true</code>, <code>yes</code>, <code>oui</code> ou <code>on</code> (casse ignorée). Lecture et <code>POST /editeur/valider</code> restent permis ; toute écriture répond 403. Lu dans ${ex("src/fuzzyscout/config.py::Settings", "Settings")}<code>.read_only</code>.`,
                    `Forbids every change of the bases through the editor (Connaissances tab, <code>/editeur…</code> routes): <code>1</code>, <code>true</code>, <code>yes</code>, <code>oui</code> or <code>on</code> (case-insensitive). Reading and <code>POST /editeur/valider</code> remain allowed; every write answers 403. Read into ${ex("src/fuzzyscout/config.py::Settings", "Settings")}<code>.read_only</code>.`,
                    `يمنع كل تعديل للقواعد عبر المحرّر (تبويب Connaissances والمسارات <code>/editeur…</code>): <code>1</code> أو <code>true</code> أو <code>yes</code> أو <code>oui</code> أو <code>on</code> (دون تمييز حالة الأحرف). وتبقى القراءة و<code>POST /editeur/valider</code> مسموحتين، ويُجاب عن كل كتابة بالرمز 403. ويُقرأ في ${ex("src/fuzzyscout/config.py::Settings", "Settings")}<code>.read_only</code>.`
                  ),
                  T("désactivé (édition permise)", "off (editing allowed)", "معطَّل (التعديل مسموح)"),
                  "—",
                ],
              ],
            },
          },
          {
            p: T(
              `<strong>Priorité</strong> : option de la CLI &gt; variable d'environnement &gt; valeur embarquée. Les options globales se placent <em>avant</em> la sous-commande. <strong>Exception</strong> : <code>fuzzyscout serve</code> démarre l'API via sa fabrique <code>create_app</code>, qui ne lit que l'environnement — pour le serveur, utilisez les variables (les options <code>--players</code>, <code>--observations</code> et <code>--knowledge-dir</code> n'y sont pas transmises).`,
              `<strong>Precedence</strong>: CLI option &gt; environment variable &gt; packaged default. Global options go <em>before</em> the sub-command. <strong>Exception</strong>: <code>fuzzyscout serve</code> starts the API through its <code>create_app</code> factory, which only reads the environment — for the server, use the variables (the <code>--players</code>, <code>--observations</code> and <code>--knowledge-dir</code> options are not forwarded to it).`,
              `<strong>الأولوية</strong>: خيار سطر الأوامر &gt; متغير البيئة &gt; القيمة المضمَّنة. وتوضع الخيارات العامة <em>قبل</em> الأمر الفرعي. <strong>استثناء</strong>: يشغّل <code>fuzzyscout serve</code> واجهة برمجة التطبيقات عبر الدالة المُصنِّعة <code>create_app</code> التي لا تقرأ إلا البيئة؛ لذا استعمل متغيرات البيئة مع الخادم (فالخيارات <code>--players</code> و<code>--observations</code> و<code>--knowledge-dir</code> لا تُمرَّر إليه).`
            ),
          },
          {
            code: "fuzzyscout --players data/joueurs.csv --observations data/observations.csv --knowledge-dir ma_base --log-level DEBUG rank --position attaquant",
            lang: "bash",
            title: T("Surcharges en ligne de commande", "Command-line overrides", "التجاوز من سطر الأوامر"),
          },
          {
            tabs: [
              {
                label: "PowerShell",
                blocks: [
                  {
                    code: '$env:FUZZYSCOUT_PLAYERS_CSV = "D:\\data\\joueurs.csv"\n$env:FUZZYSCOUT_OBSERVATIONS_CSV = "D:\\data\\observations.csv"\n$env:FUZZYSCOUT_LOG_LEVEL = "DEBUG"\n$env:FUZZYSCOUT_READ_ONLY = "1"\nfuzzyscout serve',
                    lang: "powershell",
                  },
                ],
              },
              {
                label: "cmd",
                blocks: [
                  {
                    code: "set FUZZYSCOUT_PLAYERS_CSV=D:\\data\\joueurs.csv\nset FUZZYSCOUT_OBSERVATIONS_CSV=D:\\data\\observations.csv\nset FUZZYSCOUT_LOG_LEVEL=DEBUG\nset FUZZYSCOUT_READ_ONLY=1\nfuzzyscout serve",
                    lang: "batch",
                  },
                ],
              },
              {
                label: "Linux / macOS",
                blocks: [
                  {
                    code: "export FUZZYSCOUT_PLAYERS_CSV=$HOME/data/joueurs.csv\nexport FUZZYSCOUT_OBSERVATIONS_CSV=$HOME/data/observations.csv\nexport FUZZYSCOUT_LOG_LEVEL=DEBUG\nexport FUZZYSCOUT_READ_ONLY=1\nfuzzyscout serve",
                    lang: "bash",
                  },
                ],
              },
            ],
          },
          { h3: T("Le fichier .env.example", "The .env.example file", "الملف .env.example") },
          {
            code: "# Répertoire des bases de connaissances (par défaut : celles embarquées dans le paquet)\nFUZZYSCOUT_KNOWLEDGE_DIR=\n# Fichier CSV des joueurs (par défaut : jeu de données d'exemple embarqué)\nFUZZYSCOUT_PLAYERS_CSV=\n# Observations du système de commande Scout (par défaut : celles d'exemple)\nFUZZYSCOUT_OBSERVATIONS_CSV=\n# Niveau de log (DEBUG, INFO, WARNING, ERROR)\nFUZZYSCOUT_LOG_LEVEL=INFO\n# 1 = interdire toute modification des bases depuis l'interface web / l'API /editeur\nFUZZYSCOUT_READ_ONLY=",
            lang: "bash",
            title: ".env.example",
          },
          {
            callout: T(
              `${ex(".env.example")} <strong>documente</strong> les cinq variables, mais l'application ne lit pas de fichier <code>.env</code> : exportez les variables dans votre shell (ou via <code>environment:</code> / <code>env_file:</code> dans Docker Compose).`,
              `${ex(".env.example")} <strong>documents</strong> the five variables, but the application does not read any <code>.env</code> file: export the variables in your shell (or through <code>environment:</code> / <code>env_file:</code> in Docker Compose).`,
              `يقتصر دور ${ex(".env.example")} على <strong>توثيق</strong> المتغيرات الخمسة، أما التطبيق فلا يقرأ أي ملف <code>.env</code>: صدِّر المتغيرات في الصدفة (shell) أو عبر <code>environment:</code> أو <code>env_file:</code> في Docker Compose.`
            ),
            kind: "warn",
          },
          { h3: T("Bases et données personnalisées", "Custom bases and data", "قواعد وبيانات مخصّصة") },
          {
            list: [
              T(
                `Copier <code>src/fuzzyscout/knowledge/</code> dans un répertoire versionné à part, le modifier, puis pointer <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> dessus : le code reste identique, seule la connaissance change.`,
                `Copy <code>src/fuzzyscout/knowledge/</code> into a separately versioned directory, edit it, then point <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> at it: the code stays the same, only the knowledge changes.`,
                `انسخ <code>src/fuzzyscout/knowledge/</code> إلى مجلد مستقل خاضع لإدارة الإصدارات، وعدّله، ثم وجّه إليه <code>FUZZYSCOUT_KNOWLEDGE_DIR</code>: يبقى الكود كما هو ولا تتغير إلا المعرفة.`
              ),
              T(
                `Le dossier <code>commande/</code> est facultatif : s'il manque, <code>fuzzyscout level</code> échoue (« le système de commande Scout est absent… ») et les routes <code>/commande…</code> répondent 404.`,
                `The <code>commande/</code> folder is optional: if it is missing, <code>fuzzyscout level</code> fails (“le système de commande Scout est absent…”) and the <code>/commande…</code> routes answer 404.`,
                `المجلد <code>commande/</code> اختياري: إن غاب فشل الأمر <code>fuzzyscout level</code> (برسالة «le système de commande Scout est absent…») وأجابت المسارات <code>/commande…</code> بالرمز 404.`
              ),
              T(
                `Avec votre propre fichier de joueurs, fournissez aussi vos observations (<code>--observations</code> / <code>FUZZYSCOUT_OBSERVATIONS_CSV</code>) : les observations d'exemple ne décrivent que les joueurs d'exemple.`,
                `With your own players file, also provide your observations (<code>--observations</code> / <code>FUZZYSCOUT_OBSERVATIONS_CSV</code>): the sample observations only describe the sample players.`,
                `إذا استعملت ملف لاعبين خاصًا بك فقدّم أيضًا ملاحظاتك (<code>--observations</code> أو <code>FUZZYSCOUT_OBSERVATIONS_CSV</code>)، لأن ملاحظات المثال لا تصف إلا لاعبي المثال.`
              ),
              T(
                `CSV : séparateur <code>,</code> ou <code>;</code> détecté, virgule décimale acceptée, BOM UTF-8 toléré, repli automatique en Windows-1252 (exports Excel) ; <code>NaN</code>/<code>inf</code> refusés avec ligne et colonne.`,
                `CSV: <code>,</code> or <code>;</code> separator detected, decimal comma accepted, UTF-8 BOM tolerated, automatic Windows-1252 fallback (Excel exports); <code>NaN</code>/<code>inf</code> rejected with row and column.`,
                `ملفات CSV: يُكتشف الفاصل <code>,</code> أو <code>;</code> تلقائيًا، وتُقبل الفاصلة العشرية، ويُتسامح مع BOM الخاص بـUTF-8، ويُرجع تلقائيًا إلى ترميز Windows-1252 (صادرات Excel)؛ وتُرفض القيم <code>NaN</code> و<code>inf</code> مع تحديد السطر والعمود.`
              ),
              T(
                `Les pipelines sont mis en cache au premier usage : après modification des fichiers TOML <em>à la main</em>, relancez <code>fuzzyscout validate</code> puis redémarrez le serveur. Les modifications faites dans l'onglet Connaissances (ou par <code>/editeur</code>) sont validées sur toute la base avant d'être écrites et vident les caches aussitôt : aucun redémarrage.`,
                `Pipelines are cached on first use: after editing the TOML files <em>by hand</em>, run <code>fuzzyscout validate</code> again and restart the server. Changes made in the Connaissances tab (or through <code>/editeur</code>) are validated on the whole base before being written and clear the caches at once: no restart.`,
                `تُخزَّن خطوط المعالجة مؤقتًا عند أول استعمال: بعد تعديل ملفات TOML <em>يدويًا</em> أعد تشغيل <code>fuzzyscout validate</code> ثم أعد تشغيل الخادم. أما التعديلات التي تتم في تبويب Connaissances (أو عبر <code>/editeur</code>) فيُتحقَّق منها على القاعدة كلها قبل كتابتها وتفرّغ الذاكرة المؤقتة فورًا، فلا حاجة إلى إعادة التشغيل.`
              ),
            ],
          },
          { h3: T("Un répertoire des bases modifiable pour l'éditeur", "A writable knowledge directory for the editor", "مجلد قواعد قابل للكتابة من أجل المحرّر") },
          {
            list: [
              T(
                `L'éditeur écrit dans le répertoire des bases en cours d'utilisation. Avec une installation éditable (<code>pip install -e .</code>, ce que font les lanceurs), c'est <code>src/fuzzyscout/knowledge/</code> du dépôt : les modifications apparaissent dans <code>git diff</code> et se versionnent comme du code. Avec une installation classique (roue, image Docker), les bases embarquées sont dans <code>site-packages</code>, souvent non modifiable : pointez <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> vers une copie à vous.`,
                `The editor writes to the knowledge directory in use. With an editable install (<code>pip install -e .</code>, which the launchers do), that is the repository's <code>src/fuzzyscout/knowledge/</code>: changes show up in <code>git diff</code> and are versioned like code. With a regular install (wheel, Docker image), the packaged bases live in <code>site-packages</code>, often not writable: point <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> at a copy of yours.`,
                `يكتب المحرّر في مجلد القواعد المستعمل حاليًا. ومع التثبيت القابل للتعديل (<code>pip install -e .</code>، وهو ما تفعله المُشغِّلات) يكون هذا المجلد <code>src/fuzzyscout/knowledge/</code> في المستودع، فتظهر التعديلات في <code>git diff</code> وتُدار إصداراتها كالكود. أما مع التثبيت العادي (ملف wheel أو صورة Docker) فتقع القواعد المضمَّنة في <code>site-packages</code> التي كثيرًا ما تكون غير قابلة للكتابة، فوجّه <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> إلى نسخة خاصة بك.`
              ),
              T(
                `Avant chaque écriture, la version précédente est copiée dans <code>&lt;répertoire des bases&gt;/.backups/</code> (20 versions par fichier, horodatées) ; ce dossier est ignoré par Git (${ex(".gitignore")}) et inaccessible par l'API. Pour revenir en arrière : recopier le <code>.bak</code> voulu à la place du fichier, puis <code>fuzzyscout validate</code>.`,
                `Before every write, the previous version is copied to <code>&lt;knowledge directory&gt;/.backups/</code> (20 timestamped versions per file); that folder is ignored by Git (${ex(".gitignore")}) and unreachable through the API. To go back: copy the wanted <code>.bak</code> over the file, then <code>fuzzyscout validate</code>.`,
                `قبل كل كتابة تُنسخ النسخة السابقة إلى <code>&lt;مجلد القواعد&gt;/.backups/</code> (عشرون نسخة مؤرَّخة لكل ملف)؛ ويتجاهل Git هذا المجلد (${ex(".gitignore")}) ولا يمكن الوصول إليه عبر واجهة برمجة التطبيقات. وللرجوع إلى نسخة سابقة: انسخ ملف <code>.bak</code> المطلوب مكان الملف، ثم نفّذ <code>fuzzyscout validate</code>.`
              ),
              T(
                `Sur un serveur partagé ou exposé, mettez <code>FUZZYSCOUT_READ_ONLY=1</code> : l'interface reste consultable, l'éditeur passe en lecture seule et toute écriture répond 403.`,
                `On a shared or exposed server, set <code>FUZZYSCOUT_READ_ONLY=1</code>: the interface stays browsable, the editor becomes read-only and every write answers 403.`,
                `على خادم مشترك أو مكشوف اضبط <code>FUZZYSCOUT_READ_ONLY=1</code>: فتبقى الواجهة قابلة للتصفح، ويتحوّل المحرّر إلى القراءة فقط، ويُجاب عن كل كتابة بالرمز 403.`
              ),
            ],
          },
        ],
      },

      // ------------------------------------------------------------------ Makefile
      {
        id: "makefile",
        title: T("Cibles du Makefile", "Makefile targets", "أهداف ملف Makefile"),
        blocks: [
          {
            p: T(
              `Le ${ex("Makefile")} est facultatif. Il appelle directement le Python du venv — <code>.venv/Scripts/python.exe</code> sous Windows (<code>OS=Windows_NT</code>), <code>.venv/bin/python</code> ailleurs — : inutile d'activer l'environnement. Deux variables sont surchargeables : <code>PYTHON</code> (défaut <code>python</code>, utilisé par <code>make venv</code>) et <code>VENV</code> (défaut <code>.venv</code>). <code>make</code> sans argument affiche l'aide.`,
              `The ${ex("Makefile")} is optional. It calls the venv's Python directly — <code>.venv/Scripts/python.exe</code> on Windows (<code>OS=Windows_NT</code>), <code>.venv/bin/python</code> elsewhere —: no need to activate the environment. Two variables can be overridden: <code>PYTHON</code> (default <code>python</code>, used by <code>make venv</code>) and <code>VENV</code> (default <code>.venv</code>). <code>make</code> with no argument prints the help.`,
              `الملف ${ex("Makefile")} اختياري. وهو يستدعي مفسّر Python الخاص بالبيئة الافتراضية مباشرة — <code>.venv/Scripts/python.exe</code> على Windows (<code>OS=Windows_NT</code>) و<code>.venv/bin/python</code> في غيره — فلا حاجة إلى تفعيل البيئة. ويمكن تجاوز متغيرين: <code>PYTHON</code> (افتراضيًا <code>python</code>، ويستعمله <code>make venv</code>) و<code>VENV</code> (افتراضيًا <code>.venv</code>). والأمر <code>make</code> دون وسيط يعرض المساعدة.`
            ),
          },
          {
            table: {
              head: [T("Cible", "Target", "الهدف"), T("Commande exécutée", "Command run", "الأمر المنفَّذ"), T("Rôle", "Role", "الدور")],
              rows: [
                ["<code>help</code>", "<code>echo …</code>", T("Liste les cibles (cible par défaut).", "Lists the targets (default target).", "يسرد الأهداف (الهدف الافتراضي).")],
                ["<code>venv</code>", "<code>$(PYTHON) -m venv $(VENV)</code>", T("Crée l'environnement virtuel.", "Creates the virtual environment.", "يُنشئ البيئة الافتراضية.")],
                [
                  "<code>install</code>",
                  "<code>pip install --upgrade pip</code><br><code>pip install -e \".[api,dev]\"</code>",
                  T("Met pip à jour puis installe le projet en mode éditable avec les extras.", "Upgrades pip then installs the project in editable mode with the extras.", "يحدّث pip ثم يثبّت المشروع في الوضع القابل للتعديل مع الحزم الإضافية."),
                ],
                ["<code>test</code>", "<code>python -m pytest</code>", T("Suite de tests.", "Test suite.", "مجموعة الاختبارات.")],
                [
                  "<code>cov</code>",
                  "<code>pytest --cov=src --cov-report=term-missing --cov-report=html</code>",
                  T("Tests + couverture dans le terminal et en HTML (<code>htmlcov/index.html</code>).", "Tests + coverage in the terminal and as HTML (<code>htmlcov/index.html</code>).", "الاختبارات مع التغطية في الطرفية وبصيغة HTML (<code>htmlcov/index.html</code>)."),
                ],
                ["<code>lint</code>", "<code>ruff check src tests scripts</code>", T("Analyse de style (règles E, F, W, I, N, UP, B, SIM, C4, RUF).", "Lint (rules E, F, W, I, N, UP, B, SIM, C4, RUF).", "الفحص الأسلوبي (القواعد E وF وW وI وN وUP وB وSIM وC4 وRUF).")],
                ["<code>format</code>", "<code>ruff format src tests scripts</code>", T("Reformate le code (modifie les fichiers).", "Reformats the code (modifies the files).", "يعيد تنسيق الكود (يعدّل الملفات).")],
                ["<code>typecheck</code>", "<code>mypy</code>", T("Typage strict (configuration dans <code>pyproject.toml</code>).", "Strict typing (configuration in <code>pyproject.toml</code>).", "التحقق الصارم من الأنواع (الإعداد في <code>pyproject.toml</code>).")],
                [
                  "<code>check</code>",
                  "<code>ruff format --check</code> · <code>ruff check</code> · <code>mypy</code> · <code>pytest</code>",
                  T("Porte qualité complète, à garder verte avant toute livraison.", "Full quality gate, to keep green before any delivery.", "بوابة الجودة الكاملة، ويجب أن تبقى خضراء قبل أي تسليم."),
                ],
                ["<code>data</code>", "<code>python scripts/generate_sample_players.py</code>", T("Régénère le CSV des joueurs d'exemple.", "Regenerates the sample players CSV.", "يعيد توليد ملف CSV للاعبي المثال.")],
                ["<code>demo</code>", "<code>… cli rank --position attaquant --top 10 --explain</code>", T("Classement de démonstration expliqué.", "Explained demo ranking.", "ترتيب تجريبي مع التفسير.")],
                ["<code>api</code>", "<code>… cli serve --host 127.0.0.1 --port 8000</code>", T("Démarre l'API et l'interface web.", "Starts the API and the web interface.", "يشغّل واجهة برمجة التطبيقات وواجهة الويب.")],
                ["<code>docker</code>", "<code>docker compose -f docker/docker-compose.yml up --build</code>", T("Construit et lance le conteneur.", "Builds and runs the container.", "يبني الحاوية ويشغّلها.")],
                [
                  "<code>clean</code>",
                  "<code>rm -rf build dist .pytest_cache .mypy_cache .ruff_cache htmlcov .coverage</code> + <code>__pycache__</code>",
                  T("Supprime les artefacts (commandes POSIX : shell Unix ou Git Bash requis).", "Deletes build artefacts (POSIX commands: a Unix shell or Git Bash is required).", "يحذف المخلّفات المولَّدة (أوامر POSIX: تتطلب صدفة Unix أو Git Bash)."),
                ],
              ],
            },
          },
          { code: "make venv PYTHON=python3.13\nmake install\nmake check", lang: "bash", title: T("Séquence typique", "Typical sequence", "تسلسل نموذجي") },
          {
            callout: T(
              `<code>make data</code> ne régénère que les joueurs, pas les observations de la commande Scout (voir la section suivante). Sous Windows sans <code>make</code>, utilisez <code>scout</code> ou les commandes directes de la colonne du milieu.`,
              `<code>make data</code> only regenerates the players, not the commande Scout observations (see the next section). On Windows without <code>make</code>, use <code>scout</code> or the direct commands of the middle column.`,
              `لا يعيد <code>make data</code> إلا توليد اللاعبين، دون ملاحظات commande Scout (انظر القسم التالي). وعلى Windows دون <code>make</code> استعمل <code>scout</code> أو الأوامر المباشرة في العمود الأوسط.`
            ),
            kind: "info",
          },
        ],
      },

      // ------------------------------------------------------------------ données synthétiques
      {
        id: "sample-data",
        title: T("Régénérer les données synthétiques", "Regenerating the synthetic data", "إعادة توليد البيانات الاصطناعية"),
        blocks: [
          {
            p: T(
              `Les deux CSV de <code>src/fuzzyscout/data/</code> sont <strong>synthétiques</strong> (noms et clubs fictifs) et produits par deux scripts à graine fixe : une régénération donne exactement le même fichier. Les deux acceptent des chemins en arguments positionnels.`,
              `The two CSV files in <code>src/fuzzyscout/data/</code> are <strong>synthetic</strong> (fictitious names and clubs) and produced by two fixed-seed scripts: regenerating yields exactly the same file. Both accept paths as positional arguments.`,
              `ملفا CSV في <code>src/fuzzyscout/data/</code> <strong>اصطناعيان</strong> (أسماء وأندية وهمية)، ويُنتجهما سكربتان ببذرة عشوائية ثابتة، فتعطي إعادة التوليد الملف نفسه تمامًا. ويقبل كلاهما المسارات وسائطَ موضعية.`
            ),
          },
          {
            steps: [
              {
                title: T("Joueurs : generate_sample_players.py", "Players: generate_sample_players.py", "اللاعبون: generate_sample_players.py"),
                body: T(
                  `50 joueurs, 28 colonnes, statistiques tirées selon le poste et un facteur de qualité caché <code>q</code> — ce qui permet de vérifier que le système retrouve les meilleurs profils. Graine <code>2024</code> pour P001–P040 (6 gardiens, 8 défenseurs centraux, 9 milieux centraux, 8 ailiers, 9 attaquants) ; graine distincte <code>EXTENSION_SEED = 2026</code> pour P041–P050 (4 latéraux, 3 milieux défensifs, 3 milieux offensifs), tirés après les autres : l'ajout de ces postes n'a pas changé un octet des 40 premières lignes. Sortie par défaut : <code>src/fuzzyscout/data/joueurs_exemple.csv</code>. Argument facultatif : <code>[sortie.csv]</code>.`,
                  `50 players, 28 columns, statistics drawn per position and from a hidden quality factor <code>q</code> — which lets you check that the system finds the best profiles. Seed <code>2024</code> for P001–P040 (6 goalkeepers, 8 centre-backs, 9 central midfielders, 8 wingers, 9 strikers); a separate seed <code>EXTENSION_SEED = 2026</code> for P041–P050 (4 full-backs, 3 defensive midfielders, 3 attacking midfielders), drawn after the others: adding these positions did not change a single byte of the first 40 rows. Default output: <code>src/fuzzyscout/data/joueurs_exemple.csv</code>. Optional argument: <code>[output.csv]</code>.`,
                  `خمسون لاعبًا في 28 عمودًا، تُسحب إحصاءاتهم بحسب المركز وبحسب عامل جودة خفي <code>q</code>، مما يسمح بالتحقق من أن النظام يجد أفضل الملامح. البذرة <code>2024</code> للاعبين P001–P040 (6 حراس مرمى، و8 مدافعين في المحور، و9 لاعبي وسط ميدان، و8 أجنحة، و9 مهاجمين)، وبذرة مستقلة <code>EXTENSION_SEED = 2026</code> للاعبين P041–P050 (4 أظهرة، و3 لاعبي وسط دفاعي، و3 لاعبي وسط هجومي) يُسحبون بعد الآخرين، فلم تغيّر إضافة هذه المراكز بايتًا واحدًا من الأسطر الأربعين الأولى. المخرج الافتراضي: <code>src/fuzzyscout/data/joueurs_exemple.csv</code>. وسيط اختياري: <code>[sortie.csv]</code>.`
                ),
                code: "python scripts/generate_sample_players.py",
                lang: "bash",
              },
              {
                title: T("Observations : generate_command_observations.py", "Observations: generate_command_observations.py", "الملاحظات: generate_command_observations.py"),
                body: T(
                  `Graine <code>2029</code>. Pour chaque joueur, les 9 mesures de la commande Scout, cohérentes avec sa vitesse et ses tacles ; environ 22 % des cellules sont volontairement imprécises (moitié intervalles <code>a..b</code>, moitié catégories). Lit <code>knowledge/variables.toml</code> via <code>fuzzyengine</code> : le projet doit être installé. Arguments facultatifs : <code>[joueurs.csv] [sortie.csv]</code> (défauts : <code>joueurs_exemple.csv</code> → <code>observations_commande.csv</code>).`,
                  `Seed <code>2029</code>. For every player, the 9 commande Scout measures, consistent with their speed and tackles; about 22% of the cells are deliberately imprecise (half <code>a..b</code> intervals, half categories). Reads <code>knowledge/variables.toml</code> through <code>fuzzyengine</code>: the project must be installed. Optional arguments: <code>[players.csv] [output.csv]</code> (defaults: <code>joueurs_exemple.csv</code> → <code>observations_commande.csv</code>).`,
                  `البذرة <code>2029</code>. لكل لاعب القياسات التسعة لنظام commande Scout، متّسقةً مع سرعته وتدخّلاته؛ ونحو 22% من الخلايا غير دقيقة عمدًا (نصفها مجالات <code>a..b</code> ونصفها فئات). يقرأ السكربت <code>knowledge/variables.toml</code> عبر <code>fuzzyengine</code>، لذا يجب أن يكون المشروع مثبَّتًا. الوسائط الاختيارية: <code>[joueurs.csv] [sortie.csv]</code> (افتراضيًا: <code>joueurs_exemple.csv</code> ← <code>observations_commande.csv</code>).`
                ),
                code: "python scripts/generate_command_observations.py",
                lang: "bash",
              },
            ],
          },
          {
            terminal: [
              {
                cmd: "python scripts/generate_sample_players.py",
                out: "50 joueurs synthétiques écrits dans …/src/fuzzyscout/data/joueurs_exemple.csv",
              },
              {
                cmd: "python scripts/generate_command_observations.py",
                out: "Observations de 50 joueurs écrites dans …/src/fuzzyscout/data/observations_commande.csv",
              },
              {
                cmd: "python scripts/generate_sample_players.py /tmp/joueurs.csv",
                out: "50 joueurs synthétiques écrits dans /tmp/joueurs.csv",
              },
            ],
          },
          {
            callout: T(
              `Ordre : joueurs d'abord, observations ensuite (elles dérivent de <code>vitesse_max_kmh</code> et <code>tacles_p90</code> des joueurs). Sans argument, les scripts <strong>écrasent</strong> les fichiers embarqués, sur lesquels s'appuient des tests et les exemples de la documentation (P036, P040, P043…) : modifier une graine ou les distributions change ces résultats. Pour ajouter un poste au jeu d'exemple sans perturber les joueurs existants, ajoutez-le à <code>EXTENSION_COUNTS</code> (flux <code>EXTENSION_SEED</code>) plutôt qu'à <code>COUNTS</code>.`,
              `Order: players first, observations next (they derive from the players' <code>vitesse_max_kmh</code> and <code>tacles_p90</code>). Without arguments, the scripts <strong>overwrite</strong> the packaged files, on which some tests and the documentation examples (P036, P040, P043…) rely: changing a seed or the distributions changes those results. To add a position to the sample dataset without disturbing the existing players, add it to <code>EXTENSION_COUNTS</code> (the <code>EXTENSION_SEED</code> stream) rather than to <code>COUNTS</code>.`,
              `الترتيب: اللاعبون أولًا ثم الملاحظات (لأنها مشتقة من <code>vitesse_max_kmh</code> و<code>tacles_p90</code> لدى اللاعبين). ودون وسائط <strong>يستبدل</strong> السكربتان الملفات المضمَّنة التي تعتمد عليها بعض الاختبارات وأمثلة التوثيق (P036 وP040 وP043…)، فتغيير إحدى البذرتين أو التوزيعات يغيّر تلك النتائج. ولإضافة مركز إلى مجموعة المثال دون المساس باللاعبين الموجودين أضفه إلى <code>EXTENSION_COUNTS</code> (تدفق <code>EXTENSION_SEED</code>) بدل <code>COUNTS</code>.`
            ),
            kind: "warn",
          },
        ],
      },

      // ------------------------------------------------------------------ Docker
      {
        id: "docker",
        title: T("Docker", "Docker", "Docker"),
        blocks: [
          {
            p: T(
              `L'image sert l'API <strong>et</strong> l'interface web (les fichiers web font partie des données du paquet). Les commandes se lancent depuis la racine du projet.`,
              `The image serves the API <strong>and</strong> the web interface (the web files are part of the package data). Commands are run from the project root.`,
              `تقدّم الصورة واجهة برمجة التطبيقات <strong>و</strong>واجهة الويب معًا (فملفات الويب جزء من بيانات الحزمة). وتُنفَّذ الأوامر من جذر المشروع.`
            ),
          },
          {
            tabs: [
              {
                label: "docker",
                blocks: [
                  {
                    code: "docker build -f docker/Dockerfile -t fuzzy-scouting:0.1.0 .\ndocker run --rm -p 8000:8000 fuzzy-scouting:0.1.0",
                    lang: "bash",
                  },
                ],
              },
              {
                label: "docker compose",
                blocks: [
                  { code: "docker compose -f docker/docker-compose.yml up --build", lang: "bash" },
                  {
                    p: T(
                      "Équivalent : <code>make docker</code>. Puis <code>http://localhost:8000</code>.",
                      "Equivalent: <code>make docker</code>. Then <code>http://localhost:8000</code>.",
                      "المكافئ: <code>make docker</code>. ثم افتح <code>http://localhost:8000</code>."
                    ),
                  },
                ],
              },
            ],
          },
          { h3: T("L'image en détail", "The image in detail", "الصورة بالتفصيل") },
          {
            table: {
              head: [T("Élément", "Item", "العنصر"), T("Valeur", "Value", "القيمة")],
              rows: [
                [
                  T("Construction", "Build", "البناء"),
                  T(
                    "Multi-étapes sur <code>python:3.13-slim</code> : l'étape <code>builder</code> produit la roue (<code>pip wheel --no-deps</code>) à partir de <code>pyproject.toml</code>, <code>README.md</code> et <code>src/</code>.",
                    "Multi-stage on <code>python:3.13-slim</code>: the <code>builder</code> stage produces the wheel (<code>pip wheel --no-deps</code>) from <code>pyproject.toml</code>, <code>README.md</code> and <code>src/</code>.",
                    "متعددة المراحل على <code>python:3.13-slim</code>: تُنتج المرحلة <code>builder</code> ملف wheel (<code>pip wheel --no-deps</code>) انطلاقًا من <code>pyproject.toml</code> و<code>README.md</code> و<code>src/</code>."
                  ),
                ],
                [
                  T("Contenu", "Contents", "المحتوى"),
                  T(
                    `Uniquement le paquet et ses dépendances d'API : <code>fastapi&gt;=0.110</code>, <code>uvicorn[standard]&gt;=0.29</code>, <code>pydantic&gt;=2.6</code>. ${ex(".dockerignore")} exclut <code>docs</code>, <code>tests</code>, <code>docker</code>, <code>.venv</code>, <code>.git</code> et les caches.`,
                    `Only the package and its API dependencies: <code>fastapi&gt;=0.110</code>, <code>uvicorn[standard]&gt;=0.29</code>, <code>pydantic&gt;=2.6</code>. ${ex(".dockerignore")} excludes <code>docs</code>, <code>tests</code>, <code>docker</code>, <code>.venv</code>, <code>.git</code> and the caches.`,
                    `الحزمة واعتماديات واجهة برمجة التطبيقات فقط: <code>fastapi&gt;=0.110</code> و<code>uvicorn[standard]&gt;=0.29</code> و<code>pydantic&gt;=2.6</code>. ويستبعد ${ex(".dockerignore")} المجلدات <code>docs</code> و<code>tests</code> و<code>docker</code> و<code>.venv</code> و<code>.git</code> وملفات التخزين المؤقت.`
                  ),
                ],
                [
                  T("Utilisateur", "User", "المستخدم"),
                  T("<code>app</code> (uid 1000), non privilégié.", "<code>app</code> (uid 1000), unprivileged.", "<code>app</code> (uid 1000) دون صلاحيات مرتفعة."),
                ],
                [T("Port", "Port", "المنفذ الشبكي"), "<code>EXPOSE 8000</code>"],
                [
                  T("Environnement", "Environment", "البيئة"),
                  "<code>PYTHONDONTWRITEBYTECODE=1</code>, <code>PYTHONUNBUFFERED=1</code>, <code>FUZZYSCOUT_LOG_LEVEL=INFO</code>",
                ],
                [
                  T("Sonde de santé", "Health check", "فحص السلامة"),
                  T(
                    "<code>HEALTHCHECK</code> toutes les 30 s (délai 3 s) : <code>GET http://127.0.0.1:8000/health</code> doit répondre 200.",
                    "<code>HEALTHCHECK</code> every 30 s (3 s timeout): <code>GET http://127.0.0.1:8000/health</code> must answer 200.",
                    "<code>HEALTHCHECK</code> كل 30 ثانية (مهلة 3 ثوانٍ): يجب أن يجيب <code>GET http://127.0.0.1:8000/health</code> بالرمز 200."
                  ),
                ],
                [
                  T("Commande", "Command", "الأمر"),
                  "<code>uvicorn fuzzyscout.interfaces.api.app:create_app --factory --host 0.0.0.0 --port 8000</code>",
                ],
                [
                  "<code>docker-compose.yml</code>",
                  T(
                    "Service <code>api</code> : construit avec le contexte <code>..</code>, image <code>fuzzy-scouting:0.1.0</code>, ports <code>8000:8000</code>, <code>restart: unless-stopped</code> ; variables et volume de données en commentaire, prêts à activer.",
                    "Service <code>api</code>: built with the <code>..</code> context, image <code>fuzzy-scouting:0.1.0</code>, ports <code>8000:8000</code>, <code>restart: unless-stopped</code>; data variables and volume commented out, ready to enable.",
                    "الخدمة <code>api</code>: تُبنى بالسياق <code>..</code>، بالصورة <code>fuzzy-scouting:0.1.0</code>، والمنافذ <code>8000:8000</code>، و<code>restart: unless-stopped</code>؛ مع متغيرات البيانات ومجلدها في تعليقات جاهزة للتفعيل."
                  ),
                ],
              ],
            },
          },
          { h3: T("Brancher vos données", "Plugging in your data", "ربط بياناتك") },
          {
            code: 'docker run --rm -p 8000:8000 \\\n  -v "$PWD/mes_donnees:/data:ro" \\\n  -e FUZZYSCOUT_PLAYERS_CSV=/data/joueurs.csv \\\n  -e FUZZYSCOUT_OBSERVATIONS_CSV=/data/observations.csv \\\n  -e FUZZYSCOUT_KNOWLEDGE_DIR=/data/knowledge \\\n  fuzzy-scouting:0.1.0',
            lang: "bash",
          },
          {
            code: 'services:\n  api:\n    build:\n      context: ..\n      dockerfile: docker/Dockerfile\n    image: fuzzy-scouting:0.1.0\n    ports:\n      - "8000:8000"\n    environment:\n      FUZZYSCOUT_LOG_LEVEL: INFO\n      FUZZYSCOUT_PLAYERS_CSV: /data/joueurs.csv\n      FUZZYSCOUT_KNOWLEDGE_DIR: /data/knowledge\n    volumes:\n      - ./data:/data:ro\n    restart: unless-stopped',
            lang: "text",
            title: T("docker/docker-compose.yml (lignes de données décommentées)", "docker/docker-compose.yml (data lines uncommented)", "docker/docker-compose.yml (بعد إلغاء تعليق أسطر البيانات)"),
          },
          {
            callout: T(
              `Dans Compose, <code>./data</code> est relatif au dossier du fichier, donc <code>docker/data/</code>. Une base personnalisée sans dossier <code>commande/</code> désactive les routes <code>/commande…</code> (404).`,
              `In Compose, <code>./data</code> is relative to the file's folder, i.e. <code>docker/data/</code>. A custom base without a <code>commande/</code> folder disables the <code>/commande…</code> routes (404).`,
              `في Compose يكون <code>./data</code> نسبيًا إلى مجلد الملف، أي <code>docker/data/</code>. وقاعدة مخصّصة دون مجلد <code>commande/</code> تعطّل المسارات <code>/commande…</code> (404).`
            ),
            kind: "info",
          },
          {
            callout: T(
              `<strong>L'éditeur dans un conteneur.</strong> Les bases embarquées dans l'image appartiennent à root et l'application tourne sous <code>app</code> : enregistrer depuis l'onglet Connaissances y échoue (500 « Impossible d'écrire … »), tout comme avec un volume monté en <code>:ro</code>. Deux choix : <code>-e FUZZYSCOUT_READ_ONLY=1</code> (recommandé en production, l'éditeur affiche alors « Lecture seule »), ou un volume <em>modifiable</em> par l'uid 1000 pour <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> (sans <code>:ro</code>) — les sauvegardes <code>.backups/</code> y seront écrites aussi.`,
              `<strong>The editor in a container.</strong> The bases packaged in the image belong to root and the application runs as <code>app</code>: saving from the Connaissances tab fails there (500 “Impossible d'écrire …”), just as with a volume mounted <code>:ro</code>. Two options: <code>-e FUZZYSCOUT_READ_ONLY=1</code> (recommended in production, the editor then shows “Lecture seule”), or a volume <em>writable</em> by uid 1000 for <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> (without <code>:ro</code>) — the <code>.backups/</code> copies will be written there too.`,
              `<strong>المحرّر داخل حاوية.</strong> القواعد المضمَّنة في الصورة مملوكة للمستخدم root بينما يعمل التطبيق باسم <code>app</code>، فيفشل الحفظ من تبويب Connaissances (500 «Impossible d'écrire …»)، كما يفشل مع مجلد مركَّب بالخيار <code>:ro</code>. وهناك خياران: <code>-e FUZZYSCOUT_READ_ONLY=1</code> (موصى به في الإنتاج، ويعرض المحرّر عندئذ «Lecture seule»)، أو مجلد مركَّب <em>قابل للكتابة</em> من المعرّف uid 1000 لأجل <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> (دون <code>:ro</code>)، وتُكتب فيه أيضًا النسخ الاحتياطية <code>.backups/</code>.`
            ),
            kind: "info",
          },
          {
            callout: T(
              "L'API n'a ni authentification ni limitation de débit : en production, placez-la derrière un reverse proxy (TLS, jeton ou SSO, quotas), jamais exposée directement. L'éditeur <code>/editeur</code> permet de <strong>modifier</strong> la connaissance : réservez-le aux administrateurs via la passerelle, ou désactivez-le avec <code>FUZZYSCOUT_READ_ONLY=1</code>.",
              "The API has neither authentication nor rate limiting: in production, put it behind a reverse proxy (TLS, token or SSO, quotas), never directly exposed. The <code>/editeur</code> editor can <strong>change</strong> the knowledge: restrict it to administrators through the gateway, or disable it with <code>FUZZYSCOUT_READ_ONLY=1</code>.",
              "لا تتضمن واجهة برمجة التطبيقات مصادقةً ولا تحديدًا لمعدّل الطلبات: في بيئة الإنتاج ضعها خلف وكيل عكسي (reverse proxy) مع TLS ورمز وصول أو SSO وحصص، ولا تعرضها مباشرة أبدًا. ويتيح المحرّر <code>/editeur</code> <strong>تعديل</strong> المعرفة، فاقصره على المسؤولين عبر البوابة، أو عطّله بالمتغير <code>FUZZYSCOUT_READ_ONLY=1</code>."
            ),
            kind: "warn",
          },
        ],
      },

      // ------------------------------------------------------------------ CI
      {
        id: "ci",
        title: T("Intégration continue", "Continuous integration", "التكامل المستمر"),
        blocks: [
          {
            p: T(
              `Le flux GitHub Actions ${ex(".github/workflows/ci.yml")} se déclenche à chaque <code>push</code> et <code>pull_request</code>. Matrice (<code>fail-fast: false</code>) : <strong>ubuntu-latest</strong> × Python 3.11, 3.12, 3.13, plus <strong>windows-latest</strong> × Python 3.13, avec cache pip.`,
              `The GitHub Actions workflow ${ex(".github/workflows/ci.yml")} runs on every <code>push</code> and <code>pull_request</code>. Matrix (<code>fail-fast: false</code>): <strong>ubuntu-latest</strong> × Python 3.11, 3.12, 3.13, plus <strong>windows-latest</strong> × Python 3.13, with pip caching.`,
              `يعمل مسار GitHub Actions المعرَّف في ${ex(".github/workflows/ci.yml")} عند كل <code>push</code> و<code>pull_request</code>. والمصفوفة (<code>fail-fast: false</code>): <strong>ubuntu-latest</strong> مع Python 3.11 و3.12 و3.13، إضافة إلى <strong>windows-latest</strong> مع Python 3.13، مع تخزين مؤقت لحزم pip.`
            ),
          },
          {
            steps: [
              {
                title: T("Récupérer le code et Python", "Check out the code and set up Python", "جلب الكود وإعداد Python"),
                body: T("<code>actions/checkout@v4</code>, <code>actions/setup-python@v5</code>.", "<code>actions/checkout@v4</code>, <code>actions/setup-python@v5</code>.", "<code>actions/checkout@v4</code> و<code>actions/setup-python@v5</code>."),
              },
              {
                title: T("Install", "Install", "التثبيت"),
                body: T("Mise à jour de pip puis installation éditable avec les extras.", "pip upgrade then editable install with the extras.", "تحديث pip ثم التثبيت القابل للتعديل مع الحزم الإضافية."),
                code: 'python -m pip install --upgrade pip\npython -m pip install -e ".[api,dev]"',
                lang: "bash",
              },
              {
                title: T("Format check", "Format check", "فحص التنسيق"),
                body: T("Le code doit déjà être formaté.", "The code must already be formatted.", "يجب أن يكون الكود منسَّقًا مسبقًا."),
                code: "python -m ruff format --check src tests scripts",
                lang: "bash",
              },
              {
                title: T("Lint", "Lint", "الفحص الأسلوبي"),
                body: T("Aucun avertissement toléré.", "No warning tolerated.", "لا يُتسامح مع أي تحذير."),
                code: "python -m ruff check src tests scripts",
                lang: "bash",
              },
              {
                title: T("Type check", "Type check", "التحقق من الأنواع"),
                body: T("<code>mypy --strict</code> sur tout <code>src/</code>.", "<code>mypy --strict</code> over the whole of <code>src/</code>.", "<code>mypy --strict</code> على كامل <code>src/</code>."),
                code: "python -m mypy",
                lang: "bash",
              },
              {
                title: T("Tests", "Tests", "الاختبارات"),
                body: T("Avec rapport de couverture.", "With a coverage report.", "مع تقرير التغطية."),
                code: "python -m pytest --cov=src --cov-report=term-missing",
                lang: "bash",
              },
              {
                title: T("Knowledge bases", "Knowledge bases", "قواعد المعرفة"),
                body: T("Chargement et validation de toutes les bases livrées.", "Loading and validation of every shipped base.", "تحميل كل القواعد المضمَّنة والتحقق منها."),
                code: "fuzzyscout validate",
                lang: "bash",
              },
            ],
          },
          {
            p: T(
              "Reproduire la CI en local avant de pousser :",
              "Reproduce the CI locally before pushing:",
              "لإعادة إنتاج التكامل المستمر محليًا قبل الدفع:"
            ),
          },
          { code: "scout check            # ou : make check\nfuzzyscout validate", lang: "bash" },
          {
            callout: T(
              `Le fichier est dans <code>fuzzy-scouting/.github/workflows/</code>, or GitHub n'exécute que les workflows placés à la <strong>racine</strong> du dépôt. Dans le dépôt <code>FuzzyLogicProject</code>, il faut le déplacer dans <code>.github/workflows/</code> à la racine en ajoutant <code>defaults: run: working-directory: fuzzy-scouting</code>, ou publier <code>fuzzy-scouting</code> comme dépôt à part.`,
              `The file lives in <code>fuzzy-scouting/.github/workflows/</code>, but GitHub only runs workflows located at the repository <strong>root</strong>. In the <code>FuzzyLogicProject</code> repository, move it to the root <code>.github/workflows/</code> and add <code>defaults: run: working-directory: fuzzy-scouting</code>, or publish <code>fuzzy-scouting</code> as its own repository.`,
              `يقع الملف في <code>fuzzy-scouting/.github/workflows/</code>، غير أن GitHub لا يشغّل إلا المسارات الموضوعة في <strong>جذر</strong> المستودع. ففي المستودع <code>FuzzyLogicProject</code> ينبغي نقله إلى <code>.github/workflows/</code> في الجذر مع إضافة <code>defaults: run: working-directory: fuzzy-scouting</code>، أو نشر <code>fuzzy-scouting</code> في مستودع مستقل.`
            ),
            kind: "warn",
          },
          {
            p: T(
              `Stratégie de test, inventaire et propriétés vérifiées : page <a href="#/quality">Qualité</a>.`,
              `Test strategy, inventory and verified properties: <a href="#/quality">Quality</a> page.`,
              `استراتيجية الاختبار وجردها والخصائص المتحقَّق منها: صفحة <a href="#/quality">الجودة</a>.`
            ),
          },
        ],
      },

      // ------------------------------------------------------------------ dépannage
      {
        id: "troubleshooting",
        title: T("Dépannage", "Troubleshooting", "استكشاف الأخطاء وإصلاحها"),
        blocks: [
          {
            table: {
              head: [T("Symptôme", "Symptom", "العَرَض"), T("Cause", "Cause", "السبب"), T("Solution", "Fix", "الحل")],
              rows: [
                [
                  T(
                    "<code>pip</code> : « requires a different Python … not in '&gt;=3.11' »",
                    "<code>pip</code>: “requires a different Python … not in '&gt;=3.11'”",
                    "<code>pip</code>: «requires a different Python … not in '&gt;=3.11'»"
                  ),
                  T("Le venv a été créé avec Python ≤ 3.10.", "The venv was created with Python ≤ 3.10.", "أُنشئت البيئة الافتراضية بإصدار Python ≤ 3.10."),
                  T(
                    "Supprimer <code>.venv</code>, installer Python 3.11+ et recréer le venv (<code>py -3.13 -m venv .venv</code> sous Windows).",
                    "Delete <code>.venv</code>, install Python 3.11+ and recreate the venv (<code>py -3.13 -m venv .venv</code> on Windows).",
                    "احذف <code>.venv</code> وثبّت Python 3.11 أو أحدث، ثم أعد إنشاء البيئة (<code>py -3.13 -m venv .venv</code> على Windows)."
                  ),
                ],
                [
                  T("« Impossible de creer .venv : Python 3.11 ou plus recent est requis »", "“Impossible de creer .venv : Python 3.11 ou plus recent est requis”", "«Impossible de creer .venv : Python 3.11 ou plus recent est requis»"),
                  T(
                    "Aucun Python trouvé par le lanceur, ou module <code>venv</code> absent.",
                    "No Python found by the launcher, or <code>venv</code> module missing.",
                    "لم يجد المُشغِّل أي Python، أو أن الوحدة <code>venv</code> غير موجودة."
                  ),
                  T(
                    "Installer Python depuis python.org (cocher « Add to PATH ») ; sous Debian/Ubuntu : <code>sudo apt install python3-venv</code>.",
                    "Install Python from python.org (tick “Add to PATH”); on Debian/Ubuntu: <code>sudo apt install python3-venv</code>.",
                    "ثبّت Python من python.org (مع تفعيل «Add to PATH»)؛ وعلى Debian/Ubuntu: <code>sudo apt install python3-venv</code>."
                  ),
                ],
                [
                  T("<code>fuzzyscout</code> : commande introuvable", "<code>fuzzyscout</code>: command not found", "<code>fuzzyscout</code>: الأمر غير موجود"),
                  T("Venv non activé (ou projet non installé).", "Venv not activated (or project not installed).", "البيئة الافتراضية غير مفعَّلة (أو المشروع غير مثبَّت)."),
                  T(
                    "Activer le venv, ou lancer <code>python -m fuzzyscout.interfaces.cli …</code> avec le Python du venv ; sinon <code>scout setup</code>.",
                    "Activate the venv, or run <code>python -m fuzzyscout.interfaces.cli …</code> with the venv's Python; otherwise <code>scout setup</code>.",
                    "فعّل البيئة، أو نفّذ <code>python -m fuzzyscout.interfaces.cli …</code> بمفسّر Python الخاص بها؛ وإلا فـ<code>scout setup</code>."
                  ),
                ],
                [
                  T(
                    "PowerShell : « l'exécution de scripts est désactivée sur ce système »",
                    "PowerShell: “running scripts is disabled on this system”",
                    "PowerShell: «تشغيل السكربتات معطَّل على هذا النظام»"
                  ),
                  T(
                    "Stratégie d'exécution qui bloque <code>Activate.ps1</code> ou <code>scripts\\scout.ps1</code> lancé directement.",
                    "Execution policy blocking <code>Activate.ps1</code> or <code>scripts\\scout.ps1</code> run directly.",
                    "سياسة التنفيذ تمنع <code>Activate.ps1</code> أو تشغيل <code>scripts\\scout.ps1</code> مباشرة."
                  ),
                  T(
                    "Passer par <code>scout.cmd</code> (il utilise <code>-ExecutionPolicy Bypass</code>), ou <code>powershell -ExecutionPolicy Bypass -File scripts\\scout.ps1 web</code>, ou une fois pour toutes <code>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned</code> ; pour le venv, <code>.venv\\Scripts\\activate.bat</code> depuis cmd.",
                    "Go through <code>scout.cmd</code> (it uses <code>-ExecutionPolicy Bypass</code>), or <code>powershell -ExecutionPolicy Bypass -File scripts\\scout.ps1 web</code>, or once and for all <code>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned</code>; for the venv, <code>.venv\\Scripts\\activate.bat</code> from cmd.",
                    "استعمل <code>scout.cmd</code> (فهو يستخدم <code>-ExecutionPolicy Bypass</code>)، أو <code>powershell -ExecutionPolicy Bypass -File scripts\\scout.ps1 web</code>، أو نفّذ مرة واحدة <code>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned</code>؛ وللبيئة الافتراضية استعمل <code>.venv\\Scripts\\activate.bat</code> من cmd."
                  ),
                ],
                [
                  T(
                    "« Le port 8000 est occupe par un autre programme » / <em>address already in use</em>",
                    "“Le port 8000 est occupe par un autre programme” / <em>address already in use</em>",
                    "«Le port 8000 est occupe par un autre programme» أو <em>address already in use</em>"
                  ),
                  T("Le port est déjà pris.", "The port is already taken.", "المنفذ مستعمل مسبقًا."),
                  T(
                    "<code>scout web -Port 8080</code>, <code>PORT=8080 ./scout.sh</code> ou <code>fuzzyscout serve --port 8080</code>.",
                    "<code>scout web -Port 8080</code>, <code>PORT=8080 ./scout.sh</code> or <code>fuzzyscout serve --port 8080</code>.",
                    "<code>scout web -Port 8080</code> أو <code>PORT=8080 ./scout.sh</code> أو <code>fuzzyscout serve --port 8080</code>."
                  ),
                ],
                [
                  T(
                    "<code>serve</code> : « L'API nécessite les dépendances optionnelles : pip install 'fuzzy-scouting[api]' »",
                    "<code>serve</code>: “L'API nécessite les dépendances optionnelles : pip install 'fuzzy-scouting[api]'”",
                    "<code>serve</code>: «L'API nécessite les dépendances optionnelles : pip install 'fuzzy-scouting[api]'»"
                  ),
                  T("Extra <code>[api]</code> non installé.", "<code>[api]</code> extra not installed.", "الحزمة الإضافية <code>[api]</code> غير مثبَّتة."),
                  T(
                    "Depuis les sources : <code>pip install -e \".[api]\"</code> (ou <code>\".[api,dev]\"</code>).",
                    "From the sources: <code>pip install -e \".[api]\"</code> (or <code>\".[api,dev]\"</code>).",
                    "من المصادر: <code>pip install -e \".[api]\"</code> (أو <code>\".[api,dev]\"</code>)."
                  ),
                ],
                [
                  T("Accents illisibles dans la console (<code>Ã©</code>…)", "Garbled accents in the console (<code>Ã©</code>…)", "حروف مُشكَّلة غير مقروءة في الطرفية (<code>Ã©</code>…)"),
                  T(
                    "Les CLI écrivent en UTF-8 (<code>ensure_utf8_console</code>) mais la console affiche une autre page de codes.",
                    "The CLIs write UTF-8 (<code>ensure_utf8_console</code>) but the console displays another code page.",
                    "يكتب سطر الأوامر بترميز UTF-8 (<code>ensure_utf8_console</code>) لكن الطرفية تعرض صفحة ترميز أخرى."
                  ),
                  T(
                    "Utiliser Windows Terminal, ou <code>chcp 65001</code> dans cmd ; pour les scripts Python, <code>PYTHONUTF8=1</code>.",
                    "Use Windows Terminal, or <code>chcp 65001</code> in cmd; for Python scripts, <code>PYTHONUTF8=1</code>.",
                    "استعمل Windows Terminal، أو <code>chcp 65001</code> في cmd؛ ولسكربتات Python اضبط <code>PYTHONUTF8=1</code>."
                  ),
                ],
                [
                  T("La page affiche « Cette page doit être ouverte via le serveur »", "The page shows “Cette page doit être ouverte via le serveur”", "تعرض الصفحة «Cette page doit être ouverte via le serveur»"),
                  T("<code>index.html</code> ouvert depuis le disque (<code>file://</code>).", "<code>index.html</code> opened from disk (<code>file://</code>).", "فُتح <code>index.html</code> من القرص (<code>file://</code>)."),
                  T("Démarrer <code>fuzzyscout serve</code> et ouvrir <code>http://127.0.0.1:8000</code>.", "Start <code>fuzzyscout serve</code> and open <code>http://127.0.0.1:8000</code>.", "شغّل <code>fuzzyscout serve</code> ثم افتح <code>http://127.0.0.1:8000</code>."),
                ],
                [
                  T("« Impossible de joindre l'API » dans l'interface", "“Impossible de joindre l'API” in the interface", "«Impossible de joindre l'API» في الواجهة"),
                  T("Serveur arrêté ou planté au démarrage.", "Server stopped or crashed at start-up.", "الخادم متوقف أو تعطّل عند الإقلاع."),
                  T("Relancer <code>scout</code> et lire le message d'erreur dans le terminal.", "Run <code>scout</code> again and read the error message in the terminal.", "أعد تشغيل <code>scout</code> واقرأ رسالة الخطأ في الطرفية."),
                ],
                [
                  T("Le serveur refuse de démarrer (<code>KnowledgeBaseError</code>, <code>DataSourceError</code>)", "The server refuses to start (<code>KnowledgeBaseError</code>, <code>DataSourceError</code>)", "يرفض الخادم الإقلاع (<code>KnowledgeBaseError</code> أو <code>DataSourceError</code>)"),
                  T(
                    "Au démarrage, l'API valide toutes les bases et charge les joueurs : une base ou un CSV invalide la fait échouer immédiatement.",
                    "At start-up the API validates every base and loads the players: an invalid base or CSV makes it fail immediately.",
                    "عند الإقلاع تتحقق واجهة برمجة التطبيقات من كل القواعد وتحمّل اللاعبين، فتفشل فورًا إذا كانت قاعدة أو ملف CSV غير صالح."
                  ),
                  T(
                    "Lancer <code>fuzzyscout validate</code> : le message donne le fichier et la règle fautive.",
                    "Run <code>fuzzyscout validate</code>: the message gives the faulty file and rule.",
                    "نفّذ <code>fuzzyscout validate</code>: تحدد الرسالة الملف والقاعدة المعيبة."
                  ),
                ],
                [
                  T("Une modification de TOML faite à la main n'a aucun effet", "A TOML change made by hand has no effect", "تعديل ملف TOML يدويًا بلا أثر"),
                  T(
                    "Pipelines en cache dans le processus serveur ; ou mauvais répertoire (<code>FUZZYSCOUT_KNOWLEDGE_DIR</code>).",
                    "Pipelines cached in the server process; or wrong directory (<code>FUZZYSCOUT_KNOWLEDGE_DIR</code>).",
                    "خطوط المعالجة مخزَّنة مؤقتًا في عملية الخادم؛ أو أن المجلد غير صحيح (<code>FUZZYSCOUT_KNOWLEDGE_DIR</code>)."
                  ),
                  T(
                    "Redémarrer le serveur, ou faire la modification dans l'onglet Connaissances (caches rafraîchis aussitôt) ; vérifier <code>GET /knowledge</code> ou le répertoire affiché par <code>GET /editeur</code>.",
                    "Restart the server, or make the change in the Connaissances tab (caches refreshed at once); check <code>GET /knowledge</code> or the directory shown by <code>GET /editeur</code>.",
                    "أعد تشغيل الخادم، أو أجرِ التعديل في تبويب Connaissances (تُحدَّث الذاكرة المؤقتة فورًا)؛ وتحقق من <code>GET /knowledge</code> أو من المجلد الذي يعرضه <code>GET /editeur</code>."
                  ),
                ],
                [
                  T("Éditeur : « Lecture seule », enregistrement refusé (403)", "Editor: “Lecture seule”, save refused (403)", "المحرّر: «Lecture seule» ورفض الحفظ (403)"),
                  T(
                    "<code>FUZZYSCOUT_READ_ONLY</code> vaut <code>1</code>, <code>true</code>, <code>yes</code>, <code>oui</code> ou <code>on</code>.",
                    "<code>FUZZYSCOUT_READ_ONLY</code> is <code>1</code>, <code>true</code>, <code>yes</code>, <code>oui</code> or <code>on</code>.",
                    "قيمة <code>FUZZYSCOUT_READ_ONLY</code> هي <code>1</code> أو <code>true</code> أو <code>yes</code> أو <code>oui</code> أو <code>on</code>."
                  ),
                  T(
                    "Vider ou retirer la variable, puis redémarrer le serveur.",
                    "Empty or remove the variable, then restart the server.",
                    "أفرغ المتغير أو احذفه، ثم أعد تشغيل الخادم."
                  ),
                ],
                [
                  T("Éditeur : 500 « Impossible d'écrire … »", "Editor: 500 “Impossible d'écrire …”", "المحرّر: 500 «Impossible d'écrire …»"),
                  T(
                    "Le répertoire des bases n'est pas modifiable (installation non éditable, image Docker, volume <code>:ro</code>).",
                    "The knowledge directory is not writable (non-editable install, Docker image, <code>:ro</code> volume).",
                    "مجلد القواعد غير قابل للكتابة (تثبيت غير قابل للتعديل، أو صورة Docker، أو مجلد مركَّب بالخيار <code>:ro</code>)."
                  ),
                  T(
                    "Pointer <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> vers une copie modifiable des bases, ou passer en lecture seule.",
                    "Point <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> at a writable copy of the bases, or switch to read-only.",
                    "وجّه <code>FUZZYSCOUT_KNOWLEDGE_DIR</code> إلى نسخة قابلة للكتابة من القواعد، أو انتقل إلى وضع القراءة فقط."
                  ),
                ],
                [
                  T("<code>serve</code> ignore <code>--players</code>", "<code>serve</code> ignores <code>--players</code>", "<code>serve</code> يتجاهل <code>--players</code>"),
                  T(
                    "Le serveur relit la configuration dans l'environnement.",
                    "The server reads its configuration from the environment again.",
                    "يعيد الخادم قراءة إعداداته من البيئة."
                  ),
                  T(
                    "Définir <code>FUZZYSCOUT_PLAYERS_CSV</code> (etc.) avant <code>fuzzyscout serve</code>.",
                    "Set <code>FUZZYSCOUT_PLAYERS_CSV</code> (etc.) before <code>fuzzyscout serve</code>.",
                    "اضبط <code>FUZZYSCOUT_PLAYERS_CSV</code> (وغيره) قبل <code>fuzzyscout serve</code>."
                  ),
                ],
                [
                  T("<code>level</code> : presque tous les joueurs « observations manquantes »", "<code>level</code>: almost every player has “observations manquantes”", "<code>level</code>: معظم اللاعبين بحالة «observations manquantes»"),
                  T("Fichier de joueurs personnalisé sans fichier d'observations.", "Custom players file without an observations file.", "ملف لاعبين مخصّص دون ملف ملاحظات."),
                  T("Fournir <code>--observations</code> / <code>FUZZYSCOUT_OBSERVATIONS_CSV</code>.", "Provide <code>--observations</code> / <code>FUZZYSCOUT_OBSERVATIONS_CSV</code>.", "قدّم <code>--observations</code> أو <code>FUZZYSCOUT_OBSERVATIONS_CSV</code>."),
                ],
                [
                  T("Projet déplacé ou renommé : erreurs d'import, exécutables cassés", "Project moved or renamed: import errors, broken executables", "نُقل المشروع أو غُيِّر اسمه: أخطاء استيراد وملفات تنفيذية معطوبة"),
                  T("Le venv contient des chemins absolus.", "The venv contains absolute paths.", "تحتوي البيئة الافتراضية على مسارات مطلقة."),
                  T("<code>scout</code> réinstalle automatiquement ; sinon supprimer <code>.venv</code> puis <code>scout setup</code>.", "<code>scout</code> reinstalls automatically; otherwise delete <code>.venv</code> then <code>scout setup</code>.", "يعيد <code>scout</code> التثبيت تلقائيًا؛ وإلا فاحذف <code>.venv</code> ثم نفّذ <code>scout setup</code>."),
                ],
                [
                  T("<code>make</code> introuvable (Windows)", "<code>make</code> not found (Windows)", "<code>make</code> غير موجود (Windows)"),
                  T("<code>make</code> n'est pas livré avec Windows.", "<code>make</code> does not ship with Windows.", "<code>make</code> لا يأتي مع Windows."),
                  T("Utiliser <code>scout</code> ou les commandes directes du tableau du Makefile.", "Use <code>scout</code> or the direct commands of the Makefile table.", "استعمل <code>scout</code> أو الأوامر المباشرة في جدول Makefile."),
                ],
                [
                  T("Conteneur <em>unhealthy</em>", "Container <em>unhealthy</em>", "الحاوية بحالة <em>unhealthy</em>"),
                  T("L'API a échoué au démarrage (souvent un chemin monté introuvable).", "The API failed at start-up (often a mounted path not found).", "فشلت واجهة برمجة التطبيقات عند الإقلاع (غالبًا مسار مُركَّب غير موجود)."),
                  T("<code>docker logs &lt;conteneur&gt;</code> ; vérifier le volume et les variables <code>FUZZYSCOUT_*</code>.", "<code>docker logs &lt;container&gt;</code>; check the volume and the <code>FUZZYSCOUT_*</code> variables.", "<code>docker logs &lt;container&gt;</code>؛ وتحقق من المجلد المُركَّب ومن المتغيرات <code>FUZZYSCOUT_*</code>."),
                ],
              ],
            },
          },
          {
            callout: T(
              `Pour diagnostiquer une erreur de la CLI, ajoutez <code>--log-level DEBUG</code> (avant la sous-commande) : la pile complète est journalisée en plus du message « Erreur : … ».`,
              `To diagnose a CLI error, add <code>--log-level DEBUG</code> (before the sub-command): the full stack trace is logged in addition to the “Erreur : …” message.`,
              `لتشخيص خطأ في سطر الأوامر أضف <code>--log-level DEBUG</code> (قبل الأمر الفرعي): فيُسجَّل المكدّس الكامل إضافة إلى رسالة «Erreur : …».`
            ),
            kind: "tip",
          },
        ],
      },
    ],
  };
})();
