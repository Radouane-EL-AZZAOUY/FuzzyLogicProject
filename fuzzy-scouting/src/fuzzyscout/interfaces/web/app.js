/* Fuzzy Scouting — interface web (sans dépendance, sans étape de build).
 *
 * Toute la logique floue reste côté serveur : cette page ne fait qu'appeler l'API
 * (/rankings, /evaluations, /variables, /knowledge, /commande…) et présenter les réponses.
 */
"use strict";

// ----------------------------------------------------------------- utilitaires

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const nf = (v, d = 1) =>
  v == null || Number.isNaN(Number(v))
    ? "–"
    : Number(v).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
/** Nombre au format français sans zéros inutiles : 0,15 · 2 000 · 0,333. */
const num = (x, d = 3) => Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d });
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");
const debounce = (fn, ms) => {
  let t;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
};

/** GET by default; POST when a body is given; any other verb through `method`. */
async function api(path, body, method) {
  const verb = method || (body !== undefined ? "POST" : "GET");
  const res = await fetch(
    path,
    verb === "GET"
      ? undefined
      : {
          method: verb,
          headers: { "Content-Type": "application/json" },
          body: body !== undefined ? JSON.stringify(body) : undefined,
        },
  );
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const d = data && data.detail;
    throw new Error(typeof d === "string" ? d : d ? JSON.stringify(d) : `Erreur ${res.status}`);
  }
  return data;
}

const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem("fuzzyscout." + key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem("fuzzyscout." + key, JSON.stringify(value));
    } catch {
      /* stockage indisponible : la page fonctionne sans persistance */
    }
  },
};

function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (el.hidden = true), 2600);
}

// ----------------------------------------------------------------- état

const MAX_COMPARE = 3;
const AGE_MAX = 40;
const SCORES = ["technique", "physique", "profil"];

const S = {
  positions: [],
  players: [],
  byId: {},
  vars: {},
  knowledge: {}, // poste -> résumé (entrées requises, étapes)
  kbDetail: {}, // poste -> règles complètes (chargé à la demande)
  levels: [], // termes ordonnés de la variable « aptitude »
  valueMax: 50,
  search: {
    position: "",
    maxAge: AGE_MAX,
    maxValue: null,
    minMinutes: 0,
    nationality: "",
    naturalOnly: false,
    q: "",
    sort: { key: "rang", dir: 1 },
    report: null,
    error: "",
  },
  shortlist: store.get("shortlist", []), // [{id, position}]
  compare: store.get("compare", []), // [id]
  comparePos: "",
  comparePosAuto: true, // poste de comparaison choisi d'après les joueurs tant qu'on n'en impose pas un
  sim: { position: "", base: "", values: {}, result: null, error: "" },
  rulesPos: "",
  sheet: { id: "", position: "" },
  // Système de commande Scout (niveau 1 à 6 à partir d'observations précises ou floues).
  cmd: { sys: null, mode: "joueur", base: "", obs: {}, degrees: {}, pos: "", report: null },
};

const posLabel = (code) => (S.positions.find((p) => p.code === code) || {}).libelle || code || "—";
const varLabel = (name) => (S.vars[name] && S.vars[name].description) || name;
const varUnit = (name) => (S.vars[name] && S.vars[name].unite) || "";
const shortVar = (name) =>
  name
    .replace(/_p90$/, " /90")
    .replace(/_pct$/, " %")
    .replace(/_kmh$/, " km/h")
    .replace(/_cm$/, "")
    .replace(/_(s|m|ms2)$/, "")
    .replace(/_/g, " ");
const decimals = (name) => {
  const v = S.vars[name];
  if (!v) return 1;
  const w = v.univers[1] - v.univers[0];
  return w <= 5 ? 2 : w <= 30 ? 1 : 0;
};
/** Valeur mesurée : entiers sans décimales, sinon la précision adaptée à l'échelle. */
const fmtVal = (name, v) => nf(v, Number.isInteger(v) || !(name in S.vars) ? (Number.isInteger(v) ? 0 : 1) : decimals(name));
const stepOf = (name) => {
  const v = S.vars[name];
  const w = v.univers[1] - v.univers[0];
  return w <= 5 ? 0.01 : w <= 30 ? 0.1 : w <= 300 ? 1 : 10;
};

/** Classe de couleur d'un niveau (faible → excellente) : rampe ordinale à une teinte. */
function lv(label) {
  const i = S.levels.indexOf(label);
  if (i < 0) return "lv1";
  const n = Math.max(1, S.levels.length - 1);
  return "lv" + Math.round((i / n) * 3);
}
const levelChip = (label) => `<span class="chip"><i class="dot ${lv(label)}"></i>${esc(label)}</span>`;
const meter = (value, label, cls = "") =>
  `<span class="meter ${cls}" role="img" aria-label="${nf(value)} sur 100"><i class="${lv(label)}" style="width:${Math.max(0, Math.min(100, value))}%"></i></span>`;

const isStarred = (id, position) => S.shortlist.some((s) => s.id === id && s.position === position);

function updateCounts() {
  $("#star-count").textContent = S.shortlist.length || "";
  $("#cmp-count").textContent = S.compare.length || "";
}

// ----------------------------------------------------------------- graphiques

/** Graduations « rondes » d'un axe (≈ n intervalles). */
function niceTicks(lo, hi, n = 4) {
  const span = hi - lo || 1;
  const raw = span / n;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((st) => span / st <= n + 0.5) || mag * 10;
  const out = [];
  for (let x = Math.ceil(lo / step - 1e-9) * step; x <= hi + 1e-9; x += step) out.push(+x.toFixed(10));
  return out;
}

/** Données des graphiques que le survol ne peut pas retrouver dans S.vars (variables du
 *  guide, formes agrégées) : gardées sous un identifiant ; au-delà de 400, les plus anciennes
 *  (graphiques déjà remplacés) sont oubliées. */
const CHART_DATA = new Map();
let chartSeq = 0;
function chartRef(data) {
  const id = "c" + ++chartSeq;
  CHART_DATA.set(id, data);
  if (CHART_DATA.size > 400) CHART_DATA.delete(CHART_DATA.keys().next().value);
  return id;
}

/** Courbes d'appartenance d'une variable, avec repère vertical sur la valeur mesurée.
 *  `values: true` affiche toutes les valeurs : degrés 0 / 0,5 / 1 en ordonnée, points de
 *  cassure des formes en abscisse, observation (nombre, intervalle ou catégorie) et degré
 *  atteint sur chaque courbe, relié à l'axe des degrés. */
function mfChart(variable, value, { w = 240, h = 54, axis = false, band = null, term = null, values = false } = {}) {
  const [lo, hi] = variable.univers;
  const showAxis = axis || values;
  const pad = values ? { l: 24, r: 10, t: 17, b: 30 } : { l: 3, r: 3, t: 5, b: axis ? 18 : 3 };
  const X = (x) => pad.l + ((Math.min(hi, Math.max(lo, x)) - lo) / (hi - lo)) * (w - pad.l - pad.r);
  const Y = (m) => pad.t + (1 - m) * (h - pad.t - pad.b);
  const paths = variable.termes
    .map(
      (t, i) =>
        `<path class="s${(i % 4) + 1}${term && term !== t.label ? " dim" : ""}" d="M${t.points.map(([x, m]) => `${X(x).toFixed(1)},${Y(m).toFixed(1)}`).join("L")}"/>`,
    )
    .join("");
  let grid = "";
  if (values) {
    for (const m of [0, 0.5, 1]) {
      if (m > 0) grid += `<line class="grid" x1="${pad.l}" x2="${w - pad.r}" y1="${Y(m)}" y2="${Y(m)}"/>`;
      grid += `<text class="yl" x="${pad.l - 4}" y="${Y(m) + 3}" text-anchor="end">${num(m)}</text>`;
    }
  }
  const top = (x, text) => {
    const anchor = x < w * 0.15 ? "start" : x > w * 0.85 ? "end" : "middle";
    return `<text class="val" x="${x.toFixed(1)}" y="${pad.t - 6}" text-anchor="${anchor}">${text}</text>`;
  };
  let marker = "";
  if (band) {
    // Observation imprécise : la valeur est quelque part dans la bande.
    const a = Math.min(band[0], band[1]);
    const b = Math.max(band[0], band[1]);
    const x0 = X(a);
    const x1 = X(b);
    marker = `<rect class="band" x="${x0.toFixed(1)}" width="${Math.max(1.5, x1 - x0).toFixed(1)}" y="${pad.t - 3}" height="${Y(0) - pad.t + 3}"/>`;
    if (values) {
      marker += top((x0 + x1) / 2, `[${fmtVal(variable.nom, a)} ; ${fmtVal(variable.nom, b)}]`);
      // Degré d'un terme = le meilleur degré atteint dans la bande, marqué là où il est atteint.
      marker += degreeMarks(variable.termes.map((t, i) => ({ i, ...bandSup(t, a, b) })), X, Y, pad, w);
    }
  } else if (value != null) {
    const xv = Math.min(hi, Math.max(lo, value));
    const x = X(xv);
    marker = `<line class="mark" x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${pad.t - 3}" y2="${Y(0)}"/>`;
    if (values) {
      marker += top(x, `${fmtVal(variable.nom, value)} ${esc(variable.unite || "")}`);
      marker += degreeMarks(variable.termes.map((t, i) => ({ i, x: xv, m: interp(t.points, xv) })), X, Y, pad, w);
    }
  } else if (term && values) {
    marker = top(w / 2, `catégorie « ${esc(term)} »`);
  }
  let ticks = "";
  if (values) {
    ticks = axisLabels(breakpoints(variable), X, Y(0), lo, hi);
  } else if (axis) {
    ticks = [lo, (lo + hi) / 2, hi]
      .map(
        (x, i) =>
          `<text x="${X(x)}" y="${h - 4}" text-anchor="${["start", "middle", "end"][i]}">${x.toLocaleString("fr-FR", { maximumFractionDigits: 2 })}</text>`,
      )
      .join("");
  }
  // Variable construite pour l'occasion (guide, éditeur) : le survol lit ses propres courbes.
  const ref = S.vars[variable.nom] === variable ? "" : ` data-ref="${chartRef({ variable })}"`;
  return `<svg class="mf${values ? " vals" : ""}" viewBox="0 0 ${w} ${h}" ${showAxis ? "" : 'preserveAspectRatio="none"'} data-var="${esc(variable.nom)}"${ref} data-pl="${pad.l}" data-pr="${pad.r}" role="img" aria-label="Fonctions d'appartenance de ${esc(variable.description || variable.nom)}">
    ${grid}<line class="base" x1="${pad.l}" x2="${w - pad.r}" y1="${Y(0)}" y2="${Y(0)}"/>${paths}${marker}
    <line class="cross" x1="0" x2="0" y1="${pad.t - 3}" y2="${Y(0)}" visibility="hidden"/>${ticks}</svg>`;
}

/** Pastille sur chaque courbe au degré atteint, reliée à l'axe des degrés, avec sa valeur. */
function degreeMarks(hits, X, Y, pad, w) {
  let out = "";
  const last = { start: -99, end: -99 };
  for (const d of hits.filter((d) => d.m > 0.004).sort((a, b) => b.m - a.m)) {
    const cx = X(d.x);
    const cy = Y(d.m);
    const side = cx < w * 0.62 ? "start" : "end";
    let ty = cy + 3.5;
    if (Math.abs(ty - last[side]) < 10) ty = last[side] + 10;
    last[side] = ty;
    const c = `s${(d.i % 4) + 1}`;
    out += `<line class="hl ${c}" x1="${pad.l}" x2="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" y2="${cy.toFixed(1)}"/>`;
    out += `<circle class="dot ${c}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.4"/>`;
    out += `<text class="deg ${c}" x="${(cx + (side === "start" ? 6 : -6)).toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${side}">${nf(d.m, 2)}</text>`;
  }
  return out;
}

/** Abscisses remarquables d'une variable : bornes de l'univers et paramètres des formes. */
function breakpoints(variable) {
  const [lo, hi] = variable.univers;
  const eps = (hi - lo) * 1e-6;
  const xs = [lo, hi];
  for (const t of variable.termes) {
    const p = t.parametres || [];
    xs.push(...(t.type === "gaussian" || t.type === "singleton" ? p.slice(0, 1) : p));
  }
  if (xs.length === 2) xs.push(...niceTicks(lo, hi, 4)); // serveur sans paramètres : graduations rondes
  return xs
    .filter((x) => x >= lo - eps && x <= hi + eps)
    .sort((a, b) => a - b)
    .filter((x, i, all) => i === 0 || x - all[i - 1] > eps);
}

/** Graduations aux abscisses données ; étiquettes sur deux lignes pour ne pas se chevaucher
 *  (les bornes d'abord ; une étiquette sans place garde son trait, sa valeur reste listée sous
 *  le graphique). */
function axisLabels(xs, X, y0, lo, hi, { charW = 5.3, rowH = 10, cls = "" } = {}) {
  const rows = [[], []];
  const fits = (row, a, b) => rows[row].every(([c, d]) => b + 3 <= c || a >= d + 3);
  const bound = (x) => (x <= lo || x >= hi ? -1 : 0);
  let out = "";
  for (const x of [...xs].sort((a, b) => bound(a) - bound(b))) {
    const label = num(x);
    const width = label.length * charW;
    const px = X(x);
    const anchor = x <= lo ? "start" : x >= hi ? "end" : "middle";
    const a = anchor === "start" ? px : anchor === "end" ? px - width : px - width / 2;
    const row = fits(0, a, a + width) ? 0 : fits(1, a, a + width) ? 1 : -1;
    out += `<line class="tick" x1="${px.toFixed(1)}" x2="${px.toFixed(1)}" y1="${y0}" y2="${y0 + (row === 1 ? 3 + rowH : 3)}"/>`;
    if (row < 0) continue;
    rows[row].push([a, a + width]);
    out += `<text class="xl${cls ? " " + cls : ""}" x="${px.toFixed(1)}" y="${(y0 + 12 + row * rowH).toFixed(1)}" text-anchor="${anchor}">${label}</text>`;
  }
  return out;
}

function interp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x1, m1] = points[i];
    if (x <= x1) {
      const [x0, m0] = points[i - 1];
      return x1 === x0 ? m1 : m0 + ((m1 - m0) * (x - x0)) / (x1 - x0);
    }
  }
  return points[points.length - 1][1];
}

// ----------------------------------------------------------------- valeurs des formes

const SHAPES = {
  triangle: "triangle",
  trapezoid: "trapèze",
  ramp_up: "rampe montante",
  ramp_down: "rampe descendante",
  gaussian: "gaussienne",
  singleton: "singleton",
};

/** Forme d'un terme et ses paramètres, dans l'ordre du TOML : « trapèze (0 ; 0 ; 0,15 ; 0,35) ». */
function shapeText(t) {
  if (!t.type) return t.forme || "";
  return `${SHAPES[t.type] || t.type} (${(t.parametres || []).map((p) => num(p)).join(" ; ")})`;
}

/** Ce que disent les paramètres, en mots : où le terme vaut 1 et où il vaut 0. */
function shapeReading(t) {
  const p = (t.parametres || []).map((x) => num(x));
  switch (t.type) {
    case "triangle":
      return `vaut 1 en ${p[1]}, 0 hors de ]${p[0]} ; ${p[2]}[, droite entre les deux`;
    case "trapezoid":
      return `vaut 1 de ${p[1]} à ${p[2]}, 0 hors de [${p[0]} ; ${p[3]}], droite entre les deux`;
    case "ramp_up":
      return `vaut 0 jusqu'à ${p[0]}, 1 à partir de ${p[1]}, droite entre les deux`;
    case "ramp_down":
      return `vaut 1 jusqu'à ${p[0]}, 0 à partir de ${p[1]}, droite entre les deux`;
    case "gaussian":
      return `μ(x) = exp(−(x − ${p[0]})² / (2 × ${p[1]}²)), 1 en ${p[0]}`;
    case "singleton":
      return `vaut 1 seulement en ${p[0]}`;
    default:
      return "";
  }
}

/** Degré d'un terme pour une valeur précise x, avec le calcul qui y mène (formule de sa forme,
 *  la même que celle du moteur). */
function degreeCalc(t, x) {
  const [a, b, c, d] = t.parametres || [];
  const X = num(x, 4);
  const n = (v) => num(v);
  const ratio = (top, bottom, value) => `${top} / ${bottom} = ${nf(value, 2)}`;
  switch (t.type) {
    case "triangle":
      if (x === b) return `${X} = ${n(b)}, le sommet → 1`;
      if (x <= a || x >= c) return `${X} hors de ]${n(a)} ; ${n(c)}[ → 0`;
      return x < b
        ? ratio(`(${X} − ${n(a)})`, `(${n(b)} − ${n(a)})`, (x - a) / (b - a))
        : ratio(`(${n(c)} − ${X})`, `(${n(c)} − ${n(b)})`, (c - x) / (c - b));
    case "trapezoid":
      if (x < a || x > d) return `${X} hors de [${n(a)} ; ${n(d)}] → 0`;
      if (x >= b && x <= c) return `${X} sur le plateau [${n(b)} ; ${n(c)}] → 1`;
      return x < b
        ? ratio(`(${X} − ${n(a)})`, `(${n(b)} − ${n(a)})`, (x - a) / (b - a))
        : ratio(`(${n(d)} − ${X})`, `(${n(d)} − ${n(c)})`, (d - x) / (d - c));
    case "ramp_up":
      if (x <= a) return `${X} ≤ ${n(a)} → 0`;
      if (x >= b) return `${X} ≥ ${n(b)} → 1`;
      return ratio(`(${X} − ${n(a)})`, `(${n(b)} − ${n(a)})`, (x - a) / (b - a));
    case "ramp_down":
      if (x <= a) return `${X} ≤ ${n(a)} → 1`;
      if (x >= b) return `${X} ≥ ${n(b)} → 0`;
      return ratio(`(${n(b)} − ${X})`, `(${n(b)} − ${n(a)})`, (b - x) / (b - a));
    case "gaussian":
      return `exp(−(${X} − ${n(a)})² / (2 × ${n(b)}²)) = ${nf(Math.exp(-0.5 * ((x - a) / b) ** 2), 2)}`;
    case "singleton":
      return x === a ? `${X} = ${n(a)} → 1` : `${X} ≠ ${n(a)} → 0`;
    default:
      return "";
  }
}

/** Meilleur degré d'un terme sur [a ; b] (observation par intervalle) et où il est atteint. */
function bandSup(t, a, b) {
  let best = { m: interp(t.points, a), x: a };
  for (const x of [b, ...t.points.map((p) => p[0]).filter((x) => x > a && x < b)]) {
    const m = interp(t.points, x);
    if (m > best.m + 1e-9) best = { m, x };
  }
  return best;
}

/** Toutes les valeurs derrière un graphique d'appartenance, terme par terme : forme et
 *  paramètres, puis le calcul du degré pour l'observation (valeur, intervalle ou catégorie)
 *  ou, sans observation, ce que disent les paramètres. `degrees` : degrés renvoyés par le
 *  serveur (ils font foi) ; à défaut, ils sont recalculés ici avec les mêmes formules. */
function mfValuesHtml(variable, obs = null, degrees = null) {
  const items = variable.termes
    .map((t, i) => {
      let deg = degrees && degrees[t.label] != null ? degrees[t.label] : null;
      let calc;
      if (obs && obs.value != null) {
        if (deg == null) deg = interp(t.points, obs.value);
        calc = degreeCalc(t, obs.value);
      } else if (obs && obs.band) {
        const a = Math.min(...obs.band);
        const b = Math.max(...obs.band);
        const best = bandSup(t, a, b);
        if (deg == null) deg = best.m;
        calc = `meilleur degré sur [${num(a, 4)} ; ${num(b, 4)}]${deg > 0 ? `, atteint en ${num(best.x, 4)}` : ""} = ${nf(deg, 2)}`;
      } else if (obs && obs.term) {
        if (deg == null) deg = t.label === obs.term ? 1 : 0;
        calc = t.label === obs.term ? "catégorie observée → 1" : "autre catégorie → 0";
      } else {
        calc = shapeReading(t);
      }
      const off = deg != null && deg < 0.005;
      return `<li class="${off ? "off" : ""}"${tipAttr(tipDegree(variable, t, obs, deg))}><i class="swatch s${(i % 4) + 1}"></i><span class="mfv-t">${esc(t.label)}</span>
        <span class="mfv-f">${esc(shapeText(t))}</span><b>${deg != null ? nf(deg, 2) : ""}</b>${calc ? `<span class="mfv-c">${calc}</span>` : ""}</li>`;
    })
    .join("");
  return `<ul class="mfv">${items}</ul>`;
}

/** Survol d'un graphique de courbes : degré de chaque terme à l'abscisse x. */
function mfReading(svg) {
  const data = svg.dataset.ref && CHART_DATA.get(svg.dataset.ref);
  const variable = (data && data.variable) || S.vars[svg.dataset.var];
  if (!variable) return null; // graphique de l'éditeur : il gère son propre survol
  const dec = S.vars[variable.nom] ? decimals(variable.nom) : 2;
  return {
    pl: Number(svg.dataset.pl || 3),
    pr: Number(svg.dataset.pr || 3),
    range: variable.univers,
    html: (x) =>
      `<strong>${nf(x, dec)} ${esc(variable.unite || "")}</strong>` +
      variable.termes
        .map((t, i) => `<span><i class="swatch s${(i % 4) + 1}"></i>${esc(t.label)} <b>${nf(interp(t.points, x), 2)}</b></span>`)
        .join(""),
  };
}

/** Survol d'une forme agrégée : hauteur de la zone en x et part de chaque terme conclu
 *  (coupé : min(μ, force) ; réduit : force × μ), puis la note qu'en tire la défuzzification. */
function outTipHtml({ ex, v, concl = {}, rename = (t) => t, clip = true }, x) {
  const rows = v
    ? v.termes
        .map((t, i) => {
          const mu = interp(t.points, x);
          const k = concl[t.label] || 0;
          const part = clip ? Math.min(mu, k) : mu * k;
          const calc = clip ? `min(${nf(mu, 2)} ; ${nf(k, 2)})` : `${nf(k, 2)} × ${nf(mu, 2)}`;
          return `<span class="${k > 0 ? "" : "off"}"><i class="swatch s${(i % 4) + 1}"></i>${esc(rename(t.label))} ${
            k > 0 ? `<small>${calc} =</small> <b>${nf(part, 2)}</b>` : "<small>non conclu</small>"
          }</span>`;
        })
        .join("")
    : "";
  const method = (METHODS[ex.methode] || [ex.methode])[0];
  return `<strong>x = ${num(x, 1)}</strong><span>zone colorée <b>${nf(interp(ex.points, x), 2)}</b></span>${rows}
    <span class="tip-foot">${esc(method)} de la zone : <b>${nf(ex.valeur, 2)}</b></span>`;
}

/** Survol d'un graphique de forme agrégée (calcul d'une note, guide). */
function outReading(svg) {
  const data = svg.dataset.ref && CHART_DATA.get(svg.dataset.ref);
  if (!data) return null;
  const { ex, pad, w, h } = data;
  const Y = (m) => pad.t + (1 - m) * (h - pad.t - pad.b);
  return {
    pl: pad.l,
    pr: pad.r,
    range: ex.univers,
    html: (x) => outTipHtml(data, x),
    dot: (x) => Y(interp(ex.points, x)),
  };
}

// Survol des graphiques (courbes, formes agrégées) : réticule + infobulle des valeurs en x.
document.addEventListener("mousemove", (e) => {
  const svg = e.target.closest && e.target.closest("svg.mf, svg.out-chart");
  const tip = overlayEl("tip", "tip");
  for (const el of document.querySelectorAll("svg .cross[visibility=visible], svg .hdot[visibility=visible]")) {
    if (!svg || !svg.contains(el)) el.setAttribute("visibility", "hidden");
  }
  if (!svg) {
    if (!tip.hidden && tip.dataset.kind === "mf") tip.hidden = true;
    return;
  }
  const read = svg.classList.contains("mf") ? mfReading(svg) : outReading(svg);
  if (!read) return;
  // Dans la fiche (boîte modale), l'infobulle doit être dans la boîte pour passer au-dessus.
  const host = overlayHost(svg);
  if (tip.parentNode !== host) host.appendChild(tip);
  const box = svg.getBoundingClientRect();
  const vbW = svg.viewBox.baseVal.width;
  const span = vbW - read.pl - read.pr;
  const ratio = Math.min(1, Math.max(0, (((e.clientX - box.left) / box.width) * vbW - read.pl) / span));
  const [lo, hi] = read.range;
  const x = lo + ratio * (hi - lo);
  const cx = read.pl + ratio * span;
  const cross = svg.querySelector(".cross");
  if (cross) {
    cross.setAttribute("x1", cx);
    cross.setAttribute("x2", cx);
    cross.setAttribute("visibility", "visible");
  }
  const dot = read.dot && svg.querySelector(".hdot");
  if (dot) {
    dot.setAttribute("cx", cx);
    dot.setAttribute("cy", read.dot(x));
    dot.setAttribute("visibility", "visible");
  }
  tip.dataset.kind = "mf";
  tip.innerHTML = read.html(x);
  tip.hidden = false;
  const tw = tip.offsetWidth;
  const th = tip.offsetHeight;
  tip.style.left = Math.max(8, Math.min(window.innerWidth - tw - 8, e.clientX + 14)) + "px";
  tip.style.top = (e.clientY + 14 + th > window.innerHeight - 8 ? Math.max(8, e.clientY - th - 10) : e.clientY + 14) + "px";
});

// La fiche se ferme : l'infobulle des graphiques revient dans la page (l'éditeur s'en sert).
document.getElementById("sheet").addEventListener("close", () => {
  const tip = document.getElementById("tip");
  if (tip) (tip.hidden = true), document.body.appendChild(tip);
});

/** Notion expliquée par chaque mot-clé d'une règle (infobulle). */
const KW_HELP = { SI: "regle", ALORS: "implication", ET: "et", OU: "ou", NON: "non" };

/** Règle rendue lisible : mots-clés atténués, variables remplacées par un libellé court ;
 *  chaque mot-clé et chaque variable a son infobulle. */
function fmtRule(text) {
  return text
    .replace(/N'EST PAS/g, "N'EST_PAS")
    .split(/(\s+|[()])/)
    .map((tok) => {
      if (KW_HELP[tok]) return `<span class="kw" data-help="${KW_HELP[tok]}">${tok}</span>`;
      if (tok === "EST") return "est";
      if (tok === "N'EST_PAS") return `<em data-help="non">n'est pas</em>`;
      if (HEDGES.includes(tok)) return `<i class="hedge" data-help="modificateur">${esc(tok)}</i>`;
      if (S.vars[tok]) return `<span class="var" data-tipfn="var" data-name="${esc(tok)}">${esc(shortVar(tok))}</span>`;
      return esc(tok);
    })
    .join("");
}

// ----------------------------------------------------------------- fragments communs

function positionSelect(id, value, label = "Poste évalué") {
  return `<label class="field"><span>${label}</span><select id="${id}">${S.positions
    .map((p) => `<option value="${esc(p.code)}" ${p.code === value ? "selected" : ""}>${esc(p.libelle)}</option>`)
    .join("")}</select></label>`;
}

function playerMeta(p) {
  return [p.club, p.nationalite, p.poste && posLabel(p.poste)].filter(Boolean).map(esc).join(" · ");
}

/** Explication d'une note d'évaluation : avec la trace si elle est là, sinon d'après le poste. */
const evScoreTip = (ev, k) =>
  k === "aptitude"
    ? tipScore(k, ev.aptitude, ev.aptitude_label, { st: stageFor(ev, k), pos: ev.poste, values: ev.scores })
    : tipScore(k, ev.scores[k], ev.labels[k], { st: stageFor(ev, k), pos: ev.poste, values: { ...ev.joueur.attributs } });

function scoreTiles(ev) {
  return `<div class="tiles">${SCORES.filter((k) => k in ev.scores)
    .map(
      (k) => `<div class="tile"${tipAttr(evScoreTip(ev, k))}><span class="tile-label">${cap(k)} ${helpBtn(k)}</span>
        <span class="tile-value xv">${nf(ev.scores[k])}</span>${levelChip(ev.labels[k])}${meter(ev.scores[k], ev.labels[k])}</div>`,
    )
    .join("")}</div>`;
}

function hero(ev) {
  return `<div class="hero"${tipAttr(evScoreTip(ev, "aptitude"))}>
    <div><span class="hero-label">Aptitude — ${esc(posLabel(ev.poste))} ${helpBtn("aptitude")}</span>
      <div class="hero-num xv">${nf(ev.aptitude)}<small>/100</small></div></div>
    <div class="hero-side">${levelChip(ev.aptitude_label)}${meter(ev.aptitude, ev.aptitude_label, "big")}</div>
  </div>`;
}

/** Terme qui décrit le mieux la sortie nette d'une étape. */
function stageLabel(st, out) {
  const v = S.vars[out];
  const deg = (st.sorties_floues || {})[out];
  if (!v || !deg) return "";
  return v.termes.reduce((a, t) => (deg[t.label] > deg[a] ? t.label : a), v.termes[0].label);
}

/** Calcul de la force d'une règle : degré de chaque proposition, combinaison par les
 *  opérateurs de l'étape `st` (ET = min…), poids. */
function ruleCalcHtml(r, st = null) {
  const atoms = r.atomes || [];
  if (!atoms.length) return "";
  const parts = atoms
    .map((a) => `<span class="atom"${tipAttr(tipAtom(a, st))}>${fmtRule(a.atome)} <b>${nf(a.degre, 2)}</b></span>`)
    .join("");
  const expr = conditionCalc(r, methodsOf(st));
  const truth =
    atoms.length === 1 && expr === nf(atoms[0].degre, 2)
      ? `condition vraie à ${nf(r.verite_antecedent, 2)}`
      : `${expr || "condition"} = ${nf(r.verite_antecedent, 2)}`;
  const w = r.poids != null && Math.abs(r.poids - 1) > 1e-9 ? ` × poids ${nf(r.poids, 2)}` : "";
  return `<div class="calc"><div class="atoms">${parts}</div><div class="calc-eq">${truth}${w} → <b class="xv"${tipAttr(tipForce(r, st))}>force ${nf(r.force, 2)}</b></div></div>`;
}

const METHODS = {
  centroid: ["centre de gravité", "note = Σ x·μ(x) / Σ μ(x)"],
  bisector: ["bissectrice", "note = valeur qui partage l'aire de la forme en deux moitiés égales"],
  mom: ["moyenne des maxima", "note = milieu de la zone où la forme est la plus haute"],
};

/** Les nombres de la défuzzification, tels que le moteur les a calculés. */
function defuzzCalcHtml(ex) {
  const k = ex.calcul || {};
  const grid = k.points ? ` (${num(k.points, 0)} points de ${num(ex.univers[0])} à ${num(ex.univers[1])})` : "";
  if (ex.methode === "centroid" && k.somme_mu) {
    return `Σ x·μ(x) = ${nf(k.somme_x_mu, 2)} et Σ μ(x) = ${nf(k.somme_mu, 2)}${grid} → note = ${nf(k.somme_x_mu, 2)} / ${nf(k.somme_mu, 2)} = <b>${nf(ex.valeur, 2)}</b>`;
  }
  if (ex.methode === "bisector" && k.aire) {
    return `aire Σ μ(x) = ${nf(k.aire, 2)}${grid} ; la note est le premier x où l'aire cumulée atteint la moitié, ${nf(k.moitie, 2)} → <b>${nf(ex.valeur, 2)}</b>`;
  }
  if (ex.methode === "mom" && k.hauteur) {
    return `hauteur maximale ${nf(k.hauteur, 2)}, atteinte en ${num(k.nb_maxima, 0)} points, de ${num(k.de)} à ${num(k.a)}${grid} → note = moyenne de ces points = <b>${nf(ex.valeur, 2)}</b>`;
  }
  return `aucune règle n'a conclu : note par défaut = milieu de l'échelle, <b>${nf(ex.valeur, 2)}</b>`;
}

/** Comment la note d'une étape est obtenue : termes coupés à la force de leurs règles,
 *  forme agrégée, puis défuzzification — avec toutes les valeurs (paramètres des termes,
 *  hauteurs de coupe, sommes de la défuzzification). */
function outputExplainHtml(st, out, rename = (t) => t) {
  const ex = st.explications_sorties && st.explications_sorties[out];
  const v = S.vars[out];
  if (!ex || !v) return "";
  const w = 560, h = 214, pad = { l: 30, r: 14, t: 26, b: 34 };
  const [lo, hi] = ex.univers;
  const X = (x) => pad.l + ((x - lo) / (hi - lo)) * (w - pad.l - pad.r);
  const Y = (m) => pad.t + (1 - m) * (h - pad.t - pad.b);
  const concl = (st.conclusions || {})[out] || {};
  let g = "";
  for (const m of [0, 0.5, 1]) {
    g += `<line class="grid" x1="${pad.l}" x2="${w - pad.r}" y1="${Y(m)}" y2="${Y(m)}"/><text class="ax" x="${pad.l - 5}" y="${Y(m) + 3}" text-anchor="end">${nf(m, m % 1 ? 1 : 0)}</text>`;
  }
  g += axisLabels(breakpoints(v), X, Y(0), lo, hi, { charW: 5.6, cls: "ax" });
  v.termes.forEach((t, i) => {
    const cls = `s${(i % 4) + 1}`;
    g += `<path class="term ${cls}" d="M${t.points.map(([x, m]) => `${X(x).toFixed(1)},${Y(m).toFixed(1)}`).join("L")}"/>`;
    const peak = t.points.reduce((a, pt) => (pt[1] > a[1] + 1e-9 ? pt : a), t.points[0]);
    const flat = t.points.filter((pt) => pt[1] >= peak[1] - 1e-9);
    const cx = (flat[0][0] + flat[flat.length - 1][0]) / 2;
    g += `<text class="tlab ${cls}" x="${Math.min(w - pad.r - 2, Math.max(pad.l + 2, X(cx)))}" y="${pad.t - 12}" text-anchor="middle">${esc(rename(t.label))}</text>`;
    const strength = concl[t.label] || 0;
    if (strength > 0) {
      const xs = t.points.filter((pt) => pt[1] > 0).map((pt) => pt[0]);
      const x0 = X(Math.min(...xs));
      const x1 = X(Math.max(...xs));
      g += `<line class="cut ${cls}" x1="${x0.toFixed(1)}" x2="${x1.toFixed(1)}" y1="${Y(strength)}" y2="${Y(strength)}"/>`;
      g += `<text class="cutlab ${cls}" x="${((x0 + x1) / 2).toFixed(1)}" y="${(Y(strength) - 4).toFixed(1)}" text-anchor="middle">${nf(strength, 2)}</text>`;
    }
  });
  const pts = ex.points.map(([x, m]) => `${X(x).toFixed(1)},${Y(m).toFixed(1)}`).join(" L");
  g += `<path class="agg" d="M${X(ex.points[0][0])},${Y(0)} L${pts} L${X(ex.points[ex.points.length - 1][0])},${Y(0)} Z"/>`;
  const xv = X(ex.valeur);
  const leftSide = xv > w * 0.78;
  g += `<line class="cg" x1="${xv.toFixed(1)}" x2="${xv.toFixed(1)}" y1="${pad.t - 4}" y2="${Y(0) + 4}"/><circle class="cgdot" cx="${xv.toFixed(1)}" cy="${Y(0)}" r="4.5"/>`;
  g += `<text class="cglab" x="${(xv + (leftSide ? -6 : 6)).toFixed(1)}" y="${Y(0.5) + 4}" text-anchor="${leftSide ? "end" : "start"}">${nf(ex.valeur, 1)}</text>`;
  const [mname, formula] = METHODS[ex.methode] || [ex.methode, ""];
  const m = methodsOf(st);
  const clip = isClip(m);
  const cut = v.termes.filter((t) => (concl[t.label] || 0) > 0);
  const reading = Object.entries((st.sorties_floues || {})[out] || {}).filter(([, d]) => d > 0);
  const label = stageLabel(st, out);
  const cutChips = cut.length
    ? cut.map((t) => `<span class="chip"${tipAttr(tipCut(t.label, out, st, rename))}><i class="swatch s${(v.termes.indexOf(t) % 4) + 1}"></i>${esc(rename(t.label))} <b>${nf(concl[t.label], 2)}</b></span>`).join(" ")
    : `<span class="muted">aucun (note par défaut : milieu de l'échelle)</span> ${helpBtn("defaut")}`;
  const terms = v.termes
    .map((t, i) => {
      const k = concl[t.label] || 0;
      const name = esc(rename(t.label));
      const how = clip ? `coupé à ${nf(k, 2)} : μ(x) = min(μ<sub>${name}</sub>(x) ; ${nf(k, 2)})` : `réduit : μ(x) = ${nf(k, 2)} × μ<sub>${name}</sub>(x)`;
      return `<li class="${k > 0 ? "" : "off"}"${tipAttr(tipCut(t.label, out, st, rename))}><i class="swatch s${(i % 4) + 1}"></i><span class="mfv-t">${name}</span>
        <span class="mfv-f">${esc(shapeText(t))}</span><b>${nf(k, 2)}</b>
        <span class="mfv-c">${k > 0 ? how : "aucune règle ne conclut ce terme : il ne compte pas"}</span></li>`;
    })
    .join("");
  const agg = opAgg(m) === OR_OPS.max ? "la plus haute des formes" : `la ${opAgg(m).name} des formes`;
  return `<div class="out-explain">
    <h4>Comment la note « ${esc(out)} » est calculée ${helpBtn("defuzzification")}</h4>
    <ol class="calc-steps">
      <li>Chaque terme conclu est <b>${clip ? "coupé" : "multiplié"}</b> ${helpBtn("implication")} à la force de ses règles (${opAgg(m) === OR_OPS.max ? "la plus forte" : opAgg(m).name}, s'il est conclu par plusieurs) : ${cutChips}</li>
      <li>On garde, en chaque point, ${agg} ${clip ? "coupées" : "réduites"} : la <b>zone colorée</b> ${helpBtn("agregation")}.</li>
      <li>Le <b>${mname}</b> de cette zone donne la note : <b class="xv"${tipAttr(tipDefuzz(ex, st, out))}>${nf(ex.valeur, 1)}</b>${label ? ` → « ${esc(rename(label))} »` : ""}.</li>
    </ol>
    <svg class="out-chart" viewBox="0 0 ${w} ${h}" data-ref="${chartRef({ ex, v, concl, rename, clip, w, h, pad })}" role="img" aria-label="Forme agrégée de ${esc(out)} et sa défuzzification">${g}
      <line class="cross" x1="0" x2="0" y1="${pad.t - 4}" y2="${Y(0)}" visibility="hidden"/><circle class="hdot" r="4" cx="0" cy="0" visibility="hidden"/></svg>
    <ul class="mfv out-terms">${terms}</ul>
    <p class="calc-eq small"${tipAttr(tipDefuzz(ex, st, out))}>${formula ? `${formula}<br>` : ""}${defuzzCalcHtml(ex)}</p>
    <p class="small muted"${tipAttr(tipLabel(out, ex.valeur, label))}>Lecture de la note ${nf(ex.valeur, 1)} sur les termes : ${reading.map(([t, d]) => `${esc(rename(t))} ${nf(d, 2)}`).join(" · ") || "–"} ${helpBtn("libelle")}</p>
  </div>`;
}

/** Vue d'ensemble du pipeline : les notes intermédiaires alimentent la dernière étape. */
function pipelineHtml(etapes, scores = {}, pos = "") {
  if (!etapes || etapes.length < 2) return "";
  const box = (st, final) => {
    const out = Object.keys(st.sorties)[0];
    const value = scores[out] ?? st.sorties[out];
    const label = stageLabel(st, out);
    return `<div class="pl-box${final ? " final" : ""}"${tipAttr(tipScore(out, value, label, { st, pos }))}><span class="pl-name">${esc(cap(out))}</span>
      <b>${nf(value)}</b>${label ? levelChip(label) : ""}${meter(value, label)}</div>`;
  };
  const last = etapes[etapes.length - 1];
  const lastOut = Object.keys(last.sorties)[0];
  const feed = Object.keys(last.entrees || {});
  return `<div class="pipeline-ov" aria-label="Comment la note finale est obtenue">
    <div class="pl-col">${etapes.slice(0, -1).map((st) => box(st, false)).join("")}</div>
    <div class="pl-arrow"${tipAttr(tipChain(last))}><span>${feed.map(esc).join(", ")}</span><i>→</i><small>notes transmises</small></div>
    <div class="pl-col">${box(last, true)}<p class="small muted">${esc(cap(lastOut))} = combinaison des notes par ${last.nb_regles} règles (${last.nb_regles_declenchees} déclenchées)</p></div>
  </div>`;
}

/** Graphiques « avec valeurs » des entrées. */
const VALUES_CHART = { w: 300, h: 112, values: true };

/** Explication étape par étape : fuzzification des entrées (graphique + calcul de chaque
 *  degré), règles déclenchées, puis calcul de la note de l'étape. */
function stagesHtml(etapes, { inputs = true, open = 1, scores = {}, pos = "" } = {}) {
  return etapes
    .map((st, idx) => {
      const out = Object.keys(st.sorties)[0];
      const label = stageLabel(st, out);
      const value = scores[out] ?? st.sorties[out];
      const chained = Object.keys(st.entrees).every((n) => etapes.some((s) => s !== st && n in s.sorties));
      const rows = Object.entries(st.entrees)
        .map(([name, x]) => {
          const v = S.vars[name];
          if (!v) return "";
          return `<div class="in-row">
            <div class="in-head"><span>${esc(varLabel(name))}</span><b class="xv"${tipAttr(tipInput(name, x, st, etapes, pos))}>${fmtVal(name, x)} <small>${esc(v.unite)}</small></b></div>
            ${mfChart(v, x, VALUES_CHART)}
            ${mfValuesHtml(v, { value: x }, st.entrees_floues[name])}</div>`;
        })
        .join("");
      const rules = st.regles_declenchees.length
        ? st.regles_declenchees
            .map(
              (r) => `<li class="rule">
              <div class="rule-force"${tipAttr(tipForce(r, st))}><b>${nf(r.force, 2)}</b>
                <span class="meter"><i class="acc" style="width:${r.force * 100}%"></i></span></div>
              <div><p class="rule-text"><span class="rule-id">${esc(r.id)}</span> ${fmtRule(r.regle)}</p>
                ${r.description ? `<p class="rule-desc">${esc(r.description)}</p>` : ""}${ruleCalcHtml(r, st)}</div></li>`,
            )
            .join("")
        : `<li class="muted">Aucune règle déclenchée.</li>`;
      const more = st.nb_regles_declenchees - st.regles_declenchees.length;
      return `<details class="stage" ${idx < open || idx === etapes.length - 1 ? "open" : ""}>
        <summary><span class="stage-name">${cap(out)} ${helpBtn(out)}</span>
          <span class="stage-out"${tipAttr(tipScore(out, value, label, { st, pos }))}><b class="xv">${nf(value)}</b>${label ? levelChip(label) : ""}</span></summary>
        ${inputs ? `<h4>${chained ? "Ce que disent les notes des étapes précédentes" : "Ce que disent les statistiques"} ${helpBtn("fuzzification")}</h4><div class="in-grid">${rows}</div>` : ""}
        <div class="stage-body"><div class="stage-rules">
          <h4>Règles déclenchées <small>${st.nb_regles_declenchees} sur ${st.nb_regles}</small> ${helpBtn("force")}</h4>
          <ol class="rules">${rules}</ol>
          ${more > 0 ? `<p class="muted small">+ ${more} règle(s) de moindre force non affichée(s).</p>` : ""}</div>
          ${outputExplainHtml(st, out)}</div>
        ${st.avertissements.map((w) => `<p class="warn">${esc(w)}</p>`).join("")}
      </details>`;
    })
    .join("");
}

// ----------------------------------------------------------------- vue : recherche

function renderSearch() {
  const f = S.search;
  const nats = [...new Set(S.players.map((p) => p.nationalite).filter(Boolean))].sort();
  $("#view").innerHTML = `
    <section class="page-head">
      <h1>Trouver un joueur</h1>
      <p>Choisissez un poste : chaque candidat est noté par les règles floues de ce poste, puis classé. Cliquez sur un joueur pour comprendre son verdict.</p>
      <div class="pos-picker" role="radiogroup" aria-label="Poste recherché">${S.positions
        .map(
          (p) => `<button role="radio" aria-checked="${p.code === f.position}" data-act="pos" data-pos="${esc(p.code)}">
            <strong>${esc(p.libelle)}</strong><span>${esc(p.description)}</span></button>`,
        )
        .join("")}</div>
    </section>
    <div class="split">
      <aside class="panel filters" aria-label="Filtres">
        <div class="panel-head"><h2>Contraintes ${helpBtn("contrainte")}</h2><button class="link" data-act="reset-filters">Réinitialiser</button></div>
        <label class="field"><span>Budget maximum ${helpBtn("f_budget")} <output id="o-value"></output></span>
          <input type="range" id="f-value" min="0" max="${S.valueMax}" step="0.5" value="${f.maxValue ?? S.valueMax}"></label>
        <label class="field"><span>Âge maximum ${helpBtn("f_age")} <output id="o-age"></output></span>
          <input type="range" id="f-age" min="17" max="${AGE_MAX}" step="1" value="${f.maxAge}"></label>
        <label class="field"><span>Temps de jeu minimum ${helpBtn("f_minutes")} <output id="o-min"></output></span>
          <input type="range" id="f-min" min="0" max="3000" step="100" value="${f.minMinutes}"></label>
        <label class="field"><span>Nationalité ${helpBtn("f_nat")}</span>
          <select id="f-nat"><option value="">Toutes</option>${nats
            .map((n) => `<option ${n === f.nationality ? "selected" : ""}>${esc(n)}</option>`)
            .join("")}</select></label>
        <label class="check"><input type="checkbox" id="f-natural" ${f.naturalOnly ? "checked" : ""}>
          <span>Poste naturel uniquement</span> ${helpBtn("f_naturel")}</label>
        <p class="hint">Les contraintes sont strictes (un joueur est classé ou exclu, avec la raison). Les préférences vagues — « rapide », « jeune et déjà titulaire » — sont portées par les règles floues. Survolez une valeur du classement pour voir son calcul, ou lisez <a href="#/guide">Comment ça marche</a>.</p>
      </aside>
      <section class="panel results" aria-live="polite">
        <div class="panel-head">
          <div id="summary"></div>
          <input type="search" id="f-q" placeholder="Filtrer par nom ou club…" value="${esc(f.q)}" aria-label="Filtrer par nom ou club">
        </div>
        <div id="results"><p class="loading">Calcul du classement…</p></div>
      </section>
    </div>`;
  syncFilterOutputs();
  runSearch();
}

function syncFilterOutputs() {
  const f = S.search;
  $("#o-value").textContent = f.maxValue == null ? "Sans limite" : `${nf(f.maxValue)} M€`;
  $("#o-age").textContent = f.maxAge >= AGE_MAX ? "Sans limite" : `${f.maxAge} ans`;
  $("#o-min").textContent = f.minMinutes ? `${nf(f.minMinutes, 0)} min` : "Aucun";
}

let searchSeq = 0;
async function runSearch() {
  const f = S.search;
  const seq = ++searchSeq;
  const body = { position: f.position, natural_position_only: f.naturalOnly };
  if (f.maxAge < AGE_MAX) body.max_age = f.maxAge;
  if (f.maxValue != null) body.max_market_value = f.maxValue;
  if (f.minMinutes) body.min_minutes = f.minMinutes;
  if (f.nationality) body.nationality = f.nationality;
  try {
    const report = await api("/rankings", body);
    if (seq !== searchSeq) return;
    f.report = report;
    f.error = "";
  } catch (err) {
    if (seq !== searchSeq) return;
    f.report = null;
    f.error = err.message;
  }
  renderResults();
}
const runSearchSoon = debounce(runSearch, 160);

/** Notion expliquée par le « ? » de chaque en-tête de colonne. */
const HEAD_HELP = { rang: "rang", aptitude: "aptitude", technique: "technique", physique: "physique", profil: "profil" };

const SORTS = {
  rang: (e) => e.rang,
  nom: (e) => e.joueur.nom.toLocaleLowerCase("fr"),
  age: (e) => e.joueur.attributs.age ?? Infinity,
  valeur: (e) => e.joueur.attributs.valeur_marche_meur ?? Infinity,
  aptitude: (e) => e.aptitude,
  technique: (e) => e.scores.technique ?? -1,
  physique: (e) => e.scores.physique ?? -1,
  profil: (e) => e.scores.profil ?? -1,
};

function renderResults() {
  const f = S.search;
  const box = $("#results");
  if (!box) return;
  if (f.error) {
    $("#summary").innerHTML = "";
    box.innerHTML = `<p class="error">${esc(f.error)}</p>`;
    return;
  }
  const r = f.report;
  if (!r) return;
  $("#summary").innerHTML = `<h2>${esc(r.poste.libelle)}</h2>
    <p class="muted"><b>${r.classes}</b> classé(s) sur ${r.candidats} candidats · ${r.exclus.length} exclu(s) ${helpBtn("rang")}</p>`;
  const q = f.q.trim().toLocaleLowerCase("fr");
  let rows = r.classement.filter(
    (e) => !q || e.joueur.nom.toLocaleLowerCase("fr").includes(q) || e.joueur.club.toLocaleLowerCase("fr").includes(q),
  );
  const key = SORTS[f.sort.key];
  rows = [...rows].sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0) * f.sort.dir);
  const th = (k, label, cls = "") =>
    `<th class="${cls}" aria-sort="${f.sort.key === k ? (f.sort.dir > 0 ? "ascending" : "descending") : "none"}">
      <button data-act="sort" data-key="${k}">${label}<span class="arrow">${f.sort.key === k ? (f.sort.dir > 0 ? "▲" : "▼") : ""}</span></button>${HEAD_HELP[k] ? helpBtn(HEAD_HELP[k]) : ""}</th>`;
  const table = rows.length
    ? `<div class="table-wrap"><table class="rank" data-src="search">
      <thead><tr>${th("rang", "#")}${th("nom", "Joueur")}${th("age", "Âge", "num")}${th("valeur", "Valeur", "num")}
        ${th("aptitude", "Aptitude")}${th("technique", "Tech.", "sub")}${th("physique", "Phys.", "sub")}${th("profil", "Profil", "sub")}
        <th><span class="sr">Actions</span></th></tr></thead>
      <tbody>${rows
        .map((e) => {
          const p = e.joueur;
          const starred = isStarred(p.id, r.poste.code);
          const compared = S.compare.includes(p.id);
          return `<tr data-act="open" data-id="${esc(p.id)}" data-pos="${esc(r.poste.code)}" tabindex="0">
            <td class="rk" data-tipfn="rank">${e.rang}</td>
            <td><strong>${esc(p.nom)}</strong><span class="meta">${playerMeta(p)}</span></td>
            <td class="num" data-tipfn="raw" data-name="age">${nf(p.attributs.age, 0)}</td>
            <td class="num" data-tipfn="raw" data-name="valeur_marche_meur">${p.attributs.valeur_marche_meur != null ? nf(p.attributs.valeur_marche_meur) + " M€" : "–"}</td>
            <td class="apt" data-tipfn="score" data-k="aptitude"><b>${nf(e.aptitude)}</b>${levelChip(e.aptitude_label)}${meter(e.aptitude, e.aptitude_label)}</td>
            ${SCORES.map((k) => `<td class="sub" data-tipfn="score" data-k="${k}"><span>${nf(e.scores[k], 0)}</span>${meter(e.scores[k] ?? 0, e.labels[k])}</td>`).join("")}
            <td class="acts">
              <button class="icon ${starred ? "on" : ""}" data-act="star" data-id="${esc(p.id)}" data-pos="${esc(r.poste.code)}"
                aria-pressed="${starred}" title="${starred ? "Retirer de la sélection" : "Ajouter à la sélection"}">${starred ? "★" : "☆"}</button>
              <button class="icon ${compared ? "on" : ""}" data-act="cmp" data-id="${esc(p.id)}" data-pos="${esc(r.poste.code)}" aria-pressed="${compared}"
                title="${compared ? "Retirer de la comparaison" : "Comparer"}">⇄</button>
            </td></tr>`;
        })
        .join("")}</tbody></table></div>`
    : `<div class="empty"><strong>Aucun joueur ne satisfait ces contraintes.</strong>
        <p>Assouplissez le budget, l'âge ou le temps de jeu — la liste des exclus ci-dessous indique ce qui bloque.</p></div>`;
  const skipped = r.exclus.length
    ? `<details class="skipped"><summary>${r.exclus.length} joueur(s) exclu(s) — voir pourquoi ${helpBtn("exclu")}</summary><ul>${r.exclus
        .map((s) => `<li><b>${esc(s.nom)}</b> <span class="muted">${esc(s.raison)}</span></li>`)
        .join("")}</ul></details>`
    : "";
  box.innerHTML = table + skipped;
}

// ----------------------------------------------------------------- fiche joueur

async function openSheet(id, position) {
  const sheet = $("#sheet");
  S.sheet = { id, position };
  const p = S.byId[id];
  if (!p) return;
  const a = p.attributs;
  const fact = (label, value, name) => `<div${tipAttr(tipRaw(name, a[name], position))}><dt>${label}</dt><dd>${value}</dd></div>`;
  sheet.innerHTML = `<div class="sheet-in">
    <header class="sheet-head">
      <div><h2>${esc(p.nom)}</h2><p class="muted">${playerMeta(p)} · ${esc(p.id)}</p></div>
      <button class="icon" data-act="close" aria-label="Fermer la fiche">✕</button>
    </header>
    <dl class="facts">
      ${fact("Âge", a.age != null ? nf(a.age, 0) + " ans" : "–", "age")}
      ${fact("Taille", a.taille_cm != null ? nf(a.taille_cm, 0) + " cm" : "–", "taille_cm")}
      ${fact("Valeur", a.valeur_marche_meur != null ? nf(a.valeur_marche_meur) + " M€" : "–", "valeur_marche_meur")}
      ${fact("Contrat", a.contrat_mois_restants != null ? nf(a.contrat_mois_restants, 0) + " mois" : "–", "contrat_mois_restants")}
      ${fact("Temps de jeu", a.minutes_jouees != null ? nf(a.minutes_jouees, 0) + " min" : "–", "minutes_jouees")}
      ${fact("Blessures", a.blessures_jours != null ? nf(a.blessures_jours, 0) + " j" : "–", "blessures_jours")}
    </dl>
    <div class="sheet-bar">${positionSelect("sheet-pos", position)}
      <div class="btns" id="sheet-btns"></div></div>
    <div id="sheet-body"><p class="loading">Évaluation…</p></div></div>`;
  if (!sheet.open) sheet.showModal();
  renderSheetButtons();
  const body = $("#sheet-body");
  try {
    const ev = await api("/evaluations", { position, player_id: id, trace: true });
    if (S.sheet.id !== id || S.sheet.position !== position) return;
    body.innerHTML = `${hero(ev)}${scoreTiles(ev)}
      ${ev.avertissements.map((w) => `<p class="warn">${esc(w)}</p>`).join("")}
      <h3>Pourquoi ce verdict ? ${helpBtn("chainage")}</h3>
      <p class="muted small">Chaque étape transforme les statistiques en degrés d'appartenance (0 à 1), applique ses règles, puis résume le résultat en une note. La dernière étape combine les trois notes. Survolez une valeur pour voir son calcul ;
        <a href="#/guide" data-guide-player="${esc(id)}" data-pos="${esc(position)}">suivre ce joueur pas à pas dans « Comment ça marche »</a>.</p>
      ${pipelineHtml(ev.etapes, ev.scores, ev.poste)}
      ${stagesHtml(ev.etapes, { scores: ev.scores, pos: ev.poste })}`;
  } catch (err) {
    if (S.sheet.id !== id || S.sheet.position !== position) return;
    body.innerHTML = `<div class="empty"><strong>Évaluation impossible à ce poste.</strong><p>${esc(err.message)}</p>
      <p>Essayez un autre poste, ou complétez les statistiques dans le simulateur.</p></div>`;
  }
}

function renderSheetButtons() {
  const { id, position } = S.sheet;
  const box = $("#sheet-btns");
  if (!box) return;
  const starred = isStarred(id, position);
  const compared = S.compare.includes(id);
  box.innerHTML = `
    <button class="btn ${starred ? "on" : ""}" data-act="star" data-id="${esc(id)}" data-pos="${esc(position)}" aria-pressed="${starred}">${starred ? "★ Dans la sélection" : "☆ Sélectionner"}</button>
    <button class="btn ${compared ? "on" : ""}" data-act="cmp" data-id="${esc(id)}" data-pos="${esc(position)}" aria-pressed="${compared}">⇄ ${compared ? "En comparaison" : "Comparer"}</button>
    <button class="btn" data-act="simulate" data-id="${esc(id)}" data-pos="${esc(position)}">Et si… ?</button>`;
}

// ----------------------------------------------------------------- vue : comparer

/** Statistiques utilisées par les règles du poste `pos` qui manquent au joueur `id`. */
function missingAt(id, pos) {
  const p = S.byId[id];
  return ((S.knowledge[pos] || {}).entrees_requises || []).filter((n) => !p || p.attributs[n] == null);
}

/** Poste où comparer des joueurs : celui où le plus d'entre eux sont évaluables, puis le poste
 *  naturel le plus fréquent parmi eux, puis le poste actuel. */
function suggestComparePos(ids) {
  if (!ids.length) return S.comparePos;
  return S.positions
    .map((p, i) => ({
      code: p.code,
      ok: ids.filter((id) => !missingAt(id, p.code).length).length,
      natural: ids.filter((id) => S.byId[id].poste === p.code).length,
      current: p.code === S.comparePos ? 1 : 0,
      i,
    }))
    .sort((a, b) => b.ok - a.ok || b.natural - a.natural || b.current - a.current || a.i - b.i)[0].code;
}

async function renderCompare() {
  const view = $("#view");
  const ids = S.compare.filter((id) => S.byId[id]);
  if (!ids.length) S.comparePosAuto = true;
  if (S.comparePosAuto) S.comparePos = suggestComparePos(ids);
  const pos = S.comparePos;
  const evaluable = (code) => ids.filter((id) => !missingAt(id, code).length).length;
  const posOptions = S.positions
    .map((p) => {
      const n = evaluable(p.code);
      const count = ids.length ? ` — ${n}/${ids.length} évaluable${n > 1 ? "s" : ""}` : "";
      return `<option value="${esc(p.code)}" ${p.code === pos ? "selected" : ""}>${esc(p.libelle)}${count}</option>`;
    })
    .join("");
  const candidates = S.players.filter((p) => !ids.includes(p.id));
  const ready = candidates.filter((p) => !missingAt(p.id, pos).length);
  const partial = candidates.filter((p) => missingAt(p.id, pos).length);
  const option = (p) => `<option value="${esc(p.id)}">${esc(p.nom)} — ${esc(posLabel(p.poste))}</option>`;
  const options =
    (ready.length ? `<optgroup label="Évaluables au poste « ${esc(posLabel(pos))} »">${ready.map(option).join("")}</optgroup>` : "") +
    (partial.length ? `<optgroup label="Statistiques incomplètes pour ce poste">${partial.map(option).join("")}</optgroup>` : "");
  view.innerHTML = `
    <section class="page-head"><h1>Comparer des joueurs</h1>
      <p>Jusqu'à ${MAX_COMPARE} joueurs côte à côte, évalués au même poste par les mêmes règles. Le poste est choisi d'après les joueurs comparés, tant que vous n'en imposez pas un.</p></section>
    <div class="toolbar panel">
      <label class="field"><span>Poste évalué${S.comparePosAuto && ids.length ? ` <small class="muted">(choisi d'après les joueurs)</small>` : ""}</span>
        <select id="cmp-pos">${posOptions}</select></label>
      <label class="field"><span>Ajouter un joueur</span>
        <select id="cmp-add" ${ids.length >= MAX_COMPARE ? "disabled" : ""}><option value="">Choisir…</option>${options}</select></label>
      <div class="chips grow">${ids
        .map(
          (id, i) => `<span class="chip big"><i class="swatch s${i + 1}"></i>${esc(S.byId[id].nom)}
            <button class="x" data-act="cmp" data-id="${esc(id)}" aria-label="Retirer ${esc(S.byId[id].nom)}">✕</button></span>`,
        )
        .join("")}</div>
    </div>
    <div id="cmp-body">${ids.length ? `<p class="loading">Évaluation…</p>` : `<div class="empty panel"><strong>Aucun joueur à comparer.</strong>
      <p>Ajoutez-en ci-dessus, ou utilisez le bouton ⇄ dans le classement.</p></div>`}</div>`;
  if (!ids.length) return;
  // Un joueur sans les statistiques du poste n'est pas envoyé à l'API : on sait déjà pourquoi.
  const evals = await Promise.all(
    ids.map((id) => {
      const missing = missingAt(id, pos);
      if (missing.length) return { missing };
      return api("/evaluations", { position: pos, player_id: id }).catch((err) => ({ error: err.message }));
    }),
  );
  if (!$("#cmp-body") || pos !== S.comparePos) return;
  const keys = ["aptitude", ...SCORES];
  const bars = keys
    .map(
      (k) => `<div class="cmp-group"><h4>${cap(k)} ${helpBtn(k)}</h4>${evals
        .map((ev, i) =>
          ev.missing || ev.error
            ? `<div class="cmp-bar"><span class="cmp-name">${esc(S.byId[ids[i]].nom)}</span><span class="muted small">non évaluable à ce poste</span></div>`
            : `<div class="cmp-bar"${tipAttr(evScoreTip(ev, k))}>
                <span class="cmp-name">${esc(S.byId[ids[i]].nom)}</span>
                <span class="meter"><i class="swatch s${i + 1}" style="width:${ev.scores[k]}%"></i></span>
                <b>${nf(ev.scores[k])}</b><span class="muted small">${esc(ev.labels[k])}</span></div>`,
        )
        .join("")}</div>`,
    )
    .join("");
  const notices = evals
    .map((ev, i) => {
      const p = S.byId[ids[i]];
      if (ev.missing) {
        const n = ev.missing.length;
        const own =
          p.poste && p.poste !== pos && S.knowledge[p.poste]
            ? `<button class="btn" data-act="cmp-at" data-pos="${esc(p.poste)}">Comparer au poste « ${esc(posLabel(p.poste))} »</button>`
            : "";
        return `<div class="warn cmp-warn"><p><b>${esc(p.nom)}</b> (${esc(posLabel(p.poste))}) n'est pas évaluable au poste « ${esc(posLabel(pos))} » :
            il lui manque ${n} statistique${n > 1 ? "s" : ""} utilisée${n > 1 ? "s" : ""} par les règles de ce poste — ${ev.missing.map((m) => esc(varLabel(m))).join(", ")}.</p>
          <div class="btns">${own}<button class="btn" data-act="cmp" data-id="${esc(p.id)}">Retirer de la comparaison</button></div></div>`;
      }
      return ev.error ? `<p class="warn"><b>${esc(p.nom)}</b> : ${esc(ev.error)}</p>` : "";
    })
    .join("");
  const required = (S.knowledge[pos] || { entrees_requises: [] }).entrees_requises;
  const extra = ["valeur_marche_meur", "contrat_mois_restants"];
  const statRow = (name, label, unit) =>
    `<tr><th scope="row">${esc(label)} <small>${esc(unit)}</small></th>${ids
      .map((id) => {
        const v = S.byId[id].attributs[name];
        return `<td class="num ${v == null ? "muted" : ""}"${tipAttr(tipRaw(name, v, pos))}>${v == null ? "manquant" : fmtVal(name, v)}</td>`;
      })
      .join("")}</tr>`;
  $("#cmp-body").innerHTML = `
    ${notices}
    <div class="split even">
      <section class="panel"><h2>Notes au poste « ${esc(posLabel(pos))} »</h2><div class="cmp-chart">${bars}</div></section>
      <section class="panel"><h2>Statistiques utilisées par les règles</h2>
        <div class="table-wrap"><table class="stats"><thead><tr><th></th>${ids
          .map((id, i) => `<th class="num"><i class="swatch s${i + 1}"></i> ${esc(S.byId[id].nom)}</th>`)
          .join("")}</tr></thead><tbody>
          ${statRow("valeur_marche_meur", "Valeur marchande", "M€")}${statRow("contrat_mois_restants", "Contrat restant", "mois")}
          ${required.filter((n) => !extra.includes(n)).map((n) => statRow(n, varLabel(n), varUnit(n))).join("")}
        </tbody></table></div></section>
    </div>`;
}

// ----------------------------------------------------------------- vue : simulateur

function simInit(position, base) {
  const sim = S.sim;
  const player = S.byId[base];
  const values = {};
  for (const name of S.knowledge[position].entrees_requises) {
    const v = S.vars[name];
    const fallback = sim.values[name] ?? (v.univers[0] + v.univers[1]) / 2;
    const raw = player && player.attributs[name] != null ? player.attributs[name] : fallback;
    values[name] = Math.min(v.univers[1], Math.max(v.univers[0], raw));
  }
  Object.assign(sim, { position, base: player ? base : "", values, result: null, error: "" });
}

/** Une mesure du simulateur : curseur, courbes avec la valeur, calcul de chaque degré. */
function simRowHtml(name, player) {
  const v = S.vars[name];
  const value = S.sim.values[name];
  const missing = player && player.attributs[name] == null;
  const id = esc(name);
  return `<div class="sim-row">
    <label for="sim-${id}"><span>${esc(varLabel(name))}${missing ? ` <em class="muted small">(valeur par défaut)</em>` : ""}</span>
      <output id="simo-${id}" class="xv"${tipAttr(tipRaw(name, value, S.sim.position, { simulated: true }))}>${fmtVal(name, value)} <small>${esc(v.unite)}</small></output></label>
    <input type="range" id="sim-${id}" data-sim="${id}" min="${v.univers[0]}" max="${v.univers[1]}" step="${stepOf(name)}" value="${value}">
    <div id="simc-${id}">${mfChart(v, value, VALUES_CHART)}</div>
    <div id="simd-${id}">${mfValuesHtml(v, { value })}</div></div>`;
}

/** Bandeau collant du simulateur : aptitude et notes des étapes, toujours visibles. */
function simBarHtml(ev) {
  return `<div class="sb-main"${tipAttr(evScoreTip(ev, "aptitude"))}><span class="sb-label">Aptitude — ${esc(posLabel(ev.poste))} ${helpBtn("aptitude")}</span>
      <span class="sb-val"><b class="xv">${nf(ev.aptitude)}</b><small>/100</small>${levelChip(ev.aptitude_label)}</span>${meter(ev.aptitude, ev.aptitude_label)}</div>
    ${SCORES.filter((k) => k in ev.scores)
      .map(
        (k) => `<div class="sb-score"${tipAttr(evScoreTip(ev, k))}><span class="sb-label">${cap(k)}</span>
          <span class="sb-val"><b>${nf(ev.scores[k])}</b>${levelChip(ev.labels[k])}</span>${meter(ev.scores[k], ev.labels[k])}</div>`,
      )
      .join("")}`;
}

function renderSim() {
  const sim = S.sim;
  const kb = S.knowledge[sim.position];
  const player = S.byId[sim.base];
  const produced = new Set();
  const seen = new Set();
  const groups = kb.etapes
    .map((st) => {
      const names = st.entrees.filter((n) => !produced.has(n) && !seen.has(n));
      names.forEach((n) => seen.add(n));
      st.sorties.forEach((n) => produced.add(n));
      if (!names.length) return "";
      const out = st.sorties[0];
      return `<section class="panel sim-group"><h2>${cap(out)} <small>${names.length} mesure${names.length > 1 ? "s" : ""}</small>
          <span class="sg-out" id="simg-${esc(out)}"></span></h2>
        <div class="sim-cards">${names.map((name) => simRowHtml(name, player)).join("")}</div></section>`;
    })
    .join("");
  $("#view").innerHTML = `
    <section class="page-head"><h1>Simulateur « et si… ? »</h1>
      <p>Déplacez les curseurs pour évaluer un candidat hors référentiel, ou voir ce qu'il manque à un joueur pour changer de catégorie. Chaque mesure affiche ses courbes et le calcul de chaque degré ${helpBtn("fuzzification")} ; le bandeau donne le verdict en direct. Survolez une valeur pour voir son calcul.</p></section>
    <div class="toolbar panel">
      ${positionSelect("sim-pos", sim.position)}
      <label class="field"><span>Partir d'un joueur</span><select id="sim-base"><option value="">Aucun (milieu des échelles)</option>${S.players
        .map((p) => `<option value="${esc(p.id)}" ${p.id === sim.base ? "selected" : ""}>${esc(p.nom)} — ${esc(posLabel(p.poste))}</option>`)
        .join("")}</select></label>
      <button class="btn" data-act="sim-reset">Réinitialiser</button>
    </div>
    <div class="sim-bar" id="sim-bar" aria-live="polite"><p class="loading">Évaluation…</p></div>
    ${groups}
    <section class="panel sim-detail"><h2>Comment la note finale est calculée ${helpBtn("chainage")}</h2><div id="sim-out"><p class="loading">Évaluation…</p></div></section>`;
  evalSim();
}

let simSeq = 0;
async function evalSim() {
  const sim = S.sim;
  const seq = ++simSeq;
  const player = S.byId[sim.base];
  const sent = JSON.stringify(sim.values);
  try {
    const ev = await api("/evaluations/ad-hoc", {
      position: sim.position,
      attributes: sim.values,
      name: player ? `${player.nom} (simulé)` : "Candidat simulé",
      trace: true,
    });
    if (seq !== simSeq) return;
    sim.result = ev;
    sim.error = "";
  } catch (err) {
    if (seq !== simSeq) return;
    sim.result = null;
    sim.error = err.message;
  }
  const out = $("#sim-out");
  const bar = $("#sim-bar");
  if (!out) return;
  if (sim.error) {
    out.innerHTML = `<p class="error">${esc(sim.error)}</p>`;
    if (bar) bar.innerHTML = `<p class="error">${esc(sim.error)}</p>`;
    return;
  }
  const ev = sim.result;
  // Degrés du serveur, s'ils correspondent encore aux curseurs (sinon le calcul local reste).
  const current = JSON.stringify(sim.values) === sent;
  for (const st of ev.etapes) {
    if (current) {
      for (const [name, degrees] of Object.entries(st.entrees_floues)) {
        const el = document.getElementById("simd-" + name);
        if (el && S.vars[name] && st.entrees[name] != null) el.innerHTML = mfValuesHtml(S.vars[name], { value: st.entrees[name] }, degrees);
      }
    }
    const name = Object.keys(st.sorties)[0];
    const g = document.getElementById("simg-" + name);
    if (g) g.innerHTML = `<b class="xv"${tipAttr(tipScore(name, ev.scores[name] ?? st.sorties[name], ev.labels[name] || stageLabel(st, name), { st, pos: ev.poste }))}>${nf(ev.scores[name] ?? st.sorties[name])}</b>${levelChip(ev.labels[name] || stageLabel(st, name))}`;
  }
  if (bar) bar.innerHTML = simBarHtml(ev);
  const openState = [...out.querySelectorAll("details.stage")].map((d) => d.open);
  out.innerHTML = `<p class="muted small">${esc(ev.joueur.nom)} — chaque étape transforme ses entrées en degrés, applique ses règles puis résume le résultat en une note ; la dernière combine les notes.</p>
    ${ev.avertissements.map((w) => `<p class="warn">${esc(w)}</p>`).join("")}
    ${pipelineHtml(ev.etapes, ev.scores, ev.poste)}${stagesHtml(ev.etapes, { inputs: false, open: 0, scores: ev.scores, pos: ev.poste })}`;
  if (openState.length) out.querySelectorAll("details.stage").forEach((d, i) => (d.open = openState[i] ?? d.open));
}
const evalSimSoon = debounce(evalSim, 90);

// ----------------------------------------------------------------- vue : règles

async function renderRules() {
  const view = $("#view");
  const pos = S.rulesPos;
  view.innerHTML = `
    <section class="page-head"><h1>Base de règles</h1>
      <p>Le savoir-faire du recruteur, écrit en clair. Chaque poste enchaîne quatre petits systèmes flous ${helpBtn("chainage")} : technique, physique, profil, puis leur agrégation en aptitude. Survolez un mot-clé (SI, ET, OU, n'est pas…) ou une variable pour son explication.</p></section>
    <div class="toolbar panel">${positionSelect("rules-pos", pos, "Poste")}<p class="muted grow" id="rules-desc"></p></div>
    <div id="rules-body"><p class="loading">Chargement…</p></div>`;
  let kb;
  try {
    kb = S.kbDetail[pos] || (S.kbDetail[pos] = await api("/knowledge/" + encodeURIComponent(pos)));
  } catch (err) {
    $("#rules-body").innerHTML = `<p class="error">${esc(err.message)}</p>`;
    return;
  }
  if (!$("#rules-body") || pos !== S.rulesPos) return;
  $("#rules-desc").textContent = kb.poste.description;
  const flow = `<ol class="flow" aria-label="Enchaînement des étapes">${kb.etapes
    .map(
      (st, i) => `<li><a href="#stage-${i}"><strong>${cap(st.sorties[0])}</strong>
        <span>${st.entrees.length} entrée(s) · ${st.regles.length} règles</span></a></li>`,
    )
    .join("")}</ol>`;
  const names = [...new Set(kb.etapes.flatMap((st) => [...st.entrees, ...st.sorties]))];
  $("#rules-body").innerHTML = `${flow}${stageRulesHtml(kb.etapes)}
    <section class="panel"><h2>Vocabulaire <small>ce que signifient « élevé », « rapide », « jeune »…</small> ${helpBtn("terme")}</h2>
      <p class="muted small">Chaque courbe donne, pour une valeur mesurée, à quel degré (0 à 1) le mot s'applique ${helpBtn("degre")}. Survolez une courbe pour lire les degrés, ou un terme pour sa formule ${helpBtn("forme")}.</p>
      <div class="var-grid">${varCardsHtml(names)}</div></section>`;
}

/** Les règles de chaque étape, écrites en clair. */
function stageRulesHtml(etapes) {
  return etapes
    .map(
      (st, i) => `<section class="panel" id="stage-${i}">
        <h2>${esc(cmdName(st.sorties[0]))} <small>${esc(st.description)}</small> ${helpBtn("regle")}</h2>
        <p class="chips">${st.entrees.map((n) => `<span class="chip" title="${esc(n)}">${esc(varLabel(n))}</span>`).join("")}
          <span class="muted">→</span> <span class="chip strong">${esc(st.sorties[0])}</span></p>
        <ol class="rules plain">${st.regles
          .map(
            (r) => `<li class="rule"><div><p class="rule-text"><span class="rule-id">${esc(r.id)}</span> ${fmtRule(r.regle)}
              ${r.poids < 1 ? `<span class="chip" data-help="poids">poids ${nf(r.poids, 1)}</span>` : ""}</p>
              ${r.description ? `<p class="rule-desc">${esc(r.description)}</p>` : ""}</div></li>`,
          )
          .join("")}</ol></section>`,
    )
    .join("");
}

/** Une carte par variable linguistique : ses termes, leurs formes et tous leurs paramètres. */
function varCardsHtml(names) {
  return names
    .filter((n) => S.vars[n])
    .map((n) => {
      const v = S.vars[n];
      return `<article class="var-card"><h4>${esc(v.description || v.nom)}</h4>
        <p class="muted small"><code>${esc(v.nom)}</code> · ${esc(v.unite)} · de ${num(v.univers[0])} à ${num(v.univers[1])}</p>
        ${mfChart(v, null, { w: 300, h: 104, values: true })}
        ${mfValuesHtml(v)}</article>`;
    })
    .join("");
}

// ----------------------------------------------------------------- vue : sélection

async function renderShortlist() {
  const view = $("#view");
  const items = S.shortlist.filter((s) => S.byId[s.id]);
  view.innerHTML = `
    <section class="page-head"><h1>Ma sélection</h1>
      <p>Les joueurs retenus, chacun au poste pour lequel vous l'avez repéré. La liste est conservée dans ce navigateur.</p></section>
    <section class="panel"><div class="panel-head"><h2>${items.length} joueur(s)</h2>
      <button class="btn" data-act="export" ${items.length ? "" : "disabled"}>Exporter en CSV</button></div>
      <div id="short-body">${items.length ? `<p class="loading">Évaluation…</p>` : `<div class="empty"><strong>Votre sélection est vide.</strong>
        <p>Ajoutez des joueurs avec ☆ depuis le <a href="#/recherche">classement</a> ou une fiche.</p></div>`}</div></section>`;
  if (!items.length) return;
  const evals = await Promise.all(
    items.map((s) => api("/evaluations", { position: s.position, player_id: s.id }).catch((err) => ({ error: err.message }))),
  );
  if (!$("#short-body")) return;
  S.shortEvals = items.map((s, i) => ({ ...s, ev: evals[i] }));
  const sorted = [...S.shortEvals].sort((a, b) => (b.ev.aptitude ?? -1) - (a.ev.aptitude ?? -1));
  $("#short-body").innerHTML = `<div class="table-wrap"><table class="rank" data-src="short"><thead><tr>
      <th>Joueur</th><th>Poste visé</th><th class="num">Âge</th><th class="num">Valeur</th><th>Aptitude</th>
      <th class="sub">Tech.</th><th class="sub">Phys.</th><th class="sub">Profil</th><th><span class="sr">Actions</span></th></tr></thead><tbody>${sorted
        .map(({ id, position, ev }) => {
          const p = S.byId[id];
          return `<tr data-act="open" data-id="${esc(id)}" data-pos="${esc(position)}" tabindex="0">
            <td><strong>${esc(p.nom)}</strong><span class="meta">${playerMeta(p)}</span></td>
            <td>${esc(posLabel(position))}</td>
            <td class="num" data-tipfn="raw" data-name="age">${nf(p.attributs.age, 0)}</td>
            <td class="num" data-tipfn="raw" data-name="valeur_marche_meur">${p.attributs.valeur_marche_meur != null ? nf(p.attributs.valeur_marche_meur) + " M€" : "–"}</td>
            ${
              ev.error
                ? `<td colspan="4" class="muted">${esc(ev.error)}</td>`
                : `<td class="apt" data-tipfn="score" data-k="aptitude"><b>${nf(ev.aptitude)}</b>${levelChip(ev.aptitude_label)}${meter(ev.aptitude, ev.aptitude_label)}</td>
                   ${SCORES.map((k) => `<td class="sub" data-tipfn="score" data-k="${k}"><span>${nf(ev.scores[k], 0)}</span>${meter(ev.scores[k] ?? 0, ev.labels[k])}</td>`).join("")}`
            }
            <td class="acts"><button class="icon on" data-act="star" data-id="${esc(id)}" data-pos="${esc(position)}" title="Retirer de la sélection">★</button></td></tr>`;
        })
        .join("")}</tbody></table></div>`;
}

function exportShortlist() {
  const rows = [["id", "nom", "club", "nationalite", "poste_vise", "age", "valeur_marche_meur", "aptitude", "niveau", "technique", "physique", "profil"]];
  for (const { id, position, ev } of S.shortEvals || []) {
    const p = S.byId[id];
    const sc = ev.scores || {};
    rows.push([id, p.nom, p.club, p.nationalite, position, p.attributs.age ?? "", p.attributs.valeur_marche_meur ?? "",
      ev.aptitude ?? "", ev.aptitude_label ?? "", sc.technique ?? "", sc.physique ?? "", sc.profil ?? ""]);
  }
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = "selection-fuzzy-scouting.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}

// ----------------------------------------------------------------- vue : commande Scout
//
// Trois variables linguistiques (vitesse, accélération, tacle) sont chacune DÉDUITES de
// trois mesures ; elles déterminent ensuite un niveau de 1 à 6. Chaque mesure peut être
// saisie comme une valeur précise, un intervalle ou une catégorie.

const OBS_TYPES = [
  ["valeur", "Valeur"],
  ["intervalle", "Intervalle"],
  ["categorie", "Catégorie"],
];
const levelName = (term) => cap(String(term).replace("_", " "));
const CMD_NAMES = { acceleration: "Accélération" };
const cmdName = (name) => CMD_NAMES[name] || cap(name);
const clampTo = (v, x) => Math.min(v.univers[1], Math.max(v.univers[0], x));

/** Couleur d'un terme selon son rang dans sa variable (rampe ordinale à une teinte). */
function termLevel(variable, label) {
  const i = variable.termes.findIndex((t) => t.label === label);
  return "lv" + Math.round((Math.max(0, i) / Math.max(1, variable.termes.length - 1)) * 3);
}
const termChip = (variable, label) =>
  `<span class="chip"><i class="dot ${termLevel(variable, label)}"></i>${esc(label)}</span>`;

/** Jauge à six crans : le niveau du joueur. */
const steps = (level, total, cls = "") =>
  `<span class="steps ${cls}" role="img" aria-label="Niveau ${level} sur ${total}">${Array.from(
    { length: total },
    (_, i) => `<i class="${i < level ? "on" : ""}"></i>`,
  ).join("")}</span>`;

function cmdDefaultObs(name) {
  const v = S.vars[name];
  const [lo, hi] = v.univers;
  const mid = (lo + hi) / 2;
  return {
    type: "valeur",
    valeur: mid,
    min: mid - (hi - lo) * 0.08,
    max: mid + (hi - lo) * 0.08,
    terme: v.termes[Math.floor(v.termes.length / 2)].label,
  };
}

function cmdReset() {
  const c = S.cmd;
  c.base = "";
  c.degrees = {};
  c.obs = Object.fromEntries(c.sys.entrees_requises.map((n) => [n, cmdDefaultObs(n)]));
}

async function cmdEnsure() {
  const c = S.cmd;
  if (c.sys) return;
  c.sys = await api("/commande");
  for (const v of c.sys.variables) S.vars[v.nom] = v;
  cmdReset();
}

/** Reprend les observations d'un joueur du jeu de données (intervalles et catégories compris). */
async function cmdLoadPlayer(id) {
  const c = S.cmd;
  const ev = await api("/commande/joueurs/" + encodeURIComponent(id));
  cmdReset();
  c.base = id;
  for (const [name, ob] of Object.entries(ev.observations)) {
    const o = c.obs[name];
    const v = S.vars[name];
    if (!o) continue;
    const spread = (v.univers[1] - v.univers[0]) * 0.08;
    if (ob.type === "intervalle") {
      Object.assign(o, { type: "intervalle", min: ob.min, max: ob.max, valeur: (ob.min + ob.max) / 2 });
    } else if (ob.type === "categorie") {
      Object.assign(o, { type: "categorie", terme: ob.terme });
    } else if (ob.type === "valeur") {
      Object.assign(o, { type: "valeur", valeur: ob.valeur, min: clampTo(v, ob.valeur - spread), max: clampTo(v, ob.valeur + spread) });
    }
  }
}

function cmdObsText(name, o) {
  const unit = esc(varUnit(name));
  if (o.type === "intervalle") return `${fmtVal(name, o.min)} – ${fmtVal(name, o.max)} <small>${unit}</small>`;
  if (o.type === "categorie") return `« ${esc(o.terme)} »`;
  return `${fmtVal(name, o.valeur)} <small>${unit}</small>`;
}

/** Observation de la commande sous la forme attendue par les graphiques et les valeurs. */
const cmdObs = (o) =>
  o.type === "intervalle" ? { band: [o.min, o.max] } : o.type === "categorie" ? { term: o.terme } : { value: o.valeur };

function cmdChart(name, o) {
  const v = S.vars[name];
  if (o.type === "intervalle") return mfChart(v, null, { ...VALUES_CHART, band: [o.min, o.max] });
  if (o.type === "categorie") return mfChart(v, null, { ...VALUES_CHART, term: o.terme });
  return mfChart(v, o.valeur, VALUES_CHART);
}

function cmdControl(name, o) {
  const v = S.vars[name];
  const [lo, hi] = v.univers;
  const id = esc(name);
  if (o.type === "intervalle") {
    const num = (part, label) =>
      `<label>${label} <input type="number" data-cmd="${id}" data-part="${part}" min="${lo}" max="${hi}" step="${stepOf(name)}" value="${+o[part].toFixed(3)}"></label>`;
    return `<div class="pair">${num("min", "de")}${num("max", "à")}<small class="muted">${esc(v.unite)}</small></div>`;
  }
  if (o.type === "categorie") {
    return `<div class="seg terms" role="group" aria-label="Catégorie">${v.termes
      .map(
        (t, i) =>
          `<button data-act="cmd-term" data-name="${id}" data-term="${esc(t.label)}" aria-pressed="${t.label === o.terme}"><i class="swatch s${(i % 4) + 1}"></i>${esc(t.label)}</button>`,
      )
      .join("")}</div>`;
  }
  return `<input type="range" data-cmd="${id}" data-part="valeur" min="${lo}" max="${hi}" step="${stepOf(name)}" value="${o.valeur}" aria-label="${esc(varLabel(name))}">`;
}

function cmdRow(name) {
  const o = S.cmd.obs[name];
  const id = esc(name);
  return `<div class="sim-row obs-row" id="cmdr-${id}">
    <div class="obs-head"><span>${esc(varLabel(name))}</span><output id="cmdo-${id}">${cmdObsText(name, o)}</output></div>
    <div class="obs-ctl">
      <div class="seg" role="group" aria-label="Forme de l'observation">${OBS_TYPES.map(
        ([type, label]) =>
          `<button data-act="cmd-type" data-name="${id}" data-type="${type}" aria-pressed="${o.type === type}">${label}</button>`,
      ).join("")}</div>
      <div class="obs-input">${cmdControl(name, o)}</div>
    </div>
    <div id="cmdc-${id}">${cmdChart(name, o)}</div>
    <div id="cmdd-${id}">${mfValuesHtml(S.vars[name], cmdObs(o))}</div></div>`;
}

function cmdPayload() {
  const out = {};
  for (const [name, o] of Object.entries(S.cmd.obs)) {
    out[name] = o.type === "intervalle" ? [o.min, o.max] : o.type === "categorie" ? o.terme : o.valeur;
  }
  return out;
}

/** Bandeau collant de la commande : niveau et variables déduites, toujours visibles. */
function cmdBarHtml(ev) {
  const sys = S.cmd.sys;
  return `<div class="sb-main"${tipAttr(tipLevel(ev))}><span class="sb-label">Niveau du joueur ${helpBtn("niveau")}</span>
      <span class="sb-val"><b class="xv">${ev.niveau}</b><small>/${sys.niveaux}</small>${steps(ev.niveau, sys.niveaux)}</span>
      <span class="muted small">valeur défuzzifiée : ${nf(ev.niveau_valeur, 2)}</span></div>
    ${sys.variables_deduites
      .map((name) => {
        const d = ev.variables[name];
        const v = S.vars[name];
        return `<div class="sb-score"${tipAttr(tipDeduced(ev, name))}><span class="sb-label">${esc(cmdName(name))}</span>
          <span class="sb-val"><b>${nf(d.valeur, 0)}</b>${termChip(v, d.label)}</span>
          <span class="meter"><i class="${termLevel(v, d.label)}" style="width:${d.valeur}%"></i></span></div>`;
      })
      .join("")}`;
}

/** Verdict : niveau, variables déduites, puis le raisonnement étape par étape.
 *  `summary: false` omet le niveau et les tuiles (déjà dans le bandeau de la page). */
function cmdResultHtml(ev, { inputs = false, summary = true } = {}) {
  const sys = S.cmd.sys;
  const tiles = sys.variables_deduites
    .map((name) => {
      const d = ev.variables[name];
      const v = S.vars[name];
      return `<div class="tile"${tipAttr(tipDeduced(ev, name))}><span class="tile-label">${esc(cmdName(name))}</span>
        <span class="tile-value">${nf(d.valeur, 0)}</span>${termChip(v, d.label)}
        <span class="meter"><i class="${termLevel(v, d.label)}" style="width:${d.valeur}%"></i></span>
        <span class="chips tile-deg">${degreeChipsText(d.degres)}</span></div>`;
    })
    .join("");
  const stages = (ev.etapes || [])
    .map((st, idx) => {
      const out = Object.keys(st.sorties)[0];
      const final = out === sys.sortie;
      const observed = Object.entries(st.observations)
        .map(([name, ob]) => {
          const v = S.vars[name];
          if (ob.type === "degres") {
            return `<div class="in-row"><div class="in-head"><span>${esc(cmdName(name))}</span><b>conclusion floue ${helpBtn("chainage_flou")}</b></div>
              <div class="chips">${degreeChipsText(ob.degres) || `<span class="muted small">aucune règle déclenchée</span>`}</div></div>`;
          }
          if (!inputs) return "";
          const kind = ob.type === "intervalle" ? "intervalle" : ob.type === "categorie" ? "catégorie" : "";
          return `<div class="in-row">
            <div class="in-head"><span>${esc(varLabel(name))}${kind ? ` <em class="chip" data-help="observation">${kind}</em>` : ""}</span><b>${cmdObsText(name, ob)}</b></div>
            ${cmdChart(name, ob)}
            ${mfValuesHtml(v, cmdObs(ob), st.entrees_floues[name])}</div>`;
        })
        .join("");
      const shown = st.regles_declenchees.slice(0, 4);
      const rules = shown.length
        ? shown
            .map(
              (r) => `<li class="rule">
              <div class="rule-force"${tipAttr(tipForce(r, st))}><b>${nf(r.force, 2)}</b>
                <span class="meter"><i class="acc" style="width:${r.force * 100}%"></i></span></div>
              <div><p class="rule-text"><span class="rule-id">${esc(r.id)}</span> ${fmtRule(r.regle)}</p>${ruleCalcHtml(r, st)}</div></li>`,
            )
            .join("")
        : `<li class="muted">Aucune règle déclenchée.</li>`;
      const more = st.nb_regles_declenchees - shown.length;
      const head = final
        ? `<b class="xv"${tipAttr(tipLevel(ev))}>Niveau ${ev.niveau}</b>${steps(ev.niveau, sys.niveaux, "sm")}`
        : `<b class="xv"${tipAttr(tipDeduced(ev, out))}>${nf(ev.variables[out].valeur, 0)}</b>${termChip(S.vars[out], ev.variables[out].label)}`;
      return `<details class="stage" ${final || (inputs && idx === 0) ? "open" : ""}>
        <summary><span class="stage-name">${esc(cmdName(out))}</span><span class="stage-out">${head}</span></summary>
        ${observed ? `<h4>${final ? "Ce que les étapes précédentes ont conclu" : "Ce qui a été observé"}</h4><div class="in-grid">${observed}</div>` : ""}
        <div class="stage-body"><div class="stage-rules">
          <h4>Règles déclenchées <small>${st.nb_regles_declenchees} sur ${st.nb_regles}</small> ${helpBtn("force")}</h4>
          <ol class="rules">${rules}</ol>
          ${more > 0 ? `<p class="muted small">+ ${more} règle(s) de moindre force non affichée(s).</p>` : ""}</div>
          <div><h4>Conclusion ${helpBtn("coupe")}</h4>
          <div class="chips">${degreeChipsText(st.conclusions[out], final ? levelName : undefined) || `<span class="muted small">aucune</span>`}</div>
          ${outputExplainHtml(st, out, final ? levelName : undefined)}</div></div>
        ${st.avertissements.map((w) => `<p class="warn">${esc(w)}</p>`).join("")}
      </details>`;
    })
    .join("");
  const intro = `<p class="muted small">Chaque variable est déduite de ses trois mesures, puis transmise à la décision finale sous forme floue (le degré de chaque terme), sans être ramenée à un nombre entre les deux ${helpBtn("chainage_flou")}.</p>`;
  if (!summary) return stages ? intro + stages : "";
  return `<div class="hero"${tipAttr(tipLevel(ev))}>
      <div><span class="hero-label">Niveau du joueur ${helpBtn("niveau")}</span>
        <div class="hero-num">${ev.niveau}<small>/${sys.niveaux}</small></div></div>
      <div class="hero-side">${steps(ev.niveau, sys.niveaux)}
        <span class="muted small">valeur défuzzifiée : ${nf(ev.niveau_valeur, 2)}</span></div>
    </div>
    <div class="tiles">${tiles}</div>
    ${stages ? `<h3>Raisonnement</h3>${intro}${stages}` : ""}`;
}

/** Degrés non nuls, en texte : « moyenne 0,25 · fort 0,33 ». */
function degreeChipsText(degrees, rename = (t) => t) {
  return Object.entries(degrees || {})
    .filter(([, d]) => d > 0)
    .map(([t, d]) => `<span class="chip">${esc(rename(t))} <b>${nf(d, 2)}</b></span>`)
    .join("");
}

async function renderCmd() {
  const view = $("#view");
  const c = S.cmd;
  try {
    await cmdEnsure();
  } catch (err) {
    view.innerHTML = `<div class="empty panel"><strong>Système de commande indisponible.</strong><p>${esc(err.message)}</p></div>`;
    return;
  }
  if (currentRoute() !== "commande") return;
  const modes = [
    ["joueur", "Un joueur", "cas 1"],
    ["poste", "Joueurs d'un même poste", "cas 2"],
    ["regles", "Règles du système", ""],
  ];
  view.innerHTML = `
    <section class="page-head"><h1>Système de commande Scout</h1>
      <p>La <b>vitesse</b>, l'<b>accélération</b> et le <b>tacle</b> ne sont pas saisis : chacun est déduit de trois mesures, précises ou floues (un intervalle, une catégorie). Les trois déterminent ensuite un <b>niveau de 1 à ${c.sys.niveaux}</b>.</p>
      <div class="seg modes" role="group" aria-label="Cas d'utilisation">${modes
        .map(
          ([mode, label, hint]) =>
            `<button data-act="cmd-mode" data-mode="${mode}" aria-pressed="${c.mode === mode}">${label}${hint ? ` <small>${hint}</small>` : ""}</button>`,
        )
        .join("")}</div>
    </section>
    <div id="cmd-body"></div>`;
  if (c.mode === "poste") return renderCmdRanking();
  if (c.mode === "regles") return renderCmdRules();
  const stages = c.sys.etapes.filter((st) => st.sorties[0] !== c.sys.sortie);
  $("#cmd-body").innerHTML = `
    <div class="toolbar panel">
      <label class="field"><span>Partir d'un joueur du jeu de données</span><select id="cmd-base"><option value="">Aucun (saisie libre)</option>${S.players
        .map((p) => `<option value="${esc(p.id)}" ${p.id === c.base ? "selected" : ""}>${esc(p.nom)} — ${esc(posLabel(p.poste))}</option>`)
        .join("")}</select></label>
      <button class="btn" data-act="cmd-reset">Réinitialiser</button>
      <p class="muted small grow">Pour chaque mesure, choisissez sa forme : une <b>valeur</b> précise, un <b>intervalle</b> (la mesure est quelque part entre deux bornes) ou une <b>catégorie</b> (un simple jugement) ${helpBtn("observation")}.</p>
    </div>
    <div class="sim-bar" id="cmd-bar" aria-live="polite"><p class="loading">Évaluation…</p></div>
    ${stages
      .map(
        (st) => `<section class="panel sim-group"><h2>${esc(cmdName(st.sorties[0]))} <small>à déduire de ${st.entrees.length} mesures</small>
            <span class="sg-out" id="cmdg-${esc(st.sorties[0])}"></span></h2>
          <div class="sim-cards">${st.entrees.map(cmdRow).join("")}</div></section>`,
      )
      .join("")}
    <section class="panel sim-detail"><h2>Raisonnement</h2><div id="cmd-out"><p class="loading">Évaluation…</p></div></section>`;
  evalCmd();
}

let cmdSeq = 0;
async function evalCmd() {
  const c = S.cmd;
  const seq = ++cmdSeq;
  const player = S.byId[c.base];
  const sent = JSON.stringify(cmdPayload());
  let ev = null;
  let error = "";
  try {
    ev = await api("/commande/evaluations", {
      observations: cmdPayload(),
      name: player ? `${player.nom} (modifiable)` : "Joueur observé",
      trace: true,
    });
  } catch (err) {
    error = err.message;
  }
  if (seq !== cmdSeq) return;
  const out = $("#cmd-out");
  const bar = $("#cmd-bar");
  if (!out) return;
  if (error) {
    out.innerHTML = `<p class="error">${esc(error)}</p>`;
    if (bar) bar.innerHTML = `<p class="error">${esc(error)}</p>`;
    return;
  }
  // Degrés du serveur, s'ils correspondent encore aux observations saisies.
  const current = JSON.stringify(cmdPayload()) === sent;
  for (const st of ev.etapes) {
    for (const [name, degrees] of Object.entries(st.entrees_floues)) {
      if (!(name in c.obs)) continue;
      c.degrees[name] = degrees;
      const el = document.getElementById("cmdd-" + name);
      if (el && current) el.innerHTML = mfValuesHtml(S.vars[name], cmdObs(c.obs[name]), degrees);
    }
    const name = Object.keys(st.sorties)[0];
    const g = document.getElementById("cmdg-" + name);
    const d = ev.variables[name];
    if (g && d) g.innerHTML = `<b class="xv"${tipAttr(tipDeduced(ev, name))}>${nf(d.valeur, 0)}</b>${termChip(S.vars[name], d.label)}`;
  }
  if (bar) bar.innerHTML = cmdBarHtml(ev);
  const openState = [...out.querySelectorAll("details.stage")].map((d) => d.open);
  out.innerHTML = `<p class="muted small">${esc(ev.joueur.nom)}</p>${cmdResultHtml(ev, { summary: false })}
    ${ev.avertissements.map((w) => `<p class="warn">${esc(w)}</p>`).join("")}`;
  if (openState.length) out.querySelectorAll("details.stage").forEach((d, i) => (d.open = openState[i] ?? d.open));
}
const evalCmdSoon = debounce(evalCmd, 90);

async function renderCmdRanking() {
  const c = S.cmd;
  const body = $("#cmd-body");
  body.innerHTML = `
    <div class="toolbar panel">
      <label class="field"><span>Poste</span><select id="cmd-pos"><option value="">Tous les postes</option>${S.positions
        .map((p) => `<option value="${esc(p.code)}" ${p.code === c.pos ? "selected" : ""}>${esc(p.libelle)}</option>`)
        .join("")}</select></label>
      <p class="muted small grow">Les joueurs du poste sont évalués par les mêmes règles, à partir des observations du jeu de données — dont certaines sont des intervalles ou des catégories. Cliquez sur un joueur pour voir le raisonnement.</p>
    </div>
    <section class="panel" aria-live="polite"><div id="cmd-rank"><p class="loading">Calcul des niveaux…</p></div></section>`;
  const pos = c.pos;
  let r;
  try {
    r = await api("/commande/classements", { position: pos || null });
  } catch (err) {
    if ($("#cmd-rank")) $("#cmd-rank").innerHTML = `<p class="error">${esc(err.message)}</p>`;
    return;
  }
  const box = $("#cmd-rank");
  if (!box || pos !== c.pos) return;
  c.report = r;
  const deduced = c.sys.variables_deduites;
  const rows = r.classement
    .map((e) => {
      const p = e.joueur;
      const fuzzy = Object.values(e.observations).filter((o) => o.type !== "valeur").length;
      return `<tr data-act="cmd-open" data-id="${esc(p.id)}" tabindex="0">
        <td class="rk">${e.rang}</td>
        <td><strong>${esc(p.nom)}</strong><span class="meta">${playerMeta(p)}</span></td>
        <td class="apt" data-tipfn="cmdlevel"><b>Niveau ${e.niveau}</b><span class="muted small">${nf(e.niveau_valeur, 2)}</span>${steps(e.niveau, c.sys.niveaux, "row")}</td>
        ${deduced
          .map((n) => {
            const d = e.variables[n];
            return `<td class="ded" data-tipfn="cmdded" data-k="${esc(n)}"><span>${nf(d.valeur, 0)}</span> <span class="muted small">${esc(d.label)}</span>
              <span class="meter"><i class="${termLevel(S.vars[n], d.label)}" style="width:${d.valeur}%"></i></span></td>`;
          })
          .join("")}
        <td class="num">${fuzzy ? `<span class="chip" data-help="observation">${fuzzy} floue${fuzzy > 1 ? "s" : ""}</span>` : `<span class="muted small">précises</span>`}</td></tr>`;
    })
    .join("");
  const skipped = r.exclus.length
    ? `<details class="skipped"><summary>${r.exclus.length} joueur(s) non évalué(s) — voir pourquoi</summary><ul>${r.exclus
        .map((s) => `<li><b>${esc(s.nom)}</b> <span class="muted">${esc(s.raison)}</span></li>`)
        .join("")}</ul></details>`
    : "";
  box.innerHTML = `<div class="panel-head"><div><h2>${esc(r.poste ? r.poste.libelle : "Tous les postes")}</h2>
      <p class="muted"><b>${r.classes}</b> joueur(s) évalué(s) sur ${r.candidats}</p></div></div>
    ${
      rows
        ? `<div class="table-wrap"><table class="rank" data-src="cmd"><thead><tr><th>#</th><th>Joueur</th><th>Niveau ${helpBtn("niveau")}</th>
            ${deduced.map((n) => `<th>${esc(cmdName(n))}</th>`).join("")}<th class="num">Observations</th></tr></thead>
            <tbody>${rows}</tbody></table></div>`
        : `<div class="empty"><strong>Aucun joueur évaluable à ce poste.</strong></div>`
    }${skipped}`;
}

function renderCmdRules() {
  const sys = S.cmd.sys;
  const names = [...new Set(sys.etapes.flatMap((st) => [...st.entrees, ...st.sorties]))].filter((n) => n !== sys.sortie);
  $("#cmd-body").innerHTML = `
    <ol class="flow fan" aria-label="Trois déductions en parallèle, puis la décision">${sys.etapes
      .map(
        (st, i) => `<li><a href="#stage-${i}"><strong>${esc(cmdName(st.sorties[0]))}</strong>
          <span>${st.entrees.length} entrée(s) · ${st.regles.length} règles</span></a></li>`,
      )
      .join("")}</ol>
    <section class="panel"><h2>Barème des règles</h2>
      <p class="muted">Chaque étape couvre les 27 combinaisons de ses trois entrées. Une entrée favorable vaut 2 points, intermédiaire 1 point, défavorable 0 point.</p>
      <div class="table-wrap"><table class="stats"><thead><tr><th>Total des points</th><th>Variable déduite (vitesse, accélération, tacle)</th><th>Niveau (décision finale)</th></tr></thead><tbody>
        <tr><td>6</td><td>fort</td><td><b>Niveau 6</b> — uniquement fort, fort, fort</td></tr>
        <tr><td>5</td><td>fort</td><td>Niveau 5</td></tr>
        <tr><td>4</td><td>fort</td><td>Niveau 4</td></tr>
        <tr><td>3</td><td>moyenne</td><td>Niveau 3</td></tr>
        <tr><td>1 ou 2</td><td>faible</td><td>Niveau 2</td></tr>
        <tr><td>0</td><td>faible</td><td>Niveau 1</td></tr></tbody></table></div></section>
    ${stageRulesHtml(sys.etapes)}
    <section class="panel"><h2>Vocabulaire <small>ce que signifient « court », « élevé », « fort »…</small></h2>
      <p class="muted small">Chaque courbe donne, pour une valeur, à quel degré (0 à 1) le mot s'applique. Le niveau, lui, est porté par six triangles centrés sur 1, 2, … 6.</p>
      <div class="var-grid">${varCardsHtml(names)}</div></section>`;
}

/** Fiche d'un joueur du classement : ses observations et le raisonnement complet. */
async function openCmdSheet(id) {
  const sheet = $("#sheet");
  const p = S.byId[id];
  if (!p) return;
  S.sheet = { id, position: "commande" };
  sheet.innerHTML = `<div class="sheet-in">
    <header class="sheet-head">
      <div><h2>${esc(p.nom)}</h2><p class="muted">${playerMeta(p)} · ${esc(p.id)}</p></div>
      <button class="icon" data-act="close" aria-label="Fermer la fiche">✕</button>
    </header>
    <div class="sheet-bar solo"><div class="btns"><button class="btn" data-act="cmd-edit" data-id="${esc(id)}">Modifier ses observations</button></div></div>
    <div id="sheet-body"><p class="loading">Évaluation…</p></div></div>`;
  if (!sheet.open) sheet.showModal();
  let html;
  try {
    const ev = await api("/commande/joueurs/" + encodeURIComponent(id));
    html = cmdResultHtml(ev, { inputs: true }) + ev.avertissements.map((w) => `<p class="warn">${esc(w)}</p>`).join("");
  } catch (err) {
    html = `<div class="empty"><strong>Évaluation impossible.</strong><p>${esc(err.message)}</p></div>`;
  }
  if (S.sheet.id === id && S.sheet.position === "commande") $("#sheet-body").innerHTML = html;
}

// ----------------------------------------------------------------- navigation et événements

const ROUTES = {
  recherche: renderSearch,
  commande: renderCmd,
  comparer: renderCompare,
  simulateur: renderSim,
  regles: renderRules,
  selection: renderShortlist,
  guide: renderGuide,
  connaissances: () =>
    window.FS_EDITOR
      ? window.FS_EDITOR.render($("#view"))
      : ($("#view").innerHTML = `<div class="empty panel"><strong>Éditeur indisponible.</strong><p>editor.js n'a pas été chargé.</p></div>`),
};
/** Écran demandé par l'adresse : « #/guide/regles » → « guide » (la suite vise une section). */
const currentRoute = () => {
  const name = location.hash.replace(/^#\/?/, "").split("/")[0];
  return name in ROUTES ? name : "recherche";
};

function route() {
  const name = currentRoute();
  document.querySelectorAll(".tabs a").forEach((a) => {
    if (a.dataset.tab === name) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  // Un lien d'explication suivi depuis la fiche mène à une autre page : la fiche se ferme.
  if ($("#sheet").open) $("#sheet").close();
  hideTip(true);
  if (name === "guide" && guideInPlace()) return; // autre section du guide : défiler seulement
  ROUTES[name]();
  window.scrollTo(0, 0);
}

function toggleStar(id, position) {
  const i = S.shortlist.findIndex((s) => s.id === id && s.position === position);
  if (i >= 0) S.shortlist.splice(i, 1);
  else S.shortlist.push({ id, position });
  store.set("shortlist", S.shortlist);
  toast(i >= 0 ? "Retiré de la sélection" : `${S.byId[id].nom} ajouté à la sélection (${posLabel(position)})`);
}

function toggleCompare(id, position = "") {
  const i = S.compare.indexOf(id);
  if (i >= 0) S.compare.splice(i, 1);
  else if (S.compare.length >= MAX_COMPARE) return toast(`Comparaison limitée à ${MAX_COMPARE} joueurs — retirez-en un d'abord.`);
  else {
    S.compare.push(id);
    // Ajouté depuis un classement ou une fiche : on compare au poste qu'on regardait.
    if (position && S.knowledge[position]) Object.assign(S, { comparePos: position, comparePosAuto: false });
  }
  store.set("compare", S.compare);
  toast(i >= 0 ? "Retiré de la comparaison" : `${S.byId[id].nom} ajouté à la comparaison`);
}

function refreshAfterToggle() {
  updateCounts();
  renderSheetButtons();
  const name = currentRoute();
  if (name === "recherche") renderResults();
  else if (name === "comparer") renderCompare();
  else if (name === "selection") renderShortlist();
}

document.addEventListener("click", (e) => {
  const sheet = $("#sheet");
  if (e.target === sheet) return sheet.close(); // clic sur le fond
  if (e.target.closest(".help, #xtip")) return; // explications : gérées par explain.js
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const { act, id, pos, key } = el.dataset;
  if (act === "star" || act === "cmp") {
    e.stopPropagation();
    if (act === "star") toggleStar(id, pos);
    else toggleCompare(id, pos);
    refreshAfterToggle();
  } else if (act === "cmp-at") {
    Object.assign(S, { comparePos: pos, comparePosAuto: false });
    renderCompare();
  } else if (act === "open") {
    if (e.target.closest("button")) return;
    openSheet(id, pos);
  } else if (act === "close") {
    sheet.close();
  } else if (act === "pos") {
    S.search.position = pos;
    S.search.sort = { key: "rang", dir: 1 };
    renderSearch();
  } else if (act === "sort") {
    const s = S.search.sort;
    const descFirst = ["aptitude", "technique", "physique", "profil"].includes(key);
    S.search.sort = s.key === key ? { key, dir: -s.dir } : { key, dir: descFirst ? -1 : 1 };
    renderResults();
  } else if (act === "reset-filters") {
    Object.assign(S.search, { maxAge: AGE_MAX, maxValue: null, minMinutes: 0, nationality: "", naturalOnly: false, q: "" });
    renderSearch();
  } else if (act === "simulate") {
    sheet.close();
    simInit(pos, id);
    if (currentRoute() === "simulateur") renderSim();
    else location.hash = "#/simulateur";
  } else if (act === "sim-reset") {
    S.sim.values = {};
    simInit(S.sim.position, S.sim.base);
    renderSim();
  } else if (act === "export") {
    exportShortlist();
  } else if (act === "cmd-mode") {
    S.cmd.mode = el.dataset.mode;
    renderCmd();
  } else if (act === "cmd-type" || act === "cmd-term") {
    const name = el.dataset.name;
    const o = S.cmd.obs[name];
    if (act === "cmd-type") o.type = el.dataset.type;
    else o.terme = el.dataset.term;
    document.getElementById("cmdr-" + name).outerHTML = cmdRow(name);
    evalCmd();
  } else if (act === "cmd-reset") {
    cmdReset();
    renderCmd();
  } else if (act === "cmd-open") {
    openCmdSheet(id);
  } else if (act === "cmd-edit") {
    sheet.close();
    cmdLoadPlayer(id)
      .then(() => {
        S.cmd.mode = "joueur";
        renderCmd();
      })
      .catch((err) => toast(err.message));
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const row = e.target.matches && e.target.matches("tr[data-act=open], tr[data-act=cmd-open]") ? e.target : null;
  if (!row) return;
  e.preventDefault();
  if (row.dataset.act === "cmd-open") openCmdSheet(row.dataset.id);
  else openSheet(row.dataset.id, row.dataset.pos);
});

document.addEventListener("input", (e) => {
  const t = e.target;
  const f = S.search;
  if (t.dataset.sim) {
    const name = t.dataset.sim;
    const value = Number(t.value);
    S.sim.values[name] = value;
    const shown = document.getElementById("simo-" + name);
    shown.innerHTML = `${fmtVal(name, value)} <small>${esc(varUnit(name))}</small>`;
    shown.dataset.tip = tipRaw(name, value, S.sim.position, { simulated: true });
    // Courbes et degrés suivent le curseur tout de suite ; le verdict suit dès la réponse.
    document.getElementById("simc-" + name).innerHTML = mfChart(S.vars[name], value, VALUES_CHART);
    document.getElementById("simd-" + name).innerHTML = mfValuesHtml(S.vars[name], { value });
    return evalSimSoon();
  }
  if (t.dataset.cmd) {
    const name = t.dataset.cmd;
    const value = Number(t.value);
    if (t.value === "" || Number.isNaN(value)) return;
    const o = S.cmd.obs[name];
    o[t.dataset.part] = value;
    document.getElementById("cmdo-" + name).innerHTML = cmdObsText(name, o);
    document.getElementById("cmdc-" + name).innerHTML = cmdChart(name, o);
    document.getElementById("cmdd-" + name).innerHTML = mfValuesHtml(S.vars[name], cmdObs(o));
    return evalCmdSoon();
  }
  if (t.id === "f-value") f.maxValue = Number(t.value) >= S.valueMax ? null : Number(t.value);
  else if (t.id === "f-age") f.maxAge = Number(t.value);
  else if (t.id === "f-min") f.minMinutes = Number(t.value);
  else if (t.id === "f-q") {
    f.q = t.value;
    return renderResults();
  } else return;
  syncFilterOutputs();
  runSearchSoon();
});

document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.id === "f-nat") {
    S.search.nationality = t.value;
    runSearch();
  } else if (t.id === "f-natural") {
    S.search.naturalOnly = t.checked;
    runSearch();
  } else if (t.id === "sheet-pos") {
    openSheet(S.sheet.id, t.value);
  } else if (t.id === "cmp-pos") {
    Object.assign(S, { comparePos: t.value, comparePosAuto: false });
    renderCompare();
  } else if (t.id === "cmp-add" && t.value) {
    toggleCompare(t.value);
    refreshAfterToggle();
  } else if (t.id === "sim-pos") {
    simInit(t.value, S.sim.base);
    renderSim();
  } else if (t.id === "sim-base") {
    if (!t.value) S.sim.values = {};
    simInit(S.sim.position, t.value);
    renderSim();
  } else if (t.id === "cmd-pos") {
    S.cmd.pos = t.value;
    renderCmdRanking();
  } else if (t.id === "cmd-base") {
    if (!t.value) {
      cmdReset();
      return renderCmd();
    }
    cmdLoadPlayer(t.value)
      .catch((err) => toast(err.message))
      .then(renderCmd);
  } else if (t.id === "rules-pos") {
    S.rulesPos = t.value;
    renderRules();
  }
});

window.addEventListener("hashchange", route);

// ----------------------------------------------------------------- démarrage

/** (Re)load the reference data: positions, players, linguistic variables, knowledge summary.
 *  Called at start-up and after every change made in the knowledge-base editor. */
async function reloadReference() {
  const [positions, players, variables, knowledge] = await Promise.all([
    api("/positions"),
    api("/players"),
    api("/variables"),
    api("/knowledge"),
  ]);
  S.positions = positions;
  S.players = [...players].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  S.byId = Object.fromEntries(players.map((p) => [p.id, p]));
  S.vars = Object.fromEntries(variables.map((v) => [v.nom, v]));
  S.knowledge = Object.fromEntries(knowledge.map((k) => [k.poste, k]));
  S.kbDetail = {};
  S.cmd.sys = null;
  S.levels = (S.vars.aptitude ? S.vars.aptitude.termes : []).map((t) => t.label);
  const values = players.map((p) => p.attributs.valeur_marche_meur).filter((v) => v != null);
  S.valueMax = values.length ? Math.ceil(Math.max(...values) / 5) * 5 : 50;
  const codes = positions.map((p) => p.code);
  const first = (positions.find((p) => p.code === "attaquant") || positions[0]).code;
  for (const key of ["comparePos", "rulesPos"]) if (!codes.includes(S[key])) S[key] = first;
  if (!codes.includes(S.search.position)) S.search.position = first;
  if (!codes.includes(S.sim.position)) simInit(first, "");
  S.shortlist = S.shortlist.filter((s) => S.byId[s.id] && S.knowledge[s.position]);
  S.compare = S.compare.filter((id) => S.byId[id]).slice(0, MAX_COMPARE);
  updateCounts();
}

// Hook for the knowledge-base editor (editor.js) and any other add-on screen.
window.FS_APP = { api, esc, nf, toast, S, reloadReference, mfChart, fmtRule, posLabel: (c) => posLabel(c) };

// Hauteur de l'en-tête collant : les bandeaux collants se placent juste en dessous.
const syncTopbar = () =>
  document.documentElement.style.setProperty("--topbar-h", ($(".topbar") || { offsetHeight: 56 }).offsetHeight + "px");
window.addEventListener("resize", debounce(syncTopbar, 100));
syncTopbar();

(async function boot() {
  try {
    await reloadReference();
    route();
  } catch (err) {
    $("#view").innerHTML = `<div class="empty panel"><strong>Impossible de joindre l'API.</strong><p>${esc(err.message)}</p>
      <p>Vérifiez que le serveur est démarré avec <code>fuzzyscout serve</code>.</p></div>`;
  }
})();
