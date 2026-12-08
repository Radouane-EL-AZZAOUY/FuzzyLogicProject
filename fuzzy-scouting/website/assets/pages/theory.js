/* Page « Théorie » : du cours de logique (M. Ramdani, ILISI) au moteur fuzzyengine. */
(function () {
  "use strict";

  var ENG = "src/fuzzyengine/";
  /* Link to any file of the repository (label defaults to the file name). */
  function X(path, label) {
    return '<a href="#/explorer/' + path + '"><code>' + (label || path.split("/").pop()) + "</code></a>";
  }
  /* Link to a file of the engine. */
  function F(file, label) {
    return X(ENG + file, label);
  }
  /* Link to a symbol of an engine file. */
  function S(file, sym, label) {
    return '<a href="#/explorer/' + ENG + file + "::" + sym + '"><code>' + (label || sym) + "</code></a>";
  }
  /* Link to a symbol of any file. */
  function SP(path, sym, label) {
    return '<a href="#/explorer/' + path + "::" + sym + '"><code>' + (label || sym) + "</code></a>";
  }
  /* Link to a site page. */
  function P(page, label) {
    return '<a href="#/' + page + '">' + label + "</a>";
  }

  var VARS = "src/fuzzyscout/knowledge/variables.toml";
  var CMD = "src/fuzzyscout/knowledge/commande/";
  var TOPS = "tests/engine/test_operators.py";
  var TFORM = "tests/engine/test_formulas.py";
  var ADR2 = "docs/adr/ADR-002-mamdani-chainage-avant.md";
  var ADR5 = "docs/adr/ADR-005-pipeline-hierarchique.md";
  var PROVIDER = "src/fuzzyscout/infrastructure/toml_pipeline_provider.py";

  window.FS_PAGES = window.FS_PAGES || {};
  window.FS_PAGES.theory = {
    title: {
      fr: "Théorie : du cours de logique au code",
      en: "Theory: from the logic course to the code",
      ar: "النظرية: من مقرر المنطق إلى الشيفرة",
    },
    intro: {
      fr: "Le moteur <code>fuzzyengine</code> est construit comme une <strong>extension conservative</strong> du cours <em>Programmation logique</em> (M. Ramdani, ILISI) : propositions, interprétations, formules bien formées, systèmes formels, clauses de Horn. Cette page reprend chaque notion dans l'ordre, donne sa formule, la fait manipuler dans un widget interactif et pointe vers le code exact qui l'implémente.",
      en: "The <code>fuzzyengine</code> engine is built as a <strong>conservative extension</strong> of the <em>Logic Programming</em> course (M. Ramdani, ILISI): propositions, interpretations, well-formed formulas, formal systems, Horn clauses. This page goes through each notion in order, gives its formula, lets you play with it in an interactive widget and points to the exact code that implements it.",
      ar: "بُني المحرك <code>fuzzyengine</code> بوصفه <strong>امتدادًا محافظًا</strong> لمقرر <em>البرمجة المنطقية</em> (الأستاذ رمضاني، ILISI): القضايا، والتأويلات، والصيغ السليمة التكوين، والأنظمة الصورية، وعبارات هورن. تستعرض هذه الصفحة كل مفهوم بالترتيب، وتقدّم صيغته، وتتيح تجربته عبر عنصر تفاعلي، وتشير إلى الشيفرة التي تنفّذه بالضبط.",
    },
    sections: [
      /* ------------------------------------------------------------------ 1 */
      {
        id: "why-fuzzy",
        title: {
          fr: "Pourquoi la logique bivalente ne suffit pas",
          en: "Why two-valued logic is not enough",
          ar: "لماذا لا يكفي المنطق ثنائي القيمة",
        },
        blocks: [
          {
            p: {
              fr: "Un recruteur raisonne avec des prédicats <strong>vagues</strong> : « rapide », « jeune », « bon dans les airs ». Le cours définit une proposition comme un énoncé « soit vrai soit faux mais pas les deux » (p. 8), à valeurs dans <code>{□, ■}</code> = <code>{0, 1}</code> (p. 14), et un prédicat d'arité 1 comme une application <code>D → {Vrai, Faux}</code> (p. 46). Pour écrire <code>Rapide(x)</code> en logique classique, il faut donc un <strong>seuil</strong>.",
              en: "A scout reasons with <strong>vague</strong> predicates: “fast”, “young”, “good in the air”. The course defines a proposition as a statement that is “either true or false but not both” (p. 8), with truth values in <code>{□, ■}</code> = <code>{0, 1}</code> (p. 14), and a unary predicate as a map <code>D → {Vrai, Faux}</code> (p. 46). Writing <code>Rapide(x)</code> in classical logic therefore requires a <strong>threshold</strong>.",
              ar: "يفكّر مستكشف المواهب بمحمولات <strong>غامضة</strong>: «سريع»، «شاب»، «جيد في الكرات الهوائية». يعرّف المقرر القضية بأنها عبارة «إما صادقة وإما كاذبة وليست الاثنين معًا» (ص. 8)، قيمُ صدقها في <code>{□, ■}</code> = <code>{0, 1}</code> (ص. 14)، ويعرّف المحمول الأحادي بأنه تطبيق <code>D → {Vrai, Faux}</code> (ص. 46). لذلك تتطلب كتابة <code>Rapide(x)</code> في المنطق الكلاسيكي <strong>عتبةً</strong> فاصلة.",
            },
          },
          {
            p: {
              fr: "Fixons-la à 34 km/h : <code>Rapide(x) ⟺ vitesse_max(x) ≥ 34</code>. Un joueur à 34,0 km/h est rapide, un joueur à 33,9 km/h ne l'est pas : deux profils quasi identiques reçoivent des verdicts opposés, et un classement peut basculer pour 0,1 km/h. C'est le <strong>paradoxe sorite</strong> (du grec <em>sôros</em>, « tas ») : un grain de sable ne fait pas un tas, et ajouter un grain à ce qui n'est pas un tas n'en fait pas un ; donc aucun nombre de grains ne fait un tas. Transposé : si 33,9 km/h n'est pas rapide et que 0,1 km/h de plus ne change jamais le verdict, personne n'est jamais rapide. La logique bivalente n'échappe au paradoxe qu'en coupant arbitrairement.",
              en: "Let us set it at 34 km/h: <code>Rapide(x) ⟺ vitesse_max(x) ≥ 34</code>. A player at 34.0 km/h is fast, one at 33.9 km/h is not: two nearly identical profiles get opposite verdicts, and a ranking can flip over 0.1 km/h. This is the <strong>sorites paradox</strong> (Greek <em>sōros</em>, “heap”): one grain of sand is not a heap, and adding one grain to a non-heap never makes a heap; hence no number of grains ever makes a heap. Transposed: if 33.9 km/h is not fast and 0.1 km/h more never changes the verdict, nobody is ever fast. Two-valued logic escapes the paradox only through an arbitrary cut.",
              ar: "لنثبّتها عند 34 كم/س: <code>Rapide(x) ⟺ vitesse_max(x) ≥ 34</code>. اللاعب الذي يبلغ 34,0 كم/س سريع، والذي يبلغ 33,9 كم/س ليس كذلك: ملفّان متطابقان تقريبًا يتلقيان حكمين متعاكسين، وقد ينقلب الترتيب بسبب 0,1 كم/س فقط. هذه هي <strong>مفارقة الكومة</strong> (<em>sorites</em>، من الإغريقية <em>sôros</em> أي «الكومة»): حبة رمل واحدة لا تصنع كومة، وإضافة حبة إلى ما ليس كومة لا تجعله كومة؛ إذن لا يصنع أيُّ عدد من الحبات كومة. وبالقياس: إذا لم تكن 33,9 كم/س سرعةً عالية ولم تغيّر زيادة 0,1 كم/س الحكمَ أبدًا، فلن يكون أي لاعب سريعًا. ولا يفلت المنطق ثنائي القيمة من المفارقة إلا بقطعٍ اعتباطي.",
            },
          },
          {
            p: {
              fr: "Le cours pose lui-même qu'une proposition est vraie « si adéquation entre proposition et faits du monde réel » (p. 9). Pour un prédicat vague, cette adéquation est <strong>partielle</strong>. La logique floue (Zadeh, 1965) garde toute la machinerie du cours — formules, interprétations, règles d'inférence — et ne change qu'une chose : l'ensemble des valeurs de vérité <code>{0, 1}</code> devient l'intervalle <code>[0, 1]</code>.",
              en: "The course itself states that a proposition is true “if the proposition matches the facts of the real world” (p. 9). For a vague predicate this match is <strong>partial</strong>. Fuzzy logic (Zadeh, 1965) keeps all the machinery of the course — formulas, interpretations, inference rules — and changes only one thing: the set of truth values <code>{0, 1}</code> becomes the interval <code>[0, 1]</code>.",
              ar: "ينصّ المقرر نفسه على أن القضية صادقة «إذا تطابقت مع وقائع العالم الحقيقي» (ص. 9). وبالنسبة إلى محمول غامض يكون هذا التطابق <strong>جزئيًا</strong>. يحتفظ المنطق الضبابي (Zadeh، 1965) بكامل أدوات المقرر — الصيغ والتأويلات وقواعد الاستدلال — ولا يغيّر إلا أمرًا واحدًا: تصبح مجموعة قيم الصدق <code>{0, 1}</code> هي المجال <code>[0, 1]</code>.",
            },
          },
          {
            code:
              "χ_rapide(v) = { 1               : v ≥ 34\n" +
              "              { 0               : v < 34\n\n" +
              "μ_rapide(v) = { 0               : v ≤ 34\n" +
              "              { (v − 34) / 1.5  : 34 < v < 35.5\n" +
              "              { 1               : v ≥ 35.5",
            lang: "text",
            title: {
              fr: "Prédicat net χ contre prédicat flou μ",
              en: "Crisp predicate χ versus fuzzy predicate μ",
              ar: "المحمول الصريح χ مقابل المحمول الضبابي μ",
            },
          },
          {
            p: {
              fr: "<strong>À vous :</strong> faites glisser la vitesse. Le prédicat net saute brutalement de 0 à 1 à 34 km/h, alors que la rampe floue monte progressivement entre 34 et 35,5 km/h. Comparez 33,9 et 34,0 km/h (verdicts opposés en logique classique, degré 0 pour les deux en logique floue), puis 34,6 km/h, « rapide » au degré 0,4, et 35,5 km/h, pleinement rapide. Deux vitesses voisines reçoivent toujours des degrés voisins : 0,1 km/h ne change jamais le degré de plus de 0,067.",
              en: "<strong>Your turn:</strong> drag the speed slider. The crisp predicate jumps abruptly from 0 to 1 at 34 km/h, while the fuzzy ramp rises gradually between 34 and 35.5 km/h. Compare 33.9 and 34.0 km/h (opposite verdicts in classical logic, degree 0 for both in fuzzy logic), then 34.6 km/h, “fast” to degree 0.4, and 35.5 km/h, fully fast. Two neighbouring speeds always get neighbouring degrees: 0.1 km/h never changes the degree by more than 0.067.",
              ar: "<strong>جرّب بنفسك:</strong> اسحب مؤشر السرعة. يقفز المحمول الصريح فجأة من 0 إلى 1 عند 34 كم/س، بينما يرتفع المنحدر الضبابي تدريجيًا بين 34 و35,5 كم/س. قارن بين 33,9 و34,0 كم/س (حكمان متعاكسان في المنطق الكلاسيكي، ودرجة 0 لكليهما في المنطق الضبابي)، ثم 34,6 كم/س التي تكون «سريعة» بدرجة 0,4، و35,5 كم/س السريعة تمامًا. تحصل سرعتان متجاورتان دائمًا على درجتين متقاربتين: لا تغيّر 0,1 كم/س الدرجةَ بأكثر من 0,067.",
            },
          },
          { widget: "crisp-vs-fuzzy" },
          {
            callout: {
              fr: "Ces seuils ne sont pas inventés pour l'exemple : c'est exactement le terme <code>rapide = { kind = \"ramp_up\", params = [34, 35.5] }</code> de la variable <code>vitesse_max_kmh</code> dans " + X(VARS) + ".",
              en: "These thresholds are not made up for the example: they are exactly the term <code>rapide = { kind = \"ramp_up\", params = [34, 35.5] }</code> of the variable <code>vitesse_max_kmh</code> in " + X(VARS) + ".",
              ar: "هذه العتبات ليست مختلَقة من أجل المثال: إنها بالضبط الحدّ اللغوي <code>rapide = { kind = \"ramp_up\", params = [34, 35.5] }</code> للمتغير <code>vitesse_max_kmh</code> في الملف " + X(VARS) + ".",
            },
            kind: "tip",
          },
          {
            callout: {
              fr: "<strong>Flou ≠ probabilité.</strong> <code>μ_rapide(34.6) = 0.4</code> ne signifie pas « 40 % de chances d'être rapide » : la vitesse est connue exactement, c'est l'<em>adéquation du mot</em> « rapide » à cette vitesse qui est graduée. Rien n'impose d'ailleurs que les degrés des termes d'une variable somment à 1.",
              en: "<strong>Fuzzy ≠ probability.</strong> <code>μ_rapide(34.6) = 0.4</code> does not mean “a 40% chance of being fast”: the speed is known exactly; what is graded is how well the <em>word</em> “fast” fits that speed. Nothing requires the degrees of a variable's terms to add up to 1 either.",
              ar: "<strong>الضبابية ليست احتمالًا.</strong> لا تعني <code>μ_rapide(34.6) = 0.4</code> «احتمالًا بنسبة 40 % أن يكون اللاعب سريعًا»: فالسرعة معروفة بدقة، وما يتدرّج هو <em>مدى ملاءمة كلمة</em> «سريع» لهذه السرعة. ولا شيء يفرض أن يكون مجموع درجات حدود المتغير مساويًا لـ 1.",
            },
            kind: "info",
          },
        ],
      },

      /* ------------------------------------------------------------------ 2 */
      {
        id: "fuzzy-sets",
        title: {
          fr: "Ensembles flous et fonctions d'appartenance",
          en: "Fuzzy sets and membership functions",
          ar: "المجموعات الضبابية ودوال الانتماء",
        },
        blocks: [
          {
            p: {
              fr: "Un sous-ensemble classique <code>A ⊆ D</code> est caractérisé par sa fonction indicatrice <code>χ_A : D → {0, 1}</code>. Un <strong>ensemble flou</strong> est caractérisé par une <strong>fonction d'appartenance</strong> <code>μ_A : D → [0, 1]</code> : <code>μ_A(x)</code> est le degré avec lequel <code>x</code> appartient à <code>A</code>. Un <strong>prédicat flou</strong> est donc une application <code>D → [0, 1]</code> ; chaque terme linguistique (« rapide », « jeune », « court ») en est un.",
              en: "A classical subset <code>A ⊆ D</code> is characterised by its indicator function <code>χ_A : D → {0, 1}</code>. A <strong>fuzzy set</strong> is characterised by a <strong>membership function</strong> <code>μ_A : D → [0, 1]</code>: <code>μ_A(x)</code> is the degree to which <code>x</code> belongs to <code>A</code>. A <strong>fuzzy predicate</strong> is therefore a map <code>D → [0, 1]</code>; every linguistic term (“fast”, “young”, “short”) is one.",
              ar: "تتميّز المجموعة الجزئية الكلاسيكية <code>A ⊆ D</code> بدالتها المميِّزة <code>χ_A : D → {0, 1}</code>. أما <strong>المجموعة الضبابية</strong> فتتميّز بـ<strong>دالة انتماء</strong> <code>μ_A : D → [0, 1]</code>، حيث <code>μ_A(x)</code> هي درجة انتماء <code>x</code> إلى <code>A</code>. وعليه فإن <strong>المحمول الضبابي</strong> تطبيق <code>D → [0, 1]</code>، وكل حدّ لغوي («سريع»، «شاب»، «قصير») هو محمول من هذا النوع.",
            },
          },
          {
            p: {
              fr: "Dans le code, une fonction d'appartenance est un objet-stratégie immuable qui hérite de " + S("membership.py", "MembershipFunction") + " : il est appelable (<code>__call__(x)</code> renvoie le degré), expose ses <code>parameters()</code> et un attribut de classe <code>kind</code>, le nom employé dans les fichiers TOML. Le registre " + S("membership.py", "MEMBERSHIP_REGISTRY") + " associe <code>kind → classe</code> et la fabrique " + S("membership.py", "membership_from_spec") + " construit la forme à partir de son nom et de ses paramètres. Un terme est ensuite un " + S("variables.py", "FuzzySet") + " (libellé + fonction) dont la méthode " + S("variables.py", "FuzzySet.degree", "degree(x)") + " borne le résultat à <code>[0, 1]</code> par sécurité numérique.",
              en: "In the code, a membership function is an immutable strategy object inheriting from " + S("membership.py", "MembershipFunction") + ": it is callable (<code>__call__(x)</code> returns the degree), exposes its <code>parameters()</code> and a class attribute <code>kind</code>, the name used in TOML files. The registry " + S("membership.py", "MEMBERSHIP_REGISTRY") + " maps <code>kind → class</code> and the factory " + S("membership.py", "membership_from_spec") + " builds the shape from its name and parameters. A term is then a " + S("variables.py", "FuzzySet") + " (label + function) whose " + S("variables.py", "FuzzySet.degree", "degree(x)") + " method clips the result to <code>[0, 1]</code> for numerical safety.",
              ar: "في الشيفرة، دالة الانتماء كائنُ استراتيجية غير قابل للتعديل يرث من " + S("membership.py", "MembershipFunction") + ": يمكن استدعاؤه (تُعيد <code>__call__(x)</code> الدرجة)، ويعرض معاملاته عبر <code>parameters()</code> وسمةَ صنف <code>kind</code> هي الاسم المستعمل في ملفات TOML. يربط السجلّ " + S("membership.py", "MEMBERSHIP_REGISTRY") + " كل <code>kind</code> بصنفه، وتبني الدالة المصنِّعة " + S("membership.py", "membership_from_spec") + " الشكلَ انطلاقًا من اسمه ومعاملاته. أما الحدّ اللغوي فهو " + S("variables.py", "FuzzySet") + " (تسمية + دالة)، وتحصر طريقته " + S("variables.py", "FuzzySet.degree", "degree(x)") + " النتيجة في <code>[0, 1]</code> احتياطًا من الأخطاء العددية.",
            },
          },
          { h3: { fr: "Les six formes", en: "The six shapes", ar: "الأشكال الستة" } },
          {
            table: {
              head: [
                { fr: "Forme", en: "Shape", ar: "الشكل" },
                "<code>kind</code>",
                { fr: "Classe", en: "Class", ar: "الصنف" },
                { fr: "Paramètres", en: "Parameters", ar: "المعاملات" },
                "<code>μ(x)</code>",
              ],
              rows: [
                [
                  { fr: "Triangle", en: "Triangle", ar: "مثلث" },
                  "<code>triangle</code>",
                  S("membership.py", "Triangular"),
                  "<code>a ≤ b ≤ c</code>, <code>a &lt; c</code>",
                  "<code>max(0, min((x−a)/(b−a), (c−x)/(c−b)))</code>",
                ],
                [
                  { fr: "Trapèze", en: "Trapezoid", ar: "شبه منحرف" },
                  "<code>trapezoid</code>",
                  S("membership.py", "Trapezoidal"),
                  "<code>a ≤ b ≤ c ≤ d</code>, <code>a &lt; d</code>",
                  "<code>max(0, min((x−a)/(b−a), 1, (d−x)/(d−c)))</code>",
                ],
                [
                  { fr: "Rampe montante (épaule droite)", en: "Rising ramp (right shoulder)", ar: "منحدر صاعد (كتف أيمن)" },
                  "<code>ramp_up</code>",
                  S("membership.py", "RampUp"),
                  "<code>a &lt; b</code>",
                  "<code>max(0, min(1, (x−a)/(b−a)))</code>",
                ],
                [
                  { fr: "Rampe descendante (épaule gauche)", en: "Falling ramp (left shoulder)", ar: "منحدر هابط (كتف أيسر)" },
                  "<code>ramp_down</code>",
                  S("membership.py", "RampDown"),
                  "<code>a &lt; b</code>",
                  "<code>max(0, min(1, (b−x)/(b−a)))</code>",
                ],
                [
                  { fr: "Gaussienne", en: "Gaussian", ar: "غاوسية" },
                  "<code>gaussian</code>",
                  S("membership.py", "Gaussian"),
                  "<code>mean</code>, <code>sigma &gt; 0</code>",
                  "<code>exp(−(x−mean)² / (2σ²))</code>",
                ],
                [
                  { fr: "Singleton", en: "Singleton", ar: "مفردة" },
                  "<code>singleton</code>",
                  S("membership.py", "Singleton"),
                  "<code>value</code>",
                  {
                    fr: "<code>1</code> si <code>x = value</code>, <code>0</code> sinon",
                    en: "<code>1</code> if <code>x = value</code>, <code>0</code> otherwise",
                    ar: "<code>1</code> إذا كان <code>x = value</code>، و<code>0</code> في غير ذلك",
                  },
                ],
              ],
            },
          },
          {
            p: {
              fr: "Les formules fermées ci-dessus supposent des pentes non verticales ; le code accepte aussi les bords verticaux (<code>a = b</code> ou <code>c = d</code>, par exemple <code>trapezoid(0, 0, 25, 45)</code>) car il teste le sommet ou le plateau avant de calculer une pente. Tous les paramètres sont validés à la construction : ordre croissant, base de largeur non nulle, <code>sigma &gt; 0</code>, valeurs numériques et finies. Toute violation lève " + S("exceptions.py", "DefinitionError") + ".",
              en: "The closed forms above assume non-vertical slopes; the code also accepts vertical edges (<code>a = b</code> or <code>c = d</code>, e.g. <code>trapezoid(0, 0, 25, 45)</code>) because it tests the peak or plateau before computing a slope. All parameters are validated at construction time: increasing order, non-zero base width, <code>sigma &gt; 0</code>, numeric and finite values. Any violation raises " + S("exceptions.py", "DefinitionError") + ".",
              ar: "تفترض الصيغ المغلقة أعلاه ميولًا غير عمودية؛ غير أن الشيفرة تقبل أيضًا الحواف العمودية (<code>a = b</code> أو <code>c = d</code>، مثل <code>trapezoid(0, 0, 25, 45)</code>) لأنها تختبر القمة أو الهضبة قبل حساب الميل. تُتحقَّق كل المعاملات عند الإنشاء: ترتيب تصاعدي، وقاعدة ذات عرض غير منعدم، و<code>sigma &gt; 0</code>، وقيم عددية منتهية. وكل مخالفة ترفع الاستثناء " + S("exceptions.py", "DefinitionError") + ".",
            },
          },
          {
            code:
              "from fuzzyengine import Gaussian, membership_from_spec\n\n" +
              "membership_from_spec(\"triangle\", [0, 5, 10])(5)     # 1.0\n" +
              "membership_from_spec(\"ramp_up\", [34, 35.5])(34.6)   # ≈ 0.4\n" +
              "Gaussian(mean=50, sigma=10)(60)                     # 0.6065… = exp(−0.5)\n" +
              "membership_from_spec(\"triangle\", [10, 5, 0])\n" +
              "# DefinitionError: Paramètres de 'triangle' invalides (10.0, 5.0, 0.0) :\n" +
              "#                  ils doivent être croissants.",
            lang: "python",
            title: "membership.py",
          },
          {
            p: {
              fr: "<strong>À vous :</strong> choisissez une des six formes et jouez avec ses paramètres pour voir la courbe réagir ; repérez où <code>μ</code> vaut 0, où il vaut 1 et où il prend un degré intermédiaire.",
              en: "<strong>Your turn:</strong> pick one of the six shapes and play with its parameters to see the curve react; spot where <code>μ</code> is 0, where it is 1 and where it takes an intermediate degree.",
              ar: "<strong>جرّب بنفسك:</strong> اختر أحد الأشكال الستة وغيّر معاملاته لترى استجابة المنحنى؛ لاحظ أين تساوي <code>μ</code> الصفر، وأين تساوي 1، وأين تأخذ درجة وسيطة.",
            },
          },
          { widget: "membership-shapes" },
          { h3: { fr: "Vocabulaire", en: "Vocabulary", ar: "مصطلحات" } },
          {
            glossary: [
              {
                term: { fr: "Support", en: "Support", ar: "الحامل" },
                def: {
                  fr: "<code>{x : μ(x) &gt; 0}</code> : les points qui appartiennent au moins un peu à l'ensemble (l'intervalle <code>]a, c[</code> d'un triangle).",
                  en: "<code>{x : μ(x) &gt; 0}</code>: the points that belong at least a little to the set (the interval <code>]a, c[</code> of a triangle).",
                  ar: "<code>{x : μ(x) &gt; 0}</code>: النقاط التي تنتمي إلى المجموعة ولو بقدر ضئيل (المجال <code>]a, c[</code> في المثلث).",
                },
              },
              {
                term: { fr: "Noyau", en: "Core", ar: "النواة" },
                def: {
                  fr: "<code>{x : μ(x) = 1}</code> : le plateau <code>[b, c]</code> d'un trapèze, le sommet <code>b</code> d'un triangle — les éléments « pleinement » dans l'ensemble.",
                  en: "<code>{x : μ(x) = 1}</code>: the plateau <code>[b, c]</code> of a trapezoid, the peak <code>b</code> of a triangle — the elements “fully” in the set.",
                  ar: "<code>{x : μ(x) = 1}</code>: هضبة شبه المنحرف <code>[b, c]</code> أو قمة المثلث <code>b</code> — أي العناصر المنتمية «انتماءً تامًا».",
                },
              },
              {
                term: { fr: "Hauteur", en: "Height", ar: "الارتفاع" },
                def: {
                  fr: "<code>sup μ</code>. Les six formes sont normales (hauteur 1) ; un conséquent écrêté à la force <code>α</code> par l'inférence a une hauteur <code>α</code>.",
                  en: "<code>sup μ</code>. The six shapes are normal (height 1); a consequent clipped at strength <code>α</code> by inference has height <code>α</code>.",
                  ar: "<code>sup μ</code>. الأشكال الستة كلها طبيعية (ارتفاعها 1)، أما التالي الذي يقصّه الاستدلال عند القوة <code>α</code> فارتفاعه <code>α</code>.",
                },
              },
              {
                term: { fr: "α-coupe", en: "α-cut", ar: "مقطع α" },
                def: {
                  fr: "<code>{x : μ(x) ≥ α}</code> : un ensemble classique. L'implication de Mamdani (§ Mamdani) garde la forme d'un terme jusqu'à la hauteur <code>α</code> et l'aplatit au-delà.",
                  en: "<code>{x : μ(x) ≥ α}</code>: a classical set. Mamdani implication (§ Mamdani) keeps a term's shape up to height <code>α</code> and flattens it above.",
                  ar: "<code>{x : μ(x) ≥ α}</code>: مجموعة كلاسيكية. يحتفظ استلزام Mamdani (فقرة Mamdani) بشكل الحدّ حتى الارتفاع <code>α</code> ويسطّحه فوقه.",
                },
              },
            ],
          },
          {
            callout: {
              fr: "Un <code>singleton</code> n'est visible des défuzzifieurs que si <code>value</code> tombe exactement sur la grille d'échantillonnage (voir § Défuzzification). Pour une sortie Mamdani, préférez un triangle étroit : c'est ce que fait la variable <code>niveau</code> de la commande Scout, avec <code>niveau_k = triangle(k−1, k, k+1)</code>.",
              en: "A <code>singleton</code> is only visible to defuzzifiers if <code>value</code> falls exactly on the sampling grid (see § Defuzzification). For a Mamdani output, prefer a narrow triangle: this is what the <code>niveau</code> variable of the commande Scout does, with <code>niveau_k = triangle(k−1, k, k+1)</code>.",
              ar: "لا تراها دوال إزالة التضبيب الـ<code>singleton</code> إلا إذا وقعت <code>value</code> تمامًا على شبكة أخذ العيّنات (انظر فقرة إزالة التضبيب). لمخرَج من نوع Mamdani يُفضَّل مثلث ضيّق، وهذا ما يفعله المتغير <code>niveau</code> في نظام commande Scout حيث <code>niveau_k = triangle(k−1, k, k+1)</code>.",
            },
            kind: "warn",
          },
          {
            p: {
              fr: "<strong>Extensibilité.</strong> Ajouter une forme revient à écrire une sous-classe de <code>MembershipFunction</code> (méthodes <code>__call__</code> et <code>parameters</code>, attribut <code>kind</code>) et à l'inscrire dans <code>MEMBERSHIP_REGISTRY</code> (principe ouvert/fermé) : elle devient aussitôt utilisable depuis les bases TOML. Voir aussi " + P("architecture", "l'architecture") + ".",
              en: "<strong>Extensibility.</strong> Adding a shape means writing a subclass of <code>MembershipFunction</code> (<code>__call__</code> and <code>parameters</code> methods, <code>kind</code> attribute) and registering it in <code>MEMBERSHIP_REGISTRY</code> (open/closed principle): it is immediately usable from TOML knowledge bases. See also " + P("architecture", "the architecture") + ".",
              ar: "<strong>قابلية التوسيع.</strong> لإضافة شكل جديد يكفي كتابة صنف فرعي من <code>MembershipFunction</code> (الطريقتان <code>__call__</code> و<code>parameters</code> والسمة <code>kind</code>) وتسجيله في <code>MEMBERSHIP_REGISTRY</code> (مبدأ الانفتاح/الانغلاق)، فيصبح قابلًا للاستعمال فورًا في قواعد المعرفة بصيغة TOML. انظر أيضًا " + P("architecture", "البنية المعمارية") + ".",
            },
          },
        ],
      },

      /* ------------------------------------------------------------------ 3 */
      {
        id: "linguistic-variables",
        title: {
          fr: "Variables linguistiques et fuzzification",
          en: "Linguistic variables and fuzzification",
          ar: "المتغيرات اللغوية والتضبيب",
        },
        blocks: [
          {
            p: {
              fr: "Une <strong>variable linguistique</strong> (Zadeh, 1975) est un triplet <code>(nom, univers D, termes)</code> qui regroupe les prédicats flous que l'on peut énoncer sur une grandeur : <code>vitesse_max_kmh ∈ {lente, moyenne, rapide}</code>. Dans le code : " + S("variables.py", "LinguisticVariable") + "<code>(name, universe, terms, description, unit)</code>, dont l'univers est un " + S("universe.py", "Universe") + "<code>(lower, upper)</code>, l'intervalle fermé <code>[lower, upper]</code> (le domaine <code>D</code> du cours) avec ses méthodes " + S("universe.py", "Universe.clamp", "clamp") + ", " + S("universe.py", "Universe.grid", "grid") + " et " + S("universe.py", "Universe.midpoint", "midpoint") + ". La construction refuse un nom vide, une variable sans terme ou deux termes de même libellé.",
              en: "A <strong>linguistic variable</strong> (Zadeh, 1975) is a triple <code>(name, universe D, terms)</code> grouping the fuzzy predicates one can state about a quantity: <code>vitesse_max_kmh ∈ {lente, moyenne, rapide}</code>. In the code: " + S("variables.py", "LinguisticVariable") + "<code>(name, universe, terms, description, unit)</code>, whose universe is a " + S("universe.py", "Universe") + "<code>(lower, upper)</code>, the closed interval <code>[lower, upper]</code> (the course's domain <code>D</code>) with its " + S("universe.py", "Universe.clamp", "clamp") + ", " + S("universe.py", "Universe.grid", "grid") + " and " + S("universe.py", "Universe.midpoint", "midpoint") + " methods. Construction rejects an empty name, a variable without terms or two terms with the same label.",
              ar: "<strong>المتغير اللغوي</strong> (Zadeh، 1975) ثلاثية <code>(الاسم، مجال الخطاب D، الحدود)</code> تجمع المحمولات الضبابية التي يمكن قولها عن مقدار ما: <code>vitesse_max_kmh ∈ {lente, moyenne, rapide}</code>. في الشيفرة: " + S("variables.py", "LinguisticVariable") + "<code>(name, universe, terms, description, unit)</code>، ومجال خطابه " + S("universe.py", "Universe") + "<code>(lower, upper)</code> أي المجال المغلق <code>[lower, upper]</code> (الميدان <code>D</code> في المقرر) مع طرائقه " + S("universe.py", "Universe.clamp", "clamp") + " و" + S("universe.py", "Universe.grid", "grid") + " و" + S("universe.py", "Universe.midpoint", "midpoint") + ". ويرفض الإنشاء اسمًا فارغًا أو متغيرًا بلا حدود أو حدّين بالتسمية نفسها.",
            },
          },
          {
            code:
              "[[variables]]\n" +
              "name = \"vitesse_max_kmh\"\n" +
              "description = \"Vitesse de pointe\"\n" +
              "unit = \"km/h\"\n" +
              "universe = [25, 38]\n" +
              "[variables.terms]\n" +
              "lente = { kind = \"ramp_down\", params = [30, 32] }\n" +
              "moyenne = { kind = \"triangle\", params = [31, 33, 35] }\n" +
              "rapide = { kind = \"ramp_up\", params = [34, 35.5] }",
            lang: "toml",
            title: "src/fuzzyscout/knowledge/variables.toml",
          },
          { h3: { fr: "Fuzzification = interprétation", en: "Fuzzification = interpretation", ar: "التضبيب = التأويل" } },
          {
            p: {
              fr: "Le cours associe à chaque variable propositionnelle une interprétation <code>δ : P → {□, ■}</code> (p. 16). Ici, les propositions atomiques sont les énoncés <code>variable EST terme</code>, et mesurer une valeur <code>x</code> fixe leur vérité : <code>δ(variable EST t) = μ_t(x)</code>. " + S("variables.py", "LinguisticVariable.fuzzify") + "<code>(x)</code> renvoie le dictionnaire <code>{terme: degré}</code> ; le " + S("fuzzification.py", "Fuzzifier") + " le fait pour toutes les entrées d'un système et assemble l'" + S("formulas.py", "Interpretation") + " qu'utilisent ensuite les formules.",
              en: "The course assigns each propositional variable an interpretation <code>δ : P → {□, ■}</code> (p. 16). Here the atomic propositions are the statements <code>variable IS term</code>, and measuring a value <code>x</code> fixes their truth: <code>δ(variable IS t) = μ_t(x)</code>. " + S("variables.py", "LinguisticVariable.fuzzify") + "<code>(x)</code> returns the dictionary <code>{term: degree}</code>; the " + S("fuzzification.py", "Fuzzifier") + " does it for every input of a system and assembles the " + S("formulas.py", "Interpretation") + " then used by the formulas.",
              ar: "يُسند المقرر إلى كل متغير قضوي تأويلًا <code>δ : P → {□, ■}</code> (ص. 16). أما هنا فالقضايا الذرية هي العبارات <code>variable EST terme</code>، وقياس قيمة <code>x</code> يحدّد صدقها: <code>δ(variable EST t) = μ_t(x)</code>. تُعيد " + S("variables.py", "LinguisticVariable.fuzzify") + "<code>(x)</code> القاموس <code>{الحدّ: الدرجة}</code>، ويفعل " + S("fuzzification.py", "Fuzzifier") + " ذلك لكل مداخل النظام ثم يجمع " + S("formulas.py", "Interpretation") + " التي تستعملها الصيغ بعد ذلك.",
            },
          },
          {
            code:
              "x = 34.6 km/h\n\n" +
              "δ(vitesse_max_kmh EST lente)   = ramp_down(30, 32)(34.6)    = 0\n" +
              "δ(vitesse_max_kmh EST moyenne) = triangle(31, 33, 35)(34.6) = (35 − 34.6) / 2   = 0.2\n" +
              "δ(vitesse_max_kmh EST rapide)  = ramp_up(34, 35.5)(34.6)    = (34.6 − 34) / 1.5 = 0.4",
            lang: "text",
          },
          {
            p: {
              fr: "Les degrés ne somment pas forcément à 1 (ici 0,6) : les termes d'une variable ne forment pas nécessairement une partition, et le moteur ne l'exige pas.",
              en: "The degrees do not necessarily add up to 1 (0.6 here): a variable's terms need not form a partition, and the engine does not require it.",
              ar: "لا يساوي مجموع الدرجات 1 بالضرورة (0,6 هنا): فحدود المتغير لا تشكّل بالضرورة تجزئة، ولا يشترط المحرك ذلك.",
            },
          },
          {
            p: {
              fr: "<strong>À vous :</strong> choisissez une vraie variable de la base de connaissances (<code>vitesse_max_kmh</code>, <code>age</code>, <code>temps_30m_s</code>…) et déplacez la valeur : le widget affiche le degré de chaque terme, c'est-à-dire l'interprétation <code>δ</code> restreinte à cette variable. Placez-vous dans une zone de recouvrement pour voir deux termes vrais à la fois.",
              en: "<strong>Your turn:</strong> pick a real variable from the knowledge base (<code>vitesse_max_kmh</code>, <code>age</code>, <code>temps_30m_s</code>…) and move the value: the widget shows the degree of every term, i.e. the interpretation <code>δ</code> restricted to that variable. Stop in an overlap zone to see two terms true at the same time.",
              ar: "<strong>جرّب بنفسك:</strong> اختر متغيرًا حقيقيًا من قاعدة المعرفة (<code>vitesse_max_kmh</code> أو <code>age</code> أو <code>temps_30m_s</code>…) وحرّك القيمة: يعرض العنصر درجة كل حدّ، أي التأويل <code>δ</code> مقصورًا على هذا المتغير. توقّف في منطقة تداخل لترى حدّين صادقين في آن واحد.",
            },
          },
          { widget: "linguistic-variable" },
          { h3: { fr: "Quelques variables réelles", en: "A few real variables", ar: "بعض المتغيرات الحقيقية" } },
          {
            table: {
              head: [
                { fr: "Variable", en: "Variable", ar: "المتغير" },
                { fr: "Univers", en: "Universe", ar: "مجال الخطاب" },
                { fr: "Termes (<code>kind(params)</code>)", en: "Terms (<code>kind(params)</code>)", ar: "الحدود (<code>kind(params)</code>)" },
              ],
              rows: [
                ["<code>age</code>", "<code>[16, 40]</code> ans / years", "<code>jeune</code> ramp_down(22, 25) · <code>prime</code> triangle(23, 28, 32) · <code>veteran</code> ramp_up(30, 33)"],
                ["<code>temps_30m_s</code>", "<code>[3.5, 5.5]</code> s", "<code>court</code> ramp_down(4.0, 4.2) · <code>moyen</code> triangle(4.1, 4.3, 4.5) · <code>long</code> ramp_up(4.4, 4.6)"],
                ["<code>vitesse</code>", "<code>[0, 100]</code>", "<code>faible</code> trapezoid(0, 0, 20, 45) · <code>moyenne</code> triangle(25, 50, 75) · <code>fort</code> trapezoid(55, 80, 100, 100)"],
                ["<code>aptitude</code>", "<code>[0, 100]</code>", "<code>faible</code> trapezoid(0, 0, 25, 45) · <code>moyenne</code> triangle(30, 50, 70) · <code>bonne</code> triangle(55, 70, 85) · <code>excellente</code> trapezoid(72, 88, 100, 100)"],
                ["<code>niveau</code>", "<code>[0, 7]</code>", "<code>niveau_1</code> … <code>niveau_6</code> = triangle(k−1, k, k+1)"],
              ],
            },
          },
          { h3: { fr: "Cas limites", en: "Edge cases", ar: "الحالات الحدّية" } },
          {
            list: [
              {
                fr: "<strong>Valeur hors univers</strong> : ramenée à la borne par <code>Universe.clamp</code>, avec un avertissement conservé dans le résultat, par exemple <code>'vitesse_max_kmh' = 40 hors de l'univers [25, 38] : ramené à 38.</code>",
                en: "<strong>Out-of-universe value</strong>: saturated at the bound by <code>Universe.clamp</code>, with a warning kept in the result, e.g. <code>'vitesse_max_kmh' = 40 hors de l'univers [25, 38] : ramené à 38.</code>",
                ar: "<strong>قيمة خارج مجال الخطاب</strong>: تُعاد إلى الحدّ بواسطة <code>Universe.clamp</code> مع تحذير يُحفظ في النتيجة، مثل <code>'vitesse_max_kmh' = 40 hors de l'univers [25, 38] : ramené à 38.</code>",
              },
              {
                fr: "<strong>Entrée manquante, non numérique, NaN ou infinie</strong> : " + S("exceptions.py", "EvaluationError") + " — le système refuse de deviner.",
                en: "<strong>Missing, non-numeric, NaN or infinite input</strong>: " + S("exceptions.py", "EvaluationError") + " — the system refuses to guess.",
                ar: "<strong>مُدخل مفقود أو غير عددي أو NaN أو لانهائي</strong>: " + S("exceptions.py", "EvaluationError") + " — يرفض النظام التخمين.",
              },
              {
                fr: "<strong>Clés en trop</strong> : ignorées (un même dictionnaire de statistiques sert à plusieurs systèmes).",
                en: "<strong>Extra keys</strong>: ignored (the same statistics dictionary feeds several systems).",
                ar: "<strong>مفاتيح زائدة</strong>: تُتجاهَل (فالقاموس نفسه من الإحصاءات يغذّي عدة أنظمة).",
              },
            ],
          },
          {
            callout: {
              fr: "Les variables sont déclarées une seule fois dans la bibliothèque partagée " + X(VARS) + " (tables <code>[[variables]]</code>) puis référencées par les systèmes avec <code>ref = \"vitesse_max_kmh\"</code> (DRY). Le détail de toutes les variables est sur la page " + P("knowledge", "Base de connaissances") + ".",
              en: "Variables are declared once in the shared library " + X(VARS) + " (<code>[[variables]]</code> tables) and referenced by systems with <code>ref = \"vitesse_max_kmh\"</code> (DRY). Every variable is detailed on the " + P("knowledge", "Knowledge base") + " page.",
              ar: "تُعرَّف المتغيرات مرة واحدة في المكتبة المشتركة " + X(VARS) + " (جداول <code>[[variables]]</code>) ثم تُستدعى في الأنظمة بـ <code>ref = \"vitesse_max_kmh\"</code> (مبدأ DRY). تجد تفاصيل كل المتغيرات في صفحة " + P("knowledge", "قاعدة المعرفة") + ".",
            },
            kind: "info",
          },
        ],
      },

      /* ------------------------------------------------------------------ 4 */
      {
        id: "observations",
        title: {
          fr: "Observations imprécises : valeur, intervalle, catégorie, degrés",
          en: "Imprecise observations: value, interval, category, degrees",
          ar: "الملاحظات غير الدقيقة: قيمة، مجال، فئة، درجات",
        },
        blocks: [
          {
            p: {
              fr: "Une mesure n'est pas toujours un nombre. Un recruteur peut connaître un temps de sprint exactement (<code>4.12</code>), seulement dans une fourchette (<code>[4.0 ; 4.3]</code>) ou seulement comme un jugement (<code>court</code>). Le module " + F("observations.py") + " définit le type " + S("observations.py", "Observation") + " <code>= float | Interval | Category | Degrees</code>, et le " + S("fuzzification.py", "Fuzzifier") + " sait fuzzifier chacune de ces formes. C'est la base de la fonctionnalité « commande Scout » (voir " + P("apps", "les applications") + " et " + P("usage", "l'utilisation") + ").",
              en: "A measurement is not always a number. A scout may know a sprint time exactly (<code>4.12</code>), only within a range (<code>[4.0 ; 4.3]</code>) or only as a judgement (<code>court</code>). The " + F("observations.py") + " module defines the type " + S("observations.py", "Observation") + " <code>= float | Interval | Category | Degrees</code>, and the " + S("fuzzification.py", "Fuzzifier") + " can fuzzify each of these forms. This is the foundation of the “commande Scout” feature (see " + P("apps", "the applications") + " and " + P("usage", "usage") + ").",
              ar: "لا يكون القياس دائمًا عددًا. فقد يعرف المستكشف زمن العدو بدقة (<code>4.12</code>)، أو ضمن مجال فقط (<code>[4.0 ; 4.3]</code>)، أو كحكم تقديري فحسب (<code>court</code>). يعرّف الملف " + F("observations.py") + " النوع " + S("observations.py", "Observation") + " <code>= float | Interval | Category | Degrees</code>، ويستطيع " + S("fuzzification.py", "Fuzzifier") + " تضبيب كل شكل من هذه الأشكال. وهذا أساس ميزة «commande Scout» (انظر " + P("apps", "التطبيقات") + " و" + P("usage", "الاستعمال") + ").",
            },
          },
          {
            table: {
              head: [
                { fr: "Forme", en: "Form", ar: "الشكل" },
                { fr: "Classe", en: "Class", ar: "الصنف" },
                { fr: "Écritures acceptées", en: "Accepted spellings", ar: "الكتابات المقبولة" },
                { fr: "Degré du terme <code>T</code>", en: "Degree of term <code>T</code>", ar: "درجة الحدّ <code>T</code>" },
              ],
              rows: [
                [
                  { fr: "Valeur précise", en: "Precise value", ar: "قيمة دقيقة" },
                  "<code>float</code>",
                  "<code>34.5</code>, <code>\"34,5\"</code>",
                  { fr: "<code>μ_T(x)</code> (après ramenée dans l'univers)", en: "<code>μ_T(x)</code> (after clamping to the universe)", ar: "<code>μ_T(x)</code> (بعد الإرجاع إلى مجال الخطاب)" },
                ],
                [
                  { fr: "Intervalle", en: "Interval", ar: "مجال" },
                  S("observations.py", "Interval"),
                  "<code>\"30..33\"</code>, <code>\"[30 ; 33]\"</code>, <code>[30, 33]</code>, <code>{\"min\": 30, \"max\": 33}</code>",
                  "<code>Π(T) = sup { μ_T(x) : x ∈ [a, b] }</code>",
                ],
                [
                  { fr: "Catégorie", en: "Category", ar: "فئة" },
                  S("observations.py", "Category"),
                  "<code>\"moyenne\"</code>, <code>\"court\"</code>",
                  { fr: "<code>1</code> pour le terme nommé, <code>0</code> pour les autres", en: "<code>1</code> for the named term, <code>0</code> for the others", ar: "<code>1</code> للحدّ المذكور و<code>0</code> للبقية" },
                ],
                [
                  { fr: "Degrés explicites", en: "Explicit degrees", ar: "درجات صريحة" },
                  S("observations.py", "Degrees"),
                  "<code>{\"fort\": 0.7, \"moyenne\": 0.3}</code>",
                  { fr: "le degré donné ; <code>0</code> pour un terme omis", en: "the given degree; <code>0</code> for an omitted term", ar: "الدرجة المعطاة، و<code>0</code> للحدّ غير المذكور" },
                ],
              ],
            },
          },
          { h3: { fr: "Intervalle : la théorie des possibilités", en: "Interval: possibility theory", ar: "المجال: نظرية الإمكان" } },
          {
            p: {
              fr: "Si l'on sait seulement que la valeur est dans <code>[a, b]</code>, le degré d'un terme <code>T</code> est sa <strong>possibilité</strong> (Zadeh, 1978) : le meilleur degré atteignable dans l'intervalle. C'est une lecture optimiste — « est-il possible que la valeur soit <code>T</code> ? » — et une valeur précise en est le cas particulier <code>a = b</code>.",
              en: "If we only know that the value lies in <code>[a, b]</code>, the degree of a term <code>T</code> is its <strong>possibility</strong> (Zadeh, 1978): the best degree reachable inside the interval. It is an optimistic reading — “is it possible that the value is <code>T</code>?” — and a precise value is the special case <code>a = b</code>.",
              ar: "إذا لم نعرف إلا أن القيمة تقع في <code>[a, b]</code>، فإن درجة الحدّ <code>T</code> هي <strong>إمكانه</strong> (Zadeh، 1978): أفضل درجة يمكن بلوغها داخل المجال. إنها قراءة متفائلة — «هل يمكن أن تكون القيمة <code>T</code>؟» — والقيمة الدقيقة حالة خاصة منها حين <code>a = b</code>.",
            },
          },
          {
            code:
              "Π(T) = sup { μ_T(x) : x ∈ [a, b] }\n\n" +
              "a = b                    ⟹  Π(T) = μ_T(a)\n" +
              "[a, b] ⊆ [a′, b′]        ⟹  Π_[a,b](T) ≤ Π_[a′,b′](T)",
            lang: "text",
          },
          {
            p: {
              fr: "La seconde ligne dit que <strong>savoir moins ne rend jamais un terme moins possible</strong> : élargir l'intervalle ne peut qu'augmenter (ou laisser égaux) les degrés. L'implémentation " + S("fuzzification.py", "_possibility") + " évalue <code>μ</code> aux deux bornes, en chaque paramètre de la forme situé dans l'intervalle et en " + S("fuzzification.py", "INTERVAL_SAMPLES") + " = 101 points réguliers. Les paramètres étant les points de cassure des formes linéaires par morceaux (et le mode de la gaussienne ou la valeur du singleton), le supremum est exact pour les six formes.",
              en: "The second line says that <strong>knowing less never makes a term less possible</strong>: widening the interval can only raise (or keep) the degrees. The implementation " + S("fuzzification.py", "_possibility") + " evaluates <code>μ</code> at both bounds, at every shape parameter lying inside the interval and at " + S("fuzzification.py", "INTERVAL_SAMPLES") + " = 101 regular points. Since the parameters are the breakpoints of the piecewise-linear shapes (and the mode of the Gaussian or the singleton's value), the supremum is exact for all six shapes.",
              ar: "يقول السطر الثاني إن <strong>معرفة أقل لا تجعل حدًّا أقلّ إمكانًا أبدًا</strong>: فتوسيع المجال لا يمكنه إلا أن يرفع الدرجات أو يُبقيها كما هي. تحسب الدالة " + S("fuzzification.py", "_possibility") + " قيمة <code>μ</code> عند الطرفين، وعند كل معامل من معاملات الشكل يقع داخل المجال، وعند " + S("fuzzification.py", "INTERVAL_SAMPLES") + " = 101 نقطة منتظمة. ولأن المعاملات هي نقاط الانكسار في الأشكال الخطية المجزّأة (ومنوال الغاوسية أو قيمة المفردة)، فإن الحدّ الأعلى يُحسب بدقة للأشكال الستة.",
            },
          },
          {
            code:
              "vitesse_max_kmh ∈ [33.5 ; 35]\n\n" +
              "Π(lente)   = 0\n" +
              "Π(moyenne) = μ_moyenne(33.5) = (35 − 33.5) / 2   = 0.75\n" +
              "Π(rapide)  = μ_rapide(35)    = (35 − 34) / 1.5   ≈ 0.67\n\n" +
              "Σ = 1.42 > 1   →  possibility, not probability",
            lang: "text",
          },
          {
            p: {
              fr: "Un intervalle débordant de l'univers est lui aussi ramené dans l'univers, avec un avertissement. Une <strong>catégorie</strong> inconnue de la variable lève <code>EvaluationError</code> en listant les catégories possibles ; des <strong>degrés</strong> hors de <code>[0, 1]</code> (NaN compris) ou portant sur un terme inconnu sont refusés de la même façon. Les degrés explicites sont aussi la forme sous laquelle un pipeline en chaînage flou transmet une conclusion d'une étape à la suivante (§ Pipelines).",
              en: "An interval overflowing the universe is clamped into it too, with a warning. A <strong>category</strong> unknown to the variable raises <code>EvaluationError</code> listing the possible categories; <strong>degrees</strong> outside <code>[0, 1]</code> (NaN included) or about an unknown term are rejected the same way. Explicit degrees are also the form in which a fuzzy-chaining pipeline hands a conclusion from one stage to the next (§ Pipelines).",
              ar: "يُعاد كذلك المجال الذي يتجاوز مجال الخطاب إلى داخله مع تحذير. أما <strong>الفئة</strong> المجهولة لدى المتغير فترفع <code>EvaluationError</code> مع سرد الفئات الممكنة، وتُرفض بالطريقة نفسها <strong>الدرجات</strong> الواقعة خارج <code>[0, 1]</code> (بما فيها NaN) أو المتعلقة بحدّ مجهول. والدرجات الصريحة هي أيضًا الشكل الذي ينقل به خطّ المعالجة ذو التسلسل الضبابي استنتاجَ مرحلة إلى المرحلة التالية (فقرة خطوط المعالجة).",
            },
          },
          { h3: { fr: "Lire une observation", en: "Reading an observation", ar: "قراءة ملاحظة" } },
          {
            p: {
              fr: S("observations.py", "parse_observation") + " lit une observation depuis des données faiblement typées (cellule CSV, valeur JSON, argument <code>--obs NOM=OBSERVATION</code> de <code>fuzzyscout level</code>) : un nombre (virgule décimale acceptée), un intervalle <code>a..b</code> ou <code>[a ; b]</code>, une paire <code>[a, b]</code>, un objet <code>{\"min\", \"max\"}</code>, tout autre objet devient des <code>Degrees</code>, et un texte commençant par une lettre ou <code>_</code> devient une <code>Category</code>. Les valeurs non finies (<code>nan</code>, <code>inf</code>…) sont refusées. Extrait du jeu de données réel :",
              en: S("observations.py", "parse_observation") + " reads an observation from loosely typed data (CSV cell, JSON value, <code>--obs NAME=OBSERVATION</code> argument of <code>fuzzyscout level</code>): a number (decimal comma accepted), an interval <code>a..b</code> or <code>[a ; b]</code>, a pair <code>[a, b]</code>, an object <code>{\"min\", \"max\"}</code>; any other object becomes <code>Degrees</code>, and a text starting with a letter or <code>_</code> becomes a <code>Category</code>. Non-finite values (<code>nan</code>, <code>inf</code>…) are rejected. Excerpt from the real dataset:",
              ar: "تقرأ " + S("observations.py", "parse_observation") + " ملاحظةً من بيانات ضعيفة التنميط (خلية CSV أو قيمة JSON أو الوسيط <code>--obs NOM=OBSERVATION</code> للأمر <code>fuzzyscout level</code>): عددًا (تُقبل الفاصلة العشرية)، أو مجالًا <code>a..b</code> أو <code>[a ; b]</code>، أو زوجًا <code>[a, b]</code>، أو كائنًا <code>{\"min\", \"max\"}</code>؛ وأي كائن آخر يصبح <code>Degrees</code>، والنص الذي يبدأ بحرف أو بـ <code>_</code> يصبح <code>Category</code>. وتُرفض القيم غير المنتهية (<code>nan</code> و<code>inf</code>…). مقتطف من مجموعة البيانات الحقيقية:",
            },
          },
          {
            code:
              "id,nom,poste,vitesse_max_kmh,temps_30m_s,sprints_p90,vitesse_changement_ms2,distance_deplacement_m,temps_reaction_s,tacles_p90,tacles_reussis_pct,fautes_p90\n" +
              "P001,Jonas Tazi,gardien,30.8,4.31,7,2.1,7.4,0.30,0.16..0.96,eleve,0.5..1.1\n" +
              "P002,Ayoub Haddad,gardien,29.8..31.4,4.48,4,3.1,8.2,0.25,0.39,82,0.6\n" +
              "P003,Driss Ouazzani,gardien,31.2,long,3,3.1,9.3,0.24,0.50,61,1.7\n" +
              "P004,Younes Kone,gardien,30.5,4.46,3,3.7,9.2,moyen,0.15,52,2.4",
            lang: "text",
            title: "src/fuzzyscout/data/observations_commande.csv",
          },
          {
            p: {
              fr: "P001 a un volume de tacles connu à <code>0.16..0.96</code> près et un taux de réussite jugé <code>eleve</code> ; P003 a un temps sur 30 m simplement jugé <code>long</code>. Le résultat de la fuzzification, " + S("fuzzification.py", "FuzzificationResult") + ", garde l'interprétation, les seules valeurs précises effectivement utilisées (après ramenée dans l'univers), les avertissements et chaque observation telle qu'elle a été utilisée (recopiée dans <code>EvaluationResult.observations</code>).",
              en: "P001 has a tackle volume known only within <code>0.16..0.96</code> and a success rate judged <code>eleve</code>; P003 has a 30 m time simply judged <code>long</code>. The fuzzification result, " + S("fuzzification.py", "FuzzificationResult") + ", keeps the interpretation, only the precise values actually used (after clamping), the warnings and every observation as it was used (copied into <code>EvaluationResult.observations</code>).",
              ar: "حجم تدخّلات اللاعب P001 معروف فقط ضمن <code>0.16..0.96</code> ونسبة نجاحها مقدَّرة بـ <code>eleve</code>، أما زمن P003 على 30 م فمقدَّر ببساطة بـ <code>long</code>. وتحتفظ نتيجة التضبيب " + S("fuzzification.py", "FuzzificationResult") + " بالتأويل، وبالقيم الدقيقة المستعملة فعلًا فقط (بعد الإرجاع إلى مجال الخطاب)، وبالتحذيرات، وبكل ملاحظة كما استُعملت (تُنسخ في <code>EvaluationResult.observations</code>).",
            },
          },
          {
            p: {
              fr: "<strong>À vous :</strong> passez d'une forme d'observation à l'autre — valeur, intervalle, catégorie, degrés — et comparez les degrés obtenus pour chaque terme. Élargissez un intervalle : les possibilités ne font que monter, et plusieurs termes deviennent vrais à la fois, ce qui déclenchera les règles de chacun.",
              en: "<strong>Your turn:</strong> switch between the observation forms — value, interval, category, degrees — and compare the resulting degree of each term. Widen an interval: possibilities only go up, and several terms become true at once, which will fire the rules of each of them.",
              ar: "<strong>جرّب بنفسك:</strong> انتقل بين أشكال الملاحظة — قيمة، مجال، فئة، درجات — وقارن الدرجات الناتجة لكل حدّ. وسّع مجالًا: لا تزداد الإمكانات إلا ارتفاعًا، وتصبح عدة حدود صادقة في آن واحد، مما سيُفعّل قواعد كل منها.",
            },
          },
          { widget: "observations" },
        ],
      },

      /* ------------------------------------------------------------------ 5 */
      {
        id: "connectives",
        title: {
          fr: "Connecteurs : des tables de vérité aux normes triangulaires",
          en: "Connectives: from truth tables to triangular norms",
          ar: "الروابط: من جداول الحقيقة إلى النظائم المثلثية",
        },
        blocks: [
          {
            p: {
              fr: "Le cours associe à chaque connecteur un opérateur sur <code>{□, ■}</code>, défini par sa table de vérité (p. 14-15). En logique floue, on associe à <code>∧</code>, <code>∨</code> et <code>¬</code> des fonctions sur <code>[0, 1]</code> soumises à des axiomes qui garantissent un comportement « raisonnable » :",
              en: "The course associates each connective with an operator on <code>{□, ■}</code>, defined by its truth table (pp. 14-15). In fuzzy logic, <code>∧</code>, <code>∨</code> and <code>¬</code> are associated with functions on <code>[0, 1]</code> subject to axioms that guarantee a “reasonable” behaviour:",
              ar: "يُسند المقرر إلى كل رابط عاملًا على <code>{□, ■}</code> يعرّفه جدول حقيقته (ص. 14-15). أما في المنطق الضبابي فتُسند إلى <code>∧</code> و<code>∨</code> و<code>¬</code> دوالّ على <code>[0, 1]</code> تخضع لمسلّمات تضمن سلوكًا «معقولًا»:",
            },
          },
          {
            list: [
              {
                fr: "<strong>t-norme</strong> <code>T</code> (pour <code>∧</code>) : <code>[0,1]² → [0,1]</code>, commutative, associative, croissante en chaque argument, d'élément neutre 1 : <code>T(a, 1) = a</code>.",
                en: "<strong>t-norm</strong> <code>T</code> (for <code>∧</code>): <code>[0,1]² → [0,1]</code>, commutative, associative, increasing in each argument, with neutral element 1: <code>T(a, 1) = a</code>.",
                ar: "<strong>النظيم المثلثي</strong> (<code>t-norm</code>) <code>T</code> (للرابط <code>∧</code>): <code>[0,1]² → [0,1]</code>، تبديلي وتجميعي ومتزايد في كل وسيط، وعنصره المحايد 1: <code>T(a, 1) = a</code>.",
              },
              {
                fr: "<strong>t-conorme</strong> <code>S</code> (pour <code>∨</code>) : mêmes propriétés, d'élément neutre 0 : <code>S(a, 0) = a</code>.",
                en: "<strong>t-conorm</strong> <code>S</code> (for <code>∨</code>): same properties, with neutral element 0: <code>S(a, 0) = a</code>.",
                ar: "<strong>النظيم المثلثي المرافق</strong> (<code>t-conorm</code>) <code>S</code> (للرابط <code>∨</code>): الخصائص نفسها، وعنصره المحايد 0: <code>S(a, 0) = a</code>.",
              },
              {
                fr: "<strong>complément</strong> <code>N</code> (pour <code>¬</code>) : <code>N(0) = 1</code>, <code>N(1) = 0</code>, décroissant. Le moteur utilise le complément standard <code>N(a) = 1 − a</code> (" + S("operators.py", "StandardComplement") + "), qui est involutif.",
                en: "<strong>complement</strong> <code>N</code> (for <code>¬</code>): <code>N(0) = 1</code>, <code>N(1) = 0</code>, decreasing. The engine uses the standard complement <code>N(a) = 1 − a</code> (" + S("operators.py", "StandardComplement") + "), which is involutive.",
                ar: "<strong>المتمِّم</strong> <code>N</code> (للرابط <code>¬</code>): <code>N(0) = 1</code> و<code>N(1) = 0</code> ومتناقص. يستعمل المحرك المتمِّم المعياري <code>N(a) = 1 − a</code> (" + S("operators.py", "StandardComplement") + ")، وهو التفافي.",
              },
            ],
          },
          {
            p: {
              fr: "Dans " + F("operators.py") + ", ces rôles sont des protocoles (" + S("operators.py", "BinaryOperator") + ", " + S("operators.py", "UnaryOperator") + ") et le triplet " + S("operators.py", "FuzzyOperators") + "<code>(conjunction, disjunction, negation, name)</code> sert à évaluer les formules. Une base TOML choisit sa famille avec <code>operators = \"zadeh\" | \"probabilistic\" | \"lukasiewicz\"</code> dans <code>[system]</code> (défaut : <code>zadeh</code>, utilisé par toutes les bases livrées) ; le nom est résolu par " + S("operators.py", "operators_from_name") + ".",
              en: "In " + F("operators.py") + ", these roles are protocols (" + S("operators.py", "BinaryOperator") + ", " + S("operators.py", "UnaryOperator") + ") and the triple " + S("operators.py", "FuzzyOperators") + "<code>(conjunction, disjunction, negation, name)</code> is used to evaluate formulas. A TOML base chooses its family with <code>operators = \"zadeh\" | \"probabilistic\" | \"lukasiewicz\"</code> in <code>[system]</code> (default: <code>zadeh</code>, used by every shipped base); the name is resolved by " + S("operators.py", "operators_from_name") + ".",
              ar: "في " + F("operators.py") + " تُمثَّل هذه الأدوار ببروتوكولات (" + S("operators.py", "BinaryOperator") + " و" + S("operators.py", "UnaryOperator") + ")، ويُستعمل الثلاثي " + S("operators.py", "FuzzyOperators") + "<code>(conjunction, disjunction, negation, name)</code> لتقييم الصيغ. تختار قاعدة TOML عائلتها بـ <code>operators = \"zadeh\" | \"probabilistic\" | \"lukasiewicz\"</code> في <code>[system]</code> (الافتراضي <code>zadeh</code>، وتستعمله كل القواعد المرفقة)، ويُحلَّل الاسم بواسطة " + S("operators.py", "operators_from_name") + ".",
            },
          },
          { h3: { fr: "Les trois familles", en: "The three families", ar: "العائلات الثلاث" } },
          {
            table: {
              head: [
                { fr: "Famille", en: "Family", ar: "العائلة" },
                "<code>operators</code>",
                "<code>a ∧ b</code>",
                "<code>a ∨ b</code>",
                "<code>¬a</code>",
                { fr: "Classes", en: "Classes", ar: "الأصناف" },
              ],
              rows: [
                [
                  { fr: "Zadeh (défaut)", en: "Zadeh (default)", ar: "Zadeh (افتراضية)" },
                  "<code>zadeh</code>",
                  "<code>min(a, b)</code>",
                  "<code>max(a, b)</code>",
                  "<code>1 − a</code>",
                  S("operators.py", "ZADEH") + " : " + S("operators.py", "MinimumTNorm") + ", " + S("operators.py", "MaximumSNorm"),
                ],
                [
                  { fr: "Probabiliste", en: "Probabilistic", ar: "احتمالية" },
                  "<code>probabilistic</code>",
                  "<code>a · b</code>",
                  "<code>a + b − a·b</code>",
                  "<code>1 − a</code>",
                  S("operators.py", "PROBABILISTIC") + " : " + S("operators.py", "ProductTNorm") + ", " + S("operators.py", "ProbabilisticSumSNorm"),
                ],
                [
                  "Łukasiewicz",
                  "<code>lukasiewicz</code>",
                  "<code>max(0, a + b − 1)</code>",
                  "<code>min(1, a + b)</code>",
                  "<code>1 − a</code>",
                  S("operators.py", "LUKASIEWICZ") + " : " + S("operators.py", "LukasiewiczTNorm") + ", " + S("operators.py", "BoundedSumSNorm"),
                ],
              ],
            },
          },
          {
            p: {
              fr: "Pour tous <code>a, b</code> : <code>max(0, a + b − 1) ≤ a·b ≤ min(a, b)</code> et <code>max(a, b) ≤ a + b − a·b ≤ min(1, a + b)</code>. <code>min</code> est la plus grande t-norme et <code>max</code> la plus petite t-conorme : Zadeh est la famille la plus indulgente pour <code>ET</code>, Łukasiewicz la plus sévère. Sur une règle à trois atomes de degrés 0,4 / 0,75 / 0,33, on obtient 0,33 (Zadeh), 0,1 (probabiliste) et 0 (Łukasiewicz, car <code>0.4 + 0.75 + 0.33 − 2 &lt; 0</code>).",
              en: "For all <code>a, b</code>: <code>max(0, a + b − 1) ≤ a·b ≤ min(a, b)</code> and <code>max(a, b) ≤ a + b − a·b ≤ min(1, a + b)</code>. <code>min</code> is the largest t-norm and <code>max</code> the smallest t-conorm: Zadeh is the most lenient family for <code>AND</code>, Łukasiewicz the strictest. On a three-atom rule with degrees 0.4 / 0.75 / 0.33 you get 0.33 (Zadeh), 0.1 (probabilistic) and 0 (Łukasiewicz, since <code>0.4 + 0.75 + 0.33 − 2 &lt; 0</code>).",
              ar: "لكل <code>a, b</code>: <code>max(0, a + b − 1) ≤ a·b ≤ min(a, b)</code> و<code>max(a, b) ≤ a + b − a·b ≤ min(1, a + b)</code>. فـ <code>min</code> أكبر نظيم مثلثي و<code>max</code> أصغر نظيم مرافق: عائلة Zadeh هي الأكثر تساهلًا مع <code>ET</code>، وعائلة Łukasiewicz الأشد صرامة. في قاعدة من ثلاث ذرّات درجاتها 0,4 / 0,75 / 0,33 نحصل على 0,33 (Zadeh) و0,1 (الاحتمالية) و0 (Łukasiewicz، لأن <code>0.4 + 0.75 + 0.33 − 2 &lt; 0</code>).",
            },
          },
          { h3: { fr: "Une extension conservative", en: "A conservative extension", ar: "امتداد محافظ" } },
          {
            p: {
              fr: "Restreintes à <code>{0, 1}</code>, les trois familles redonnent <strong>exactement</strong> les tables de vérité du cours. Tout ce que l'on prouvait en logique classique reste vrai dès que les degrés sont nets : la logique floue ne contredit pas le cours, elle le prolonge. C'est vérifié par " + SP(TOPS, "test_restricted_to_binary_values_every_family_matches_the_classical_tables", "test_restricted_to_binary_values_…") + ".",
              en: "Restricted to <code>{0, 1}</code>, the three families give back <strong>exactly</strong> the course's truth tables. Everything provable in classical logic stays true as soon as degrees are crisp: fuzzy logic does not contradict the course, it extends it. This is checked by " + SP(TOPS, "test_restricted_to_binary_values_every_family_matches_the_classical_tables", "test_restricted_to_binary_values_…") + ".",
              ar: "إذا قُصرت العائلات الثلاث على <code>{0, 1}</code> أعادت <strong>بالضبط</strong> جداول الحقيقة الواردة في المقرر. فكل ما يُبرهَن في المنطق الكلاسيكي يبقى صحيحًا متى كانت الدرجات صريحة: المنطق الضبابي لا يناقض المقرر بل يمدّده. ويتحقق من ذلك الاختبار " + SP(TOPS, "test_restricted_to_binary_values_every_family_matches_the_classical_tables", "test_restricted_to_binary_values_…") + ".",
            },
          },
          {
            table: {
              head: ["<code>a</code>", "<code>b</code>", "<code>a ∧ b</code>", "<code>a ∨ b</code>", "<code>¬a</code>"],
              rows: [
                ["0", "0", "0", "0", "1"],
                ["0", "1", "0", "1", "1"],
                ["1", "0", "0", "1", "0"],
                ["1", "1", "1", "1", "0"],
              ],
            },
          },
          { h3: { fr: "Ce qui est conservé, ce qui est perdu", en: "What is kept, what is lost", ar: "ما يُحفظ وما يُفقد" } },
          {
            table: {
              head: [
                { fr: "Propriété (cours p. 22-25)", en: "Property (course pp. 22-25)", ar: "الخاصية (المقرر ص. 22-25)" },
                "Zadeh",
                { fr: "Probabiliste", en: "Probabilistic", ar: "الاحتمالية" },
                "Łukasiewicz",
              ],
              rows: [
                [{ fr: "Tables de vérité sur <code>{0, 1}</code>", en: "Truth tables on <code>{0, 1}</code>", ar: "جداول الحقيقة على <code>{0, 1}</code>" }, "✓", "✓", "✓"],
                [{ fr: "Commutativité, associativité", en: "Commutativity, associativity", ar: "التبديل والتجميع" }, "✓", "✓", "✓"],
                [{ fr: "Éléments neutres <code>F ∧ ■ ↔ F</code>, <code>F ∨ □ ↔ F</code>", en: "Neutral elements <code>F ∧ ■ ↔ F</code>, <code>F ∨ □ ↔ F</code>", ar: "العناصر المحايدة <code>F ∧ ■ ↔ F</code> و<code>F ∨ □ ↔ F</code>" }, "✓", "✓", "✓"],
                [{ fr: "Éléments absorbants <code>F ∧ □ ↔ □</code>, <code>F ∨ ■ ↔ ■</code>", en: "Absorbing elements <code>F ∧ □ ↔ □</code>, <code>F ∨ ■ ↔ ■</code>", ar: "العناصر الماصّة <code>F ∧ □ ↔ □</code> و<code>F ∨ ■ ↔ ■</code>" }, "✓", "✓", "✓"],
                [{ fr: "Double négation <code>¬¬F ↔ F</code>", en: "Double negation <code>¬¬F ↔ F</code>", ar: "النفي المزدوج <code>¬¬F ↔ F</code>" }, "✓", "✓", "✓"],
                [{ fr: "De Morgan <code>¬(F ∨ G) ↔ ¬F ∧ ¬G</code>", en: "De Morgan <code>¬(F ∨ G) ↔ ¬F ∧ ¬G</code>", ar: "قانونا De Morgan <code>¬(F ∨ G) ↔ ¬F ∧ ¬G</code>" }, "✓", "✓", "✓"],
                [{ fr: "Idempotence <code>F ∧ F ↔ F</code>", en: "Idempotence <code>F ∧ F ↔ F</code>", ar: "الجمود <code>F ∧ F ↔ F</code>" }, "✓", "✗", "✗"],
                [{ fr: "Distributivité <code>F ∧ (G ∨ H) ↔ (F ∧ G) ∨ (F ∧ H)</code>", en: "Distributivity <code>F ∧ (G ∨ H) ↔ (F ∧ G) ∨ (F ∧ H)</code>", ar: "التوزيع <code>F ∧ (G ∨ H) ↔ (F ∧ G) ∨ (F ∧ H)</code>" }, "✓", "✗", "✗"],
                [{ fr: "Tiers exclu <code>⊢ F ∨ ¬F</code>", en: "Excluded middle <code>⊢ F ∨ ¬F</code>", ar: "الثالث المرفوع <code>⊢ F ∨ ¬F</code>" }, "✗ (0.5)", "✗ (0.75)", "✓"],
                [{ fr: "Non-contradiction <code>⊢ ¬(F ∧ ¬F)</code>", en: "Non-contradiction <code>⊢ ¬(F ∧ ¬F)</code>", ar: "عدم التناقض <code>⊢ ¬(F ∧ ¬F)</code>" }, "✗ (0.5)", "✗ (0.75)", "✓"],
              ],
            },
          },
          {
            p: {
              fr: "Valeurs entre parenthèses : pour <code>δ(F) = 0.5</code>. De Morgan est testé pour Zadeh (" + SP(TOPS, "test_de_morgan_holds_for_zadeh_operators") + ") et vaut aussi pour les deux autres familles, car chaque t-conorme y est la duale de sa t-norme : <code>S(a, b) = 1 − T(1 − a, 1 − b)</code>. Les éléments neutres et la commutativité sont testés pour les trois familles (" + SP(TOPS, "test_commutativity_and_neutral_elements") + ").",
              en: "Values in parentheses: for <code>δ(F) = 0.5</code>. De Morgan is tested for Zadeh (" + SP(TOPS, "test_de_morgan_holds_for_zadeh_operators") + ") and also holds for the two other families, because each t-conorm there is the dual of its t-norm: <code>S(a, b) = 1 − T(1 − a, 1 − b)</code>. Neutral elements and commutativity are tested for all three families (" + SP(TOPS, "test_commutativity_and_neutral_elements") + ").",
              ar: "القيم بين قوسين تخص <code>δ(F) = 0.5</code>. قانونا De Morgan مختبَران لعائلة Zadeh (" + SP(TOPS, "test_de_morgan_holds_for_zadeh_operators") + ") ويصحّان أيضًا في العائلتين الأخريين، لأن كل نظيم مرافق فيهما هو ثنويّ نظيمه المثلثي: <code>S(a, b) = 1 − T(1 − a, 1 − b)</code>. أما العناصر المحايدة والتبديل فمختبَرة للعائلات الثلاث (" + SP(TOPS, "test_commutativity_and_neutral_elements") + ").",
            },
          },
          {
            p: {
              fr: "<strong>Ce qui est perdu.</strong> Le tiers exclu <code>⊢ F ∨ ¬F</code> et la non-contradiction <code>⊢ ¬(F ∧ ¬F)</code> (p. 24) ne tiennent plus : avec <code>δ(F) = 0.5</code>, <code>max(0.5, 1 − 0.5) = 0.5 ≠ 1</code>. C'est la signature de la logique floue : une proposition peut être « à moitié vraie », et sa négation aussi. Le test " + SP(TOPS, "test_excluded_middle_is_lost_in_fuzzy_logic") + " le vérifie et montre que Łukasiewicz conserve le tiers exclu (<code>min(1, 0.5 + 0.5) = 1</code>) — au prix de l'idempotence : <code>F ∧ F = max(0, 2 × 0.5 − 1) = 0</code>. Aucune famille ne garde tout.",
              en: "<strong>What is lost.</strong> The excluded middle <code>⊢ F ∨ ¬F</code> and non-contradiction <code>⊢ ¬(F ∧ ¬F)</code> (p. 24) no longer hold: with <code>δ(F) = 0.5</code>, <code>max(0.5, 1 − 0.5) = 0.5 ≠ 1</code>. This is the signature of fuzzy logic: a proposition can be “half true”, and so can its negation. The test " + SP(TOPS, "test_excluded_middle_is_lost_in_fuzzy_logic") + " checks it and shows that Łukasiewicz keeps the excluded middle (<code>min(1, 0.5 + 0.5) = 1</code>) — at the price of idempotence: <code>F ∧ F = max(0, 2 × 0.5 − 1) = 0</code>. No family keeps everything.",
              ar: "<strong>ما يُفقد.</strong> لا يصمد مبدأ الثالث المرفوع <code>⊢ F ∨ ¬F</code> ولا مبدأ عدم التناقض <code>⊢ ¬(F ∧ ¬F)</code> (ص. 24): فمع <code>δ(F) = 0.5</code> نجد <code>max(0.5, 1 − 0.5) = 0.5 ≠ 1</code>. هذه هي بصمة المنطق الضبابي: قد تكون القضية «نصف صادقة»، وكذلك نفيها. يتحقق الاختبار " + SP(TOPS, "test_excluded_middle_is_lost_in_fuzzy_logic") + " من ذلك ويُبيّن أن عائلة Łukasiewicz تحفظ الثالث المرفوع (<code>min(1, 0.5 + 0.5) = 1</code>) — لكن على حساب الجمود: <code>F ∧ F = max(0, 2 × 0.5 − 1) = 0</code>. لا توجد عائلة تحفظ كل شيء.",
            },
          },
          {
            p: {
              fr: "<strong>À vous :</strong> réglez <code>a</code> et <code>b</code>, changez de famille, et lisez <code>a ∧ b</code>, <code>a ∨ b</code>, <code>¬a</code>. Placez <code>a = 0.5</code> pour voir <code>F ∨ ¬F</code> rester à 0,5 avec Zadeh ; ramenez <code>a</code> et <code>b</code> à 0 ou 1 pour retrouver les tables du cours, quelle que soit la famille.",
              en: "<strong>Your turn:</strong> set <code>a</code> and <code>b</code>, switch family, and read <code>a ∧ b</code>, <code>a ∨ b</code>, <code>¬a</code>. Put <code>a = 0.5</code> to see <code>F ∨ ¬F</code> stuck at 0.5 with Zadeh; bring <code>a</code> and <code>b</code> back to 0 or 1 to recover the course's tables, whatever the family.",
              ar: "<strong>جرّب بنفسك:</strong> اضبط <code>a</code> و<code>b</code>، وبدّل العائلة، واقرأ <code>a ∧ b</code> و<code>a ∨ b</code> و<code>¬a</code>. ضع <code>a = 0.5</code> لترى <code>F ∨ ¬F</code> تبقى عند 0,5 مع Zadeh، ثم أعد <code>a</code> و<code>b</code> إلى 0 أو 1 لتستعيد جداول المقرر أيًّا كانت العائلة.",
            },
          },
          { widget: "operators" },
          {
            callout: {
              fr: "L'implication <code>→</code> et l'équivalence <code>↔</code> du cours n'apparaissent pas dans les formules : la flèche d'une règle <code>SI … ALORS</code> est traitée par l'inférence (§ Mamdani), avec ses propres opérateurs d'implication et d'agrégation, rangés eux aussi dans " + F("operators.py") + " (" + S("operators.py", "IMPLICATIONS") + ", " + S("operators.py", "AGGREGATIONS") + ").",
              en: "The course's implication <code>→</code> and equivalence <code>↔</code> do not appear inside formulas: the arrow of an <code>IF … THEN</code> rule is handled by inference (§ Mamdani), with its own implication and aggregation operators, also stored in " + F("operators.py") + " (" + S("operators.py", "IMPLICATIONS") + ", " + S("operators.py", "AGGREGATIONS") + ").",
              ar: "لا يظهر الاستلزام <code>→</code> ولا التكافؤ <code>↔</code> الواردان في المقرر داخل الصيغ: فسهم القاعدة <code>SI … ALORS</code> يعالجه الاستدلال (فقرة Mamdani) بعوامل استلزام وتجميع خاصة به، محفوظة هي الأخرى في " + F("operators.py") + " (" + S("operators.py", "IMPLICATIONS") + " و" + S("operators.py", "AGGREGATIONS") + ").",
            },
            kind: "info",
          },
        ],
      },

      /* ------------------------------------------------------------------ 6 */
      {
        id: "modifiers",
        title: {
          fr: "Modificateurs linguistiques : très, assez, extrêmement",
          en: "Linguistic hedges: very, somewhat, extremely",
          ar: "المُعدِّلات اللغوية: très وassez وextrêmement",
        },
        blocks: [
          {
            p: {
              fr: "Un <strong>modificateur</strong> (ou <em>hedge</em>, Zadeh 1972) transforme un degré de vérité. Il permet d'écrire <code>vitesse EST très rapide</code> sans définir de nouveau terme : la <strong>concentration</strong> rend un prédicat plus exigeant, la <strong>dilatation</strong> le rend plus tolérant. Les trois modificateurs sont des objets du protocole " + S("modifiers.py", "Modifier") + " définis dans " + F("modifiers.py") + ".",
              en: "A <strong>modifier</strong> (or <em>hedge</em>, Zadeh 1972) transforms a truth degree. It lets you write <code>vitesse IS very rapide</code> without defining a new term: <strong>concentration</strong> makes a predicate more demanding, <strong>dilation</strong> makes it more lenient. The three modifiers are objects of the " + S("modifiers.py", "Modifier") + " protocol defined in " + F("modifiers.py") + ".",
              ar: "<strong>المُعدِّل</strong> (أو <em>hedge</em>، Zadeh 1972) يحوّل درجة صدق. ويتيح كتابة <code>vitesse EST très rapide</code> دون تعريف حدّ جديد: <strong>التركيز</strong> يجعل المحمول أكثر تطلّبًا، و<strong>التمديد</strong> يجعله أكثر تساهلًا. المُعدِّلات الثلاثة كائنات من البروتوكول " + S("modifiers.py", "Modifier") + " المعرَّف في " + F("modifiers.py") + ".",
            },
          },
          {
            table: {
              head: [
                { fr: "Nom canonique", en: "Canonical name", ar: "الاسم المعياري" },
                { fr: "Français", en: "French", ar: "بالفرنسية" },
                { fr: "Classe", en: "Class", ar: "الصنف" },
                "<code>μ′</code>",
                { fr: "Effet", en: "Effect", ar: "الأثر" },
                { fr: "34,6 km/h « rapide »", en: "34.6 km/h “rapide”", ar: "34,6 كم/س «rapide»" },
              ],
              rows: [
                ["—", "—", "—", "<code>μ</code>", { fr: "aucun", en: "none", ar: "لا شيء" }, "<code>0.40</code>"],
                ["<code>very</code>", "<code>très</code> (<code>tres</code>)", S("modifiers.py", "Very"), "<code>μ²</code>", { fr: "concentration : plus exigeant", en: "concentration: more demanding", ar: "تركيز: أكثر تطلّبًا" }, "<code>0.16</code>"],
                ["<code>somewhat</code>", "<code>assez</code>, <code>plutôt</code> (<code>plutot</code>)", S("modifiers.py", "Somewhat"), "<code>√μ</code>", { fr: "dilatation : plus tolérant", en: "dilation: more lenient", ar: "تمديد: أكثر تساهلًا" }, "<code>0.63</code>"],
                ["<code>extremely</code>", "<code>extrêmement</code> (<code>extremement</code>)", S("modifiers.py", "Extremely"), "<code>μ³</code>", { fr: "forte concentration", en: "strong concentration", ar: "تركيز شديد" }, "<code>0.064</code>"],
              ],
            },
          },
          {
            p: {
              fr: "Les trois fonctions préservent 0 et 1 : sur des degrés nets, un modificateur ne change rien (encore une extension conservative). Elles sont croissantes et ordonnées : <code>μ³ ≤ μ² ≤ μ ≤ √μ</code>. La courbe de « très rapide » est donc plus raide que celle de « rapide » : à 35 km/h, <code>μ_rapide = 0.67</code> mais <code>μ_très rapide = 0.44</code> ; il faut être nettement au-delà de 34 km/h pour être « très rapide ».",
              en: "All three functions preserve 0 and 1: on crisp degrees a modifier changes nothing (another conservative extension). They are increasing and ordered: <code>μ³ ≤ μ² ≤ μ ≤ √μ</code>. The curve of “very fast” is therefore steeper than that of “fast”: at 35 km/h, <code>μ_rapide = 0.67</code> but <code>μ_very rapide = 0.44</code>; you must be clearly beyond 34 km/h to be “very fast”.",
              ar: "تحافظ الدوال الثلاث على 0 و1: فعلى الدرجات الصريحة لا يغيّر المُعدِّل شيئًا (امتداد محافظ مرة أخرى). وهي متزايدة ومرتّبة: <code>μ³ ≤ μ² ≤ μ ≤ √μ</code>. لذا يكون منحنى «سريع جدًا» أشدّ انحدارًا من منحنى «سريع»: عند 35 كم/س نجد <code>μ_rapide = 0.67</code> لكن <code>μ_très rapide = 0.44</code>؛ ينبغي تجاوز 34 كم/س بوضوح ليكون اللاعب «سريعًا جدًا».",
            },
          },
          {
            p: {
              fr: "Dans une formule, le modificateur est porté par l'atome : " + S("formulas.py", "Atom") + "<code>(variable, term, modifier)</code> calcule <code>modifier(δ(variable, term))</code> ; une négation s'applique ensuite, si bien que <code>vitesse_max_kmh N'EST PAS très rapide</code> vaut <code>1 − 0.4² = 0.84</code> à 34,6 km/h. Le parseur ne reconnaît un mot comme modificateur que s'il est suivi d'un autre identifiant ; les alias (avec ou sans accents, insensibles à la casse) sont dans " + S("modifiers.py", "MODIFIER_ALIASES") + ", et " + S("modifiers.py", "modifier_from_name") + " lève <code>DefinitionError</code> pour un nom inconnu. Les modificateurs ne s'emploient que dans les antécédents.",
              en: "In a formula the modifier is carried by the atom: " + S("formulas.py", "Atom") + "<code>(variable, term, modifier)</code> computes <code>modifier(δ(variable, term))</code>; a negation then applies on top, so <code>vitesse_max_kmh IS NOT very rapide</code> is <code>1 − 0.4² = 0.84</code> at 34.6 km/h. The parser recognises a word as a modifier only when it is followed by another identifier; aliases (with or without accents, case-insensitive) live in " + S("modifiers.py", "MODIFIER_ALIASES") + ", and " + S("modifiers.py", "modifier_from_name") + " raises <code>DefinitionError</code> for an unknown name. Modifiers are only used in antecedents.",
              ar: "في الصيغة، تحمل الذرّةُ المُعدِّلَ: إذ تحسب " + S("formulas.py", "Atom") + "<code>(variable, term, modifier)</code> القيمة <code>modifier(δ(variable, term))</code>، ثم يُطبَّق النفي إن وُجد، فتكون قيمة <code>vitesse_max_kmh N'EST PAS très rapide</code> عند 34,6 كم/س هي <code>1 − 0.4² = 0.84</code>. لا يتعرّف المحلّل على كلمة بوصفها مُعدِّلًا إلا إذا تلاها معرّف آخر؛ والأسماء البديلة (بالنبر أو دونه، ودون تمييز لحالة الأحرف) موجودة في " + S("modifiers.py", "MODIFIER_ALIASES") + "، وترفع " + S("modifiers.py", "modifier_from_name") + " الاستثناء <code>DefinitionError</code> عند اسم مجهول. ولا تُستعمل المُعدِّلات إلا في المقدَّمات.",
            },
          },
          {
            p: {
              fr: "<strong>À vous :</strong> faites varier le degré de base <code>μ</code> et comparez les courbes de <code>μ</code>, <code>μ²</code>, <code>√μ</code> et <code>μ³</code> : les extrémités restent fixes, seuls les degrés intermédiaires bougent.",
              en: "<strong>Your turn:</strong> vary the base degree <code>μ</code> and compare the curves of <code>μ</code>, <code>μ²</code>, <code>√μ</code> and <code>μ³</code>: the endpoints stay fixed, only the intermediate degrees move.",
              ar: "<strong>جرّب بنفسك:</strong> غيّر الدرجة الأساسية <code>μ</code> وقارن منحنيات <code>μ</code> و<code>μ²</code> و<code>√μ</code> و<code>μ³</code>: تبقى الطرفان ثابتين ولا تتحرك إلا الدرجات الوسيطة.",
            },
          },
          { widget: "modifiers" },
        ],
      },

      /* ------------------------------------------------------------------ 7 */
      {
        id: "formulas",
        title: {
          fr: "Formules bien formées floues",
          en: "Well-formed fuzzy formulas",
          ar: "الصيغ الضبابية السليمة التكوين",
        },
        blocks: [
          {
            p: {
              fr: "Le cours définit les formules bien formées (fbf) récursivement : <code>F = p | ¬H | H □ K</code> avec <code>□ ∈ {∧, ∨, →, ↔}</code> (p. 12). " + F("formulas.py") + " reprend cette définition telle quelle (sans <code>→</code> ni <code>↔</code>, traités par les règles) sous forme d'un arbre syntaxique immuable : la classe abstraite " + S("formulas.py", "Formula") + " et ses sous-classes " + S("formulas.py", "Atom") + ", " + S("formulas.py", "Not") + ", " + S("formulas.py", "And") + ", " + S("formulas.py", "Or") + ".",
              en: "The course defines well-formed formulas (wff) recursively: <code>F = p | ¬H | H □ K</code> with <code>□ ∈ {∧, ∨, →, ↔}</code> (p. 12). " + F("formulas.py") + " takes this definition as is (without <code>→</code> and <code>↔</code>, which rules handle) as an immutable syntax tree: the abstract class " + S("formulas.py", "Formula") + " and its subclasses " + S("formulas.py", "Atom") + ", " + S("formulas.py", "Not") + ", " + S("formulas.py", "And") + ", " + S("formulas.py", "Or") + ".",
              ar: "يعرّف المقرر الصيغ السليمة التكوين تعريفًا تراجعيًا: <code>F = p | ¬H | H □ K</code> مع <code>□ ∈ {∧, ∨, →, ↔}</code> (ص. 12). يعتمد " + F("formulas.py") + " هذا التعريف كما هو (دون <code>→</code> و<code>↔</code> اللذين تتكفّل بهما القواعد) في شكل شجرة نحوية غير قابلة للتعديل: الصنف المجرّد " + S("formulas.py", "Formula") + " وأصنافه الفرعية " + S("formulas.py", "Atom") + " و" + S("formulas.py", "Not") + " و" + S("formulas.py", "And") + " و" + S("formulas.py", "Or") + ".",
            },
          },
          {
            code:
              "Formula := Atom(variable, term, modifier?)   -- variable IS [modifier] term\n" +
              "         | Not(Formula)                      -- ¬\n" +
              "         | And(Formula, Formula)             -- ∧\n" +
              "         | Or(Formula, Formula)              -- ∨",
            lang: "text",
          },
          {
            p: {
              fr: "La valeur de vérité d'une formule sous une interprétation <code>δ</code> se calcule par <strong>récurrence structurelle</strong>, exactement comme dans le cours, en remplaçant les tables de vérité par <code>T</code>, <code>S</code> et <code>N</code>. C'est la méthode " + S("formulas.py", "Formula.truth", "truth(interpretation, operators)") + " : la même formule donne des degrés différents selon la famille d'opérateurs. Un atome sans degré dans l'interprétation lève <code>EvaluationError</code>.",
              en: "The truth value of a formula under an interpretation <code>δ</code> is computed by <strong>structural recursion</strong>, exactly as in the course, with the truth tables replaced by <code>T</code>, <code>S</code> and <code>N</code>. This is the method " + S("formulas.py", "Formula.truth", "truth(interpretation, operators)") + ": the same formula yields different degrees depending on the operator family. An atom with no degree in the interpretation raises <code>EvaluationError</code>.",
              ar: "تُحسب قيمة صدق الصيغة تحت تأويل <code>δ</code> <strong>بالتراجع البنيوي</strong>، تمامًا كما في المقرر، مع استبدال جداول الحقيقة بـ <code>T</code> و<code>S</code> و<code>N</code>. هذه هي الطريقة " + S("formulas.py", "Formula.truth", "truth(interpretation, operators)") + ": فالصيغة نفسها تعطي درجات مختلفة بحسب عائلة العوامل. والذرّة التي لا درجة لها في التأويل ترفع <code>EvaluationError</code>.",
            },
          },
          {
            code:
              "v(p)      = δ(p)              Atom.truth    (with modifier m: m(δ(p)))\n" +
              "v(¬H)     = N(v(H))           Not.truth\n" +
              "v(H ∧ K)  = T(v(H), v(K))     And.truth\n" +
              "v(H ∨ K)  = S(v(H), v(K))     Or.truth",
            lang: "text",
          },
          {
            code:
              "from fuzzyengine import LUKASIEWICZ, PROBABILISTIC, ZADEH, Interpretation, parse_formula\n\n" +
              "delta = Interpretation({\n" +
              "    \"vitesse_max_kmh\": {\"lente\": 0.0, \"moyenne\": 0.2, \"rapide\": 0.4},\n" +
              "    \"sprints_p90\": {\"faible\": 0.0, \"moyen\": 0.33, \"eleve\": 0.2},\n" +
              "})\n" +
              "f = parse_formula(\n" +
              "    \"(vitesse_max_kmh EST rapide OU vitesse_max_kmh EST moyenne) ET sprints_p90 EST eleve\"\n" +
              ")\n" +
              "f.truth(delta, ZADEH)          # 0.2    = min(max(0.4, 0.2), 0.2)\n" +
              "f.truth(delta, PROBABILISTIC)  # 0.104  = (0.4 + 0.2 − 0.08) × 0.2\n" +
              "f.truth(delta, LUKASIEWICZ)    # 0.0    = max(0, min(1, 0.6) + 0.2 − 1)\n" +
              "str(f)\n" +
              "# '(vitesse_max_kmh IS rapide OR vitesse_max_kmh IS moyenne) AND sprints_p90 IS eleve'",
            lang: "python",
          },
          { h3: { fr: "Priorité des connecteurs", en: "Connective precedence", ar: "أولوية الروابط" } },
          {
            p: {
              fr: "Le cours fixe la priorité <code>¬ &gt; ∧ &gt; ∨</code> (puis <code>→</code>, <code>↔</code>) pour éliminer les parenthèses (p. 13). Elle sert deux fois. À la <strong>lecture</strong>, l'analyseur à descente récursive de " + X(ENG + "dsl/parser.py", "dsl/parser.py") + " a une fonction par niveau (disjonction → conjonction → négation → primaire), si bien que <code>NON</code> lie le plus fort et <code>ET</code> / <code>OU</code> associent à gauche. À l'<strong>écriture</strong>, chaque classe porte un attribut <code>precedence</code> (<code>Atom</code> 4, <code>Not</code> 3, <code>And</code> 2, <code>Or</code> 1) et " + S("formulas.py", "Formula._child") + " n'ajoute des parenthèses autour d'une sous-formule que si sa priorité est inférieure à celle de son parent. Exemples tirés de " + SP(TFORM, "test_rendering_follows_course_parenthesis_rules") + " (repris de la p. 13) :",
              en: "The course sets the precedence <code>¬ &gt; ∧ &gt; ∨</code> (then <code>→</code>, <code>↔</code>) to drop parentheses (p. 13). It is used twice. When <strong>reading</strong>, the recursive-descent parser of " + X(ENG + "dsl/parser.py", "dsl/parser.py") + " has one function per level (disjunction → conjunction → negation → primary), so <code>NOT</code> binds tightest and <code>AND</code> / <code>OR</code> associate to the left. When <strong>writing</strong>, each class carries a <code>precedence</code> attribute (<code>Atom</code> 4, <code>Not</code> 3, <code>And</code> 2, <code>Or</code> 1) and " + S("formulas.py", "Formula._child") + " only adds parentheses around a sub-formula whose precedence is lower than its parent's. Examples from " + SP(TFORM, "test_rendering_follows_course_parenthesis_rules") + " (taken from p. 13):",
              ar: "يحدّد المقرر الأولوية <code>¬ &gt; ∧ &gt; ∨</code> (ثم <code>→</code> و<code>↔</code>) لحذف الأقواس (ص. 13). وتُستعمل هذه الأولوية مرتين. عند <strong>القراءة</strong>، يملك المحلّل التنازلي التراجعي في " + X(ENG + "dsl/parser.py", "dsl/parser.py") + " دالة لكل مستوى (الفصل ← الوصل ← النفي ← الأوّلي)، فيكون <code>NON</code> الأقوى ارتباطًا ويتجمّع <code>ET</code> و<code>OU</code> من اليسار. وعند <strong>الكتابة</strong>، يحمل كل صنف سمة <code>precedence</code> (<code>Atom</code> 4 و<code>Not</code> 3 و<code>And</code> 2 و<code>Or</code> 1)، ولا تضيف " + S("formulas.py", "Formula._child") + " أقواسًا حول صيغة فرعية إلا إذا كانت أولويتها أدنى من أولوية أصلها. أمثلة من " + SP(TFORM, "test_rendering_follows_course_parenthesis_rules") + " (مأخوذة من ص. 13):",
            },
          },
          {
            table: {
              head: [{ fr: "Arbre", en: "Tree", ar: "الشجرة" }, { fr: "Rendu", en: "Rendering", ar: "العرض النصي" }],
              rows: [
                ["<code>And(Not(p), q)</code>", "<code>p IS NOT x AND q IS y</code>"],
                ["<code>Or(And(Not(p), q), r)</code>", "<code>p IS NOT x AND q IS y OR r IS z</code>"],
                ["<code>And(Not(p), Or(q, r))</code>", "<code>p IS NOT x AND (q IS y OR r IS z)</code>"],
                ["<code>Not(And(p, q))</code>", "<code>NOT (p IS x AND q IS y)</code>"],
              ],
            },
          },
          {
            p: {
              fr: "Un <code>Not</code> appliqué directement à un atome s'écrit <code>IS NOT</code> / <code>N'EST PAS</code> ; " + S("formulas.py", "Formula.render", "render(FRENCH)") + " produit la syntaxe française (<code>vitesse N'EST PAS très rapide ET age EST jeune</code>, " + SP(TFORM, "test_french_rendering") + "). " + S("formulas.py", "Formula.atoms", "atoms()") + " énumère les atomes de gauche à droite (utilisé pour valider les règles et tracer les degrés), et " + S("formulas.py", "conjunction") + " construit une conjonction associative à gauche.",
              en: "A <code>Not</code> applied directly to an atom is written <code>IS NOT</code> / <code>N'EST PAS</code>; " + S("formulas.py", "Formula.render", "render(FRENCH)") + " produces the French syntax (<code>vitesse N'EST PAS très rapide ET age EST jeune</code>, " + SP(TFORM, "test_french_rendering") + "). " + S("formulas.py", "Formula.atoms", "atoms()") + " lists the atoms left to right (used to validate rules and trace degrees), and " + S("formulas.py", "conjunction") + " builds a left-associative conjunction.",
              ar: "يُكتب <code>Not</code> المطبَّق مباشرة على ذرّة بالشكل <code>IS NOT</code> / <code>N'EST PAS</code>؛ وتُنتج " + S("formulas.py", "Formula.render", "render(FRENCH)") + " الصياغة الفرنسية (<code>vitesse N'EST PAS très rapide ET age EST jeune</code>، " + SP(TFORM, "test_french_rendering") + "). تعدّد " + S("formulas.py", "Formula.atoms", "atoms()") + " الذرّات من اليسار إلى اليمين (للتحقق من القواعد وتتبّع الدرجات)، وتبني " + S("formulas.py", "conjunction") + " وصلًا متجمّعًا من اليسار.",
            },
          },
        ],
      },

      /* ------------------------------------------------------------------ 8 */
      {
        id: "rules",
        title: {
          fr: "Règles floues : des clauses de Horn graduées",
          en: "Fuzzy rules: graded Horn clauses",
          ar: "القواعد الضبابية: عبارات هورن متدرّجة",
        },
        blocks: [
          {
            p: {
              fr: "En Prolog (cours p. 75), une clause de Horn <code>Tête :- C1, C2, …, Cn</code> signifie : la tête est vraie si chaque <code>Ci</code> est vrai. Une règle floue <code>SI A ALORS c EST t</code> en est la version graduée : la tête est établie <em>au degré</em> auquel le corps est vrai. Le langage est un peu plus riche qu'en Prolog : le corps peut contenir <code>OU</code>, <code>NON</code> et des modificateurs (un corps de Horn est une conjonction d'atomes positifs), et une règle peut avoir plusieurs conclusions (<code>ALORS a EST x ET b EST y</code>), ce qui équivaut à plusieurs règles de même corps.",
              en: "In Prolog (course p. 75), a Horn clause <code>Head :- C1, C2, …, Cn</code> means: the head is true if every <code>Ci</code> is true. A fuzzy rule <code>IF A THEN c IS t</code> is its graded version: the head is established <em>to the degree</em> to which the body is true. The language is a bit richer than Prolog: the body may contain <code>OR</code>, <code>NOT</code> and modifiers (a Horn body is a conjunction of positive atoms), and a rule may have several conclusions (<code>THEN a IS x AND b IS y</code>), which is equivalent to several rules with the same body.",
              ar: "في Prolog (المقرر ص. 75) تعني عبارة هورن <code>Tête :- C1, C2, …, Cn</code> أن الرأس صادق إذا صدق كل <code>Ci</code>. والقاعدة الضبابية <code>SI A ALORS c EST t</code> هي نسختها المتدرّجة: يثبت الرأس <em>بالدرجة</em> التي يصدق بها الجسم. واللغة أغنى قليلًا من Prolog: إذ يمكن أن يحتوي الجسم على <code>OU</code> و<code>NON</code> والمُعدِّلات (جسم هورن وصلٌ لذرّات موجبة)، ويمكن أن تكون للقاعدة عدة نتائج (<code>ALORS a EST x ET b EST y</code>)، وهو ما يكافئ عدة قواعد لها الجسم نفسه.",
            },
          },
          {
            code:
              "Prolog      excellent(X) :- rapide(X), jeune(X).\n" +
              "Fuzzy rule  SI vitesse EST rapide ET age EST jeune ALORS aptitude EST excellente\n" +
              "Strength    α = weight × min(μ_rapide(vitesse), μ_jeune(age))",
            lang: "text",
          },
          {
            p: {
              fr: "Dans " + F("rules.py") + ", une règle est un " + S("rules.py", "Rule") + "<code>(identifier, antecedent, consequents, weight=1.0, description)</code> ; chaque conclusion est un " + S("rules.py", "Consequent") + "<code>(variable, term)</code>. La construction exige un identifiant non vide, au moins une conclusion et un <strong>poids dans <code>]0, 1]</code></strong> (sinon <code>KnowledgeBaseError</code>). Le poids exprime la confiance de l'expert dans la règle : la force d'activation est <code>α = poids × v(antécédent)</code>. Les bases livrées donnent des poids de <code>0.4</code> à <code>0.9</code> à leurs règles secondaires, notamment à des <strong>règles de couverture</strong> de faible poids qui garantissent qu'au moins une règle s'active en tout point de l'espace d'entrée (" + X(ADR5, "ADR-005") + ").",
              en: "In " + F("rules.py") + ", a rule is a " + S("rules.py", "Rule") + "<code>(identifier, antecedent, consequents, weight=1.0, description)</code>; each conclusion is a " + S("rules.py", "Consequent") + "<code>(variable, term)</code>. Construction requires a non-empty identifier, at least one conclusion and a <strong>weight in <code>]0, 1]</code></strong> (otherwise <code>KnowledgeBaseError</code>). The weight expresses the expert's confidence in the rule: the firing strength is <code>α = weight × v(antecedent)</code>. Shipped bases give their secondary rules weights from <code>0.4</code> to <code>0.9</code>, in particular low-weight <strong>coverage rules</strong> guaranteeing that at least one rule fires at every point of the input space (" + X(ADR5, "ADR-005") + ").",
              ar: "في " + F("rules.py") + "، القاعدة هي " + S("rules.py", "Rule") + "<code>(identifier, antecedent, consequents, weight=1.0, description)</code>، وكل نتيجة هي " + S("rules.py", "Consequent") + "<code>(variable, term)</code>. يشترط الإنشاء معرّفًا غير فارغ، ونتيجة واحدة على الأقل، و<strong>وزنًا للقاعدة في <code>]0, 1]</code></strong> (وإلا رُفع <code>KnowledgeBaseError</code>). يعبّر وزن القاعدة عن ثقة الخبير بها: فقوة التفعيل هي <code>α = poids × v(antécédent)</code>. وتمنح القواعدُ المرفقة قواعدَها الثانوية أوزانًا من <code>0.4</code> إلى <code>0.9</code>، ولا سيما <strong>قواعد التغطية</strong> ذات الوزن الضعيف التي تضمن تفعيل قاعدة واحدة على الأقل في كل نقطة من فضاء المداخل (" + X(ADR5, "ADR-005") + ").",
            },
          },
          {
            code:
              "[[rules]]\n" +
              "id = \"S5\"\n" +
              "text = \"SI technique EST bonne ET profil EST excellente ET physique N'EST PAS faible ALORS aptitude EST excellente\"\n" +
              "weight = 0.7\n" +
              "description = \"Bon niveau et profil idéal (jeune titulaire disponible)\"",
            lang: "toml",
            title: "src/fuzzyscout/knowledge/aptitude/commun.toml",
          },
          {
            p: {
              fr: "Une " + S("rules.py", "RuleBase") + " est l'ensemble ordonné des règles d'un système — ses <strong>axiomes</strong>. Elle refuse les identifiants dupliqués, et " + S("rules.py", "RuleBase.validate", "validate(inputs, outputs)") + " vérifie que chaque atome désigne une variable d'entrée déclarée et un de ses termes, et chaque conclusion une variable de sortie et un de ses termes. L'erreur est précise, par exemple : <code>Règle 'T4' : terme inconnu 'elevé' pour la variable d'entrée 'xg_p90' (termes : faible, moyen, eleve).</code>",
              en: "A " + S("rules.py", "RuleBase") + " is the ordered set of a system's rules — its <strong>axioms</strong>. It rejects duplicate identifiers, and " + S("rules.py", "RuleBase.validate", "validate(inputs, outputs)") + " checks that every atom names a declared input variable and one of its terms, and every conclusion an output variable and one of its terms. The error is precise, e.g.: <code>Règle 'T4' : terme inconnu 'elevé' pour la variable d'entrée 'xg_p90' (termes : faible, moyen, eleve).</code>",
              ar: "تمثّل " + S("rules.py", "RuleBase") + " مجموعة قواعد النظام المرتّبة — أي <strong>مسلَّماته</strong>. وهي ترفض المعرّفات المكرّرة، وتتحقق " + S("rules.py", "RuleBase.validate", "validate(inputs, outputs)") + " من أن كل ذرّة تُشير إلى متغير مُدخَل مُعلَن وإلى أحد حدوده، وأن كل نتيجة تُشير إلى متغير مُخرَج وإلى أحد حدوده. والخطأ دقيق، مثل: <code>Règle 'T4' : terme inconnu 'elevé' pour la variable d'entrée 'xg_p90' (termes : faible, moyen, eleve).</code>",
            },
          },
          { h3: { fr: "Le langage de règles bilingue", en: "The bilingual rule language", ar: "لغة القواعد ثنائية اللغة" } },
          {
            p: {
              fr: "Les règles s'écrivent en texte, en français <strong>ou</strong> en anglais, mots-clés insensibles à la casse. La grammaire (EBNF), reprise de " + X(ENG + "dsl/parser.py", "dsl/parser.py") + " :",
              en: "Rules are written as text, in French <strong>or</strong> English, with case-insensitive keywords. The grammar (EBNF), from " + X(ENG + "dsl/parser.py", "dsl/parser.py") + ":",
              ar: "تُكتب القواعد نصًّا بالفرنسية <strong>أو</strong> بالإنجليزية، والكلمات المفتاحية لا تميّز حالة الأحرف. القواعد النحوية (EBNF) كما في " + X(ENG + "dsl/parser.py", "dsl/parser.py") + ":",
            },
          },
          {
            code:
              "rule        := [ RULE ident \":\" ] IF formula THEN consequent { AND consequent }\n" +
              "formula     := disjunction\n" +
              "disjunction := conjunction { OR conjunction }\n" +
              "conjunction := negation { AND negation }\n" +
              "negation    := NOT negation | primary\n" +
              "primary     := \"(\" formula \")\" | atom\n" +
              "atom        := ident ( IS [ NOT ] | IS_NOT PAS ) [ modifier ] ident\n" +
              "consequent  := ident IS ident",
            lang: "text",
          },
          {
            table: {
              head: [{ fr: "Rôle", en: "Role", ar: "الدور" }, { fr: "Anglais", en: "English", ar: "بالإنجليزية" }, { fr: "Français", en: "French", ar: "بالفرنسية" }],
              rows: [
                [{ fr: "Identifiant de règle", en: "Rule identifier", ar: "معرّف القاعدة" }, "<code>RULE</code>", "<code>REGLE</code>, <code>RÈGLE</code>"],
                [{ fr: "Si / alors", en: "If / then", ar: "إذا / فإن" }, "<code>IF</code> / <code>THEN</code>", "<code>SI</code> / <code>ALORS</code>"],
                [{ fr: "Et / ou / non", en: "And / or / not", ar: "و / أو / ليس" }, "<code>AND</code> / <code>OR</code> / <code>NOT</code>", "<code>ET</code> / <code>OU</code> / <code>NON</code>"],
                [{ fr: "Est / n'est pas", en: "Is / is not", ar: "يكون / لا يكون" }, "<code>IS</code> / <code>IS NOT</code>", "<code>EST</code> / <code>N'EST PAS</code> (<code>EST NON</code>)"],
                [{ fr: "Modificateurs", en: "Modifiers", ar: "المُعدِّلات" }, "<code>very</code>, <code>somewhat</code>, <code>extremely</code>", "<code>très</code>, <code>assez</code> (<code>plutôt</code>), <code>extrêmement</code>"],
              ],
            },
          },
          {
            p: {
              fr: "Les identifiants acceptent lettres Unicode, chiffres, <code>_</code>, <code>-</code> et apostrophes ; les mots-clés sont réservés (une variable ne peut pas s'appeler <code>est</code>). " + S("dsl/syntax.py", "KEYWORD_ALIASES") + " dans " + X(ENG + "dsl/syntax.py", "dsl/syntax.py") + " est la source unique des mots-clés, utilisée par le lexer " + S("dsl/lexer.py", "tokenize") + " et par les rendus " + S("dsl/syntax.py", "ENGLISH") + " / " + S("dsl/syntax.py", "FRENCH") + ". Une erreur de syntaxe lève " + S("exceptions.py", "ParseError") + " avec ligne et colonne. API : " + S("dsl/parser.py", "parse_rule", "parse_rule(text, identifier=None, weight=1.0, description=\"\")") + " → <code>Rule</code>, " + S("dsl/parser.py", "parse_formula", "parse_formula(text)") + " → <code>Formula</code> ; rendu inverse : <code>rule.render(FRENCH)</code> ou <code>str(rule)</code> (anglais).",
              en: "Identifiers accept Unicode letters, digits, <code>_</code>, <code>-</code> and apostrophes; keywords are reserved (a variable cannot be called <code>est</code>). " + S("dsl/syntax.py", "KEYWORD_ALIASES") + " in " + X(ENG + "dsl/syntax.py", "dsl/syntax.py") + " is the single source of keywords, used by the lexer " + S("dsl/lexer.py", "tokenize") + " and by the " + S("dsl/syntax.py", "ENGLISH") + " / " + S("dsl/syntax.py", "FRENCH") + " renderings. A syntax error raises " + S("exceptions.py", "ParseError") + " with line and column. API: " + S("dsl/parser.py", "parse_rule", "parse_rule(text, identifier=None, weight=1.0, description=\"\")") + " → <code>Rule</code>, " + S("dsl/parser.py", "parse_formula", "parse_formula(text)") + " → <code>Formula</code>; reverse rendering: <code>rule.render(FRENCH)</code> or <code>str(rule)</code> (English).",
              ar: "تقبل المعرّفات الحروف بترميز Unicode والأرقام و<code>_</code> و<code>-</code> والفواصل العليا، والكلمات المفتاحية محجوزة (لا يمكن تسمية متغير <code>est</code>). يمثّل " + S("dsl/syntax.py", "KEYWORD_ALIASES") + " في " + X(ENG + "dsl/syntax.py", "dsl/syntax.py") + " المصدر الوحيد للكلمات المفتاحية، ويستعمله المحلّل المعجمي " + S("dsl/lexer.py", "tokenize") + " والعرضان " + S("dsl/syntax.py", "ENGLISH") + " / " + S("dsl/syntax.py", "FRENCH") + ". ويرفع الخطأ النحوي " + S("exceptions.py", "ParseError") + " مع رقم السطر والعمود. الواجهة: " + S("dsl/parser.py", "parse_rule", "parse_rule(text, identifier=None, weight=1.0, description=\"\")") + " ← <code>Rule</code>، و" + S("dsl/parser.py", "parse_formula", "parse_formula(text)") + " ← <code>Formula</code>؛ والعرض العكسي: <code>rule.render(FRENCH)</code> أو <code>str(rule)</code> (بالإنجليزية).",
            },
          },
          {
            code:
              "SI vitesse EST rapide ET age EST jeune ALORS aptitude EST excellente\n" +
              "REGLE T2: SI buts_p90 EST eleve ET tirs_cadres_pct N'EST PAS bonne ALORS technique EST bonne\n" +
              "IF (a IS x OR b IS y) AND NOT c IS z THEN s IS t AND u IS v\n" +
              "SI vitesse EST très rapide ALORS physique EST excellente\n" +
              "SI vitesse_max_kmh EST rapide ET temps_30m_s EST court ET sprints_p90 EST eleve ALORS vitesse EST fort",
            lang: "text",
            title: { fr: "Règles valides", en: "Valid rules", ar: "قواعد صالحة" },
          },
          {
            callout: {
              fr: "Les modificateurs ne sont pas admis dans les conclusions (<code>consequent := ident IS ident</code>) : la conclusion désigne un terme de la variable de sortie, dont la <em>forme</em> sera utilisée par l'implication. Le format complet des bases TOML et du langage est détaillé sur la page " + P("knowledge", "Base de connaissances") + " et dans " + X("docs/adr/ADR-003-toml-et-dsl-bilingue.md", "ADR-003") + ".",
              en: "Modifiers are not allowed in conclusions (<code>consequent := ident IS ident</code>): the conclusion names a term of the output variable, whose <em>shape</em> is used by implication. The full TOML format and language are detailed on the " + P("knowledge", "Knowledge base") + " page and in " + X("docs/adr/ADR-003-toml-et-dsl-bilingue.md", "ADR-003") + ".",
              ar: "لا تُقبل المُعدِّلات في النتائج (<code>consequent := ident IS ident</code>): فالنتيجة تُشير إلى حدّ من حدود المتغير المُخرَج، وسيستعمل الاستلزامُ <em>شكلَه</em>. تجد التفاصيل الكاملة لصيغة TOML وللغة في صفحة " + P("knowledge", "قاعدة المعرفة") + " وفي " + X("docs/adr/ADR-003-toml-et-dsl-bilingue.md", "ADR-003") + ".",
            },
            kind: "info",
          },
        ],
      },

      /* ------------------------------------------------------------------ 9 */
      {
        id: "mamdani",
        title: {
          fr: "Modus ponens généralisé et méthode de Mamdani",
          en: "Generalised modus ponens and the Mamdani method",
          ar: "قاعدة الإثبات المعمّمة وطريقة Mamdani",
        },
        blocks: [
          { callout: { fr: "Et l'autre grande méthode ? <a href=\"#/scores/sugeno\">Takagi–Sugeno</a> garde les mêmes prémisses et forces α, mais conclut des nombres et calcule une moyenne pondérée — expliquée, animée et comparée à Mamdani sur les vraies règles du projet.", en: "And the other major method? <a href=\"#/scores/sugeno\">Takagi–Sugeno</a> keeps the same premises and strengths α, but concludes numbers and computes a weighted average — explained, animated and compared with Mamdani on the project's real rules.", ar: "وماذا عن الطريقة الكبرى الأخرى؟ تحافظ <a href=\"#/scores/sugeno\">تاكاجي–سوجينو</a> على المقدَّمات وقوى التفعيل α نفسها، لكنها تستنتج أعداداً وتحسب متوسطاً موزوناً — مشروحة ومتحركة ومقارنة بماماداني على قواعد المشروع الحقيقية." }, kind: "info" },
          {
            p: {
              fr: "Le <strong>modus ponens</strong> du cours (p. 44) déduit <code>H</code> de <code>G → H</code> et <code>G</code>. Le <strong>modus ponens généralisé</strong> le prolonge aux degrés : de <code>G → H</code> et d'une prémisse <code>G′</code> vraie au degré <code>α = v(G′)</code>, on conclut <code>H′</code>, un ensemble flou obtenu par <em>implication</em> de <code>H</code> à la force <code>α</code>. Si <code>α = 1</code>, on retrouve exactement <code>H</code> ; si <code>α = 0</code>, la règle ne conclut rien.",
              en: "The course's <strong>modus ponens</strong> (p. 44) derives <code>H</code> from <code>G → H</code> and <code>G</code>. <strong>Generalised modus ponens</strong> extends it to degrees: from <code>G → H</code> and a premise <code>G′</code> true to degree <code>α = v(G′)</code>, we conclude <code>H′</code>, a fuzzy set obtained by <em>implication</em> of <code>H</code> at strength <code>α</code>. If <code>α = 1</code> we get exactly <code>H</code>; if <code>α = 0</code> the rule concludes nothing.",
              ar: "تستنتج <strong>قاعدة الإثبات</strong> (<em>modus ponens</em>) في المقرر (ص. 44) القضية <code>H</code> من <code>G → H</code> و<code>G</code>. أما <strong>قاعدة الإثبات المعمّمة</strong> فتمدّها إلى الدرجات: من <code>G → H</code> ومن مقدّمة <code>G′</code> صادقة بالدرجة <code>α = v(G′)</code> نستنتج <code>H′</code>، وهي مجموعة ضبابية ناتجة عن <em>استلزام</em> <code>H</code> بالقوة <code>α</code>. إذا كانت <code>α = 1</code> حصلنا على <code>H</code> بالضبط، وإذا كانت <code>α = 0</code> لم تستنتج القاعدة شيئًا.",
            },
          },
          {
            code:
              "   G → H                 G → H\n" +
              "   G                     G′          v(G′) = α\n" +
              "  ───────              ──────────────────────────────\n" +
              "   H                     H′          μ_H′(y) = I(α, μ_H(y))",
            lang: "text",
          },
          {
            p: {
              fr: "La méthode de Mamdani (Mamdani et Assilian, 1975) organise ce raisonnement en étapes. Elle est implémentée par " + S("inference.py", "MamdaniInference") + ", derrière l'abstraction " + S("inference.py", "InferenceMethod") + " (une inférence de Sugeno pourrait s'y ajouter sans toucher au reste, " + X(ADR2, "ADR-002") + "). Toutes les règles sont évaluées en parallèle :",
              en: "The Mamdani method (Mamdani and Assilian, 1975) organises this reasoning into steps. It is implemented by " + S("inference.py", "MamdaniInference") + ", behind the " + S("inference.py", "InferenceMethod") + " abstraction (a Sugeno inference could be added without touching anything else, " + X(ADR2, "ADR-002") + "). All rules are evaluated in parallel:",
              ar: "تنظّم طريقة Mamdani (Mamdani وAssilian، 1975) هذا الاستدلال في مراحل. وينفّذها " + S("inference.py", "MamdaniInference") + " خلف التجريد " + S("inference.py", "InferenceMethod") + " (ويمكن إضافة استدلال Sugeno دون المساس ببقية المحرك، " + X(ADR2, "ADR-002") + "). وتُقيَّم كل القواعد على التوازي:",
            },
          },
          {
            steps: [
              {
                title: { fr: "Fuzzification", en: "Fuzzification", ar: "التضبيب" },
                body: {
                  fr: "Chaque observation est projetée sur les termes de sa variable : on obtient l'interprétation <code>δ</code> (§ Variables linguistiques et § Observations).",
                  en: "Each observation is projected onto the terms of its variable: this gives the interpretation <code>δ</code> (§ Linguistic variables and § Observations).",
                  ar: "تُسقَط كل ملاحظة على حدود متغيرها فنحصل على التأويل <code>δ</code> (فقرتا المتغيرات اللغوية والملاحظات).",
                },
                code: "δ(v IS t) = μ_t(x)        or  Π(t) for an interval",
                lang: "text",
              },
              {
                title: { fr: "Activation", en: "Activation", ar: "التفعيل" },
                body: {
                  fr: "Pour chaque règle <code>r</code>, on évalue l'antécédent comme une formule et on le multiplie par le poids : c'est la <strong>force d'activation</strong>. " + S("inference.py", "RuleActivation") + " conserve <code>antecedent_truth</code>, <code>strength</code> et le degré de chaque atome (la trace de la preuve) ; une règle est « déclenchée » si <code>α &gt; 0</code>.",
                  en: "For each rule <code>r</code>, the antecedent is evaluated as a formula and multiplied by the weight: this is the <strong>firing strength</strong>. " + S("inference.py", "RuleActivation") + " keeps <code>antecedent_truth</code>, <code>strength</code> and the degree of every atom (the proof trace); a rule has “fired” if <code>α &gt; 0</code>.",
                  ar: "لكل قاعدة <code>r</code> يُقيَّم المقدَّم بوصفه صيغة ثم يُضرب في وزن القاعدة: هذه هي <strong>قوة التفعيل</strong>. يحتفظ " + S("inference.py", "RuleActivation") + " بـ <code>antecedent_truth</code> و<code>strength</code> وبدرجة كل ذرّة (أثر البرهان)، وتُعدّ القاعدة «مُفعَّلة» إذا كانت <code>α &gt; 0</code>.",
                },
                code: "α_r = weight_r × v(antecedent_r)",
                lang: "text",
              },
              {
                title: { fr: "Implication", en: "Implication", ar: "الاستلزام" },
                body: {
                  fr: "La conclusion <code>c EST t</code> de chaque règle est transformée par la force <code>α</code> : <code>min</code> <strong>écrête</strong> le terme à la hauteur <code>α</code> (Mamdani, " + S("operators.py", "MinimumImplication") + ") ; le produit le <strong>met à l'échelle</strong> en gardant sa forme (Larsen, " + S("operators.py", "ProductImplication") + "). Clé TOML : <code>implication = \"min\" | \"product\"</code>.",
                  en: "The conclusion <code>c IS t</code> of each rule is transformed by the strength <code>α</code>: <code>min</code> <strong>clips</strong> the term at height <code>α</code> (Mamdani, " + S("operators.py", "MinimumImplication") + "); product <strong>scales</strong> it while keeping its shape (Larsen, " + S("operators.py", "ProductImplication") + "). TOML key: <code>implication = \"min\" | \"product\"</code>.",
                  ar: "تُحوَّل نتيجة كل قاعدة <code>c EST t</code> بالقوة <code>α</code>: يقوم <code>min</code> <strong>بقصّ</strong> الحدّ عند الارتفاع <code>α</code> (Mamdani، " + S("operators.py", "MinimumImplication") + ")، ويقوم الجداء <strong>بتصغيره</strong> مع الحفاظ على شكله (Larsen، " + S("operators.py", "ProductImplication") + "). مفتاح TOML: <code>implication = \"min\" | \"product\"</code>.",
                },
                code: "μ_H′r(y) = I(α_r, μ_t_r(y))      I = min  |  I = ×",
                lang: "text",
              },
              {
                title: { fr: "Agrégation", en: "Aggregation", ar: "التجميع" },
                body: {
                  fr: "Toutes les règles qui concluent sur la même sortie sont combinées par une t-conorme : <code>max</code> par défaut (" + S("operators.py", "MaximumSNorm") + "), ou <code>probabilistic_sum</code>, <code>bounded_sum</code> (clé <code>aggregation</code>). " + S("inference.py", "OutputDistribution") + " calcule <code>μ_out</code> point par point, à la demande, et " + S("inference.py", "OutputDistribution.term_strengths", "term_strengths()") + " donne la conclusion linguistique avant défuzzification (force agrégée de chaque terme).",
                  en: "All rules concluding on the same output are combined by a t-conorm: <code>max</code> by default (" + S("operators.py", "MaximumSNorm") + "), or <code>probabilistic_sum</code>, <code>bounded_sum</code> (key <code>aggregation</code>). " + S("inference.py", "OutputDistribution") + " computes <code>μ_out</code> point by point, on demand, and " + S("inference.py", "OutputDistribution.term_strengths", "term_strengths()") + " gives the linguistic conclusion before defuzzification (aggregated strength of each term).",
                  ar: "تُجمَع كل القواعد التي تستنتج حول المُخرَج نفسه بواسطة نظيم مثلثي مرافق: <code>max</code> افتراضيًا (" + S("operators.py", "MaximumSNorm") + ")، أو <code>probabilistic_sum</code> أو <code>bounded_sum</code> (المفتاح <code>aggregation</code>). يحسب " + S("inference.py", "OutputDistribution") + " الدالة <code>μ_out</code> نقطةً نقطةً عند الطلب، وتُعطي " + S("inference.py", "OutputDistribution.term_strengths", "term_strengths()") + " الاستنتاج اللغوي قبل إزالة التضبيب (القوة المجمَّعة لكل حدّ).",
                },
                code: "μ_out(y) = S_r μ_H′r(y)      (rules r concluding on this output)",
                lang: "text",
              },
              {
                title: { fr: "Défuzzification", en: "Defuzzification", ar: "إزالة التضبيب" },
                body: {
                  fr: "L'ensemble flou de sortie est résumé par un nombre <code>y*</code> (centre de gravité par défaut, § suivant), puis relu en langage naturel : le libellé retenu est le terme où <code>y*</code> a le plus grand degré.",
                  en: "The output fuzzy set is summarised by a number <code>y*</code> (centroid by default, next §), then read back in natural language: the chosen label is the term in which <code>y*</code> has the highest degree.",
                  ar: "تُلخَّص المجموعة الضبابية المُخرَجة في عدد <code>y*</code> (مركز الثقل افتراضيًا، الفقرة التالية)، ثم تُقرأ من جديد باللغة الطبيعية: التسمية المعتمدة هي الحدّ الذي تبلغ فيه <code>y*</code> أعلى درجة.",
                },
                code: "y* = defuzzify(μ_out)      label = argmax_t μ_t(y*)",
                lang: "text",
              },
            ],
          },
          { h3: { fr: "Exemple déroulé sur un vrai système", en: "Worked example on a real system", ar: "مثال تطبيقي على نظام حقيقي" } },
          {
            p: {
              fr: "Système " + X(CMD + "vitesse.toml", "commande/vitesse.toml") + " (27 règles, une par combinaison) pour un joueur à <code>vitesse_max_kmh = 34.6</code>, <code>temps_30m_s = 4.25</code>, <code>sprints_p90 = 22</code>. Fuzzification :",
              en: "System " + X(CMD + "vitesse.toml", "commande/vitesse.toml") + " (27 rules, one per combination) for a player with <code>vitesse_max_kmh = 34.6</code>, <code>temps_30m_s = 4.25</code>, <code>sprints_p90 = 22</code>. Fuzzification:",
              ar: "النظام " + X(CMD + "vitesse.toml", "commande/vitesse.toml") + " (27 قاعدة، واحدة لكل تركيبة) للاعب قيمه <code>vitesse_max_kmh = 34.6</code> و<code>temps_30m_s = 4.25</code> و<code>sprints_p90 = 22</code>. التضبيب:",
            },
          },
          {
            table: {
              head: [{ fr: "Entrée", en: "Input", ar: "المُدخَل" }, { fr: "Valeur", en: "Value", ar: "القيمة" }, { fr: "Degrés", en: "Degrees", ar: "الدرجات" }],
              rows: [
                ["<code>vitesse_max_kmh</code>", "34.6", "lente 0 · moyenne 0.20 · rapide 0.40"],
                ["<code>temps_30m_s</code>", "4.25", "court 0 · moyen 0.75 · long 0"],
                ["<code>sprints_p90</code>", "22", "faible 0 · moyen 0.33 · eleve 0.20"],
              ],
            },
          },
          {
            table: {
              head: [{ fr: "Règle", en: "Rule", ar: "القاعدة" }, { fr: "Antécédent", en: "Antecedent", ar: "المقدَّم" }, "<code>α</code> (min)", { fr: "Conclusion", en: "Conclusion", ar: "النتيجة" }],
              rows: [
                ["V5", "rapide ∧ moyen ∧ moyen", "<code>min(0.40, 0.75, 0.33) = 0.33</code>", "<code>vitesse EST fort</code>"],
                ["V4", "rapide ∧ moyen ∧ eleve", "<code>min(0.40, 0.75, 0.20) = 0.20</code>", "<code>vitesse EST fort</code>"],
                ["V13", "moyenne ∧ moyen ∧ eleve", "<code>min(0.20, 0.75, 0.20) = 0.20</code>", "<code>vitesse EST fort</code>"],
                ["V14", "moyenne ∧ moyen ∧ moyen", "<code>min(0.20, 0.75, 0.33) = 0.20</code>", "<code>vitesse EST moyenne</code>"],
                [{ fr: "23 autres", en: "23 others", ar: "23 قاعدة أخرى" }, "—", "<code>0</code>", "—"],
              ],
            },
          },
          {
            p: {
              fr: "Agrégation par <code>max</code> : <code>fort = max(0.33, 0.20, 0.20) = 0.33</code>, <code>moyenne = 0.20</code>, <code>faible = 0</code>. L'ensemble de sortie est l'union du trapèze <code>fort</code> écrêté à 0,33 et du triangle <code>moyenne</code> écrêté à 0,20. Son centre de gravité vaut <code>68.24</code>, qui appartient à <code>fort</code> au degré 0,53 et à <code>moyenne</code> au degré 0,27 : la vitesse déduite est « fort ». Voici la trace produite par " + S("explanation.py", "explain_result") + " :",
              en: "Aggregation by <code>max</code>: <code>fort = max(0.33, 0.20, 0.20) = 0.33</code>, <code>moyenne = 0.20</code>, <code>faible = 0</code>. The output set is the union of the <code>fort</code> trapezoid clipped at 0.33 and the <code>moyenne</code> triangle clipped at 0.20. Its centroid is <code>68.24</code>, which belongs to <code>fort</code> to degree 0.53 and to <code>moyenne</code> to degree 0.27: the deduced speed is “fort”. Here is the trace produced by " + S("explanation.py", "explain_result") + ":",
              ar: "التجميع بـ <code>max</code>: <code>fort = max(0.33, 0.20, 0.20) = 0.33</code> و<code>moyenne = 0.20</code> و<code>faible = 0</code>. المجموعة المُخرَجة هي اتحاد شبه المنحرف <code>fort</code> المقصوص عند 0,33 والمثلث <code>moyenne</code> المقصوص عند 0,20. ومركز ثقلها <code>68.24</code>، وهي قيمة تنتمي إلى <code>fort</code> بدرجة 0,53 وإلى <code>moyenne</code> بدرجة 0,27: فالسرعة المستنتجة «fort». وهذا هو الأثر الذي تُنتجه " + S("explanation.py", "explain_result") + ":",
            },
          },
          {
            code:
              "Système « commande_vitesse »\n" +
              "  Entrées :\n" +
              "    vitesse_max_kmh = 34.6 -> lente=0.00, moyenne=0.20, rapide=0.40\n" +
              "    temps_30m_s = 4.25 -> court=0.00, moyen=0.75, long=0.00\n" +
              "    sprints_p90 = 22 -> faible=0.00, moyen=0.33, eleve=0.20\n" +
              "  Règles déclenchées (4/27), par force :\n" +
              "  - [V5] force=0.33 : SI vitesse_max_kmh EST rapide ET temps_30m_s EST moyen ET sprints_p90 EST moyen ALORS vitesse EST fort\n" +
              "  - [V4] force=0.20 : SI vitesse_max_kmh EST rapide ET temps_30m_s EST moyen ET sprints_p90 EST eleve ALORS vitesse EST fort\n" +
              "  - [V13] force=0.20 : SI vitesse_max_kmh EST moyenne ET temps_30m_s EST moyen ET sprints_p90 EST eleve ALORS vitesse EST fort\n" +
              "  - [V14] force=0.20 : SI vitesse_max_kmh EST moyenne ET temps_30m_s EST moyen ET sprints_p90 EST moyen ALORS vitesse EST moyenne\n" +
              "  Conclusions :\n" +
              "    vitesse = 68.24 (fort ; faible=0.00, moyenne=0.27, fort=0.53)",
            lang: "text",
            title: "explain_result(result)",
          },
          { h3: { fr: "Changer d'implication ou d'agrégation", en: "Changing implication or aggregation", ar: "تغيير الاستلزام أو التجميع" } },
          {
            table: {
              head: [
                { fr: "Implication \\ agrégation", en: "Implication \\ aggregation", ar: "الاستلزام \\ التجميع" },
                "<code>max</code>",
                "<code>probabilistic_sum</code>",
                "<code>bounded_sum</code>",
              ],
              rows: [
                ["<code>min</code> (Mamdani)", "<strong>68.24</strong>", "71.43", "72.52"],
                ["<code>product</code> (Larsen)", "73.17", "75.94", "77.29"],
                [{ fr: "force agrégée de <code>fort</code>", en: "aggregated strength of <code>fort</code>", ar: "القوة المجمَّعة لـ <code>fort</code>" }, "0.33", "0.57", "0.73"],
              ],
            },
          },
          {
            p: {
              fr: "Avec <code>max</code>, seule la règle la plus forte compte pour chaque terme. Les sommes laissent au contraire les règles concordantes se <strong>renforcer</strong> : trois règles concluent <code>fort</code>, d'où <code>1 − (1 − 0.33)(1 − 0.2)(1 − 0.2) = 0.57</code> en somme probabiliste et <code>min(1, 0.33 + 0.2 + 0.2) = 0.73</code> en somme bornée. L'implication produit, elle, conserve la pente du terme au lieu d'un plateau plat, ce qui rapproche le centre de gravité du noyau de <code>fort</code>.",
              en: "With <code>max</code>, only the strongest rule counts for each term. Sums instead let concordant rules <strong>reinforce</strong> each other: three rules conclude <code>fort</code>, hence <code>1 − (1 − 0.33)(1 − 0.2)(1 − 0.2) = 0.57</code> with probabilistic sum and <code>min(1, 0.33 + 0.2 + 0.2) = 0.73</code> with bounded sum. Product implication keeps the slope of the term instead of a flat plateau, which pulls the centroid towards the core of <code>fort</code>.",
              ar: "مع <code>max</code> لا تُحتسب لكل حدّ إلا القاعدة الأقوى. أما المجاميع فتسمح للقواعد المتوافقة بأن <strong>يعزّز</strong> بعضها بعضًا: ثلاث قواعد تستنتج <code>fort</code>، ومنه <code>1 − (1 − 0.33)(1 − 0.2)(1 − 0.2) = 0.57</code> بالجمع الاحتمالي و<code>min(1, 0.33 + 0.2 + 0.2) = 0.73</code> بالجمع المحدود. أما الاستلزام بالجداء فيحافظ على ميل الحدّ بدل هضبة مسطّحة، فيقترب مركز الثقل من نواة <code>fort</code>.",
            },
          },
          {
            p: {
              fr: "<strong>À vous :</strong> déplacez les entrées et suivez la chaîne complète : force de chaque règle, conséquents écrêtés, ensemble agrégé et son centre de gravité. Cherchez une configuration où une seule règle s'active, puis une où plusieurs règles se disputent la sortie.",
              en: "<strong>Your turn:</strong> move the inputs and follow the whole chain: strength of each rule, clipped consequents, aggregated set and its centroid. Look for a configuration where a single rule fires, then one where several rules compete for the output.",
              ar: "<strong>جرّب بنفسك:</strong> حرّك المداخل وتتبّع السلسلة كاملة: قوة كل قاعدة، والتوالي المقصوصة، والمجموعة المجمَّعة ومركز ثقلها. ابحث عن وضعية لا تُفعَّل فيها إلا قاعدة واحدة، ثم عن وضعية تتنافس فيها عدة قواعد على المُخرَج.",
            },
          },
          { widget: "mamdani" },
          {
            callout: {
              fr: "L'« implication » de Mamdani n'est pas l'implication du cours : <code>min(0, μ) = 0</code>, alors que <code>F → H</code> est vraie quand <code>F</code> est fausse. Mamdani lit une règle comme une conjonction — « l'antécédent tient <em>et</em> le conséquent aussi » — c'est-à-dire une relation floue entre entrée et sortie. C'est pourquoi une règle non déclenchée n'apporte rien à la sortie, au lieu de dire « tout est possible ».",
              en: "Mamdani's “implication” is not the course's implication: <code>min(0, μ) = 0</code>, whereas <code>F → H</code> is true when <code>F</code> is false. Mamdani reads a rule as a conjunction — “the antecedent holds <em>and</em> so does the consequent” — i.e. a fuzzy relation between input and output. This is why a rule that does not fire contributes nothing to the output, instead of saying “anything is possible”.",
              ar: "«استلزام» Mamdani ليس هو الاستلزام الوارد في المقرر: فـ <code>min(0, μ) = 0</code> بينما <code>F → H</code> صادقة حين تكون <code>F</code> كاذبة. يقرأ Mamdani القاعدة بوصفها وصلًا — «المقدَّم متحقق <em>و</em>التالي كذلك» — أي علاقة ضبابية بين المُدخَل والمُخرَج. ولهذا لا تضيف القاعدة غير المُفعَّلة شيئًا إلى المُخرَج، بدل أن تقول «كل شيء ممكن».",
            },
            kind: "info",
          },
        ],
      },

      /* ------------------------------------------------------------------ 10 */
      {
        id: "defuzzification",
        title: {
          fr: "Défuzzification : de l'ensemble flou au nombre",
          en: "Defuzzification: from fuzzy set to number",
          ar: "إزالة التضبيب: من المجموعة الضبابية إلى العدد",
        },
        blocks: [
          { callout: { fr: "Pourquoi un joueur très faible obtient 17,9 et pas 0, et pourquoi aucun score ne dépasse 89,5 : voir <a href=\"#/scores\">Scores expliqués</a>, qui décortique chaque score (technique, physique, profil, aptitude, commande Scout) pas à pas, avec sa géométrie.", en: "Why a very weak player gets 17.9 and not 0, and why no score goes above 89.5: see <a href=\"#/scores\">Scores explained</a>, which takes every score (technique, physical, profile, aptitude, commande Scout) apart step by step, with its geometry.", ar: "لماذا يحصل لاعب ضعيف جداً على 17.9 وليس 0، ولماذا لا تتجاوز أي درجة 89.5: انظر <a href=\"#/scores\">شرح الدرجات</a> التي تفكّك كل درجة (التقنية، البدنية، الملف الشخصي، الملاءمة، commande Scout) خطوة بخطوة مع هندستها." }, kind: "tip" },
          {
            p: {
              fr: "Pour classer des joueurs, afficher un score ou arrondir un niveau, il faut un nombre. Les stratégies de " + F("defuzzification.py") + " héritent de " + S("defuzzification.py", "Defuzzifier") + " et sont enregistrées dans " + S("defuzzification.py", "DEFUZZIFIERS") + " ; " + S("defuzzification.py", "defuzzifier_from_name") + " les instancie depuis la clé TOML <code>defuzzifier = \"centroid\" | \"bisector\" | \"mom\"</code>, avec une <code>resolution</code> optionnelle (≥ 2). Toutes échantillonnent l'univers sur une grille régulière (" + S("universe.py", "Universe.grid") + ") de <code>N</code> points, <strong>501 par défaut</strong> : <code>y_i = lower + i · (upper − lower) / (N − 1)</code>.",
              en: "To rank players, display a score or round a level, you need a number. The strategies of " + F("defuzzification.py") + " inherit from " + S("defuzzification.py", "Defuzzifier") + " and are registered in " + S("defuzzification.py", "DEFUZZIFIERS") + "; " + S("defuzzification.py", "defuzzifier_from_name") + " builds them from the TOML key <code>defuzzifier = \"centroid\" | \"bisector\" | \"mom\"</code>, with an optional <code>resolution</code> (≥ 2). They all sample the universe on a regular grid (" + S("universe.py", "Universe.grid") + ") of <code>N</code> points, <strong>501 by default</strong>: <code>y_i = lower + i · (upper − lower) / (N − 1)</code>.",
              ar: "لترتيب اللاعبين أو عرض درجة أو تقريب مستوى نحتاج إلى عدد. ترث استراتيجيات " + F("defuzzification.py") + " من " + S("defuzzification.py", "Defuzzifier") + " وهي مسجّلة في " + S("defuzzification.py", "DEFUZZIFIERS") + "، وتُنشئها " + S("defuzzification.py", "defuzzifier_from_name") + " انطلاقًا من مفتاح TOML <code>defuzzifier = \"centroid\" | \"bisector\" | \"mom\"</code> مع <code>resolution</code> اختيارية (≥ 2). وكلها تأخذ عيّنات من مجال الخطاب على شبكة منتظمة (" + S("universe.py", "Universe.grid") + ") من <code>N</code> نقطة، <strong>501 افتراضيًا</strong>: <code>y_i = lower + i · (upper − lower) / (N − 1)</code>.",
            },
          },
          {
            code:
              "centroid   y* = Σᵢ yᵢ · μ(yᵢ) / Σᵢ μ(yᵢ)                 ≈ ∫ y μ(y) dy / ∫ μ(y) dy\n" +
              "bisector   y* = min { y_k : Σ_{i ≤ k} μ(yᵢ) ≥ ½ Σᵢ μ(yᵢ) }\n" +
              "mom        y* = mean { yᵢ : μ(yᵢ) = max μ }              (tolerance 1e-12)",
            lang: "text",
          },
          {
            table: {
              head: [
                "<code>defuzzifier</code>",
                { fr: "Classe", en: "Class", ar: "الصنف" },
                { fr: "Idée", en: "Idea", ar: "الفكرة" },
                { fr: "Sur l'exemple", en: "On the example", ar: "على المثال" },
              ],
              rows: [
                [
                  { fr: "<code>centroid</code> (défaut)", en: "<code>centroid</code> (default)", ar: "<code>centroid</code> (افتراضي)" },
                  S("defuzzification.py", "Centroid"),
                  { fr: "centre de gravité : toutes les conclusions pèsent, variation douce", en: "centre of gravity: every conclusion weighs in, smooth variation", ar: "مركز الثقل: لكل النتائج وزن، وتغيّر سلس" },
                  "<code>68.24</code>",
                ],
                [
                  "<code>bisector</code>",
                  S("defuzzification.py", "Bisector"),
                  { fr: "abscisse qui coupe l'aire sous <code>μ</code> en deux moitiés", en: "abscissa splitting the area under <code>μ</code> into two halves", ar: "الإحداثية التي تقسم المساحة تحت <code>μ</code> إلى نصفين" },
                  "<code>70.6</code>",
                ],
                [
                  "<code>mom</code>",
                  S("defuzzification.py", "MeanOfMaximum"),
                  { fr: "moyenne des abscisses du maximum : suit la conclusion dominante, peut sauter", en: "mean of the abscissas of the maximum: follows the dominant conclusion, may jump", ar: "متوسط إحداثيات القيم العظمى: يتبع النتيجة الغالبة وقد يقفز" },
                  { fr: "<code>81.7</code> (plateau de <code>fort</code> écrêté sur <code>[63.3 ; 100]</code>)", en: "<code>81.7</code> (plateau of clipped <code>fort</code> over <code>[63.3 ; 100]</code>)", ar: "<code>81.7</code> (هضبة <code>fort</code> المقصوص على <code>[63.3 ; 100]</code>)" },
                ],
              ],
            },
          },
          {
            p: {
              fr: "<strong>Résolution.</strong> La grille est un compromis précision / coût. Sur l'exemple, le centroïde vaut <code>78.85</code> avec 5 points, <code>70.00</code> avec 11, <code>68.69</code> avec 51, <code>68.46</code> avec 101, <code>68.24</code> avec 501 et <code>68.20</code> avec 2 001. Le coût d'une évaluation est en <code>O(R · A + O · N · R)</code> (règles, atomes, sorties, points) : environ 4 à 5 ms par joueur et par poste en Python pur avec 501 points.",
              en: "<strong>Resolution.</strong> The grid trades accuracy for cost. On the example the centroid is <code>78.85</code> with 5 points, <code>70.00</code> with 11, <code>68.69</code> with 51, <code>68.46</code> with 101, <code>68.24</code> with 501 and <code>68.20</code> with 2,001. One evaluation costs <code>O(R · A + O · N · R)</code> (rules, atoms, outputs, points): about 4 to 5 ms per player and position in pure Python with 501 points.",
              ar: "<strong>الدقة.</strong> الشبكة موازنة بين الدقة والكلفة. في المثال يساوي مركز الثقل <code>78.85</code> بـ 5 نقاط، و<code>70.00</code> بـ 11، و<code>68.69</code> بـ 51، و<code>68.46</code> بـ 101، و<code>68.24</code> بـ 501، و<code>68.20</code> بـ 2001. وكلفة التقييم الواحد <code>O(R · A + O · N · R)</code> (القواعد، الذرّات، المخارج، النقاط): نحو 4 إلى 5 ميلي ثانية لكل لاعب ولكل مركز بلغة Python الخالصة مع 501 نقطة.",
            },
          },
          {
            p: {
              fr: "<strong>Lecture linguistique.</strong> Le nombre <code>y*</code> est re-fuzzifié dans les termes de sortie (<code>EvaluationResult.fuzzified_outputs</code>) et " + S("system.py", "EvaluationResult.label") + " retient le terme de plus haut degré (« fort » ci-dessus). Pour la commande Scout, " + SP("src/fuzzyscout/domain/command.py", "CommandEvaluation.level") + " arrondit le niveau défuzzifié à l'entier le plus proche, borné à <code>[1, 6]</code>.",
              en: "<strong>Linguistic reading.</strong> The number <code>y*</code> is re-fuzzified in the output terms (<code>EvaluationResult.fuzzified_outputs</code>) and " + S("system.py", "EvaluationResult.label") + " keeps the term with the highest degree (“fort” above). For the commande Scout, " + SP("src/fuzzyscout/domain/command.py", "CommandEvaluation.level") + " rounds the defuzzified level to the nearest integer, bounded to <code>[1, 6]</code>.",
              ar: "<strong>القراءة اللغوية.</strong> يُعاد تضبيب العدد <code>y*</code> في حدود المُخرَج (<code>EvaluationResult.fuzzified_outputs</code>)، وتختار " + S("system.py", "EvaluationResult.label") + " الحدّ ذا الدرجة الأعلى («fort» أعلاه). وفي نظام commande Scout تقرّب " + SP("src/fuzzyscout/domain/command.py", "CommandEvaluation.level") + " المستوى المستخلَص إلى أقرب عدد صحيح، محصورًا في <code>[1, 6]</code>.",
            },
          },
          { h3: { fr: "Le cas de la sortie vide", en: "The empty-output case", ar: "حالة المُخرَج الفارغ" } },
          {
            p: {
              fr: "Si <code>Σ μ(yᵢ) = 0</code> — aucune règle déclenchée, ou un ensemble de sortie plus étroit que le pas de la grille (un <code>singleton</code> hors grille) — le défuzzifieur renvoie <code>None</code>. " + S("system.py", "FuzzySystem.evaluate") + " utilise alors le milieu de l'univers <strong>et</strong> ajoute un avertissement explicite au résultat : <code>Aucune règle n'a conclu sur 'vitesse' (ensemble de sortie vide) : valeur par défaut (milieu de l'univers) utilisée.</code> Exemple réel : le même joueur évalué avec <code>operators = \"lukasiewicz\"</code> — chaque règle à trois atomes vaut <code>max(0, a + b + c − 2) = 0</code>, d'où <code>vitesse = 50</code> avec cet avertissement. Les règles de couverture et les tests de l'application garantissent que les bases livrées couvrent tout l'espace d'entrée.",
              en: "If <code>Σ μ(yᵢ) = 0</code> — no rule fired, or an output set narrower than the grid step (an off-grid <code>singleton</code>) — the defuzzifier returns <code>None</code>. " + S("system.py", "FuzzySystem.evaluate") + " then uses the midpoint of the universe <strong>and</strong> adds an explicit warning to the result: <code>Aucune règle n'a conclu sur 'vitesse' (ensemble de sortie vide) : valeur par défaut (milieu de l'univers) utilisée.</code> Real example: the same player evaluated with <code>operators = \"lukasiewicz\"</code> — every three-atom rule gives <code>max(0, a + b + c − 2) = 0</code>, hence <code>vitesse = 50</code> with that warning. Coverage rules and the application's tests guarantee that shipped bases cover the whole input space.",
              ar: "إذا كان <code>Σ μ(yᵢ) = 0</code> — لم تُفعَّل أي قاعدة، أو كانت المجموعة المُخرَجة أضيق من خطوة الشبكة (<code>singleton</code> خارج الشبكة) — أعادت دالة إزالة التضبيب <code>None</code>. حينئذ تستعمل " + S("system.py", "FuzzySystem.evaluate") + " منتصف مجال الخطاب <strong>و</strong>تضيف تحذيرًا صريحًا إلى النتيجة: <code>Aucune règle n'a conclu sur 'vitesse' (ensemble de sortie vide) : valeur par défaut (milieu de l'univers) utilisée.</code> مثال حقيقي: اللاعب نفسه مقيَّمًا بـ <code>operators = \"lukasiewicz\"</code> — كل قاعدة من ثلاث ذرّات تعطي <code>max(0, a + b + c − 2) = 0</code>، ومنه <code>vitesse = 50</code> مع هذا التحذير. وتضمن قواعد التغطية واختبارات التطبيق أن القواعد المرفقة تغطي فضاء المداخل كله.",
            },
          },
          {
            p: {
              fr: "<strong>À vous :</strong> comparez les trois défuzzifieurs sur un même ensemble agrégé. Modifiez sa forme : la moyenne des maxima saute d'un plateau à l'autre, tandis que le centre de gravité se déplace en douceur.",
              en: "<strong>Your turn:</strong> compare the three defuzzifiers on the same aggregated set. Change its shape: the mean of maxima jumps from one plateau to another, while the centroid moves smoothly.",
              ar: "<strong>جرّب بنفسك:</strong> قارن بين دوال إزالة التضبيب الثلاث على المجموعة المجمَّعة نفسها. غيّر شكلها: يقفز متوسط القيم العظمى من هضبة إلى أخرى، بينما يتحرك مركز الثقل بسلاسة.",
            },
          },
          { widget: "defuzzifiers" },
        ],
      },

      /* ------------------------------------------------------------------ 11 */
      {
        id: "formal-system",
        title: {
          fr: "Le système flou comme système formel",
          en: "The fuzzy system as a formal system",
          ar: "النظام الضبابي بوصفه نظامًا صوريًا",
        },
        blocks: [
          {
            p: {
              fr: "Le cours définit un système formel par un alphabet, un langage, des axiomes et des règles de déduction ; une dérivation est une suite <code>E1 … En</code> où chaque <code>Ei</code> est un axiome ou se déduit des précédents, et un théorème est le dernier terme d'une dérivation (p. 33). " + S("system.py", "FuzzySystem") + " en est une instance :",
              en: "The course defines a formal system by an alphabet, a language, axioms and deduction rules; a derivation is a sequence <code>E1 … En</code> where each <code>Ei</code> is an axiom or follows from the previous ones, and a theorem is the last element of a derivation (p. 33). " + S("system.py", "FuzzySystem") + " is an instance of it:",
              ar: "يعرّف المقرر النظام الصوري بأبجدية ولغة ومسلَّمات وقواعد استنتاج؛ والاشتقاق متتالية <code>E1 … En</code> كل <code>Ei</code> فيها مسلَّمة أو مستنتَج مما سبقه، والمبرهنة هي آخر حدّ في اشتقاق (ص. 33). و" + S("system.py", "FuzzySystem") + " حالة خاصة منه:",
            },
          },
          {
            table: {
              head: [
                { fr: "Système formel (cours, p. 33)", en: "Formal system (course, p. 33)", ar: "النظام الصوري (المقرر، ص. 33)" },
                { fr: "Dans <code>FuzzySystem</code>", en: "In <code>FuzzySystem</code>", ar: "في <code>FuzzySystem</code>" },
              ],
              rows: [
                [
                  { fr: "Alphabet", en: "Alphabet", ar: "الأبجدية" },
                  {
                    fr: "Noms de variables et de termes, mots-clés <code>SI / ALORS / ET / OU / NON / EST</code> (" + X(ENG + "dsl/syntax.py", "dsl/syntax.py") + ")",
                    en: "Variable and term names, keywords <code>IF / THEN / AND / OR / NOT / IS</code> (" + X(ENG + "dsl/syntax.py", "dsl/syntax.py") + ")",
                    ar: "أسماء المتغيرات والحدود، والكلمات المفتاحية <code>SI / ALORS / ET / OU / NON / EST</code> (" + X(ENG + "dsl/syntax.py", "dsl/syntax.py") + ")",
                  },
                ],
                [
                  { fr: "Langage (fbf)", en: "Language (wff)", ar: "اللغة (الصيغ السليمة)" },
                  {
                    fr: "Formules produites par la grammaire de " + X(ENG + "dsl/parser.py", "dsl/parser.py") + " → arbre " + S("formulas.py", "Formula"),
                    en: "Formulas produced by the grammar of " + X(ENG + "dsl/parser.py", "dsl/parser.py") + " → " + S("formulas.py", "Formula") + " tree",
                    ar: "الصيغ التي تولّدها قواعد " + X(ENG + "dsl/parser.py", "dsl/parser.py") + " ← شجرة " + S("formulas.py", "Formula"),
                  },
                ],
                [
                  { fr: "Axiomes", en: "Axioms", ar: "المسلَّمات" },
                  {
                    fr: "La base de règles " + S("rules.py", "RuleBase") + " <strong>et</strong>, à l'exécution, les faits fuzzifiés (" + S("formulas.py", "Interpretation") + ")",
                    en: "The rule base " + S("rules.py", "RuleBase") + " <strong>and</strong>, at run time, the fuzzified facts (" + S("formulas.py", "Interpretation") + ")",
                    ar: "قاعدة القواعد " + S("rules.py", "RuleBase") + " <strong>و</strong>، عند التنفيذ، الوقائع المضبَّبة (" + S("formulas.py", "Interpretation") + ")",
                  },
                ],
                [
                  { fr: "Règles de déduction", en: "Deduction rules", ar: "قواعد الاستنتاج" },
                  {
                    fr: "Modus ponens généralisé (" + S("inference.py", "MamdaniInference") + ")",
                    en: "Generalised modus ponens (" + S("inference.py", "MamdaniInference") + ")",
                    ar: "قاعدة الإثبات المعمّمة (" + S("inference.py", "MamdaniInference") + ")",
                  },
                ],
                [
                  { fr: "Dérivation <code>E1 … En</code>", en: "Derivation <code>E1 … En</code>", ar: "الاشتقاق <code>E1 … En</code>" },
                  {
                    fr: "Un appel à " + S("system.py", "FuzzySystem.evaluate", "evaluate()") + " ; dans un pipeline, chaque étape utilise les théorèmes des précédentes (" + S("pipeline.py", "FuzzyPipeline") + ")",
                    en: "One call to " + S("system.py", "FuzzySystem.evaluate", "evaluate()") + "; in a pipeline, each stage uses the theorems of the previous ones (" + S("pipeline.py", "FuzzyPipeline") + ")",
                    ar: "استدعاء واحد لـ " + S("system.py", "FuzzySystem.evaluate", "evaluate()") + "؛ وفي خطّ معالجة تستعمل كل مرحلة مبرهنات المراحل السابقة (" + S("pipeline.py", "FuzzyPipeline") + ")",
                  },
                ],
                [
                  { fr: "Théorème", en: "Theorem", ar: "المبرهنة" },
                  {
                    fr: "La conclusion défuzzifiée et son libellé, par exemple <code>aptitude = 78.4</code> (« bonne ») — " + S("system.py", "EvaluationResult"),
                    en: "The defuzzified conclusion and its label, e.g. <code>aptitude = 78.4</code> (“bonne”) — " + S("system.py", "EvaluationResult"),
                    ar: "النتيجة بعد إزالة التضبيب وتسميتها، مثل <code>aptitude = 78.4</code> («bonne») — " + S("system.py", "EvaluationResult"),
                  },
                ],
                [
                  { fr: "Preuve", en: "Proof", ar: "البرهان" },
                  {
                    fr: "La trace : " + S("inference.py", "RuleActivation") + " pour chaque règle, rendue lisible par " + S("explanation.py", "explain_result"),
                    en: "The trace: " + S("inference.py", "RuleActivation") + " for every rule, made readable by " + S("explanation.py", "explain_result"),
                    ar: "الأثر: " + S("inference.py", "RuleActivation") + " لكل قاعدة، تجعله " + S("explanation.py", "explain_result") + " مقروءًا",
                  },
                ],
              ],
            },
          },
          {
            p: {
              fr: "Deux différences avec le cours. D'abord, tout est <strong>gradué</strong> : les axiomes (règles pondérées, faits fuzzifiés) et les théorèmes tiennent à un degré. Ensuite, le système est <strong>fini et décidable</strong> : une évaluation est une seule dérivation de longueur bornée, sans recherche de preuve. Comme une fbf mal formée est rejetée par la grammaire, un système mal formé est rejeté à la construction (" + S("system.py", "FuzzySystem.__post_init__") + ") : au moins une entrée et une sortie, aucune variable à la fois entrée et sortie, clés égales aux noms des variables, et règles validées contre les variables déclarées.",
              en: "Two differences with the course. First, everything is <strong>graded</strong>: axioms (weighted rules, fuzzified facts) and theorems hold to a degree. Second, the system is <strong>finite and decidable</strong>: an evaluation is a single derivation of bounded length, with no proof search. Just as an ill-formed wff is rejected by the grammar, an ill-formed system is rejected at construction (" + S("system.py", "FuzzySystem.__post_init__") + "): at least one input and one output, no variable both input and output, keys equal to variable names, and rules validated against the declared variables.",
              ar: "ثمة فرقان مع المقرر. أولًا، كل شيء <strong>متدرّج</strong>: المسلَّمات (القواعد الموزونة والوقائع المضبَّبة) والمبرهنات تصدق بدرجة. ثانيًا، النظام <strong>منتهٍ وقابل للتقرير</strong>: التقييم اشتقاق واحد محدود الطول دون بحث عن برهان. وكما ترفض القواعد النحوية صيغةً غير سليمة، يُرفض النظام غير السليم عند إنشائه (" + S("system.py", "FuzzySystem.__post_init__") + "): مُدخل ومُخرج واحد على الأقل، ولا متغير يكون مُدخلًا ومُخرجًا معًا، ومفاتيح مطابقة لأسماء المتغيرات، وقواعد متحقَّق منها مقابل المتغيرات المُعلنة.",
            },
          },
          {
            code:
              "from fuzzyengine import *\n\n" +
              "vitesse = LinguisticVariable(\"vitesse\", Universe(0, 100), (\n" +
              "    FuzzySet(\"lente\", RampDown(20, 40)),\n" +
              "    FuzzySet(\"moyenne\", Triangular(30, 50, 70)),\n" +
              "    FuzzySet(\"rapide\", RampUp(60, 80)),\n" +
              "))\n" +
              "score = LinguisticVariable(\"score\", Universe(0, 100), (\n" +
              "    FuzzySet(\"faible\", Trapezoidal(0, 0, 25, 45)),\n" +
              "    FuzzySet(\"bon\", Trapezoidal(55, 75, 100, 100)),\n" +
              "))\n" +
              "system = (\n" +
              "    FuzzySystemBuilder(\"demo\")\n" +
              "    .add_input(vitesse).add_output(score)\n" +
              "    .add_rule(parse_rule(\"SI vitesse EST rapide ALORS score EST bon\", \"R1\"))\n" +
              "    .add_rule(parse_rule(\"SI vitesse EST lente ALORS score EST faible\", \"R2\"))\n" +
              "    .build()\n" +
              ")\n" +
              "result = system.evaluate({\"vitesse\": 72})   # one derivation\n" +
              "result.outputs[\"score\"], result.label(\"score\")   # (80.39…, 'bon')  the theorem\n" +
              "print(explain_result(result))                 # the proof",
            lang: "python",
            title: { fr: "Un système formel en quelques lignes (FuzzySystemBuilder)", en: "A formal system in a few lines (FuzzySystemBuilder)", ar: "نظام صوري في بضعة أسطر (FuzzySystemBuilder)" },
          },
        ],
      },

      /* ------------------------------------------------------------------ 12 */
      {
        id: "pipelines",
        title: {
          fr: "Pipelines hiérarchiques : chaînage net et chaînage flou",
          en: "Hierarchical pipelines: crisp and fuzzy chaining",
          ar: "خطوط المعالجة الهرمية: التسلسل الصريح والتسلسل الضبابي",
        },
        blocks: [
          {
            p: {
              fr: "Une base de règles « plate » sur <code>n</code> entrées de <code>k</code> termes peut exiger jusqu'à <code>kⁿ</code> règles — une explosion combinatoire. La réponse du projet est de <strong>décomposer</strong> l'évaluation en petits systèmes enchaînés (" + X(ADR5, "ADR-005") + ") :",
              en: "A “flat” rule base over <code>n</code> inputs with <code>k</code> terms may need up to <code>kⁿ</code> rules — a combinatorial explosion. The project's answer is to <strong>decompose</strong> the evaluation into small chained systems (" + X(ADR5, "ADR-005") + "):",
              ar: "قد تتطلب قاعدة قواعد «مسطّحة» على <code>n</code> مُدخلًا لكل منها <code>k</code> حدود ما يصل إلى <code>kⁿ</code> قاعدة — إنه انفجار توافقي. وجواب المشروع هو <strong>تفكيك</strong> التقييم إلى أنظمة صغيرة متسلسلة (" + X(ADR5, "ADR-005") + "):",
            },
          },
          {
            table: {
              head: [
                { fr: "Système", en: "System", ar: "النظام" },
                { fr: "Entrées", en: "Inputs", ar: "المداخل" },
                { fr: "Base plate", en: "Flat base", ar: "قاعدة مسطّحة" },
                { fr: "Pipeline", en: "Pipeline", ar: "خطّ المعالجة" },
              ],
              rows: [
                [
                  { fr: "Aptitude à un poste", en: "Aptitude for a position", ar: "الملاءمة لمركز" },
                  { fr: "14 statistiques × 3 termes", en: "14 statistics × 3 terms", ar: "14 إحصاءً × 3 حدود" },
                  "<code>3¹⁴ = 4 782 969</code>",
                  { fr: "4 systèmes (<code>technique/&lt;poste&gt;</code>, <code>physique/&lt;famille&gt;</code>, <code>profil/commun</code> → <code>aptitude/commun</code>) de 8 à 16 règles, ~60 règles par poste", en: "4 systems (<code>technique/&lt;position&gt;</code>, <code>physique/&lt;family&gt;</code>, <code>profil/commun</code> → <code>aptitude/commun</code>) of 8 to 16 rules, ~60 rules per position", ar: "4 أنظمة (<code>technique/&lt;poste&gt;</code> و<code>physique/&lt;famille&gt;</code> و<code>profil/commun</code> ← <code>aptitude/commun</code>) من 8 إلى 16 قاعدة، نحو 60 قاعدة لكل مركز" },
                ],
                [
                  "commande Scout",
                  { fr: "9 mesures × 3 termes", en: "9 measures × 3 terms", ar: "9 قياسات × 3 حدود" },
                  "<code>3⁹ = 19 683</code>",
                  { fr: "4 systèmes complets de 27 règles (<code>vitesse</code>, <code>acceleration</code>, <code>tacle</code> → <code>niveau</code>), 108 règles", en: "4 complete systems of 27 rules (<code>vitesse</code>, <code>acceleration</code>, <code>tacle</code> → <code>niveau</code>), 108 rules", ar: "4 أنظمة كاملة من 27 قاعدة (<code>vitesse</code> و<code>acceleration</code> و<code>tacle</code> ← <code>niveau</code>)، أي 108 قواعد" },
                ],
              ],
            },
          },
          {
            p: {
              fr: S("pipeline.py", "FuzzyPipeline") + "<code>(name, stages, description, chaining)</code> enchaîne des " + S("system.py", "FuzzySystem") + " : les sorties d'une étape sont ajoutées au contexte et deviennent des entrées des suivantes — exactement une dérivation <code>E1, …, En</code> où chaque étape utilise les théorèmes établis avant elle. La construction vérifie que les noms d'étapes sont uniques, qu'aucune sortie n'est produite deux fois et qu'aucune étape ne consomme une sortie d'une étape <em>ultérieure</em>. " + S("pipeline.py", "FuzzyPipeline.required_inputs", "required_inputs") + " liste les entrées externes ; " + S("pipeline.py", "PipelineResult") + " garde le résultat de chaque étape (<code>stage(name)</code>), toutes les sorties, leurs libellés et les avertissements cumulés.",
              en: S("pipeline.py", "FuzzyPipeline") + "<code>(name, stages, description, chaining)</code> chains " + S("system.py", "FuzzySystem") + " objects: a stage's outputs are added to the context and become inputs of the following ones — exactly a derivation <code>E1, …, En</code> where each step uses the theorems established before it. Construction checks that stage names are unique, that no output is produced twice and that no stage consumes an output of a <em>later</em> stage. " + S("pipeline.py", "FuzzyPipeline.required_inputs", "required_inputs") + " lists the external inputs; " + S("pipeline.py", "PipelineResult") + " keeps each stage's result (<code>stage(name)</code>), all outputs, their labels and the accumulated warnings.",
              ar: "يسلسل " + S("pipeline.py", "FuzzyPipeline") + "<code>(name, stages, description, chaining)</code> أنظمةً من نوع " + S("system.py", "FuzzySystem") + ": تُضاف مخارج كل مرحلة إلى السياق فتصبح مداخل للمراحل التالية — وهذا بالضبط اشتقاق <code>E1, …, En</code> تستعمل فيه كل خطوة المبرهنات المثبتة قبلها. ويتحقق الإنشاء من تفرّد أسماء المراحل، ومن عدم إنتاج أي مُخرج مرتين، ومن عدم استهلاك أي مرحلة لمُخرج مرحلة <em>لاحقة</em>. تسرد " + S("pipeline.py", "FuzzyPipeline.required_inputs", "required_inputs") + " المداخل الخارجية، ويحتفظ " + S("pipeline.py", "PipelineResult") + " بنتيجة كل مرحلة (<code>stage(name)</code>) وبكل المخارج وتسمياتها والتحذيرات المتراكمة.",
            },
          },
          { h3: { fr: "Deux façons de passer le relais", en: "Two ways of handing over", ar: "طريقتان لتسليم النتيجة" } },
          {
            p: {
              fr: "La constante " + S("pipeline.py", "CHAININGS") + " <code>= (\"crisp\", \"fuzzy\")</code> définit ce que reçoivent les étapes suivantes ; " + S("pipeline.py", "FuzzyPipeline._handed_over") + " applique ce choix, et tout autre nom lève <code>DefinitionError</code>.",
              en: "The constant " + S("pipeline.py", "CHAININGS") + " <code>= (\"crisp\", \"fuzzy\")</code> defines what the following stages receive; " + S("pipeline.py", "FuzzyPipeline._handed_over") + " applies that choice, and any other name raises <code>DefinitionError</code>.",
              ar: "يحدّد الثابت " + S("pipeline.py", "CHAININGS") + " <code>= (\"crisp\", \"fuzzy\")</code> ما تتلقاه المراحل التالية، وتطبّق " + S("pipeline.py", "FuzzyPipeline._handed_over") + " هذا الاختيار، وأي اسم آخر يرفع <code>DefinitionError</code>.",
            },
          },
          {
            table: {
              head: [
                "",
                { fr: "<code>crisp</code> — chaînage net (défaut)", en: "<code>crisp</code> — crisp chaining (default)", ar: "<code>crisp</code> — تسلسل صريح (افتراضي)" },
                { fr: "<code>fuzzy</code> — chaînage flou", en: "<code>fuzzy</code> — fuzzy chaining", ar: "<code>fuzzy</code> — تسلسل ضبابي" },
              ],
              rows: [
                [
                  { fr: "Ce qui est transmis", en: "What is handed over", ar: "ما يُسلَّم" },
                  { fr: "le nombre défuzzifié <code>y*</code>, re-fuzzifié par l'étape suivante", en: "the defuzzified number <code>y*</code>, re-fuzzified by the next stage", ar: "العدد <code>y*</code> بعد إزالة التضبيب، وتعيد المرحلة التالية تضبيبه" },
                  { fr: "la conclusion elle-même : <code>Degrees(term_strengths())</code>, la force agrégée de chaque terme", en: "the conclusion itself: <code>Degrees(term_strengths())</code>, the aggregated strength of each term", ar: "الاستنتاج نفسه: <code>Degrees(term_strengths())</code>، أي القوة المجمَّعة لكل حدّ" },
                ],
                [
                  { fr: "Ce qui est perdu", en: "What is lost", ar: "ما يُفقد" },
                  { fr: "la forme de la conclusion ; un degré partiel peut devenir total", en: "the shape of the conclusion; a partial degree may become total", ar: "شكل الاستنتاج؛ وقد تصبح درجة جزئية درجة تامة" },
                  { fr: "rien ; le nombre est quand même calculé, pour l'affichage", en: "nothing; the number is still computed, for display", ar: "لا شيء؛ ويُحسب العدد مع ذلك لأجل العرض" },
                ],
                [
                  { fr: "Utilisé par", en: "Used by", ar: "يستعمله" },
                  { fr: "les pipelines d'aptitude par poste (" + S("loaders/toml_loader.py", "load_pipeline") + " par défaut)", en: "the per-position aptitude pipelines (" + S("loaders/toml_loader.py", "load_pipeline") + " default)", ar: "خطوط معالجة الملاءمة لكل مركز (" + S("loaders/toml_loader.py", "load_pipeline") + " افتراضيًا)" },
                  { fr: "la commande Scout (" + SP(PROVIDER, "TomlPipelineProvider.command_pipeline") + ", <code>chaining=\"fuzzy\"</code>)", en: "the commande Scout (" + SP(PROVIDER, "TomlPipelineProvider.command_pipeline") + ", <code>chaining=\"fuzzy\"</code>)", ar: "نظام commande Scout (" + SP(PROVIDER, "TomlPipelineProvider.command_pipeline") + "، <code>chaining=\"fuzzy\"</code>)" },
                ],
                [
                  { fr: "Repli", en: "Fallback", ar: "الحل الاحتياطي" },
                  "—",
                  { fr: "si aucune règle n'a conclu (degrés tous nuls), le nombre par défaut est transmis", en: "if no rule concluded (all degrees zero), the default number is handed over", ar: "إذا لم تستنتج أي قاعدة شيئًا (كل الدرجات صفرية) يُسلَّم العدد الافتراضي" },
                ],
              ],
            },
          },
          { h3: { fr: "Exemple : la commande Scout", en: "Example: the commande Scout", ar: "مثال: نظام commande Scout" } },
          {
            p: {
              fr: "Pipeline réel " + X(CMD + "vitesse.toml", "vitesse") + " → " + X(CMD + "acceleration.toml", "acceleration") + " → " + X(CMD + "tacle.toml", "tacle") + " → " + X(CMD + "niveau.toml", "niveau") + ", pour un joueur à <code>vitesse_max_kmh = 34.6</code>, <code>temps_30m_s = 4.25</code>, <code>sprints_p90 = 22</code>, <code>vitesse_changement_ms2 = 4.2</code>, <code>distance_deplacement_m = 9.8</code>, <code>temps_reaction_s = 0.26</code>, <code>tacles_p90 = 2.6</code>, <code>tacles_reussis_pct = 68</code>, <code>fautes_p90 = 1.4</code> :",
              en: "Real pipeline " + X(CMD + "vitesse.toml", "vitesse") + " → " + X(CMD + "acceleration.toml", "acceleration") + " → " + X(CMD + "tacle.toml", "tacle") + " → " + X(CMD + "niveau.toml", "niveau") + ", for a player with <code>vitesse_max_kmh = 34.6</code>, <code>temps_30m_s = 4.25</code>, <code>sprints_p90 = 22</code>, <code>vitesse_changement_ms2 = 4.2</code>, <code>distance_deplacement_m = 9.8</code>, <code>temps_reaction_s = 0.26</code>, <code>tacles_p90 = 2.6</code>, <code>tacles_reussis_pct = 68</code>, <code>fautes_p90 = 1.4</code>:",
              ar: "خطّ المعالجة الحقيقي " + X(CMD + "vitesse.toml", "vitesse") + " ← " + X(CMD + "acceleration.toml", "acceleration") + " ← " + X(CMD + "tacle.toml", "tacle") + " ← " + X(CMD + "niveau.toml", "niveau") + " للاعب قيمه <code>vitesse_max_kmh = 34.6</code> و<code>temps_30m_s = 4.25</code> و<code>sprints_p90 = 22</code> و<code>vitesse_changement_ms2 = 4.2</code> و<code>distance_deplacement_m = 9.8</code> و<code>temps_reaction_s = 0.26</code> و<code>tacles_p90 = 2.6</code> و<code>tacles_reussis_pct = 68</code> و<code>fautes_p90 = 1.4</code>:",
            },
          },
          {
            table: {
              head: [
                { fr: "Variable déduite", en: "Deduced variable", ar: "المتغير المستنتَج" },
                { fr: "Chaînage flou : degrés transmis", en: "Fuzzy chaining: degrees handed over", ar: "التسلسل الضبابي: الدرجات المسلَّمة" },
                { fr: "Chaînage net : nombre → re-fuzzifié", en: "Crisp chaining: number → re-fuzzified", ar: "التسلسل الصريح: العدد ← بعد إعادة التضبيب" },
              ],
              rows: [
                ["<code>vitesse</code>", "moyenne 0.20 · fort 0.33", "68.24 → moyenne 0.27 · fort 0.53"],
                ["<code>acceleration</code>", "moyenne 0.67", "50.00 → moyenne <strong>1.00</strong>"],
                ["<code>tacle</code>", "moyenne 0.67", "50.00 → moyenne <strong>1.00</strong>"],
                [{ fr: "<code>niveau</code> (final)", en: "<code>niveau</code> (final)", ar: "<code>niveau</code> (النهائي)" }, "3.63 → niveau 4", "3.65 → niveau 4"],
              ],
            },
          },
          {
            p: {
              fr: "Le chaînage net <strong>fabrique de la certitude</strong> : les règles n'ont conclu « accélération moyenne » qu'au degré 0,67, mais 50 est le sommet du triangle <code>moyenne</code>, si bien que l'étape suivante lit <code>moyenne = 1.00</code>. Le chaînage flou transmet exactement ce que les règles ont établi. Ici le niveau final est le même (4), mais pour un joueur à la frontière entre deux niveaux, la différence peut faire basculer la décision — c'est pourquoi la commande Scout, qui part justement d'observations imprécises, chaîne en flou.",
              en: "Crisp chaining <strong>manufactures certainty</strong>: the rules concluded “medium acceleration” only to degree 0.67, but 50 is the peak of the <code>moyenne</code> triangle, so the next stage reads <code>moyenne = 1.00</code>. Fuzzy chaining hands over exactly what the rules established. Here the final level is the same (4), but for a player on the border between two levels the difference may tip the decision — which is why the commande Scout, which starts precisely from imprecise observations, chains fuzzily.",
              ar: "التسلسل الصريح <strong>يصطنع اليقين</strong>: فالقواعد لم تستنتج «تسارع متوسط» إلا بدرجة 0,67، لكن 50 هي قمة المثلث <code>moyenne</code>، فتقرأ المرحلة التالية <code>moyenne = 1.00</code>. أما التسلسل الضبابي فيسلّم بالضبط ما أثبتته القواعد. هنا المستوى النهائي واحد (4)، لكن بالنسبة إلى لاعب على الحدّ بين مستويين قد يقلب الفرقُ القرار — ولهذا يعتمد نظام commande Scout، المنطلق أصلًا من ملاحظات غير دقيقة، التسلسلَ الضبابي.",
            },
          },
          {
            p: {
              fr: "<strong>À vous :</strong> basculez entre chaînage net et chaînage flou et faites varier les mesures : observez ce que chaque étape transmet à la suivante et à quel moment les deux chaînages divergent.",
              en: "<strong>Your turn:</strong> toggle between crisp and fuzzy chaining and vary the measures: watch what each stage hands to the next one and when the two chainings diverge.",
              ar: "<strong>جرّب بنفسك:</strong> بدّل بين التسلسل الصريح والتسلسل الضبابي وغيّر القياسات: لاحظ ما تسلّمه كل مرحلة إلى التالية، ومتى يفترق نوعا التسلسل.",
            },
          },
          { widget: "pipeline" },
          {
            callout: {
              fr: "Les scores intermédiaires partagent la même échelle <code>[0, 100]</code> et les mêmes termes (<code>faible / moyenne / fort</code> pour la commande Scout, <code>faible / moyenne / bonne / excellente</code> pour l'aptitude) : c'est ce qui rend les étapes composables, et ce qui permet au rapport d'exposer les conclusions intermédiaires qu'un recruteur veut lire (« technique excellente mais profil à risque »).",
              en: "Intermediate scores share the same <code>[0, 100]</code> scale and the same terms (<code>faible / moyenne / fort</code> for the commande Scout, <code>faible / moyenne / bonne / excellente</code> for aptitude): this is what makes stages composable, and what lets the report show the intermediate conclusions a scout wants to read (“excellent technique but risky profile”).",
              ar: "تشترك الدرجات الوسيطة في السلّم نفسه <code>[0, 100]</code> وفي الحدود نفسها (<code>faible / moyenne / fort</code> لنظام commande Scout، و<code>faible / moyenne / bonne / excellente</code> للملاءمة): وهذا ما يجعل المراحل قابلة للتركيب، وما يتيح للتقرير عرض الاستنتاجات الوسيطة التي يريد المستكشف قراءتها («تقنية ممتازة لكن ملف محفوف بالمخاطر»).",
            },
            kind: "tip",
          },
        ],
      },

      /* ------------------------------------------------------------------ 13 */
      {
        id: "forward-chaining",
        title: {
          fr: "Chaînage avant plutôt que résolution",
          en: "Forward chaining rather than resolution",
          ar: "التسلسل الأمامي بدل الاستدلال بالتفنيد",
        },
        blocks: [
          {
            p: {
              fr: "Prolog (cours p. 79-80) prouve un <strong>but</strong> par <strong>chaînage arrière</strong> : il unifie le but avec la tête d'une clause, tente de prouver les sous-buts du corps, et revient en arrière (<em>backtracking</em>) en cas d'échec. Le scouting pose un problème différent : on connaît <em>tous</em> les faits (les statistiques mesurées) et l'on veut <em>toutes</em> les conclusions. Le moteur utilise donc le <strong>chaînage avant</strong> : toutes les règles sont activées en parallèle à partir des faits fuzzifiés, sans but, sans recherche et sans retour arrière (" + S("inference.py", "MamdaniInference.infer") + ").",
              en: "Prolog (course pp. 79-80) proves a <strong>goal</strong> by <strong>backward chaining</strong>: it unifies the goal with a clause head, tries to prove the body's sub-goals, and backtracks on failure. Scouting poses a different problem: we know <em>all</em> the facts (the measured statistics) and want <em>all</em> the conclusions. The engine therefore uses <strong>forward chaining</strong>: all rules fire in parallel from the fuzzified facts, with no goal, no search and no backtracking (" + S("inference.py", "MamdaniInference.infer") + ").",
              ar: "يبرهن Prolog (المقرر ص. 79-80) <strong>هدفًا</strong> عبر <strong>التسلسل الخلفي</strong>: يوحّد الهدف مع رأس عبارة، ويحاول برهنة الأهداف الفرعية في الجسم، ثم يتراجع (<em>backtracking</em>) عند الفشل. أما استكشاف المواهب فيطرح مسألة مختلفة: نعرف <em>كل</em> الوقائع (الإحصاءات المقيسة) ونريد <em>كل</em> النتائج. لذلك يعتمد المحرك <strong>التسلسل الأمامي</strong>: تُفعَّل كل القواعد على التوازي انطلاقًا من الوقائع المضبَّبة، دون هدف ولا بحث ولا تراجع (" + S("inference.py", "MamdaniInference.infer") + ").",
            },
          },
          {
            table: {
              head: ["", "Prolog", "<code>fuzzyengine</code>"],
              rows: [
                [
                  { fr: "Stratégie", en: "Strategy", ar: "الاستراتيجية" },
                  { fr: "chaînage arrière, guidé par le but", en: "backward chaining, goal-driven", ar: "تسلسل خلفي موجَّه بالهدف" },
                  { fr: "chaînage avant, guidé par les données", en: "forward chaining, data-driven", ar: "تسلسل أمامي موجَّه بالبيانات" },
                ],
                [
                  { fr: "Valeurs de vérité", en: "Truth values", ar: "قيم الصدق" },
                  "<code>{faux, vrai}</code>",
                  "<code>[0, 1]</code>",
                ],
                [
                  { fr: "Règles utilisées", en: "Rules used", ar: "القواعد المستعملة" },
                  { fr: "la première clause qui réussit, les autres sur backtracking", en: "the first clause that succeeds, the others on backtracking", ar: "أول عبارة تنجح، والباقي عند التراجع" },
                  { fr: "toutes, chacune à son degré, puis agrégées", en: "all of them, each to its degree, then aggregated", ar: "كلها، كلٌّ بدرجته، ثم تُجمَّع" },
                ],
                [
                  { fr: "Unification", en: "Unification", ar: "التوحيد" },
                  { fr: "oui, sur des termes avec variables", en: "yes, over terms with variables", ar: "نعم، على حدود ذات متغيرات" },
                  { fr: "non : prédicats unaires appliqués à la mesure", en: "no: unary predicates applied to the measurement", ar: "لا: محمولات أحادية مطبَّقة على القياس" },
                ],
                [
                  { fr: "Récursivité", en: "Recursion", ar: "التراجعية" },
                  { fr: "clauses récursives", en: "recursive clauses", ar: "عبارات تراجعية" },
                  { fr: "aucune dans un système ; couverte par les pipelines", en: "none inside a system; covered by pipelines", ar: "لا شيء داخل النظام؛ تغطيها خطوط المعالجة" },
                ],
                [
                  { fr: "Résultat", en: "Result", ar: "النتيجة" },
                  { fr: "une preuve / une substitution", en: "a proof / a substitution", ar: "برهان / تعويض" },
                  { fr: "toutes les conclusions, déterministes, avec trace complète", en: "all conclusions, deterministic, with a full trace", ar: "كل النتائج، حتمية، مع أثر كامل" },
                ],
                [
                  { fr: "Coût", en: "Cost", ar: "الكلفة" },
                  { fr: "dépend de la recherche (peut ne pas terminer)", en: "depends on the search (may not terminate)", ar: "يتوقف على البحث (قد لا ينتهي)" },
                  "<code>O(R · A + O · N · R)</code>",
                ],
              ],
            },
          },
          {
            p: {
              fr: "<strong>Pas d'unification.</strong> Chaque atome <code>vitesse EST rapide</code> est un prédicat d'arité 1 appliqué à une constante : la mesure du joueur évalué. La <strong>spécialisation universelle</strong> du cours (p. 44) est réalisée implicitement : la règle <code>∀X Rapide(X) ∧ Jeune(X) → Excellent(X)</code> est instanciée pour le joueur en cours à chaque appel de " + S("system.py", "FuzzySystem.evaluate", "evaluate()") + ".",
              en: "<strong>No unification.</strong> Each atom <code>vitesse IS rapide</code> is a unary predicate applied to a constant: the measurement of the evaluated player. The course's <strong>universal specialisation</strong> (p. 44) happens implicitly: the rule <code>∀X Rapide(X) ∧ Jeune(X) → Excellent(X)</code> is instantiated for the current player at each call to " + S("system.py", "FuzzySystem.evaluate", "evaluate()") + ".",
              ar: "<strong>لا توحيد.</strong> كل ذرّة <code>vitesse EST rapide</code> محمول أحادي مطبَّق على ثابت هو قياس اللاعب المقيَّم. ويتحقق <strong>التخصيص الكلي</strong> الوارد في المقرر (ص. 44) ضمنيًا: إذ تُستنسخ القاعدة <code>∀X Rapide(X) ∧ Jeune(X) → Excellent(X)</code> للاعب الحالي عند كل استدعاء لـ " + S("system.py", "FuzzySystem.evaluate", "evaluate()") + ".",
            },
          },
          {
            code:
              "∀X  Rapide(X) ∧ Jeune(X) → Excellent(X)\n" +
              "          │   X := p\n" +
              "          ▼\n" +
              "Rapide(p) ∧ Jeune(p) → Excellent(p)\n" +
              "  = μ_rapide(vitesse_p) ∧ μ_jeune(age_p)  →  aptitude_p EST excellente",
            lang: "text",
          },
          {
            p: {
              fr: "Ces limites sont assumées dans " + X(ADR2, "ADR-002") + ". Conséquences : des explications lisibles et des règles qu'un expert peut rédiger ; en contrepartie, le centroïde peut produire de petites non-monotonies locales (plateaux des termes), que les tests tolèrent à 1 point sur 100 en vérifiant la tendance globale, et le raisonnement récursif est confié aux pipelines (" + X(ADR5, "ADR-005") + "). Toutes les décisions sont résumées sur la page " + P("adr", "ADR") + ".",
              en: "These limits are accepted in " + X(ADR2, "ADR-002") + ". Consequences: readable explanations and rules an expert can write; on the other hand the centroid may produce small local non-monotonicities (term plateaus), which the tests tolerate up to 1 point out of 100 while checking the overall trend, and recursive reasoning is delegated to pipelines (" + X(ADR5, "ADR-005") + "). All decisions are summarised on the " + P("adr", "ADR") + " page.",
              ar: "هذه الحدود مقبولة صراحةً في " + X(ADR2, "ADR-002") + ". والنتائج: تفسيرات مقروءة وقواعد يستطيع الخبير كتابتها؛ وفي المقابل قد يُنتج مركز الثقل حالات صغيرة محلية من عدم الرتابة (هضاب الحدود) تتسامح معها الاختبارات في حدود نقطة واحدة من 100 مع التحقق من الاتجاه العام، ويُوكَل الاستدلال التراجعي إلى خطوط المعالجة (" + X(ADR5, "ADR-005") + "). تجد كل القرارات ملخّصة في صفحة " + P("adr", "ADR") + ".",
            },
          },
        ],
      },

      /* ------------------------------------------------------------------ 14 */
      {
        id: "course-map",
        title: {
          fr: "Correspondance cours ↔ code",
          en: "Course ↔ code correspondence",
          ar: "التقابل بين المقرر والشيفرة",
        },
        blocks: [
          {
            p: {
              fr: "La table complète, du vocabulaire du cours <em>Programmation logique</em> au module et à la classe qui l'implémentent. Chaque cellule de la dernière colonne ouvre le code dans l'" + P("explorer", "explorateur") + ".",
              en: "The full table, from the vocabulary of the <em>Logic Programming</em> course to the module and class implementing it. Each cell of the last column opens the code in the " + P("explorer", "explorer") + ".",
              ar: "الجدول الكامل، من مصطلحات مقرر <em>البرمجة المنطقية</em> إلى الوحدة والصنف اللذين ينفّذانها. كل خلية في العمود الأخير تفتح الشيفرة في " + P("explorer", "المستكشف") + ".",
            },
          },
          {
            table: {
              head: [
                { fr: "Cours (page)", en: "Course (page)", ar: "المقرر (الصفحة)" },
                { fr: "Notion floue", en: "Fuzzy notion", ar: "المفهوم الضبابي" },
                { fr: "Code", en: "Code", ar: "الشيفرة" },
              ],
              rows: [
                [
                  { fr: "Valeurs de vérité <code>{□, ■}</code> (p. 14)", en: "Truth values <code>{□, ■}</code> (p. 14)", ar: "قيم الصدق <code>{□, ■}</code> (ص. 14)" },
                  { fr: "Degré de vérité dans <code>[0, 1]</code>", en: "Truth degree in <code>[0, 1]</code>", ar: "درجة صدق في <code>[0, 1]</code>" },
                  S("formulas.py", "Formula.truth"),
                ],
                [
                  { fr: "Variables propositionnelles <code>P</code>", en: "Propositional variables <code>P</code>", ar: "المتغيرات القضوية <code>P</code>" },
                  { fr: "Atome <code>variable EST [modificateur] terme</code>", en: "Atom <code>variable IS [modifier] term</code>", ar: "الذرّة <code>variable EST [مُعدِّل] terme</code>" },
                  S("formulas.py", "Atom"),
                ],
                [
                  { fr: "Interprétation <code>δ : P → {□, ■}</code> (p. 16)", en: "Interpretation <code>δ : P → {□, ■}</code> (p. 16)", ar: "التأويل <code>δ : P → {□, ■}</code> (ص. 16)" },
                  { fr: "<code>δ : (variable, terme) → [0, 1]</code>, construite par fuzzification", en: "<code>δ : (variable, term) → [0, 1]</code>, built by fuzzification", ar: "<code>δ : (variable, terme) → [0, 1]</code>، يبنيه التضبيب" },
                  S("formulas.py", "Interpretation") + ", " + S("fuzzification.py", "Fuzzifier"),
                ],
                [
                  { fr: "Domaine <code>D</code>", en: "Domain <code>D</code>", ar: "الميدان <code>D</code>" },
                  { fr: "Univers de discours", en: "Universe of discourse", ar: "مجال الخطاب" },
                  S("universe.py", "Universe"),
                ],
                [
                  { fr: "Prédicat <code>D → {Vrai, Faux}</code> (p. 46)", en: "Predicate <code>D → {Vrai, Faux}</code> (p. 46)", ar: "المحمول <code>D → {Vrai, Faux}</code> (ص. 46)" },
                  { fr: "Ensemble flou / prédicat flou <code>D → [0, 1]</code>", en: "Fuzzy set / fuzzy predicate <code>D → [0, 1]</code>", ar: "مجموعة ضبابية / محمول ضبابي <code>D → [0, 1]</code>" },
                  S("variables.py", "FuzzySet") + ", " + S("membership.py", "MembershipFunction"),
                ],
                [
                  "—",
                  { fr: "Variable linguistique <code>(nom, D, termes)</code>", en: "Linguistic variable <code>(name, D, terms)</code>", ar: "المتغير اللغوي <code>(الاسم، D، الحدود)</code>" },
                  S("variables.py", "LinguisticVariable"),
                ],
                [
                  { fr: "Fait connu", en: "Known fact", ar: "واقعة معلومة" },
                  { fr: "Observation : valeur, intervalle (possibilité), catégorie, degrés", en: "Observation: value, interval (possibility), category, degrees", ar: "ملاحظة: قيمة، مجال (إمكان)، فئة، درجات" },
                  F("observations.py") + ", " + S("observations.py", "parse_observation"),
                ],
                [
                  { fr: "Connecteurs <code>¬ ∧ ∨</code>, tables de vérité (p. 14-15)", en: "Connectives <code>¬ ∧ ∨</code>, truth tables (pp. 14-15)", ar: "الروابط <code>¬ ∧ ∨</code> وجداول الحقيقة (ص. 14-15)" },
                  { fr: "Complément, t-norme, t-conorme", en: "Complement, t-norm, t-conorm", ar: "المتمِّم، النظيم المثلثي، النظيم المرافق" },
                  S("operators.py", "FuzzyOperators") + ", " + S("operators.py", "ZADEH") + ", " + S("operators.py", "PROBABILISTIC") + ", " + S("operators.py", "LUKASIEWICZ"),
                ],
                [
                  { fr: "Équivalences remarquables (p. 22-25)", en: "Notable equivalences (pp. 22-25)", ar: "التكافؤات المهمة (ص. 22-25)" },
                  { fr: "Propriétés conservées / perdues", en: "Properties kept / lost", ar: "الخصائص المحفوظة / المفقودة" },
                  X(TOPS),
                ],
                [
                  { fr: "Fbf, définition récursive (p. 12)", en: "Wff, recursive definition (p. 12)", ar: "الصيغة السليمة، تعريف تراجعي (ص. 12)" },
                  { fr: "Arbre de formule floue", en: "Fuzzy formula tree", ar: "شجرة الصيغة الضبابية" },
                  S("formulas.py", "Formula") + ", " + S("formulas.py", "Not") + ", " + S("formulas.py", "And") + ", " + S("formulas.py", "Or"),
                ],
                [
                  { fr: "Priorité des connecteurs (p. 13)", en: "Connective precedence (p. 13)", ar: "أولوية الروابط (ص. 13)" },
                  { fr: "Analyse syntaxique et rendu sans parenthèses superflues", en: "Parsing and rendering without superfluous parentheses", ar: "التحليل النحوي والعرض دون أقواس زائدة" },
                  X(ENG + "dsl/parser.py", "dsl/parser.py") + ", " + S("formulas.py", "Formula._child"),
                ],
                [
                  "—",
                  { fr: "Modificateurs (très, assez, extrêmement)", en: "Hedges (very, somewhat, extremely)", ar: "المُعدِّلات (très وassez وextrêmement)" },
                  F("modifiers.py"),
                ],
                [
                  { fr: "Clause de Horn (p. 75)", en: "Horn clause (p. 75)", ar: "عبارة هورن (ص. 75)" },
                  { fr: "Règle floue pondérée", en: "Weighted fuzzy rule", ar: "قاعدة ضبابية موزونة" },
                  S("rules.py", "Rule") + ", " + S("rules.py", "Consequent"),
                ],
                [
                  { fr: "Axiomes (p. 33)", en: "Axioms (p. 33)", ar: "المسلَّمات (ص. 33)" },
                  { fr: "Base de règles", en: "Rule base", ar: "قاعدة القواعد" },
                  S("rules.py", "RuleBase"),
                ],
                [
                  { fr: "Modus ponens (p. 44)", en: "Modus ponens (p. 44)", ar: "قاعدة الإثبات (ص. 44)" },
                  { fr: "Modus ponens généralisé (Mamdani)", en: "Generalised modus ponens (Mamdani)", ar: "قاعدة الإثبات المعمّمة (Mamdani)" },
                  S("inference.py", "MamdaniInference"),
                ],
                [
                  "—",
                  { fr: "Implication, agrégation", en: "Implication, aggregation", ar: "الاستلزام، التجميع" },
                  S("operators.py", "MinimumImplication") + ", " + S("operators.py", "ProductImplication") + ", " + S("operators.py", "MaximumSNorm") + ", " + S("inference.py", "OutputDistribution"),
                ],
                [
                  { fr: "Théorème", en: "Theorem", ar: "المبرهنة" },
                  { fr: "Conclusion défuzzifiée et son libellé", en: "Defuzzified conclusion and its label", ar: "النتيجة بعد إزالة التضبيب وتسميتها" },
                  S("defuzzification.py", "Centroid") + ", " + S("system.py", "EvaluationResult"),
                ],
                [
                  { fr: "Système formel (p. 33)", en: "Formal system (p. 33)", ar: "النظام الصوري (ص. 33)" },
                  { fr: "Système d'inférence floue", en: "Fuzzy inference system", ar: "نظام استدلال ضبابي" },
                  S("system.py", "FuzzySystem") + ", " + S("system.py", "FuzzySystemBuilder"),
                ],
                [
                  { fr: "Suite de dérivations <code>E1 … En</code>", en: "Sequence of derivations <code>E1 … En</code>", ar: "متتالية اشتقاقات <code>E1 … En</code>" },
                  { fr: "Pipeline hiérarchique (chaînage net ou flou)", en: "Hierarchical pipeline (crisp or fuzzy chaining)", ar: "خطّ معالجة هرمي (تسلسل صريح أو ضبابي)" },
                  S("pipeline.py", "FuzzyPipeline") + ", " + S("pipeline.py", "CHAININGS"),
                ],
                [
                  { fr: "Preuve", en: "Proof", ar: "البرهان" },
                  { fr: "Trace d'activation et explication", en: "Activation trace and explanation", ar: "أثر التفعيل والتفسير" },
                  S("inference.py", "RuleActivation") + ", " + S("explanation.py", "explain_result") + ", " + S("explanation.py", "explain_pipeline"),
                ],
                [
                  { fr: "Spécialisation universelle (p. 44)", en: "Universal specialisation (p. 44)", ar: "التخصيص الكلي (ص. 44)" },
                  { fr: "Instanciation implicite pour le joueur évalué", en: "Implicit instantiation for the evaluated player", ar: "استنساخ ضمني للاعب المقيَّم" },
                  S("system.py", "FuzzySystem.evaluate"),
                ],
                [
                  { fr: "Chaînage arrière, backtracking (p. 79-80)", en: "Backward chaining, backtracking (pp. 79-80)", ar: "التسلسل الخلفي والتراجع (ص. 79-80)" },
                  { fr: "Chaînage avant, toutes les règles en parallèle", en: "Forward chaining, all rules in parallel", ar: "تسلسل أمامي، كل القواعد على التوازي" },
                  S("inference.py", "MamdaniInference.infer") + ", " + X(ADR2, "ADR-002"),
                ],
              ],
            },
          },
        ],
      },

      /* ------------------------------------------------------------------ 15 */
      {
        id: "references",
        title: { fr: "Références", en: "References", ar: "المراجع" },
        blocks: [
          {
            list: [
              {
                fr: "M. Ramdani, <em>Programmation logique</em>, support de cours ILISI (fichier <code>logique des prédicats 2020.pdf</code>) — source des numéros de page cités.",
                en: "M. Ramdani, <em>Programmation logique</em>, ILISI course notes (file <code>logique des prédicats 2020.pdf</code>) — source of the page numbers quoted.",
                ar: "M. Ramdani، <em>Programmation logique</em>، مطبوعة مقرر ILISI (الملف <code>logique des prédicats 2020.pdf</code>) — مصدر أرقام الصفحات المذكورة.",
              },
              {
                fr: "L. A. Zadeh, « Fuzzy sets », <em>Information and Control</em> 8(3), 338-353, 1965.",
                en: "L. A. Zadeh, “Fuzzy sets”, <em>Information and Control</em> 8(3), 338-353, 1965.",
                ar: "L. A. Zadeh، «Fuzzy sets»، <em>Information and Control</em> 8(3)، 338-353، 1965.",
              },
              {
                fr: "L. A. Zadeh, « A fuzzy-set-theoretic interpretation of linguistic hedges », <em>Journal of Cybernetics</em> 2(3), 4-34, 1972 — modificateurs.",
                en: "L. A. Zadeh, “A fuzzy-set-theoretic interpretation of linguistic hedges”, <em>Journal of Cybernetics</em> 2(3), 4-34, 1972 — hedges.",
                ar: "L. A. Zadeh، «A fuzzy-set-theoretic interpretation of linguistic hedges»، <em>Journal of Cybernetics</em> 2(3)، 4-34، 1972 — المُعدِّلات.",
              },
              {
                fr: "L. A. Zadeh, « The concept of a linguistic variable and its application to approximate reasoning — I », <em>Information Sciences</em> 8(3), 199-249, 1975 — variables linguistiques.",
                en: "L. A. Zadeh, “The concept of a linguistic variable and its application to approximate reasoning — I”, <em>Information Sciences</em> 8(3), 199-249, 1975 — linguistic variables.",
                ar: "L. A. Zadeh، «The concept of a linguistic variable and its application to approximate reasoning — I»، <em>Information Sciences</em> 8(3)، 199-249، 1975 — المتغيرات اللغوية.",
              },
              {
                fr: "L. A. Zadeh, « Fuzzy sets as a basis for a theory of possibility », <em>Fuzzy Sets and Systems</em> 1(1), 3-28, 1978 — possibilité (observations en intervalle).",
                en: "L. A. Zadeh, “Fuzzy sets as a basis for a theory of possibility”, <em>Fuzzy Sets and Systems</em> 1(1), 3-28, 1978 — possibility (interval observations).",
                ar: "L. A. Zadeh، «Fuzzy sets as a basis for a theory of possibility»، <em>Fuzzy Sets and Systems</em> 1(1)، 3-28، 1978 — الإمكان (الملاحظات على شكل مجال).",
              },
              {
                fr: "E. H. Mamdani, S. Assilian, « An experiment in linguistic synthesis with a fuzzy logic controller », <em>International Journal of Man-Machine Studies</em> 7(1), 1-13, 1975.",
                en: "E. H. Mamdani, S. Assilian, “An experiment in linguistic synthesis with a fuzzy logic controller”, <em>International Journal of Man-Machine Studies</em> 7(1), 1-13, 1975.",
                ar: "E. H. Mamdani، S. Assilian، «An experiment in linguistic synthesis with a fuzzy logic controller»، <em>International Journal of Man-Machine Studies</em> 7(1)، 1-13، 1975.",
              },
              {
                fr: "P. M. Larsen, « Industrial applications of fuzzy logic control », <em>International Journal of Man-Machine Studies</em> 12(1), 3-10, 1980 — implication produit.",
                en: "P. M. Larsen, “Industrial applications of fuzzy logic control”, <em>International Journal of Man-Machine Studies</em> 12(1), 3-10, 1980 — product implication.",
                ar: "P. M. Larsen، «Industrial applications of fuzzy logic control»، <em>International Journal of Man-Machine Studies</em> 12(1)، 3-10، 1980 — الاستلزام بالجداء.",
              },
              {
                fr: "H.-J. Zimmermann, <em>Fuzzy Set Theory and Its Applications</em>, 4ᵉ éd., Kluwer, 2001.",
                en: "H.-J. Zimmermann, <em>Fuzzy Set Theory and Its Applications</em>, 4th ed., Kluwer, 2001.",
                ar: "H.-J. Zimmermann، <em>Fuzzy Set Theory and Its Applications</em>، الطبعة الرابعة، Kluwer، 2001.",
              },
              {
                fr: "G. J. Klir, B. Yuan, <em>Fuzzy Sets and Fuzzy Logic: Theory and Applications</em>, Prentice Hall, 1995.",
                en: "G. J. Klir, B. Yuan, <em>Fuzzy Sets and Fuzzy Logic: Theory and Applications</em>, Prentice Hall, 1995.",
                ar: "G. J. Klir، B. Yuan، <em>Fuzzy Sets and Fuzzy Logic: Theory and Applications</em>، Prentice Hall، 1995.",
              },
              {
                fr: "E. P. Klement, R. Mesiar, E. Pap, <em>Triangular Norms</em>, Kluwer, 2000 — t-normes et t-conormes.",
                en: "E. P. Klement, R. Mesiar, E. Pap, <em>Triangular Norms</em>, Kluwer, 2000 — t-norms and t-conorms.",
                ar: "E. P. Klement، R. Mesiar، E. Pap، <em>Triangular Norms</em>، Kluwer، 2000 — النظائم المثلثية ومرافقاتها.",
              },
            ],
          },
          {
            p: {
              fr: "Documents du projet : " + X("docs/02-fondements-theoriques.md") + " (fondements théoriques), " + X("docs/04-moteur-fuzzyengine.md") + " (référence du moteur), " + X(ADR2, "ADR-002") + " (Mamdani en chaînage avant) et " + X(ADR5, "ADR-005") + " (pipeline hiérarchique).",
              en: "Project documents: " + X("docs/02-fondements-theoriques.md") + " (theoretical foundations), " + X("docs/04-moteur-fuzzyengine.md") + " (engine reference), " + X(ADR2, "ADR-002") + " (forward-chaining Mamdani) and " + X(ADR5, "ADR-005") + " (hierarchical pipeline).",
              ar: "وثائق المشروع: " + X("docs/02-fondements-theoriques.md") + " (الأسس النظرية)، و" + X("docs/04-moteur-fuzzyengine.md") + " (مرجع المحرك)، و" + X(ADR2, "ADR-002") + " (Mamdani بالتسلسل الأمامي)، و" + X(ADR5, "ADR-005") + " (خطّ المعالجة الهرمي).",
            },
          },
          {
            cards: [
              {
                icon: "🧩",
                title: { fr: "Architecture", en: "Architecture", ar: "البنية المعمارية" },
                body: { fr: "Comment le moteur s'insère dans l'architecture hexagonale de l'application.", en: "How the engine fits into the application's hexagonal architecture.", ar: "كيف يندمج المحرك في البنية السداسية للتطبيق." },
                link: "#/architecture",
              },
              {
                icon: "📚",
                title: { fr: "Base de connaissances", en: "Knowledge base", ar: "قاعدة المعرفة" },
                body: { fr: "Toutes les variables, tous les systèmes et toutes les règles livrés.", en: "Every shipped variable, system and rule.", ar: "كل المتغيرات والأنظمة والقواعد المرفقة." },
                link: "#/knowledge",
              },
              {
                icon: "🔎",
                title: { fr: "Explorateur de code", en: "Code explorer", ar: "مستكشف الشيفرة" },
                body: { fr: "Lire <code>src/fuzzyengine</code> fichier par fichier, symbole par symbole.", en: "Read <code>src/fuzzyengine</code> file by file, symbol by symbol.", ar: "اقرأ <code>src/fuzzyengine</code> ملفًا ملفًا ورمزًا رمزًا." },
                link: "#/explorer/src/fuzzyengine",
              },
              {
                icon: "📖",
                title: { fr: "Glossaire", en: "Glossary", ar: "المسرد" },
                body: { fr: "Tous les termes de la logique floue et du projet, en trois langues.", en: "Every fuzzy-logic and project term, in three languages.", ar: "كل مصطلحات المنطق الضبابي والمشروع باللغات الثلاث." },
                link: "#/glossary",
              },
            ],
          },
        ],
      },
    ],
  };
})();
