/* Fuzzy Scouting — explications : une infobulle sur chaque valeur, et la page
 * « Comment ça marche » qui suit un vrai joueur de ses statistiques à son rang.
 *
 * Chargé AVANT app.js : l'état et les fonctions de app.js (S, esc, nf, mfChart…) ne sont
 * utilisés qu'au moment des appels, quand toute la page est chargée.
 *
 * Trois sortes d'infobulles, affichées par le même élément #xtip :
 *   data-help="clé"    une notion (entrée du glossaire HELP), la même partout ;
 *   data-tip="html"    le calcul d'une valeur précise, préparé au rendu ;
 *   data-tipfn="nom"   idem, construit au survol par TIP_FNS[nom] (grands tableaux).
 * Survol ou focus : l'infobulle s'affiche ; clic sur « ? » (ou sur une valeur qui ne fait
 * rien d'autre) : elle reste ouverte, avec un lien vers l'étape du guide.
 */
"use strict";

// ----------------------------------------------------------------- glossaire (notions)

/** Chaque notion : titre, explication (HTML, avec sa formule) et section du guide. */
const HELP = {
  logique_floue: {
    t: "Logique floue",
    g: "vue",
    d: `En logique classique, une affirmation est vraie (1) ou fausse (0) : avec un seuil à 23,5 ans, 23 ans est « jeune » et 24 ans ne l'est plus du tout. En logique floue, elle est vraie <b>à un degré</b> entre 0 et 1 : 22 ans est jeune à 1, 23,5 ans à 0,5, 25 ans à 0. Les critères vagues des recruteurs deviennent calculables sans seuil arbitraire.`,
  },
  donnee: {
    t: "Donnée d'entrée",
    g: "donnees",
    d: `Valeur lue telle quelle dans le fichier des joueurs : statistique de la saison ramenée à 90 minutes (<i>/90</i>), pourcentage, mesure physique, âge… Une valeur hors de l'univers de sa variable est ramenée à la borne la plus proche, avec un avertissement.`,
  },
  univers: {
    t: "Univers de discours",
    g: "fuzzification",
    d: `Intervalle [min ; max] des valeurs possibles d'une variable (âge de 16 à 40 ans, notes de 0 à 100…). Les courbes des termes sont définies sur cet intervalle : c'est l'échelle de référence d'une valeur.`,
  },
  variable: {
    t: "Variable linguistique",
    g: "fuzzification",
    d: `Une grandeur (buts /90, âge, technique…) décrite par quelques mots, ses <b>termes</b> (faible, moyen, élevé…), plutôt que par des seuils. Chaque terme a sa courbe d'appartenance sur l'univers.`,
  },
  terme: {
    t: "Terme (prédicat flou)",
    g: "fuzzification",
    d: `Un mot comme « élevé », « jeune » ou « bonne ». Sa fonction d'appartenance <span class="fx">μ<sub>T</sub>(x)</span> dit à quel degré il s'applique à la valeur x. Deux termes voisins se chevauchent : une valeur peut être « moyenne » à 0,3 et « élevée » à 0,7.`,
  },
  degre: {
    t: "Degré d'appartenance μ",
    g: "fuzzification",
    d: `Nombre entre 0 et 1 : 0 = le mot ne s'applique pas, 1 = il s'applique pleinement, 0,5 = à moitié. C'est la vérité d'une proposition comme « buts /90 est élevé ». Il se lit sur la courbe du terme, à l'abscisse de la valeur mesurée.`,
  },
  fuzzification: {
    t: "Fuzzification",
    g: "fuzzification",
    d: `Première opération de chaque étape : la valeur mesurée x est projetée sur chaque terme T de sa variable, <span class="fx">x ↦ μ<sub>T</sub>(x)</span>. Un nombre devient une liste de degrés, un par terme.`,
  },
  forme: {
    t: "Forme d'une courbe",
    g: "formes",
    d: `Chaque terme a une forme définie par quelques paramètres, dans l'ordre du fichier TOML : <b>triangle</b>(a ; b ; c) vaut 1 en b ; <b>trapèze</b>(a ; b ; c ; d) vaut 1 de b à c ; <b>rampe montante</b>(a ; b) passe de 0 à 1 entre a et b ; <b>rampe descendante</b>(a ; b) de 1 à 0. Entre deux paramètres : un segment de droite.`,
  },
  regle: {
    t: "Règle floue",
    g: "regles",
    d: `<span class="fx">SI condition ALORS sortie EST terme</span>. La condition combine des propositions « variable est terme » avec ET, OU, NON. Toutes les règles d'une étape sont évaluées en même temps (modus ponens généralisé) ; chacune s'applique à un degré, sa <b>force</b>.`,
  },
  atome: {
    t: "Proposition « variable est terme »",
    g: "regles",
    d: `Brique d'une condition. Sa vérité est le degré calculé à la fuzzification : <span class="fx">vérité(x est T) = μ<sub>T</sub>(x)</span>.`,
  },
  et: {
    t: "ET (conjonction)",
    g: "regles",
    d: `<span class="fx">vérité(A ET B) = min(A ; B)</span> (Zadeh) : une condition composée n'est pas plus vraie que sa partie la moins vraie. Ex. min(0,8 ; 0,3) = 0,3.`,
  },
  ou: {
    t: "OU (disjonction)",
    g: "regles",
    d: `<span class="fx">vérité(A OU B) = max(A ; B)</span> (Zadeh) : il suffit qu'une des parties soit vraie. Ex. max(0,8 ; 0,3) = 0,8.`,
  },
  non: {
    t: "NON / « n'est pas » (négation)",
    g: "regles",
    d: `<span class="fx">vérité(NON A) = 1 − A</span>. « tirs cadrés n'est pas bonne » vaut 1 − μ<sub>bonne</sub>(x). Ex. 1 − 0,57 = 0,43.`,
  },
  modificateur: {
    t: "Modificateurs très / assez / extrêmement",
    g: "regles",
    d: `Ils durcissent ou assouplissent un terme sans en définir un nouveau : <span class="fx">très T = μ²</span>, <span class="fx">extrêmement T = μ³</span>, <span class="fx">assez T = √μ</span>. Ex. μ = 0,8 → très : 0,64 ; assez : 0,89.`,
  },
  poids: {
    t: "Poids d'une règle",
    g: "regles",
    d: `Nombre de 0 à 1 fixé par l'expert (1 par défaut) : il atténue une règle moins sûre. <span class="fx">force = poids × vérité(condition)</span>.`,
  },
  force: {
    t: "Force d'activation α",
    g: "regles",
    d: `Degré auquel une règle s'applique au joueur : <span class="fx">α = poids × vérité(condition)</span>. 0 = la règle ne dit rien (non déclenchée), 1 = elle s'applique pleinement. Elle fixe la hauteur à laquelle sa conclusion compte.`,
  },
  implication: {
    t: "Implication (coupe)",
    g: "implication",
    d: `Une règle de force α n'affirme sa conclusion qu'à hauteur α : la courbe du terme conclu est <b>coupée</b> à α, <span class="fx">μ'(x) = min(α ; μ<sub>T</sub>(x))</span> (méthode de Mamdani).`,
  },
  coupe: {
    t: "Hauteur de coupe d'un terme",
    g: "implication",
    d: `Quand plusieurs règles concluent le même terme, on garde la plus forte : <span class="fx">h<sub>T</sub> = max des forces des règles qui concluent T</span>. Un terme conclu par aucune règle ne compte pas.`,
  },
  agregation: {
    t: "Agrégation",
    g: "implication",
    d: `Les termes coupés sont réunis en une seule forme : en chaque point, <span class="fx">μ(x) = max<sub>T</sub> min(h<sub>T</sub> ; μ<sub>T</sub>(x))</span>. C'est la zone colorée : la conclusion floue de l'étape.`,
  },
  defuzzification: {
    t: "Défuzzification",
    g: "defuzzification",
    d: `Résumer la zone colorée par un seul nombre, la note. Méthode utilisée : le <b>centre de gravité</b>, <span class="fx">note = Σ x·μ(x) / Σ μ(x)</span>, sommes prises sur 501 points régulièrement espacés de l'univers. C'est l'abscisse où la zone tiendrait en équilibre.`,
  },
  centroide: {
    t: "Centre de gravité",
    g: "defuzzification",
    d: `<span class="fx">Σ μ(x)</span> mesure la surface de la zone (somme des hauteurs) ; <span class="fx">Σ x·μ(x)</span> pondère chaque abscisse par sa hauteur. Leur rapport est la moyenne des x pondérée par μ : la note penche vers les termes les plus fortement conclus.`,
  },
  defaut: {
    t: "Note par défaut",
    g: "defuzzification",
    d: `Si aucune règle ne se déclenche, la zone est vide et n'a pas de centre : la note vaut le milieu de l'univers (50 sur 100), avec un avertissement.`,
  },
  libelle: {
    t: "Libellé (faible … excellente)",
    g: "libelle",
    d: `Le mot qui décrit le mieux une note : la note est fuzzifiée sur les termes de sa variable et on retient <span class="fx">le terme de plus haut degré</span>. Ex. 80,6 → bonne 0,29, excellente 0,54 → « excellente ».`,
  },
  note: {
    t: "Note de 0 à 100",
    g: "libelle",
    d: `Sortie d'une étape (technique, physique, profil, aptitude). 0 = le pire, 100 = le meilleur au regard des règles du poste. Ce n'est ni un pourcentage de réussite, ni une comparaison avec les autres joueurs : deux joueurs identiques ont la même note.`,
  },
  technique: {
    t: "Note technique",
    g: "chainage",
    d: `Première étape, propre au poste : elle juge les statistiques de jeu du poste (buts et xG d'un attaquant, arrêts d'un gardien, interceptions d'un défenseur…). Note de 0 à 100.`,
  },
  physique: {
    t: "Note physique",
    g: "chainage",
    d: `Étape partagée par plusieurs postes : vitesse de pointe, distance parcourue, duels aériens, taille… selon le poste. Note de 0 à 100.`,
  },
  profil: {
    t: "Note de profil",
    g: "chainage",
    d: `Étape commune à tous les postes : âge, temps de jeu et jours de blessure (un jeune titulaire rarement blessé a le meilleur profil). Note de 0 à 100.`,
  },
  aptitude: {
    t: "Aptitude au poste",
    g: "chainage",
    d: `Dernière étape : elle combine les notes technique, physique et profil avec ses propres règles (la technique domine ; physique et profil modulent). Note finale de 0 à 100, qui sert au classement.`,
  },
  chainage: {
    t: "Chaînage des étapes",
    g: "chainage",
    d: `Chaque poste enchaîne quatre petits systèmes flous : technique, physique, profil, puis aptitude. Les trois premières notes sont transmises comme des <b>nombres</b> à l'étape aptitude, qui les fuzzifie à nouveau sur faible / moyenne / bonne / excellente. Quatre petites bases de règles restent lisibles et évitent l'explosion combinatoire d'une seule grande base.`,
  },
  chainage_flou: {
    t: "Chaînage flou (commande Scout)",
    g: "commande",
    d: `La conclusion d'une étape (vitesse, accélération, tacle) est transmise <b>telle quelle</b> à l'étape suivante : ses degrés (ex. fort 0,6 · moyenne 0,3) servent directement de vérité aux propositions « vitesse est fort », sans passer par un nombre.`,
  },
  contrainte: {
    t: "Contraintes strictes",
    g: "contraintes",
    d: `Budget, âge, temps de jeu, nationalité, poste naturel : des filtres classiques (vrai / faux) appliqués <b>avant</b> la logique floue. Un joueur est soit classé, soit exclu avec la raison. Les préférences vagues (« rapide », « jeune ») sont portées par les règles floues.`,
  },
  f_budget: {
    t: "Budget maximum",
    g: "contraintes",
    d: `Test strict : <span class="fx">valeur marchande ≤ budget</span> (en M€). Au-delà, le joueur est exclu ; valeur inconnue = exclu tant que le filtre est actif. Tout à droite : sans limite.`,
  },
  f_age: {
    t: "Âge maximum",
    g: "contraintes",
    d: `Test strict : <span class="fx">âge ≤ âge maximum</span>. Indépendant de la règle floue « jeune » de l'étape profil, qui, elle, favorise progressivement les jeunes joueurs.`,
  },
  f_minutes: {
    t: "Temps de jeu minimum",
    g: "contraintes",
    d: `Test strict : <span class="fx">minutes jouées ≥ minimum</span>. Sert à écarter les statistiques peu fiables (calculées sur trop peu de matchs).`,
  },
  f_nat: {
    t: "Nationalité",
    g: "contraintes",
    d: `Test strict : la nationalité du joueur doit être celle choisie (code pays du fichier).`,
  },
  f_naturel: {
    t: "Poste naturel uniquement",
    g: "contraintes",
    d: `Test strict : <span class="fx">poste du fichier = poste évalué</span>. Décoché, tout joueur ayant les statistiques du poste est évalué, même s'il joue ailleurs d'habitude.`,
  },
  rang: {
    t: "Rang",
    g: "classement",
    d: `Position dans le classement : les joueurs classés sont triés par aptitude décroissante ; à aptitude égale, par ordre alphabétique du nom. Le rang dépend des autres candidats ; l'aptitude, non.`,
  },
  exclu: {
    t: "Joueur exclu",
    g: "contraintes",
    d: `Un joueur n'est pas classé s'il ne respecte pas une contrainte (budget, âge…) ou s'il lui manque une statistique utilisée par les règles du poste : sans valeur, une proposition ne peut pas être évaluée.`,
  },
  barre: {
    t: "Barre de niveau",
    g: "libelle",
    d: `Longueur = note / 100. Couleur = libellé : plus le bleu est foncé, meilleur est le libellé (faible → excellente).`,
  },
  observation: {
    t: "Forme d'une observation",
    g: "commande",
    d: `Une mesure peut être <b>précise</b> (degré = <span class="fx">μ<sub>T</sub>(x)</span>), un <b>intervalle</b> [a ; b] (degré = meilleur degré atteint dans l'intervalle, <span class="fx">sup<sub>x ∈ [a ; b]</sub> μ<sub>T</sub>(x)</span>) ou une <b>catégorie</b> (1 pour le terme choisi, 0 pour les autres).`,
  },
  niveau: {
    t: "Niveau de 1 à 6",
    g: "commande",
    d: `La décision finale de la commande Scout produit une valeur défuzzifiée v entre 1 et 6 ; le niveau est l'entier le plus proche, <span class="fx">⌊v + 0,5⌋</span>, borné à 1 et 6. Ex. 4,37 → 4 ; 4,5 → 5.`,
  },
};

/** Infobulle d'une notion du glossaire. */
function helpHtml(key) {
  const h = HELP[key];
  if (!h) return "";
  return `<div class="xt-h"><span>${esc(h.t)}</span></div><div class="xt-p">${h.d}</div>${guideLink(h.g)}`;
}

const guideLink = (section) =>
  section ? `<a class="xt-more" href="#/guide/${section}">Voir cette étape dans « Comment ça marche » →</a>` : "";

/** Bouton « ? » ouvrant l'explication d'une notion. Un <span> et non un <button> : posé
 *  dans un <label>, un bouton deviendrait le contrôle étiqueté à la place du curseur. */
function helpBtn(key) {
  const h = HELP[key];
  return h
    ? `<span class="help" role="button" tabindex="0" data-help="${key}" aria-label="Explication : ${esc(h.t)}">?</span>`
    : "";
}

/** Attribut d'infobulle pour une explication préparée au rendu. */
const tipAttr = (html) => (html ? ` data-tip="${esc(html)}"` : "");

/** Gabarit d'une explication : titre et valeur, phrase, puis sections nommées
 *  (« Calcul », « Par rapport à », « Libellé »…) et lien vers le guide. */
function xt({ title, value = "", what = "", sections = [], more = "" }) {
  const body = sections
    .filter(([, html]) => html && (!Array.isArray(html) || html.some(Boolean)))
    .map(([label, html]) => {
      const lines = Array.isArray(html) ? html.filter(Boolean).map((l) => `<div class="xt-c">${l}</div>`).join("") : `<div class="xt-c">${html}</div>`;
      return `<div class="xt-s"><span class="xt-k">${label}</span>${lines}</div>`;
    })
    .join("");
  return `<div class="xt-h"><span>${title}</span>${value !== "" ? `<b>${value}</b>` : ""}</div>${what ? `<div class="xt-p">${what}</div>` : ""}${body}${guideLink(more)}`;
}

// ----------------------------------------------------------------- opérateurs réellement utilisés

const DEFAULT_METHODS = {
  famille: "zadeh",
  et: "min",
  ou: "max",
  non: "standard",
  implication: "min",
  agregation: "max",
  defuzzification: "centroid",
  resolution: 501,
};

/** Opérateurs d'une étape (renvoyés par l'API) ; valeurs par défaut du moteur sinon. */
function methodsOf(st) {
  const given = Object.entries((st && st.methodes) || {}).filter(([, v]) => v);
  return { ...DEFAULT_METHODS, ...Object.fromEntries(given) };
}

const FAMILIES = { zadeh: "Zadeh", probabilistic: "probabiliste", lukasiewicz: "Łukasiewicz" };
const AND_OPS = {
  min: { name: "min", f: "min(a ; b)", calc: (xs) => `min(${xs.join(" ; ")})`, ex: 0.3 },
  product: { name: "produit", f: "a × b", calc: (xs) => xs.join(" × "), ex: 0.24 },
  lukasiewicz: { name: "Łukasiewicz", f: "max(0 ; a + b − 1)", calc: (xs) => `max(0 ; ${xs.join(" + ")} − ${xs.length - 1})`, ex: 0.1 },
};
const OR_OPS = {
  max: { name: "max", f: "max(a ; b)", calc: (xs) => `max(${xs.join(" ; ")})`, ex: 0.8 },
  probabilistic_sum: { name: "somme probabiliste", f: "a + b − a × b", calc: (xs) => `1 − ${xs.map((x) => `(1 − ${x})`).join(" × ")}`, ex: 0.86 },
  bounded_sum: { name: "somme bornée", f: "min(1 ; a + b)", calc: (xs) => `min(1 ; ${xs.join(" + ")})`, ex: 1 },
};
const opAnd = (m) => AND_OPS[m.et] || AND_OPS.min;
const opOr = (m) => OR_OPS[m.ou] || OR_OPS.max;
const opAgg = (m) => OR_OPS[m.agregation] || OR_OPS.max;
const isClip = (m) => m.implication !== "product";
const DEFUZZ_NAMES = { centroid: "centre de gravité", bisector: "bissectrice", mom: "moyenne des maxima" };
const HEDGES = ["très", "assez", "extrêmement", "tres", "plutot", "plutôt", "extremement", "very", "somewhat", "extremely"];
const HEDGE_FX = {
  très: ["μ²", (d) => d * d],
  tres: ["μ²", (d) => d * d],
  very: ["μ²", (d) => d * d],
  extrêmement: ["μ³", (d) => d ** 3],
  extremement: ["μ³", (d) => d ** 3],
  extremely: ["μ³", (d) => d ** 3],
  assez: ["√μ", Math.sqrt],
  plutot: ["√μ", Math.sqrt],
  plutôt: ["√μ", Math.sqrt],
  somewhat: ["√μ", Math.sqrt],
};

const pctTxt = (d) => `${Math.round(d * 100)} %`;

/** Condition d'une règle avec les degrés à la place des propositions : « min(1 ; 1 − 0,57) »
 *  pour une suite de ET, l'expression complète sinon. `null` si la règle ne se lit pas. */
function conditionCalc(r, m) {
  const atoms = r.atomes || [];
  const cond = (r.regle.match(/^SI\s+(.*?)\s+ALORS\s/) || [])[1];
  if (!cond || !atoms.length) return null;
  const toks = cond.replace(/N'EST PAS/g, "N'EST_PAS").split(/\s+|([()])/).filter(Boolean);
  const parts = [];
  let k = 0;
  let flat = true;
  let conn = "";
  for (let i = 0; i < toks.length; i++) {
    const tok = toks[i];
    if (tok === "ET" || tok === "OU") {
      if (conn && conn !== tok) flat = false;
      conn = tok;
      parts.push(tok);
    } else if (tok === "(" || tok === ")" || tok === "NON") {
      flat = false;
      parts.push(tok);
    } else if (toks[i + 1] === "EST" || toks[i + 1] === "N'EST_PAS") {
      const neg = toks[i + 1] === "N'EST_PAS";
      i += 2;
      if (HEDGES.includes(toks[i])) i++;
      const a = atoms[k++];
      if (!a) return null;
      parts.push(neg ? { txt: `1 − ${nf(a.degre, 2)}`, neg: true } : { txt: nf(a.degre, 2) });
    } else {
      return null;
    }
  }
  if (k !== atoms.length) return null;
  const vals = parts.filter((p) => typeof p === "object");
  if (flat) {
    if (!conn) return vals[0].txt;
    const op = conn === "OU" ? opOr(m) : opAnd(m);
    const xs = vals.map((v) => (v.neg && op !== AND_OPS.min && op !== OR_OPS.max ? `(${v.txt})` : v.txt));
    const named = op === AND_OPS.min || op === OR_OPS.max ? "" : `${op.name} : `; // « min(…) » se lit seul
    return `${conn} = ${named}${op.calc(xs)}`;
  }
  const expr = parts
    .map((p) => (typeof p === "object" ? (p.neg ? `(${p.txt})` : p.txt) : /^(ET|OU|NON)$/.test(p) ? `<span class="kw">${p}</span>` : p))
    .join(" ")
    .replace(/\( /g, "(")
    .replace(/ \)/g, ")");
  return `${expr} <small>(ET = ${opAnd(m).name}, OU = ${opOr(m).name}, NON = 1 − x)</small>`;
}

// ----------------------------------------------------------------- formules des formes

/** Formule par morceaux d'un terme, avec ses paramètres (ou les lettres a, b, c, d). */
function shapeFormulaHtml(t, symbolic = false) {
  const p = t.parametres || [];
  const [a, b, c, d] = symbolic ? ["a", "b", "c", "d"] : p.map((x) => num(x));
  const [A, B, C, D] = p;
  const rows = [];
  const add = (expr, when, keep = true) => keep && rows.push([expr, when]);
  switch (t.type) {
    case "triangle":
      add("0", `x < ${a} ou x > ${c}`);
      add(`(x − ${a}) / (${b} − ${a})`, `${a} ≤ x < ${b}`, symbolic || A < B);
      add("1", `x = ${b}`);
      add(`(${c} − x) / (${c} − ${b})`, `${b} < x ≤ ${c}`, symbolic || B < C);
      break;
    case "trapezoid":
      add("0", `x < ${a} ou x > ${d}`);
      add(`(x − ${a}) / (${b} − ${a})`, `${a} ≤ x < ${b}`, symbolic || A < B);
      add("1", `${b} ≤ x ≤ ${c}`);
      add(`(${d} − x) / (${d} − ${c})`, `${c} < x ≤ ${d}`, symbolic || C < D);
      break;
    case "ramp_up":
      add("0", `x ≤ ${a}`);
      add(`(x − ${a}) / (${b} − ${a})`, `${a} < x < ${b}`);
      add("1", `x ≥ ${b}`);
      break;
    case "ramp_down":
      add("1", `x ≤ ${a}`);
      add(`(${b} − x) / (${b} − ${a})`, `${a} < x < ${b}`);
      add("0", `x ≥ ${b}`);
      break;
    case "gaussian":
      add(`exp(−(x − ${a})² / (2 × ${b}²))`, "pour tout x");
      break;
    case "singleton":
      add("1", `x = ${a}`);
      add("0", "sinon");
      break;
    default:
      return "";
  }
  return `<table class="xt-pw"><tbody>${rows
    .map(([e, w], i) => `<tr><td>${i ? "" : `μ<sub>${esc(t.label)}</sub>(x) =`}</td><td>${e}</td><td>si ${w}</td></tr>`)
    .join("")}</tbody></table>`;
}

/** Degré de chaque terme pour une valeur nette, le plus haut en gras (le libellé). */
function termDegreesText(v, x, chosen = "") {
  const degs = v.termes.map((t) => [t.label, interp(t.points, x)]);
  const best = chosen || degs.reduce((a, b) => (b[1] > a[1] + 1e-12 ? b : a))[0];
  return degs.map(([t, d]) => (t === best ? `<b>${esc(t)} ${nf(d, 2)}</b>` : `${esc(t)} ${nf(d, 2)}`)).join(" · ");
}

/** Comment le libellé d'une note est choisi. */
function labelReadingHtml(name, value, label = "") {
  const v = S.vars[name];
  if (!v) return "";
  const degs = v.termes.map((t) => [t.label, interp(t.points, value)]);
  const best = label || degs.reduce((a, b) => (b[1] > a[1] + 1e-12 ? b : a))[0];
  return `${termDegreesText(v, value, best)} → « ${esc(best)} », le terme de plus haut degré`;
}

// ----------------------------------------------------------------- explications des valeurs

/** Une étape d'une évaluation (trace) qui produit `out`. */
const stageFor = (ev, out) => ((ev && ev.etapes) || []).find((st) => out in st.sorties) || null;

/** Le calcul en une ligne d'une défuzzification, avec ses nombres. */
function defuzzLine(ex) {
  const k = ex.calcul || {};
  if (ex.methode === "centroid" && k.somme_mu) {
    return `Σ x·μ(x) / Σ μ(x) = ${nf(k.somme_x_mu, 1)} / ${nf(k.somme_mu, 2)} = <b>${nf(ex.valeur, 1)}</b>`;
  }
  if (ex.methode === "bisector" && k.aire) return `x qui partage l'aire ${nf(k.aire, 2)} en deux moitiés = <b>${nf(ex.valeur, 1)}</b>`;
  if (ex.methode === "mom" && k.hauteur) return `milieu des points de hauteur ${nf(k.hauteur, 2)} (de ${num(k.de)} à ${num(k.a)}) = <b>${nf(ex.valeur, 1)}</b>`;
  return `aucune règle déclenchée : note par défaut = milieu de l'univers = <b>${nf(ex.valeur, 1)}</b>`;
}

/** Note d'une étape (technique, physique, profil, aptitude ou variable déduite) :
 *  d'où elle vient, son calcul, son échelle et son libellé. `st` : l'étape de la trace
 *  (tous les nombres) ; à défaut `pos` et `values` (classements, sans trace). */
function tipScore(out, value, label, { st = null, pos = "", values = null } = {}) {
  const v = S.vars[out];
  if (!v || value == null) return "";
  const kst = ((S.knowledge[pos] || {}).etapes || []).find((s) => s.sorties.includes(out));
  const inputs = st ? Object.keys(st.entrees_floues) : kst ? kst.entrees : [];
  const vals = st ? st.entrees : values || {};
  const sys = st ? st.systeme : kst ? kst.nom : "";
  const nRules = st ? st.nb_regles : kst ? kst.regles : null;
  const ex = st && st.explications_sorties && st.explications_sorties[out];
  const m = methodsOf(st);
  const [lo, hi] = v.univers;
  const fmtIn = (n, x) => (SCORES.includes(n) ? nf(x) : fmtVal(n, x)); // une note garde sa décimale
  const list = inputs.map((n) => `${esc(shortVar(n))}${vals[n] != null ? ` = ${fmtIn(n, vals[n])}` : ""}`).join(" · ");
  const isFinal = out === "aptitude";
  return xt({
    title: isFinal && pos ? `Aptitude — ${esc(posLabel(pos))}` : esc(cap(out)),
    value: `${nf(value)} / ${num(hi)}`,
    what: HELP[out] ? HELP[out].d : esc(v.description || ""),
    sections: [
      [
        "Calcul",
        [
          list && `Entrées de l'étape${sys ? ` « ${esc(sys)} »` : ""} : ${list}`,
          `① fuzzification de chaque entrée ; ② ${nRules != null ? `${nRules} règles` : "ses règles"}${st ? ` (${st.nb_regles_declenchees} déclenchées)` : ""} ; ③ conclusion floue agrégée`,
          ex
            ? `④ ${DEFUZZ_NAMES[ex.methode] || ex.methode} : ${defuzzLine(ex)}`
            : `④ ${DEFUZZ_NAMES[m.defuzzification] || "défuzzification"} de la conclusion → <b>${nf(value)}</b>${st ? "" : " <small>(ouvrez la fiche pour voir chaque nombre)</small>"}`,
        ],
      ],
      ["Par rapport à", `Univers ${num(lo)} – ${num(hi)} : ${num(lo)} = le pire, ${num(hi)} = le meilleur au regard des règles${pos ? ` du poste « ${esc(posLabel(pos))} »` : ""}. Ni un pourcentage, ni une comparaison avec les autres joueurs.`],
      ["Libellé", labelReadingHtml(out, value, label)],
    ],
    more: isFinal ? "chainage" : "defuzzification",
  });
}

/** Explication d'une note pour une ligne de classement (sans trace). */
function tipScoreEntry(e, out, pos) {
  if (!e || !(out === "aptitude" || out in (e.scores || {}))) return "";
  const value = out === "aptitude" ? e.aptitude : e.scores[out];
  const label = out === "aptitude" ? e.aptitude_label : e.labels[out];
  return tipScore(out, value, label, { pos, values: { ...e.joueur.attributs, ...e.scores } });
}

/** Rang dans un classement : tri, voisins, effectifs. */
function tipRank(e, report) {
  const list = [...report.classement].sort((a, b) => a.rang - b.rang);
  const i = list.findIndex((x) => x.joueur.id === e.joueur.id);
  const prev = list[i - 1];
  const next = list[i + 1];
  const who = (x) => `${esc(x.joueur.nom)} ${nf(x.aptitude)}`;
  return xt({
    title: "Rang",
    value: `${e.rang} / ${report.classes}`,
    what: `${report.classes} joueur(s) classé(s) sur ${report.candidats} candidats (${report.exclus.length} exclu(s) par les contraintes ou faute de statistiques).`,
    sections: [
      ["Calcul", [`Tri par aptitude décroissante : ${prev ? `${who(prev)} ≥ ` : ""}<b>${who(e)}</b>${next ? ` ≥ ${who(next)}` : ""}`, "À aptitude égale : ordre alphabétique du nom."]],
      ["Par rapport à", "Les autres joueurs classés avec les mêmes contraintes : le rang change si les candidats changent, l'aptitude non."],
    ],
    more: "classement",
  });
}

const FILTER_USE = {
  age: "la contrainte « Âge maximum »",
  valeur_marche_meur: "la contrainte « Budget maximum »",
  minutes_jouees: "la contrainte « Temps de jeu minimum »",
};

/** Donnée brute d'un joueur : origine, lecture floue, échelle, qui l'utilise. */
function tipRaw(name, value, pos = "", { simulated = false } = {}) {
  const v = S.vars[name];
  const unit = v ? v.unite : varUnit(name);
  const stages = pos && S.knowledge[pos] ? S.knowledge[pos].etapes.filter((st) => st.entrees.includes(name)) : [];
  const uses = [...stages.map((st) => `l'étape « ${esc(st.sorties[0])} »`), FILTER_USE[name]].filter(Boolean);
  const missing = value == null;
  return xt({
    title: esc(varLabel(name)),
    value: missing ? "manquant" : `${fmtVal(name, value)} ${esc(unit || "")}`,
    what: missing
      ? "Absente du fichier des joueurs : les règles qui l'utilisent ne peuvent pas être évaluées, le joueur n'est pas évaluable à ce poste."
      : simulated
        ? "Valeur choisie avec le curseur (le joueur réel n'est pas modifié)."
        : "Donnée brute, lue telle quelle dans le fichier des joueurs.",
    sections: [
      ["Lecture floue", v && !missing ? termDegreesText(v, Math.min(v.univers[1], Math.max(v.univers[0], value))) : ""],
      ["Par rapport à", v ? `Univers ${num(v.univers[0])} – ${num(v.univers[1])} ${esc(unit || "")} ; une valeur hors univers est ramenée à la borne.` : ""],
      ["Utilisée par", uses.length ? uses.join(", ") : name === "contrat_mois_restants" ? "aucune règle ni contrainte : information affichée seulement" : ""],
    ],
    more: "donnees",
  });
}

/** Entrée d'une étape : donnée brute, ou note transmise par une étape précédente. */
function tipInput(name, value, st, etapes, pos) {
  const producer = etapes.find((s) => s !== st && name in s.sorties);
  if (!producer) return tipRaw(name, value, pos);
  return xt({
    title: esc(cap(name)),
    value: nf(value),
    what: `Note produite par l'étape « ${esc(producer.systeme)} » et transmise comme un nombre (chaînage), puis fuzzifiée à nouveau par cette étape.`,
    sections: [["Lecture floue", termDegreesText(S.vars[name], value)]],
    more: "chainage",
  });
}

/** Degré d'un terme pour une observation (valeur, intervalle, catégorie) ou, sans
 *  observation, la courbe du terme et sa formule. */
function tipDegree(v, t, obs, deg) {
  const mu = `μ<sub>${esc(t.label)}</sub>`;
  const prop = `« ${esc(v.description || v.nom)} est ${esc(t.label)} »`;
  let title = `${mu}(x)`;
  let what = `Courbe du terme « ${esc(t.label)} » : ${esc(shapeReading(t))}.`;
  let calc = "";
  if (obs && obs.value != null) {
    title = `${mu}(${num(obs.value, 4)})`;
    what = `Vérité de ${prop} pour ${fmtVal(v.nom, obs.value)} ${esc(v.unite || "")} : ${pctTxt(deg ?? 0)}.`;
    calc = degreeCalc(t, obs.value);
  } else if (obs && obs.band) {
    const a = Math.min(...obs.band);
    const b = Math.max(...obs.band);
    title = `Π(${esc(t.label)})`;
    what = `Valeur connue seulement entre ${num(a, 4)} et ${num(b, 4)} : le degré de ${prop} est le meilleur degré atteint dans l'intervalle (possibilité).`;
    calc = `sup { ${mu}(x) : x ∈ [${num(a, 4)} ; ${num(b, 4)}] } = ${nf(deg ?? 0, 2)}`;
  } else if (obs && obs.term) {
    title = `catégorie « ${esc(obs.term)} »`;
    what = `Seule la catégorie est connue : ${prop} vaut 1 si c'est la catégorie observée, 0 sinon.`;
    calc = t.label === obs.term ? "terme observé → 1" : "autre terme → 0";
  }
  return xt({
    title,
    value: deg != null ? nf(deg, 2) : "",
    what,
    sections: [
      ["Calcul", calc],
      ["Formule", shapeFormulaHtml(t)],
      ["Par rapport à", `0 = pas du tout « ${esc(t.label)} », 1 = pleinement. Univers ${num(v.univers[0])} – ${num(v.univers[1])} ${esc(v.unite || "")}.`],
    ],
    more: "fuzzification",
  });
}

/** Proposition d'une règle : d'où vient son degré. */
function tipAtom(a, st) {
  const mt = a.atome.match(/^(\S+) EST (?:(\S+) )?(\S+)$/);
  if (!mt) return xt({ title: "Proposition", value: nf(a.degre, 2), what: HELP.atome.d, more: "regles" });
  const [, name, hedge, term] = mt;
  const v = S.vars[name];
  const ob = st && st.observations ? st.observations[name] : null;
  const base = st && st.entrees_floues[name] ? st.entrees_floues[name][term] : null;
  const x = st && st.entrees ? st.entrees[name] : null;
  const mu = `μ<sub>${esc(term)}</sub>`;
  const lines = [];
  if (ob && ob.type === "degres") lines.push(`degré transmis par l'étape « ${esc(name)} » (chaînage flou) = ${nf(base ?? a.degre, 2)}`);
  else if (ob && ob.type === "intervalle") lines.push(`meilleur degré sur [${num(ob.min, 4)} ; ${num(ob.max, 4)}] = ${nf(base ?? a.degre, 2)}`);
  else if (ob && ob.type === "categorie") lines.push(`catégorie observée « ${esc(ob.terme)} » → ${nf(base ?? a.degre, 2)}`);
  else if (x != null && v) {
    const t = v.termes.find((tt) => tt.label === term);
    lines.push(`${mu}(${fmtVal(name, x)}) = ${nf(base ?? a.degre, 2)}${t ? ` <small>(${esc(degreeCalc(t, x))})</small>` : ""}`);
  }
  if (hedge && HEDGE_FX[hedge] && base != null) lines.push(`« ${esc(hedge)} » : ${HEDGE_FX[hedge][0]} = ${HEDGE_FX[hedge][0].replace("μ", nf(base, 2))} = ${nf(a.degre, 2)}`);
  return xt({
    title: `« ${esc(v ? shortVar(name) : name)} est ${hedge ? esc(hedge) + " " : ""}${esc(term)} »`,
    value: nf(a.degre, 2),
    what: `Vérité de la proposition = degré calculé à la fuzzification de ${esc(varLabel(name))}.`,
    sections: [["Calcul", lines]],
    more: "fuzzification",
  });
}

/** Force d'une règle : condition, poids, et ce qu'elle implique. */
function tipForce(r, st) {
  const m = methodsOf(st);
  const concl = (r.regle.match(/\sALORS\s+(.*)$/) || [])[1] || "";
  const cond = conditionCalc(r, m);
  const w = r.poids ?? 1;
  return xt({
    title: `Force de la règle ${esc(r.id)}`,
    value: nf(r.force, 2),
    what: `La règle s'applique à ce joueur à ${pctTxt(r.force)}. Sa conclusion « ${fmtRule(concl)} » comptera à hauteur ${nf(r.force, 2)}.`,
    sections: [
      ["Calcul", [`vérité(condition) = ${cond ? `${cond} = ` : ""}${nf(r.verite_antecedent, 2)}`, `α = poids × vérité = ${nf(w, 2)} × ${nf(r.verite_antecedent, 2)} = <b>${nf(r.force, 2)}</b>`]],
      ["Par rapport à", "0 = règle non déclenchée (ne compte pas), 1 = pleinement applicable."],
    ],
    more: "regles",
  });
}

/** Hauteur de coupe d'un terme de sortie : les règles qui le concluent et leur agrégation. */
function tipCut(term, out, st, rename = (t) => t) {
  const ex = st.explications_sorties && st.explications_sorties[out];
  const m = methodsOf(st);
  const h = ((st.conclusions || {})[out] || {})[term] || 0;
  const cs = ((ex && ex.contributions) || []).filter((c) => c.terme === term);
  const name = esc(rename(term));
  const agg = opAgg(m);
  let calc;
  if (cs.length > 1) calc = `h = ${agg.name}(${cs.map((c) => `${esc(c.regle)} ${nf(c.force, 2)}`).join(" ; ")}) = <b>${nf(h, 2)}</b>`;
  else if (cs.length === 1) calc = `une seule règle conclut « ${name} » : ${esc(cs[0].regle)}, force <b>${nf(h, 2)}</b>`;
  else calc = h > 0 ? `h = ${nf(h, 2)}` : `aucune règle ne conclut « ${name} » : h = 0, le terme ne compte pas`;
  return xt({
    title: `Terme « ${name} » de ${esc(out)}`,
    value: nf(h, 2),
    what: h > 0
      ? isClip(m)
        ? `Sa courbe est coupée à ${nf(h, 2)} : μ'(x) = min(${nf(h, 2)} ; μ<sub>${name}</sub>(x)).`
        : `Sa courbe est multipliée par ${nf(h, 2)} : μ'(x) = ${nf(h, 2)} × μ<sub>${name}</sub>(x).`
      : "",
    sections: [["Calcul", calc], ["Formule", shapeFormulaHtml((S.vars[out] || { termes: [] }).termes.find((t) => t.label === term) || {})]],
    more: "implication",
  });
}

/** Les nombres de la défuzzification : grille, sommes, rapport. */
function tipDefuzz(ex, st, out) {
  const k = ex.calcul || {};
  const m = methodsOf(st);
  const [lo, hi] = ex.univers;
  const n = k.points || m.resolution;
  const step = n > 1 ? (hi - lo) / (n - 1) : 0;
  const grid = `${num(n, 0)} abscisses x de ${num(lo)} à ${num(hi)}, tous les ${num(step, 3)}`;
  let sections;
  if (ex.methode === "centroid" && k.somme_mu) {
    sections = [
      ["Calcul", [`Grille : ${grid} ; en chaque x on lit la hauteur μ(x) de la zone colorée`, `Σ μ(x) = ${nf(k.somme_mu, 2)} (surface, en « hauteurs »)`, `Σ x·μ(x) = ${nf(k.somme_x_mu, 2)} (chaque x pondéré par sa hauteur)`, `note = ${nf(k.somme_x_mu, 2)} / ${nf(k.somme_mu, 2)} = <b>${nf(ex.valeur, 2)}</b>`]],
      ["Par rapport à", `Univers de « ${esc(out)} » (${num(lo)} – ${num(hi)}) : la note est l'abscisse du point d'équilibre de la zone.`],
    ];
  } else {
    sections = [["Calcul", defuzzLine(ex)]];
  }
  return xt({ title: `Défuzzification de ${esc(out)}`, value: nf(ex.valeur, 1), what: HELP.centroide.d, sections, more: "defuzzification" });
}

/** Libellé d'une note. */
function tipLabel(out, value, label = "") {
  return xt({ title: `Libellé de ${esc(out)} = ${nf(value, 1)}`, value: label ? `« ${esc(label)} »` : "", what: HELP.libelle.d, sections: [["Calcul", labelReadingHtml(out, value, label)]], more: "libelle" });
}

/** La flèche du pipeline : comment les notes alimentent l'étape finale. */
function tipChain(last) {
  const rows = Object.entries(last.entrees || {})
    .filter(([n]) => S.vars[n])
    .map(([n, x]) => `${esc(n)} = ${nf(x)} → ${termDegreesText(S.vars[n], x)}`);
  return xt({ title: "Chaînage des étapes", what: HELP.chainage.d, sections: [["Ici", rows]], more: "chainage" });
}

/** Niveau de la commande Scout. */
function tipLevel(ev) {
  const sys = S.cmd.sys;
  if (!sys) return "";
  const v = ev.niveau_valeur;
  const near = Math.floor(v + 0.5);
  return xt({
    title: "Niveau du joueur",
    value: `${ev.niveau} / ${sys.niveaux}`,
    what: "Décision finale de la commande Scout, à partir des conclusions floues sur la vitesse, l'accélération et le tacle.",
    sections: [
      ["Calcul", [`v = ${nf(v, 2)} : centre de gravité de la conclusion de l'étape « ${esc(sys.sortie)} »`, `niveau = ⌊v + 0,5⌋ = ⌊${nf(v, 2)} + 0,5⌋ = ${near}${near !== ev.niveau ? `, borné à ${ev.niveau}` : ""}`]],
      ["Par rapport à", `Niveaux 1 à ${sys.niveaux}, chacun un triangle centré sur sa valeur ; seul fort-fort-fort mène au niveau ${sys.niveaux}.`],
      ["Lecture floue", termDegreesText(S.vars[sys.sortie], v)],
    ],
    more: "commande",
  });
}

/** Variable déduite de la commande (vitesse, accélération, tacle). */
function tipDeduced(ev, name) {
  const d = ev.variables[name];
  const v = S.vars[name];
  if (!d || !v) return "";
  const st = stageFor(ev, name);
  const kst = ((S.cmd.sys && S.cmd.sys.etapes) || []).find((s) => s.sorties.includes(name));
  const conc = Object.entries(d.degres || {}).filter(([, x]) => x > 0).map(([t, x]) => `${esc(t)} ${nf(x, 2)}`).join(" · ");
  const ex = st && st.explications_sorties && st.explications_sorties[name];
  return xt({
    title: esc(cmdName(name)),
    value: `${nf(d.valeur, 0)} / ${num(v.univers[1])}`,
    what: `Déduite de ses ${kst ? kst.entrees.length : 3} mesures par ${kst ? `${kst.regles.length} règles` : "ses règles"}. Transmise à la décision finale sous forme floue (ses degrés), pas ce nombre : chaînage flou.`,
    sections: [
      ["Conclusion floue", conc || "aucune règle déclenchée"],
      ["Calcul", ex ? `${DEFUZZ_NAMES[ex.methode] || ex.methode} : ${defuzzLine(ex)} <small>(pour l'affichage)</small>` : `${DEFUZZ_NAMES.centroid} → ${nf(d.valeur, 1)} (pour l'affichage)`],
      ["Libellé", labelReadingHtml(name, d.valeur, d.label)],
    ],
    more: "commande",
  });
}

/** Informations d'une variable (survol d'un nom de variable dans une règle). */
function tipVar(name) {
  const v = S.vars[name];
  if (!v) return "";
  return xt({
    title: esc(v.description || name),
    value: esc(v.unite || ""),
    what: `Variable linguistique <code>${esc(name)}</code>, définie de ${num(v.univers[0])} à ${num(v.univers[1])}.`,
    sections: [["Termes", v.termes.map((t) => `<b>${esc(t.label)}</b> : ${esc(shapeText(t))}`)]],
    more: "fuzzification",
  });
}

// Infobulles construites au survol (grands tableaux) : la ligne porte data-id, le tableau data-src.
function rowEntry(el) {
  const row = el.closest("[data-id]");
  const src = el.closest("[data-src]");
  if (!row || !src) return null;
  const id = row.dataset.id;
  if (src.dataset.src === "search") {
    const r = S.search.report;
    const e = r && r.classement.find((x) => x.joueur.id === id);
    return e ? { e, pos: r.poste.code, report: r } : null;
  }
  if (src.dataset.src === "short") {
    const it = (S.shortEvals || []).find((x) => x.id === id && x.position === row.dataset.pos);
    return it && !it.ev.error ? { e: it.ev, pos: it.position } : null;
  }
  if (src.dataset.src === "cmd") {
    const r = S.cmd.report;
    const e = r && r.classement.find((x) => x.joueur.id === id);
    return e ? { e, report: r } : null;
  }
  return null;
}

const TIP_FNS = {
  rank: (el) => {
    const r = rowEntry(el);
    return r && r.report ? tipRank(r.e, r.report) : "";
  },
  score: (el) => {
    const r = rowEntry(el);
    return r ? tipScoreEntry(r.e, el.dataset.k, r.pos) : "";
  },
  raw: (el) => {
    const r = rowEntry(el);
    const name = el.dataset.name;
    return r ? tipRaw(name, r.e.joueur.attributs[name], r.pos) : "";
  },
  cmdlevel: (el) => {
    const r = rowEntry(el);
    return r ? tipLevel(r.e) : "";
  },
  cmdded: (el) => {
    const r = rowEntry(el);
    return r ? tipDeduced(r.e, el.dataset.k) : "";
  },
  var: (el) => tipVar(el.dataset.name),
};

// ----------------------------------------------------------------- l'infobulle elle-même

const XT = { anchor: null, timer: 0, pinned: false };
const TIP_SEL = "[data-tip],[data-help],[data-tipfn]";
/** Un clic sur ces éléments fait déjà autre chose : il n'épingle pas l'infobulle. */
const BUSY_SEL = "[data-act], a, button, summary, label, select, input, textarea";

/** Élément flottant (infobulle) : recréé s'il a disparu avec un contenu remplacé. */
function overlayEl(id, cls) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("div");
    el.id = id;
    el.className = cls;
    el.hidden = true;
    if (id === "xtip") el.setAttribute("role", "tooltip");
    document.body.appendChild(el);
  }
  return el;
}

/** Une boîte de dialogue modale (la fiche) passe au-dessus de tout le reste de la page :
 *  une infobulle sur son contenu doit être placée dans la boîte elle-même. */
const overlayHost = (anchor) => (anchor && anchor.closest && anchor.closest("dialog[open]")) || document.body;

function tipContent(el) {
  if (el.dataset.tipfn) return (TIP_FNS[el.dataset.tipfn] || (() => ""))(el);
  if (el.dataset.tip) return el.dataset.tip;
  return helpHtml(el.dataset.help);
}

function showTip(anchor, pinned = false) {
  clearTimeout(XT.timer); // un survol en attente ne doit pas remplacer une infobulle épinglée
  let html = "";
  try {
    html = tipContent(anchor);
  } catch (err) {
    console.error(err);
  }
  if (!html) return;
  const el = overlayEl("xtip", "xtip");
  const host = overlayHost(anchor);
  if (el.parentNode !== host) host.appendChild(el);
  const pinnable = anchor.matches(".help") || !anchor.closest(BUSY_SEL);
  el.innerHTML =
    html +
    (pinned
      ? `<button type="button" class="xt-close" data-xt-close aria-label="Fermer l'explication">✕</button>`
      : pinnable
        ? `<div class="xt-pin">Clic : garder l'explication ouverte</div>`
        : "");
  el.classList.toggle("pinned", pinned);
  el.hidden = false;
  if (XT.anchor && XT.anchor !== anchor) XT.anchor.removeAttribute("aria-describedby");
  anchor.setAttribute("aria-describedby", "xtip"); // lu par les lecteurs d'écran
  Object.assign(XT, { anchor, pinned });
  placeTip(el, anchor);
}

function hideTip(force = false) {
  clearTimeout(XT.timer);
  if (XT.pinned && !force) return;
  const el = document.getElementById("xtip");
  if (el) el.hidden = true;
  if (XT.anchor) XT.anchor.removeAttribute("aria-describedby");
  Object.assign(XT, { anchor: null, pinned: false });
}

function placeTip(el, anchor) {
  const r = anchor.getBoundingClientRect();
  el.style.left = "0px";
  el.style.top = "0px";
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
  let top = r.bottom + 8;
  if (top + h > window.innerHeight - 8) top = r.top - h - 8 >= 8 ? r.top - h - 8 : Math.max(8, window.innerHeight - h - 8);
  el.style.left = `${Math.max(8, left)}px`;
  el.style.top = `${top}px`;
}

document.addEventListener("mouseover", (e) => {
  if (XT.pinned) return;
  const a = e.target.closest && e.target.closest(TIP_SEL);
  if (!a) {
    if (XT.anchor && !XT.anchor.isConnected) hideTip();
    return;
  }
  if (a === XT.anchor || a.closest("#xtip")) return;
  clearTimeout(XT.timer);
  XT.timer = setTimeout(() => showTip(a), XT.anchor ? 0 : 160);
});

document.addEventListener("mouseout", (e) => {
  if (XT.pinned) return;
  const from = e.target.closest && e.target.closest(TIP_SEL);
  if (!from) return;
  const to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest(TIP_SEL) : null;
  if (to === from) return;
  clearTimeout(XT.timer);
  if (!to) hideTip();
});

document.addEventListener("focusin", (e) => {
  if (XT.pinned) return;
  if (e.target.matches && e.target.matches(TIP_SEL)) showTip(e.target);
});
document.addEventListener("focusout", (e) => {
  if (e.target === XT.anchor) hideTip();
});

document.addEventListener("click", (e) => {
  if (e.target.closest("[data-xt-close]")) return hideTip(true);
  const guide = e.target.closest("[data-guide-player]");
  if (guide) {
    e.preventDefault();
    S.guide ={ ...(S.guide || {}), pos: guide.dataset.pos, id: guide.dataset.guidePlayer, input: "" };
    const body = document.getElementById("g-body");
    if (body) delete body.dataset.ready; // déjà sur le guide : recharger avec ce joueur
    if (location.hash === "#/guide") route();
    else location.hash = "#/guide";
    return;
  }
  const help = e.target.closest(".help");
  if (help) {
    // Dans un <summary> ou un <label>, le clic sur « ? » ne doit ni plier ni cocher.
    e.preventDefault();
    if (XT.pinned && XT.anchor === help) return hideTip(true);
    return showTip(help, true);
  }
  if (e.target.closest("#xtip")) {
    if (e.target.closest("a")) hideTip(true);
    return;
  }
  const a = e.target.closest(TIP_SEL);
  if (a && !a.closest(BUSY_SEL)) return XT.pinned && XT.anchor === a ? hideTip(true) : showTip(a, true);
  if (XT.pinned) hideTip(true);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && XT.anchor) return hideTip(true);
  if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".help")) {
    e.preventDefault();
    if (XT.pinned && XT.anchor === e.target) hideTip(true);
    else showTip(e.target, true);
  }
});

const followTip = () => {
  if (!XT.anchor) return;
  if (!XT.pinned || !XT.anchor.isConnected) return hideTip(true);
  placeTip(document.getElementById("xtip"), XT.anchor);
};
window.addEventListener("scroll", followTip, true);
window.addEventListener("resize", followTip);

// ----------------------------------------------------------------- page « Comment ça marche »

const GUIDE_TOC = [
  ["vue", "Vue d'ensemble"],
  ["donnees", "① Données"],
  ["contraintes", "② Contraintes"],
  ["fuzzification", "③ Fuzzification"],
  ["regles", "④ Règles"],
  ["implication", "⑤ Implication, agrégation"],
  ["defuzzification", "⑥ Défuzzification"],
  ["libelle", "⑦ Libellé"],
  ["chainage", "⑧ Chaînage → aptitude"],
  ["classement", "⑨ Classement"],
  ["commande", "Commande Scout"],
  ["formes", "Formes des courbes"],
  ["formules", "Toutes les formules"],
  ["glossaire", "Glossaire"],
];

/** Section du guide visée par l'adresse (#/guide/regles → « regles »). */
const guideSection = () => location.hash.replace(/^#\/?/, "").split("/")[1] || "";

function guideScroll() {
  const el = guideSection() && document.getElementById("g-" + guideSection());
  if (el) el.scrollIntoView({ block: "start" });
  else window.scrollTo(0, 0);
}

/** Déjà sur le guide : un changement de section ne fait que défiler. */
function guideInPlace() {
  const body = document.getElementById("g-body");
  if (!body || !body.dataset.ready) return false;
  guideScroll();
  return true;
}

async function renderGuide() {
  const g = (S.guide = S.guide || { pos: "", id: "", input: "" });
  if (!S.knowledge[g.pos]) g.pos = S.search.position;
  $("#view").innerHTML = `
    <section class="page-head"><h1>Comment ça marche</h1>
      <p>Le chemin complet d'un joueur, de ses statistiques jusqu'à son rang : chaque étape est expliquée avec ses formules, puis appliquée à un vrai joueur. Partout dans l'application, survolez une valeur pour voir son calcul, ou cliquez sur ${helpBtn("logique_floue")} pour l'explication d'une notion.</p></section>
    <div class="toolbar panel g-pick">
      ${positionSelect("g-pos", g.pos, "Poste de l'exemple")}
      <label class="field"><span>Joueur de l'exemple</span><select id="g-player" disabled><option>Chargement…</option></select></label>
      <p class="muted small grow">Tous les nombres des exemples sont ceux de ce joueur, calculés par le serveur avec les bases de connaissances actuelles : ils changent si vous modifiez une règle dans « Connaissances ».</p>
    </div>
    <nav class="g-toc" aria-label="Sommaire">${GUIDE_TOC.map(([k, t]) => `<a href="#/guide/${k}">${esc(t)}</a>`).join("")}</nav>
    <div id="g-body"><p class="loading">Calcul de l'exemple…</p></div>`;
  await guideLoad();
}

let guideSeq = 0;
async function guideLoad() {
  const g = S.guide;
  const seq = ++guideSeq;
  let report = null;
  let ev = null;
  try {
    report = await api("/rankings", { position: g.pos });
    const ids = report.classement.map((e) => e.joueur.id);
    if (!ids.includes(g.id)) g.id = ids[0] || "";
    if (g.id) ev = await api("/evaluations", { position: g.pos, player_id: g.id, trace: true });
    await cmdEnsure().catch(() => null);
  } catch (err) {
    if (seq === guideSeq && $("#g-body")) $("#g-body").innerHTML = `<p class="error">${esc(err.message)}</p>`;
    return;
  }
  const body = $("#g-body");
  if (seq !== guideSeq || !body) return;
  const sel = $("#g-player");
  sel.innerHTML = report.classement
    .map((e) => `<option value="${esc(e.joueur.id)}" ${e.joueur.id === g.id ? "selected" : ""}>#${e.rang} ${esc(e.joueur.nom)} — aptitude ${nf(e.aptitude)}</option>`)
    .join("");
  sel.disabled = !report.classement.length;
  Object.assign(g, { report, ev });
  body.innerHTML = ev
    ? guideSectionsHtml(ev, report)
    : `<div class="empty panel"><strong>Aucun joueur évaluable à ce poste.</strong><p>Choisissez un autre poste.</p></div>`;
  body.dataset.ready = "1";
  guideScroll();
}

/** Numéro de chaque étape du parcours (pastille ronde ; le texte écrit « l'étape ③ »). */
const G_NUM = { donnees: "1", contraintes: "2", fuzzification: "3", regles: "4", implication: "5", defuzzification: "6", libelle: "7", chainage: "8", classement: "9" };

/** Une section : explication générale à gauche, exemple chiffré du joueur à droite. */
function gSec(key, title, sub, text, example = "", who = "") {
  return `<section class="panel g-sec" id="g-${key}">
    <h2>${G_NUM[key] ? `<span class="g-num">${G_NUM[key]}</span>` : ""}${title}${sub ? ` <small>${sub}</small>` : ""}</h2>
    <div class="g-cols${example ? "" : " one"}"><div class="g-text">${text}</div>
      ${example ? `<div class="g-ex"><h4>Exemple${who ? ` — ${esc(who)}` : ""}</h4>${example}</div>` : ""}</div></section>`;
}
const fbox = (html, note = "") => `<div class="g-formula">${html}${note ? `<small>${note}</small>` : ""}</div>`;

function guideSectionsHtml(ev, report) {
  const who = ev.joueur.nom;
  const st0 = ev.etapes[0];
  const out0 = Object.keys(st0.sorties)[0];
  return [
    guideOverview(ev, report),
    guideData(ev, who),
    guideConstraints(ev, who),
    guideFuzz(ev, who),
    guideRules(ev, who, st0, out0),
    guideImplication(ev, who, st0, out0),
    guideDefuzz(ev, who, st0, out0),
    guideLabel(ev, who, st0, out0),
    guideChain(ev, who),
    guideRanking(ev, who, report),
    guideCommand(),
    guideShapes(),
    guideFormulas(st0),
    guideGlossary(),
  ].join("");
}

/** Vue d'ensemble : pourquoi flou, et le parcours chiffré en neuf étapes. */
function guideOverview(ev, report) {
  const st0 = ev.etapes[0];
  const out0 = Object.keys(st0.sorties)[0];
  const in0 = Object.keys(st0.entrees)[0];
  const v0 = S.vars[in0];
  const x0 = st0.entrees[in0];
  const degs0 = st0.entrees_floues[in0] || {};
  const t0 = Object.keys(degs0).reduce((a, b) => (degs0[b] > degs0[a] ? b : a), Object.keys(degs0)[0]);
  const r0 = st0.regles_declenchees[0];
  const cut = Object.values((st0.conclusions || {})[out0] || {}).filter((d) => d > 0).length;
  const rank = report.classement.find((e) => e.joueur.id === ev.joueur.id);
  const steps = [
    ["donnees", "Données", `${esc(shortVar(in0))} = ${fmtVal(in0, x0)}`, "les statistiques du joueur"],
    ["contraintes", "Contraintes", "classé", "filtres vrai / faux"],
    ["fuzzification", "Fuzzification", `μ<sub>${esc(t0)}</sub> = ${nf(degs0[t0], 2)}`, "nombre → degrés"],
    ["regles", "Règles", r0 ? `${esc(r0.id)} : α = ${nf(r0.force, 2)}` : "aucune", "SI … ALORS …"],
    ["implication", "Agrégation", `${cut} terme(s) coupé(s)`, "conclusion floue"],
    ["defuzzification", "Défuzzification", `${esc(out0)} = ${nf(st0.sorties[out0])}`, "zone → nombre"],
    ["libelle", "Libellé", `« ${esc(stageLabel(st0, out0))} »`, "nombre → mot"],
    ["chainage", "Chaînage", `aptitude = ${nf(ev.aptitude)}`, "4 étapes enchaînées"],
    ["classement", "Classement", rank ? `rang ${rank.rang} / ${report.classes}` : "–", "tri par aptitude"],
  ];
  const flow = `<ol class="g-flow">${steps
    .map(([k, t, val, sub]) => `<li><a href="#/guide/${k}"><span class="g-num">${G_NUM[k]}</span><strong>${t}</strong><b>${val}</b><small>${sub}</small></a></li>`)
    .join("")}</ol>`;
  return `<section class="panel g-sec" id="g-vue"><h2>Vue d'ensemble <small>de l'entrée à la sortie, pour ${esc(ev.joueur.nom)} au poste « ${esc(posLabel(ev.poste))} »</small></h2>
    <p class="g-lead">Fuzzy Scouting note chaque joueur pour un poste avec un <b>système expert flou</b> : des règles de recruteur écrites en clair (« SI buts /90 est élevé ET tirs cadrés est bonne ALORS technique est excellente ») appliquées à ses statistiques. Chaque verdict est accompagné de son calcul complet. Cliquez sur une étape pour l'ouvrir.</p>
    ${flow}
    ${guideWhyFuzzy(ev)}</section>`;
}

/** Logique classique (seuil) contre logique floue (pente), sur l'âge « jeune ». */
function guideWhyFuzzy(ev) {
  const v = S.vars.age;
  if (!v) return "";
  const t = v.termes.find((x) => x.label === "jeune") || v.termes[0];
  const [lo, hi] = v.univers;
  let cut = lo;
  for (let i = 0; i <= 480; i++) {
    const x = lo + ((hi - lo) * i) / 480;
    if (interp(t.points, x) >= 0.5) cut = x;
  }
  cut = Math.round(cut * 2) / 2;
  const crisp = { nom: "", description: "seuil classique", univers: v.univers, unite: v.unite, termes: [{ label: t.label, type: "", parametres: [cut], points: [[lo, 1], [cut, 1], [cut, 0], [hi, 0]] }] };
  const fuzzy = { ...v, termes: [t] };
  const age = ev.joueur.attributs.age;
  const a1 = cut - 0.5;
  const a2 = cut + 0.5;
  const mu = (x) => nf(interp(t.points, x), 2);
  return `<div class="g-why">
    <div><h4>Logique classique : « ${esc(t.label)} » si âge ≤ ${num(cut)} ans</h4>${mfChart(crisp, age, VALUES_CHART)}
      <p class="small">${num(a1)} ans → 1 (jeune) ; ${num(a2)} ans → 0 (pas jeune) : un an d'écart fait tout basculer.</p></div>
    <div><h4>Logique floue : « ${esc(t.label)} » ${esc(shapeReading(t))}</h4>${mfChart(fuzzy, age, VALUES_CHART)}
      <p class="small">${num(a1)} ans → ${mu(a1)} ; ${num(a2)} ans → ${mu(a2)} : la transition est progressive. ${age != null ? `${esc(ev.joueur.nom)} (${num(age)} ans) est « ${esc(t.label)} » à ${mu(age)}.` : ""}</p></div>
  </div>`;
}

function guideData(ev, who) {
  const k = S.knowledge[ev.poste];
  const rows = (k ? k.entrees_requises : [])
    .map((n) => {
      const v = S.vars[n];
      const x = ev.joueur.attributs[n];
      const by = k.etapes.filter((st) => st.entrees.includes(n)).map((st) => esc(st.sorties[0])).join(", ");
      return `<tr><th scope="row">${esc(varLabel(n))}</th><td class="num"${tipAttr(tipRaw(n, x, ev.poste))}>${x == null ? "–" : fmtVal(n, x)} <small>${esc(v ? v.unite : "")}</small></td>
        <td class="num">${v ? `${num(v.univers[0])} – ${num(v.univers[1])}` : ""}</td><td>${by}</td></tr>`;
    })
    .join("");
  return gSec(
    "donnees",
    "Les données d'entrée",
    "une ligne du fichier des joueurs",
    `<p>Tout part d'une ligne du fichier des joueurs : identité, âge, taille, temps de jeu, valeur marchande et statistiques de la saison. Les statistiques de volume sont ramenées à 90 minutes (« /90 ») pour comparer un titulaire et un remplaçant ; les autres sont des pourcentages ou des mesures.</p>
     <p>Chaque poste n'utilise que les statistiques citées par ses règles, et il les lui faut toutes : à défaut, le joueur n'est pas évaluable à ce poste (« statistiques manquantes »).</p>
     <p>Chaque statistique est une <b>variable linguistique</b> ${helpBtn("variable")} : elle a un <b>univers</b> ${helpBtn("univers")} (ses valeurs possibles) et des <b>termes</b> ${helpBtn("terme")}. Une valeur hors de l'univers est ramenée à la borne la plus proche, avec un avertissement.</p>`,
    `<div class="table-wrap"><table class="stats"><thead><tr><th>Statistique</th><th class="num">Valeur</th><th class="num">Univers</th><th>Utilisée par</th></tr></thead><tbody>${rows}</tbody></table></div>`,
    who,
  );
}

function guideConstraints(ev, who) {
  const a = ev.joueur.attributs;
  const p = ev.joueur;
  const f = S.search;
  const r = f.report && f.report.poste.code === ev.poste ? f.report : null;
  const ranked = r && r.classement.find((e) => e.joueur.id === p.id);
  const skipped = r && r.exclus.find((s) => s.id === p.id);
  const status = !r
    ? ""
    : ranked
      ? `<p>Avec les contraintes actuelles de l'onglet <a href="#/recherche">Recherche</a>${r.filtres.length ? ` (${r.filtres.map(esc).join(", ")})` : " (aucune)"}, ce joueur est <b>classé ${ranked.rang}<sup>e</sup></b>.</p>`
      : skipped
        ? `<p>Avec les contraintes actuelles de l'onglet <a href="#/recherche">Recherche</a>, ce joueur est <b>exclu</b> : ${esc(skipped.raison)}.</p>`
        : "";
  const fact = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
  return gSec(
    "contraintes",
    "Contraintes strictes",
    "avant la logique floue",
    `<p>Les contraintes de la recherche sont des tests <b>classiques</b>, vrais ou faux, appliqués avant toute logique floue : un joueur est soit classé, soit exclu avec la raison.</p>
     <ul class="g-list">
       <li><b>Budget maximum</b> : <span class="fx">valeur marchande ≤ budget</span></li>
       <li><b>Âge maximum</b> : <span class="fx">âge ≤ âge maximum</span></li>
       <li><b>Temps de jeu minimum</b> : <span class="fx">minutes jouées ≥ minimum</span></li>
       <li><b>Nationalité</b>, <b>poste naturel</b> : égalité exacte</li>
     </ul>
     <p>Une valeur inconnue alors que le filtre est actif exclut le joueur. Les critères <i>vagues</i> (« rapide », « jeune et déjà titulaire ») ne sont pas des filtres : ils sont dans les règles floues, qui les notent progressivement.</p>`,
    `<dl class="facts">${fact("Âge", a.age != null ? `${nf(a.age, 0)} ans` : "–")}${fact("Valeur", a.valeur_marche_meur != null ? `${nf(a.valeur_marche_meur)} M€` : "–")}${fact("Temps de jeu", a.minutes_jouees != null ? `${nf(a.minutes_jouees, 0)} min` : "–")}${fact("Nationalité", esc(p.nationalite || "–"))}${fact("Poste naturel", esc(posLabel(p.poste)))}</dl>${status}`,
    who,
  );
}

/** Statistiques brutes de toutes les étapes (pas les notes transmises). */
function guideRawInputs(ev) {
  const produced = new Set(ev.etapes.flatMap((st) => Object.keys(st.sorties)));
  const out = [];
  for (const st of ev.etapes) for (const n of Object.keys(st.entrees)) if (!produced.has(n) && !out.some((o) => o.n === n)) out.push({ n, st });
  return out;
}

function guideFuzzExample(ev) {
  const g = S.guide;
  const inputs = guideRawInputs(ev);
  const cur = inputs.find((i) => i.n === g.input) || inputs[0];
  if (!cur) return "";
  const v = S.vars[cur.n];
  const x = cur.st.entrees[cur.n];
  return `<label class="field"><span>Statistique</span><select id="g-input">${inputs
    .map((i) => `<option value="${esc(i.n)}" ${i === cur ? "selected" : ""}>${esc(varLabel(i.n))} (${esc(i.st.systeme)})</option>`)
    .join("")}</select></label>
    <p class="small"><b>${esc(varLabel(cur.n))}</b> = ${fmtVal(cur.n, x)} ${esc(v.unite || "")} : on lit chaque courbe à cette abscisse.</p>
    ${mfChart(v, x, { w: 360, h: 140, values: true })}
    ${mfValuesHtml(v, { value: x }, cur.st.entrees_floues[cur.n])}`;
}

function guideFuzz(ev, who) {
  return gSec(
    "fuzzification",
    "Fuzzification",
    "d'un nombre à des degrés",
    `<p>Une règle ne parle pas de nombres mais de mots : « buts /90 est <i>élevé</i> ». Pour savoir à quel point c'est vrai, on lit la courbe du terme à l'abscisse de la valeur mesurée : c'est le <b>degré d'appartenance</b> ${helpBtn("degre")}, entre 0 (faux) et 1 (vrai).</p>
     ${fbox(`degré(« x est T ») = μ<sub>T</sub>(x) ∈ [0 ; 1]`, "pour chaque terme T de la variable")}
     <p>Les courbes sont des segments de droite entre leurs paramètres (voir <a href="#/guide/formes">Formes des courbes</a>) : pour une rampe montante (a ; b), μ(x) = (x − a) / (b − a) entre a et b. Deux termes voisins se chevauchent, si bien qu'une valeur est souvent un peu « moyenne » et un peu « élevée » à la fois ; la somme des degrés ne vaut pas forcément 1.</p>
     <p>Une mesure imprécise est aussi possible (commande Scout) : pour un intervalle [a ; b], le degré est le meilleur atteint dans l'intervalle ; pour une catégorie, 1 pour le terme choisi et 0 pour les autres.</p>`,
    `<div id="g-fuzz-ex">${guideFuzzExample(ev)}</div>`,
    who,
  );
}

function guideOpsTable(m) {
  const row = (label, help, ops, active, ex) =>
    Object.entries(ops)
      .map(
        ([key, op], i) => `<tr class="${key === active ? "on" : ""}">${i === 0 ? `<th scope="rowgroup" rowspan="${Object.keys(ops).length}">${label} ${helpBtn(help)}</th>` : ""}
        <td>${esc(op.name)}</td><td><span class="fx">${op.f}</span></td><td class="num">${nf(op.ex, 2)}</td><td>${key === active ? "✓ utilisé" : ""}</td></tr>`,
      )
      .join("") + (ex || "");
  return `<div class="table-wrap"><table class="stats g-ops"><thead><tr><th>Connecteur</th><th>Opérateur</th><th>Formule</th><th class="num">a = 0,8 ; b = 0,3</th><th></th></tr></thead><tbody>
    ${row("ET", "et", AND_OPS, m.et)}${row("OU", "ou", OR_OPS, m.ou)}
    <tr class="on"><th scope="row">NON ${helpBtn("non")}</th><td>complément</td><td><span class="fx">1 − a</span></td><td class="num">0,2</td><td>✓ utilisé</td></tr>
    <tr><th scope="row">très / assez ${helpBtn("modificateur")}</th><td>modificateurs</td><td><span class="fx">a² · √a · a³</span></td><td class="num">0,64 · 0,89 · 0,51</td><td></td></tr>
  </tbody></table></div>`;
}

function ruleBlock(r, st) {
  return `<ol class="rules"><li class="rule">
    <div class="rule-force"${tipAttr(tipForce(r, st))}><b>${nf(r.force, 2)}</b><span class="meter"><i class="acc" style="width:${r.force * 100}%"></i></span></div>
    <div><p class="rule-text"><span class="rule-id">${esc(r.id)}</span> ${fmtRule(r.regle)}</p>${r.description ? `<p class="rule-desc">${esc(r.description)}</p>` : ""}${ruleCalcHtml(r, st)}</div></li></ol>`;
}

function guideRules(ev, who, st0, out0) {
  const m = methodsOf(st0);
  const fired = st0.regles_declenchees;
  const r = fired[0];
  const neg = fired.find((x) => x !== r && /N'EST PAS|\bNON\b/.test(x.regle));
  const example = r
    ? `<p class="small">Étape « ${esc(st0.systeme)} » : ${st0.nb_regles_declenchees} règle(s) déclenchée(s) sur ${st0.nb_regles}. La plus forte :</p>${ruleBlock(r, st0)}
       <ol class="g-steps small">
         <li>Chaque proposition prend son degré calculé à l'étape ③ : ${(r.atomes || []).map((a) => `${fmtRule(a.atome)} = <b>${nf(a.degre, 2)}</b>`).join(" ; ")}.</li>
         <li>La condition combine ces degrés : ${conditionCalc(r, m) || "…"} = <b>${nf(r.verite_antecedent, 2)}</b>.</li>
         <li>Force : poids ${nf(r.poids ?? 1, 2)} × ${nf(r.verite_antecedent, 2)} = <b>${nf(r.force, 2)}</b>.</li>
       </ol>
       ${neg ? `<p class="small">Une règle avec négation : « n'est pas » vaut 1 − μ.</p>${ruleBlock(neg, st0)}` : ""}`
    : `<p class="muted">Aucune règle déclenchée à cette étape : la note sera la note par défaut.</p>`;
  return gSec(
    "regles",
    "Règles et force d'activation",
    "le raisonnement de l'expert",
    `<p>Une règle ${helpBtn("regle")} s'écrit <span class="fx">SI condition ALORS sortie EST terme</span>, avec un poids facultatif. La condition combine des propositions « variable est terme » dont la vérité est le degré calculé à l'étape ③. Les connecteurs généralisent les tables de vérité de la logique classique (famille ${esc(FAMILIES[m.famille] || m.famille)} pour cette base) :</p>
     ${guideOpsTable(m)}
     ${fbox(`force α = poids × vérité(condition)`, "0 = règle non déclenchée ; 1 = pleinement applicable")}
     <p>Toutes les règles d'une étape sont évaluées en même temps, sans ordre : c'est le <b>modus ponens généralisé</b>. De « A ⇒ B » et « A est vrai à α », on conclut « B à hauteur α ». Une règle de force 0 ne participe pas.</p>`,
    example,
    who,
  );
}

function guideImplication(ev, who, st0, out0) {
  const m = methodsOf(st0);
  const ex = st0.explications_sorties[out0];
  const concl = st0.conclusions[out0] || {};
  const rows = (ex.contributions || [])
    .map((c) => `<tr><td>${esc(c.regle)}</td><td>${esc(out0)} est <b>${esc(c.terme)}</b></td><td class="num">${nf(c.force, 2)}</td></tr>`)
    .join("");
  const heights = Object.entries(concl)
    .map(([t, h]) => {
      const cs = (ex.contributions || []).filter((c) => c.terme === t);
      return `<li><b>${esc(t)}</b> : ${cs.length > 1 ? `${opAgg(m).name}(${cs.map((c) => nf(c.force, 2)).join(" ; ")}) = ` : ""}<b>${nf(h, 2)}</b>${cs.length ? "" : " <span class='muted'>(aucune règle)</span>"}</li>`;
    })
    .join("");
  const clip = isClip(m);
  return gSec(
    "implication",
    "Implication et agrégation",
    "des règles à une conclusion floue",
    `<p>Une règle de force α n'affirme sa conclusion qu'<b>à hauteur α</b> ${helpBtn("implication")} : la courbe du terme conclu est ${clip ? "coupée" : "multipliée"} par α.</p>
     ${fbox(clip ? `μ'(x) = min(α ; μ<sub>T</sub>(x))` : `μ'(x) = α × μ<sub>T</sub>(x)`, clip ? "implication de Mamdani (coupe)" : "implication de Larsen (mise à l'échelle)")}
     <p>Plusieurs règles peuvent conclure le même terme : on garde ${opAgg(m) === OR_OPS.max ? "la plus forte" : `leur ${opAgg(m).name}`} ${helpBtn("coupe")}. Puis les termes ${clip ? "coupés" : "réduits"} sont réunis : en chaque point x, on garde la plus haute des courbes ${helpBtn("agregation")}.</p>
     ${fbox(`h<sub>T</sub> = ${opAgg(m).name}{ α<sub>r</sub> : règle r conclut T }<br>μ(x) = ${opAgg(m).name}<sub>T</sub> ${clip ? "min(h<sub>T</sub> ; μ<sub>T</sub>(x))" : "h<sub>T</sub> × μ<sub>T</sub>(x)"}`)}
     <p>Le résultat est la <b>zone colorée</b> : la conclusion floue de l'étape, qui dit « plutôt bonne, un peu excellente » plutôt qu'un nombre.</p>`,
    `<div class="table-wrap"><table class="stats"><thead><tr><th>Règle</th><th>Conclusion</th><th class="num">Force</th></tr></thead><tbody>${rows || `<tr><td colspan="3" class="muted">Aucune règle déclenchée.</td></tr>`}</tbody></table></div>
     <p class="small">Hauteur de chaque terme de « ${esc(out0)} » :</p><ul class="g-list small">${heights}</ul>
     ${outputExplainHtml(st0, out0)}`,
    who,
  );
}

function guideDefuzz(ev, who, st0, out0) {
  const ex = st0.explications_sorties[out0];
  const k = ex.calcul || {};
  const m = methodsOf(st0);
  const [lo, hi] = ex.univers;
  const xs = Array.from({ length: 11 }, (_, i) => lo + ((hi - lo) * i) / 10);
  const sample = xs
    .map((x) => {
      const mu = interp(ex.points, x);
      return `<tr><td class="num">${num(x)}</td><td class="num">${nf(mu, 3)}</td><td class="num">${nf(x * mu, 2)}</td></tr>`;
    })
    .join("");
  const n = k.points || m.resolution;
  const example =
    ex.methode === "centroid" && k.somme_mu
      ? `<p class="small">La zone de « ${esc(out0)} » est lue sur ${num(n, 0)} points de ${num(lo)} à ${num(hi)}. Extrait (1 point sur ${Math.round((n - 1) / 10)}) :</p>
         <div class="table-wrap"><table class="stats g-sample"><thead><tr><th class="num">x</th><th class="num">μ(x)</th><th class="num">x · μ(x)</th></tr></thead><tbody>${sample}</tbody></table></div>
         ${fbox(`note = Σ x·μ(x) / Σ μ(x) = ${nf(k.somme_x_mu, 2)} / ${nf(k.somme_mu, 2)} = <b>${nf(ex.valeur, 2)}</b>`, `sommes sur les ${num(n, 0)} points`)}
         ${balanceSvg(ex)}`
      : `<p>${defuzzLine(ex)}</p>`;
  return gSec(
    "defuzzification",
    "Défuzzification",
    "de la zone floue à la note",
    `<p>La conclusion floue doit être résumée par un seul nombre, la note ${helpBtn("note")}. La méthode utilisée est le <b>centre de gravité</b> ${helpBtn("centroide")} : l'abscisse où la zone colorée tiendrait en équilibre sur une pointe.</p>
     ${fbox(`note = Σ<sub>i</sub> x<sub>i</sub> · μ(x<sub>i</sub>) / Σ<sub>i</sub> μ(x<sub>i</sub>)`, `x<sub>0</sub> = ${num(lo)}, x<sub>1</sub>, …, x<sub>${num(n - 1, 0)}</sub> = ${num(hi)} : ${num(n, 0)} points régulièrement espacés`)}
     <p>Σ μ mesure la surface de la zone ; Σ x·μ pondère chaque abscisse par sa hauteur. La note penche donc vers les termes les plus fortement conclus, et varie continûment : un petit progrès d'une statistique donne un petit progrès de la note.</p>
     <p class="small">Autres méthodes possibles (choix dans l'éditeur) : <b>bissectrice</b>, l'abscisse qui partage la surface en deux moitiés égales ; <b>moyenne des maxima</b>, le milieu de la zone la plus haute. Si aucune règle ne se déclenche, la zone est vide : note par défaut = milieu de l'univers ${helpBtn("defaut")}.</p>`,
    example,
    who,
  );
}

/** La zone agrégée posée sur une pointe au centre de gravité. */
function balanceSvg(ex) {
  const w = 420;
  const h = 118;
  const pad = { l: 8, r: 8, t: 10, b: 30 };
  const [lo, hi] = ex.univers;
  const X = (x) => pad.l + ((x - lo) / (hi - lo)) * (w - pad.l - pad.r);
  const Y = (m) => pad.t + (1 - m) * (h - pad.t - pad.b);
  const pts = ex.points.map(([x, m]) => `${X(x).toFixed(1)},${Y(m).toFixed(1)}`).join(" L");
  const cx = X(ex.valeur);
  const y0 = Y(0);
  return `<svg class="out-chart g-balance" viewBox="0 0 ${w} ${h}" data-ref="${chartRef({ ex, w, h, pad })}" role="img" aria-label="Point d'équilibre de la zone : ${nf(ex.valeur, 1)}">
    <path class="agg" d="M${X(lo)},${y0} L${pts} L${X(hi)},${y0} Z"/>
    <line class="cross" x1="0" x2="0" y1="${pad.t}" y2="${y0}" visibility="hidden"/><circle class="hdot" r="4" cx="0" cy="0" visibility="hidden"/>
    <line class="grid" x1="${pad.l}" x2="${w - pad.r}" y1="${y0}" y2="${y0}"/>
    <path class="g-fulcrum" d="M${cx.toFixed(1)},${y0} l-9,16 h18 Z"/>
    <text class="cglab" x="${cx.toFixed(1)}" y="${h - 1}" text-anchor="middle">${nf(ex.valeur, 1)}</text></svg>`;
}

function guideLabel(ev, who, st0, out0) {
  const v = S.vars[out0];
  const value = st0.sorties[out0];
  return gSec(
    "libelle",
    "Libellé",
    "de la note au mot",
    `<p>Pour lire la note en mots, on la fuzzifie sur les termes de sa variable (faible, moyenne, bonne, excellente) et on retient le terme de <b>plus haut degré</b> ${helpBtn("libelle")}.</p>
     ${fbox(`libellé = le terme T qui maximise μ<sub>T</sub>(note)`)}
     <p>Les mêmes courbes servent à l'étape suivante : c'est ainsi que « technique est excellente » est évaluée par l'étape aptitude. La couleur des barres suit le libellé ${helpBtn("barre")}.</p>`,
    `${mfChart(v, value, { w: 360, h: 140, values: true })}${mfValuesHtml(v, { value }, st0.sorties_floues[out0])}
     <p class="small">${esc(cap(out0))} = ${nf(value)} → ${levelChip(stageLabel(st0, out0))}</p>`,
    who,
  );
}

function guideChain(ev, who) {
  const last = ev.etapes[ev.etapes.length - 1];
  const out = Object.keys(last.sorties)[0];
  const k = S.knowledge[ev.poste];
  const nIn = k ? k.entrees_requises.length : 0;
  const total = k ? k.nb_regles : 0;
  const inputs = Object.entries(last.entrees)
    .map(([n, x]) => {
      const v = S.vars[n];
      return v ? `<div class="in-row"><div class="in-head"><span>${esc(cap(n))}</span><b>${nf(x)}</b></div>${mfChart(v, x, VALUES_CHART)}${mfValuesHtml(v, { value: x }, last.entrees_floues[n])}</div>` : "";
    })
    .join("");
  const ex = last.explications_sorties[out];
  return gSec(
    "chainage",
    "Chaînage des étapes et aptitude",
    "quatre petits systèmes plutôt qu'un gros",
    `<p>Chaque poste enchaîne quatre systèmes flous ${helpBtn("chainage")} : <b>technique</b> (propre au poste) ${helpBtn("technique")}, <b>physique</b> ${helpBtn("physique")}, <b>profil</b> ${helpBtn("profil")}, puis <b>aptitude</b> ${helpBtn("aptitude")}. Les trois notes sont transmises comme des nombres à l'étape aptitude, qui les fuzzifie à nouveau (③), applique ses propres règles (④), agrège (⑤) et défuzzifie (⑥).</p>
     <p>Pourquoi enchaîner ? Avec ${nIn} statistiques de trois termes chacune, une base unique devrait couvrir jusqu'à 3<sup>${nIn}</sup> = ${num(3 ** nIn, 0)} combinaisons ; les quatre petites bases de ce poste n'ont que ${total} règles, chacune lisible par un recruteur.</p>
     ${fbox(`aptitude = étape_aptitude( technique, physique, profil )`, "chaque étape : fuzzification → règles → agrégation → centre de gravité")}`,
    `${pipelineHtml(ev.etapes, ev.scores, ev.poste)}
     <p class="small">L'étape « ${esc(last.systeme)} » lit les trois notes sur ses termes :</p><div class="in-grid">${inputs}</div>
     <p class="small">Ses règles les plus fortes :</p>${last.regles_declenchees.slice(0, 2).map((r) => ruleBlock(r, last)).join("")}
     ${ex ? `<p class="calc-eq small">${defuzzLine(ex)} → ${levelChip(ev.aptitude_label)}</p>` : ""}`,
    who,
  );
}

function guideRanking(ev, who, report) {
  const list = [...report.classement].sort((a, b) => a.rang - b.rang);
  const i = list.findIndex((e) => e.joueur.id === ev.joueur.id);
  const near = list.slice(Math.max(0, i - 2), i + 3);
  const rows = near
    .map((e) => `<tr class="${e.joueur.id === ev.joueur.id ? "on" : ""}"><td class="rk">${e.rang}</td><td>${esc(e.joueur.nom)}</td><td class="num"><b>${nf(e.aptitude)}</b></td><td>${levelChip(e.aptitude_label)}</td></tr>`)
    .join("");
  return gSec(
    "classement",
    "Classement",
    "du score au rang",
    `<p>Les joueurs classés au poste sont triés par <b>aptitude décroissante</b> ${helpBtn("rang")} ; à aptitude égale, par ordre alphabétique du nom.</p>
     ${fbox(`rang(j) = 1 + nombre de joueurs classés d'aptitude supérieure à celle de j`, "à égalité : ordre alphabétique")}
     <p>L'aptitude d'un joueur ne dépend que de ses propres statistiques et des règles ; son rang dépend aussi des autres candidats et des contraintes ${helpBtn("contrainte")}. Un joueur exclu ${helpBtn("exclu")} n'a pas de rang.</p>`,
    `<p class="small">${esc(posLabel(ev.poste))}, sans contrainte : rang <b>${i + 1}</b> sur ${report.classes} (${report.exclus.length} non évaluable(s)).</p>
     <div class="table-wrap"><table class="stats"><thead><tr><th>#</th><th>Joueur</th><th class="num">Aptitude</th><th>Libellé</th></tr></thead><tbody>${rows}</tbody></table></div>`,
    who,
  );
}

function guideCommand() {
  const sys = S.cmd.sys;
  let example = "";
  if (sys) {
    const name = sys.entrees_requises[0];
    const v = S.vars[name];
    if (v) {
      const [lo, hi] = v.univers;
      const band = [lo + (hi - lo) * 0.4, lo + (hi - lo) * 0.55].map((x) => +x.toFixed(2));
      example = `<p class="small"><b>${esc(varLabel(name))}</b> connue seulement entre ${num(band[0])} et ${num(band[1])} ${esc(v.unite || "")} :</p>
        ${mfChart(v, null, { ...VALUES_CHART, band })}${mfValuesHtml(v, { band })}
        ${fbox(`niveau = ⌊v + 0,5⌋, borné à 1 … ${sys.niveaux}`, "ex. v = 4,37 → 4 ; v = 4,5 → 5")}`;
    }
  }
  return gSec(
    "commande",
    "Commande Scout",
    "observations imprécises et chaînage flou",
    `<p>La commande Scout donne un <b>niveau de 1 à 6</b> ${helpBtn("niveau")}. La vitesse, l'accélération et le tacle n'y sont pas saisis : chacun est déduit de trois mesures par sa propre étape, puis les trois déterminent le niveau.</p>
     <p>Une mesure peut être imprécise ${helpBtn("observation")} :</p>
     <ul class="g-list">
       <li><b>valeur</b> x : <span class="fx">degré(T) = μ<sub>T</sub>(x)</span></li>
       <li><b>intervalle</b> [a ; b] : <span class="fx">degré(T) = sup<sub>x ∈ [a ; b]</sub> μ<sub>T</sub>(x)</span>, le meilleur degré possible dans l'intervalle (théorie des possibilités)</li>
       <li><b>catégorie</b> C : <span class="fx">degré(T) = 1 si T = C, 0 sinon</span></li>
     </ul>
     <p>Le chaînage y est <b>flou</b> ${helpBtn("chainage_flou")} : la conclusion de l'étape « vitesse » (ex. fort 0,6 · moyenne 0,3) sert directement de vérité à « vitesse est fort » dans l'étape niveau, sans être ramenée à un nombre entre les deux. Le nombre affiché pour la vitesse n'est qu'une lecture.</p>`,
    example,
  );
}

function guideShapes() {
  const demo = (type, params, label) => {
    const lo = 0;
    const hi = 100;
    const t = { label, type, parametres: params };
    const xs = [...new Set([lo, hi, ...params, ...Array.from({ length: 51 }, (_, i) => i * 2)])].sort((a, b) => a - b);
    t.points = xs.map((x) => [x, shapeValue(t, x)]);
    const v = { nom: "", description: label, univers: [lo, hi], unite: "", termes: [t] };
    return `<article class="var-card"><h4>${esc(SHAPES[type])}(${params.map((p) => num(p)).join(" ; ")})</h4>
      ${mfChart(v, null, { w: 300, h: 104, values: true })}${shapeFormulaHtml(t, true)}
      <p class="muted small">Ici : ${esc(shapeReading(t))}.</p></article>`;
  };
  return gSec(
    "formes",
    "Formes des courbes",
    "les fonctions d'appartenance",
    `<p>Chaque terme est défini dans les fichiers TOML par une forme et ses paramètres ${helpBtn("forme")}. Entre deux paramètres consécutifs, la courbe est un segment de droite : le degré se calcule par une simple règle de trois.</p>
     <div class="var-grid">${demo("triangle", [20, 50, 80], "triangle")}${demo("trapezoid", [10, 30, 60, 85], "trapèze")}${demo("ramp_up", [30, 70], "rampe montante")}${demo("ramp_down", [30, 70], "rampe descendante")}</div>
     <p class="small">Deux autres formes existent : la <b>gaussienne</b>(m ; σ), <span class="fx">μ(x) = exp(−(x − m)² / (2σ²))</span>, et le <b>singleton</b>(v), qui vaut 1 en v seulement.</p>`,
  );
}

/** Degré exact d'un terme (mêmes formules que le moteur). */
function shapeValue(t, x) {
  const [a, b, c, d] = t.parametres;
  switch (t.type) {
    case "triangle":
      return x < a || x > c ? 0 : x === b ? 1 : x < b ? (x - a) / (b - a) : (c - x) / (c - b);
    case "trapezoid":
      return x < a || x > d ? 0 : x >= b && x <= c ? 1 : x < b ? (x - a) / (b - a) : (d - x) / (d - c);
    case "ramp_up":
      return x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a);
    case "ramp_down":
      return x <= a ? 1 : x >= b ? 0 : (b - x) / (b - a);
    case "gaussian":
      return Math.exp(-0.5 * ((x - a) / b) ** 2);
    case "singleton":
      return x === a ? 1 : 0;
    default:
      return 0;
  }
}

function guideFormulas(st0) {
  const m = methodsOf(st0);
  const rows = [
    ["③", "Fuzzification d'une valeur x", `μ<sub>T</sub>(x)`, "degré de chaque terme T"],
    ["③", "Observation par intervalle", `sup<sub>x ∈ [a ; b]</sub> μ<sub>T</sub>(x)`, "commande Scout"],
    ["③", "Observation par catégorie C", `1 si T = C, 0 sinon`, "commande Scout"],
    ["④", "ET", opAnd(m).f, opAnd(m).name],
    ["④", "OU", opOr(m).f, opOr(m).name],
    ["④", "NON, « n'est pas »", "1 − a", "complément"],
    ["④", "très · assez · extrêmement", "a² · √a · a³", "modificateurs"],
    ["④", "Force d'une règle", "α = poids × vérité(condition)", ""],
    ["⑤", "Implication", isClip(m) ? "μ'(x) = min(α ; μ<sub>T</sub>(x))" : "μ'(x) = α × μ<sub>T</sub>(x)", isClip(m) ? "coupe (Mamdani)" : "mise à l'échelle (Larsen)"],
    ["⑤", "Hauteur d'un terme", `h<sub>T</sub> = ${opAgg(m).name}(α des règles qui concluent T)`, ""],
    ["⑤", "Agrégation", `μ(x) = ${opAgg(m).name}<sub>T</sub> μ'<sub>T</sub>(x)`, "zone colorée"],
    ["⑥", "Centre de gravité", "note = Σ x·μ(x) / Σ μ(x)", `${num(m.resolution, 0)} points de l'univers`],
    ["⑥", "Aucune règle déclenchée", "note = (min + max) / 2", "milieu de l'univers"],
    ["⑦", "Libellé", "le terme T qui maximise μ<sub>T</sub>(note)", ""],
    ["⑧", "Chaînage", "note d'une étape → entrée de l'étape suivante", "nombre (postes) ou degrés (commande)"],
    ["⑨", "Rang", "tri par aptitude décroissante, puis par nom", ""],
    ["", "Niveau (commande Scout)", "⌊v + 0,5⌋, borné à 1 … 6", ""],
  ];
  return gSec(
    "formules",
    "Toutes les formules",
    "récapitulatif",
    `<div class="table-wrap"><table class="stats g-formulas"><thead><tr><th></th><th>Opération</th><th>Formule</th><th>Remarque</th></tr></thead><tbody>${rows
      .map(([n, op, f, note]) => `<tr><td class="g-num-cell">${n}</td><td>${op}</td><td><span class="fx">${f}</span></td><td class="muted">${note}</td></tr>`)
      .join("")}</tbody></table></div>`,
  );
}

function guideGlossary() {
  const items = Object.entries(HELP)
    .sort(([, a], [, b]) => a.t.localeCompare(b.t, "fr"))
    .map(([, h]) => `<div><dt>${esc(h.t)}</dt><dd>${h.d}</dd></div>`)
    .join("");
  return gSec("glossaire", "Glossaire", "toutes les notions, dans l'ordre alphabétique", `<dl class="g-gloss">${items}</dl>`);
}

document.addEventListener("change", (e) => {
  const t = e.target;
  const g = S.guide;
  if (!g) return;
  if (t.id === "g-pos") {
    Object.assign(g, { pos: t.value, id: "", input: "" });
    $("#g-body").innerHTML = `<p class="loading">Calcul de l'exemple…</p>`;
    delete $("#g-body").dataset.ready;
    guideLoad();
  } else if (t.id === "g-player") {
    g.id = t.value;
    guideLoad();
  } else if (t.id === "g-input" && g.ev) {
    g.input = t.value;
    $("#g-fuzz-ex").innerHTML = guideFuzzExample(g.ev);
  }
});
