/* "Scores explained": why a score is what it is, for every rule base (technique, physique,
 * profil, aptitude, commande Scout). Exact geometry of the centre of gravity, floors and
 * ceilings, and the effect of the defuzzifier. All numbers come from window.FZ (the JS port
 * of fuzzyengine, checked against Python) running the real TOML bases on the real data. */
(function () {
  "use strict";
  const { esc, t, L, fmt, hlRule } = window.FS;
  const FZ = window.FZ;
  const W = (window.FS_WIDGETS = window.FS_WIDGETS || {});
  const KB = "src/fuzzyscout/knowledge/";
  const ex = (path, qual, label) => `<a href="#/explorer/${path}${qual ? "::" + qual : ""}"><code>${esc(label || qual || path.split("/").pop())}</code></a>`;
  const T3 = (fr, en, ar) => ({ fr, en, ar });

  Object.assign(window.FS_I18N.ui, {
    nav_scores: T3("Scores expliqués", "Scores explained", "شرح الدرجات"),
    sc_stage: T3("Base de règles", "Rule base", "قاعدة القواعد"),
    sc_player: T3("Joueur", "Player", "اللاعب"),
    sc_lowest: T3("Le plus bas", "Lowest", "الأدنى"),
    sc_highest: T3("Le plus haut", "Highest", "الأعلى"),
    sc_replay: T3("Rejouer l'animation", "Replay the animation", "إعادة الرسم المتحرك"),
    sc_g_technique: T3("Technique", "Technique", "التقنية"),
    sc_g_physique: T3("Physique", "Physical", "البدنية"),
    sc_g_profil: T3("Profil", "Profile", "الملف الشخصي"),
    sc_g_aptitude: T3("Aptitude (agrégation)", "Aptitude (aggregation)", "الملاءمة (التجميع)"),
    sc_g_commande: T3("Commande Scout", "Commande Scout", "commande Scout"),
    sc_step1: T3("Fuzzification", "Fuzzification", "التضبيب"),
    sc_step2: T3("Règles déclenchées", "Rules fired", "القواعد المفعَّلة"),
    sc_step3: T3("Agrégation", "Aggregation", "التجميع"),
    sc_step4: T3("Centre de gravité", "Centre of gravity", "مركز الثقل"),
    sc_step5: T3("Lecture du score", "Reading the score", "قراءة الدرجة"),
    sc_fired: T3("{n} des {m} règles ont toutes leurs conditions au-dessus de 0 :", "Only {n} of the {m} rules have all their conditions above 0:", "{n} فقط من أصل {m} قاعدة تكون كل شروطها أكبر من 0:"),
    sc_idle: T3("{k} autres règles ont au moins une condition à 0 : force 0, elles ne pèsent rien.", "{k} other rules have at least one condition at 0: strength 0, they weigh nothing.", "{k} قاعدة أخرى لها شرط واحد على الأقل يساوي 0: قوتها 0 فلا وزن لها."),
    sc_strength: T3("force", "strength", "القوة"),
    sc_weight: T3("poids", "weight", "الوزن"),
    sc_term_shape: T3("Forme du terme", "Shape of the term", "شكل الحدّ"),
    sc_merge: T3("L'agrégation garde, en chaque point, la plus haute des formes écrêtées (max).", "Aggregation keeps, at every point, the highest of the clipped shapes (max).", "يحتفظ التجميع، عند كل نقطة، بأعلى الأشكال المقصوصة (max)."),
    sc_cut_by: T3("écrêté par", "cut by", "مقصوص بواسطة"),
    sc_cut_at: T3("coupé à", "cut at", "مقصوص عند"),
    sc_keep_max: T3("on garde la plus haute", "the higher one is kept", "نحتفظ بالأعلى"),
    sc_piece: T3("Morceau", "Piece", "الجزء"),
    sc_from_to: T3("de {a} à {b}", "from {a} to {b}", "من {a} إلى {b}"),
    sc_area: T3("aire", "area", "المساحة"),
    sc_centre: T3("centre", "centre", "المركز"),
    sc_rect: T3("rectangle", "rectangle", "مستطيل"),
    sc_tri: T3("triangle", "triangle", "مثلث"),
    sc_trap: T3("trapèze", "trapezoid", "شبه منحرف"),
    sc_exact: T3("Calcul exact (intégrale)", "Exact computation (integral)", "الحساب الدقيق (التكامل)"),
    sc_engine: T3("Moteur (501 points échantillonnés)", "Engine (501 sampled points)", "المحرك (501 نقطة معاينة)"),
    sc_engine_note: T3("Le moteur calcule Σ y·μ(y) / Σ μ(y) sur une grille : l'écart avec l'intégrale exacte est de l'ordre du pas de la grille.", "The engine computes Σ y·μ(y) / Σ μ(y) on a grid: the gap with the exact integral is of the order of the grid step.", "يحسب المحرك Σ y·μ(y) / Σ μ(y) على شبكة نقاط: الفرق مع التكامل الدقيق من رتبة خطوة الشبكة."),
    sc_balance: T3("La forme est posée sur une balance : le point d'appui qui l'équilibre est le centre de gravité.", "The shape sits on a balance beam: the pivot that balances it is the centre of gravity.", "يوضع الشكل على عارضة ميزان: نقطة الارتكاز التي توازنه هي مركز الثقل."),
    sc_range: T3("Plage atteignable", "Reachable range", "المجال القابل للبلوغ"),
    sc_floor: T3("plancher", "floor", "الحد الأدنى"),
    sc_ceiling: T3("plafond", "ceiling", "الحد الأعلى"),
    sc_at_floor: T3("<strong>Plancher atteint.</strong> C'est le score le plus bas que ce système puisse donner : il ne veut pas dire « {v} % bon », il veut dire « aussi faible que possible ».", "<strong>Floor reached.</strong> This is the lowest score this system can give: it does not mean \"{v} % good\", it means \"as weak as possible\".", "<strong>بلغ الحد الأدنى.</strong> هذه أدنى درجة يمكن أن يعطيها هذا النظام: لا تعني «جيد بنسبة {v} %» بل تعني «أضعف ما يمكن»."),
    sc_at_ceiling: T3("<strong>Plafond atteint.</strong> C'est le score le plus haut possible : « aussi fort que possible ».", "<strong>Ceiling reached.</strong> This is the highest possible score: \"as strong as possible\".", "<strong>بلغ الحد الأعلى.</strong> هذه أعلى درجة ممكنة: «أقوى ما يمكن»."),
    sc_between: T3("Le score se situe à {p} % du chemin entre le plancher ({f}) et le plafond ({c}) ; libellé « {l} ».", "The score lies {p} % of the way between the floor ({f}) and the ceiling ({c}); label \"{l}\".", "تقع الدرجة عند {p} % من المسافة بين الحد الأدنى ({f}) والحد الأعلى ({c})؛ الوصف «{l}»."),
    sc_next: T3("L'étape suivante relit {v} comme : {d}.", "The next stage reads {v} back as: {d}.", "تعيد المرحلة الموالية قراءة {v} على أنها: {d}."),
    sc_handed: T3("degrés transmis par l'étape précédente", "degrees handed over by the previous stage", "درجات مُمرَّرة من المرحلة السابقة"),
    sc_var: T3("Variable de sortie", "Output variable", "متغير الإخراج"),
    sc_lowest_term: T3("Terme le plus bas", "Lowest term", "أدنى حدّ"),
    sc_highest_term: T3("Terme le plus haut", "Highest term", "أعلى حدّ"),
    sc_used_by: T3("Utilisée par", "Used by", "تستعملها"),
    sc_dead: T3("zone inatteignable", "unreachable zone", "منطقة غير قابلة للبلوغ"),
    sc_sweep_input: T3("Entrée balayée", "Swept input", "المدخل المتغيِّر"),
    sc_sweep_note: T3("Les autres entrées restent aux valeurs du joueur choisi. Le point marque sa vraie valeur.", "The other inputs keep the chosen player's values. The dot marks his actual value.", "تبقى المدخلات الأخرى على قيم اللاعب المختار. والنقطة تحدد قيمته الفعلية."),
    sc_walk: T3("Expliquer pas à pas", "Walk me through", "اشرح خطوة بخطوة"),
    sc_dataset: T3("Joueurs du jeu de données", "Players of the dataset", "لاعبو مجموعة البيانات"),
    sc_rules_n: T3("{n} règles", "{n} rules", "{n} قاعدة"),
    sc_inputs: T3("Entrées", "Inputs", "المدخلات"),
    sc_elsewhere: T3("ailleurs", "elsewhere", "خلاف ذلك"),
    sc_given: T3("degrés reçus tels quels de l'étape précédente (chaînage flou)", "degrees received as-is from the previous stage (fuzzy chaining)", "درجات مُستلمة كما هي من المرحلة السابقة (تسلسل ضبابي)"),
    sc_cat_one: T3("catégorie observée : son degré vaut 1, les autres 0", "observed category: its degree is 1, the others 0", "فئة ملاحَظة: درجتها 1 والبقية 0"),
    sc_sup: T3("intervalle : meilleur degré atteignable dans [a ; b]", "interval: best degree reachable in [a ; b]", "مجال: أفضل درجة يمكن بلوغها في [a ; b]"),
    sc_fn_math: T3("La fonction", "The function", "الدالة"),
    sc_integral: T3("Intégrale exacte, morceau par morceau", "Exact integral, piece by piece", "التكامل الدقيق، جزءاً جزءاً"),
    sc_discrete: T3("Ce que calcule le moteur (somme discrète)", "What the engine computes (discrete sum)", "ما يحسبه المحرك (مجموع منفصل)"),
    sc_cf_title: T3("La formule du plancher, en direct", "The floor formula, live", "صيغة الحد الأدنى، مباشرة"),
    sc_cf_c: T3("fin du plateau c", "end of plateau c", "نهاية الهضبة c"),
    sc_cf_d: T3("pied d", "foot d", "القاعدة d"),
    sc_cf_alpha: T3("force de la règle α", "rule strength α", "قوة القاعدة α"),
    sc_cf_curve: T3("y* en fonction de α (c et d fixés)", "y* as a function of α (c and d fixed)", "y* بدلالة α (مع تثبيت c وd)"),
    sc_cf_preset: T3("Préréglages", "Presets", "إعدادات جاهزة"),
  });

  // ------------------------------------------------------------------ stages and their runs on the real data
  const STAGES = [
    { g: "technique", p: "technique/gardien.toml", pos: "gardien" },
    { g: "technique", p: "technique/defenseur_central.toml", pos: "defenseur_central" },
    { g: "technique", p: "technique/lateral.toml", pos: "lateral" },
    { g: "technique", p: "technique/milieu_defensif.toml", pos: "milieu_defensif" },
    { g: "technique", p: "technique/milieu_central.toml", pos: "milieu_central" },
    { g: "technique", p: "technique/milieu_offensif.toml", pos: "milieu_offensif" },
    { g: "technique", p: "technique/ailier.toml", pos: "ailier" },
    { g: "technique", p: "technique/attaquant.toml", pos: "attaquant" },
    { g: "physique", p: "physique/gardien.toml" },
    { g: "physique", p: "physique/joueur_de_champ.toml" },
    { g: "physique", p: "physique/couloir.toml" },
    { g: "profil", p: "profil/commun.toml" },
    { g: "aptitude", p: "aptitude/commun.toml" },
    { g: "commande", p: "commande/vitesse.toml" },
    { g: "commande", p: "commande/acceleration.toml" },
    { g: "commande", p: "commande/tacle.toml" },
    { g: "commande", p: "commande/niveau.toml" },
  ];
  const stageLabel = (s) => `${t("sc_g_" + s.g)} — ${s.p.split("/")[1].replace(".toml", "")}`;
  const runCache = {};
  /** For a stage: every player of the dataset whose data reach it, with that stage's result. */
  function runs(path) {
    if (runCache[path]) return runCache[path];
    const out = [];
    if (path.startsWith("commande/")) {
      const pl = FZ.commandPipeline(), k = pl.stages.findIndex((s) => s.name === FZ.scoutSystem(path).name);
      for (const o of FZ.observations()) {
        const v = {};
        pl.requiredInputs().forEach((n) => (v[n] = FZ.parseObservation(o[n])));
        try { const res = pl.evaluate(v); out.push({ id: o.id, nom: o.nom, poste: o.poste, r: res.results[k] }); } catch (e) { /* incomplete row */ }
      }
    } else {
      for (const pos of FZ.positions()) {
        const k = pos.stages.indexOf(path);
        if (k < 0) continue;
        const pl = FZ.positionPipeline(pos.code), need = pl.requiredInputs();
        for (const p of FZ.players().filter((x) => x.poste === pos.code)) {
          if (need.some((n) => p[n] === "" || p[n] === undefined)) continue;
          const v = {};
          need.forEach((n) => (v[n] = Number(p[n])));
          out.push({ id: p.id, nom: p.nom, poste: p.poste, r: pl.evaluate(v).results[k] });
        }
      }
    }
    out.forEach((x) => { x.value = x.r.outputs[x.r.system.outputs[0].name]; });
    out.sort((a, b) => a.value - b.value);
    return (runCache[path] = out);
  }

  // ------------------------------------------------------------------ exact geometry of the aggregated output
  /** Breakpoints of max_i min(α_i, μ_i(y)) (or α·μ for product), as linear pieces. */
  function pieces(v, contribs, product) {
    const [lo, hi] = v.universe, eps = 1e-9 * (hi - lo);
    const fns = contribs.map((c) => (y) => (product ? c.alpha * c.term.mu(y) : Math.min(c.alpha, c.term.mu(y))));
    const cand = new Set([lo, hi]);
    for (const c of contribs) {
      const ps = [lo, ...c.term.params.filter((p) => p > lo && p < hi), hi].sort((a, b) => a - b);
      ps.forEach((p) => cand.add(p));
      for (let k = 0; k + 1 < ps.length; k++) {
        const a = ps[k], b = ps[k + 1]; if (b - a < eps) continue;
        const ya = c.term.mu(a + eps), yb = c.term.mu(b - eps);
        if (!product && (ya - c.alpha) * (yb - c.alpha) < 0) cand.add(a + ((c.alpha - ya) / (yb - ya)) * (b - a));
      }
    }
    let xs = [...cand].sort((a, b) => a - b);
    const refined = new Set(xs);
    for (let k = 0; k + 1 < xs.length; k++) {
      const a = xs[k], b = xs[k + 1]; if (b - a < eps * 10) continue;
      const fa = fns.map((f) => f(a + eps)), fb = fns.map((f) => f(b - eps));
      for (let i = 0; i < fns.length; i++) for (let j = i + 1; j < fns.length; j++) {
        const d0 = fa[i] - fa[j], d1 = fb[i] - fb[j];
        if (d0 * d1 < 0) refined.add(a + (d0 / (d0 - d1)) * (b - a));
      }
    }
    xs = [...refined].sort((a, b) => a - b);
    const segs = [];
    for (let k = 0; k + 1 < xs.length; k++) {
      const a = xs[k], b = xs[k + 1]; if (b - a < eps * 10) continue;
      const ya = Math.max(0, ...fns.map((f) => f(a + eps))), yb = Math.max(0, ...fns.map((f) => f(b - eps)));
      const s = { a, b, ya: ya < 1e-6 ? 0 : +ya.toFixed(9), yb: yb < 1e-6 ? 0 : +yb.toFixed(9) };
      const last = segs[segs.length - 1];
      const slope = (s.yb - s.ya) / (b - a);
      if (last && Math.abs(last.b - a) < eps * 10 && Math.abs(last.yb - s.ya) < 1e-7 && Math.abs((last.yb - last.ya) / (last.b - last.a) - slope) < 1e-7) { last.b = b; last.yb = s.yb; }
      else segs.push(s);
    }
    return segs.filter((s) => s.ya > 1e-9 || s.yb > 1e-9).map((s) => {
      const w = s.b - s.a, area = ((s.ya + s.yb) / 2) * w;
      const centre = s.a + (w * (s.ya + 2 * s.yb)) / (3 * (s.ya + s.yb));
      const kind = Math.abs(s.ya - s.yb) < 1e-6 ? "rect" : s.ya < 1e-6 || s.yb < 1e-6 ? "tri" : "trap";
      return { ...s, area, centre, kind };
    });
  }
  const centroidOf = (ps) => { const A = ps.reduce((s, p) => s + p.area, 0); return A ? ps.reduce((s, p) => s + p.area * p.centre, 0) / A : null; };
  const n2 = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : fmt(x, 2));
  /** Floor / ceiling of a variable = centroid of its lowest / highest term alone (exact + engine). */
  function extremes(v, defuzz = "centroid") {
    const xs = FZ.grid(v.universe[0], v.universe[1], 501);
    const one = (term) => ({ term, exact: centroidOf(pieces(v, [{ term, alpha: 1 }])), engine: FZ.DEFUZZ[defuzz](xs, xs.map((x) => term.mu(x))) });
    return { lo: one(v.terms[0]), hi: one(v.terms[v.terms.length - 1]) };
  }

  // ------------------------------------------------------------------ text helpers
  function shapeText(term) {
    const p = term.params.map(n2), k = term.kind;
    if (k === "trapezoid" && p[0] === p[1]) return T3(`trapèze (${p.join(", ")}) : plat à 1 de ${p[0]} à ${p[2]}, puis descend jusqu'à 0 en ${p[3]}`, `trapezoid (${p.join(", ")}): flat at 1 from ${p[0]} to ${p[2]}, then falling to 0 at ${p[3]}`, `شبه منحرف (${p.join(", ")}): ثابت عند 1 من ${p[0]} إلى ${p[2]}، ثم ينحدر إلى 0 عند ${p[3]}`);
    if (k === "trapezoid" && p[2] === p[3]) return T3(`trapèze (${p.join(", ")}) : monte de 0 en ${p[0]} à 1 en ${p[1]}, puis plat à 1 jusqu'à ${p[3]}`, `trapezoid (${p.join(", ")}): rising from 0 at ${p[0]} to 1 at ${p[1]}, then flat at 1 up to ${p[3]}`, `شبه منحرف (${p.join(", ")}): يرتفع من 0 عند ${p[0]} إلى 1 عند ${p[1]}، ثم ثابت عند 1 حتى ${p[3]}`);
    if (k === "trapezoid") return T3(`trapèze (${p.join(", ")}) : monte de ${p[0]} à ${p[1]}, plat jusqu'à ${p[2]}, descend jusqu'à ${p[3]}`, `trapezoid (${p.join(", ")}): rising from ${p[0]} to ${p[1]}, flat up to ${p[2]}, falling to ${p[3]}`, `شبه منحرف (${p.join(", ")}): يرتفع من ${p[0]} إلى ${p[1]}، ثابت حتى ${p[2]}، ثم ينحدر حتى ${p[3]}`);
    if (k === "triangle") return T3(`triangle (${p.join(", ")}) : monte de 0 en ${p[0]} à 1 en ${p[1]}, redescend à 0 en ${p[2]}`, `triangle (${p.join(", ")}): rising from 0 at ${p[0]} to 1 at ${p[1]}, back to 0 at ${p[2]}`, `مثلث (${p.join(", ")}): يرتفع من 0 عند ${p[0]} إلى 1 عند ${p[1]}، ويعود إلى 0 عند ${p[2]}`);
    return T3(`${k} (${p.join(", ")})`, `${k} (${p.join(", ")})`, `${k} (${p.join(", ")})`);
  }
  /** The strength computation written out, e.g. "min(1.00, 1.00) = 1.00 × 0.8 = 0.80". */
  function formula(act, ops) {
    const deg = (a) => act.atoms.find((x) => x.variable === a.variable && x.term === a.term && x.modifier === a.modifier).degree;
    const flat = (n, type) => (n.type === type ? [...flat(n.a, type), ...flat(n.b, type)] : [n]);
    const ex = (n) => {
      if (n.type === "atom") return fmt(deg(n), 2);
      if (n.type === "not") return `(1 − ${ex(n.a)})`;
      const parts = flat(n, n.type).map(ex);
      return `${n.type === "and" ? "min" : "max"}(${parts.join(", ")})`;
    };
    let s = ex(act.rule.antecedent);
    if (act.rule.antecedent.type !== "atom") s += ` = ${fmt(act.truth, 2)}`;
    if (act.rule.weight !== 1) s += ` × ${act.rule.weight} (${t("sc_weight")})`;
    return `${s} = <b>${fmt(act.strength, 2)}</b>`;
  }
  const obsText = (o) => (typeof o === "number" ? n2(o) : o.interval ? o.interval.map(n2).join(" .. ") : o.category ? o.category : Object.entries(o.degrees).map(([k, d]) => `${k} ${fmt(d, 2)}`).join(" · "));

  // ------------------------------------------------------------------ math rendering (piecewise functions, integrals)
  /** Piecewise definition of a term's membership function: [[expression, condition], ...]. */
  function muRows(term, x) {
    const p = term.params.map(n2), [a, b, c, d] = term.params, k = term.kind;
    const rows = [];
    if (k === "ramp_down") return [["1", `${x} ≤ ${p[0]}`], [`(${p[1]} − ${x}) / ${n2(b - a)}`, `${p[0]} < ${x} < ${p[1]}`], ["0", `${x} ≥ ${p[1]}`]];
    if (k === "ramp_up") return [["0", `${x} ≤ ${p[0]}`], [`(${x} − ${p[0]}) / ${n2(b - a)}`, `${p[0]} < ${x} < ${p[1]}`], ["1", `${x} ≥ ${p[1]}`]];
    if (k === "triangle") {
      if (a < b) rows.push([`(${x} − ${p[0]}) / ${n2(b - a)}`, `${p[0]} ≤ ${x} ≤ ${p[1]}`]);
      if (b < c) rows.push([`(${p[2]} − ${x}) / ${n2(c - b)}`, `${p[1]} ≤ ${x} ≤ ${p[2]}`]);
      rows.push(["0", t("sc_elsewhere")]);
      return rows;
    }
    if (k === "trapezoid") {
      if (a < b) rows.push([`(${x} − ${p[0]}) / ${n2(b - a)}`, `${p[0]} ≤ ${x} ≤ ${p[1]}`]);
      rows.push(["1", `${p[1]} ≤ ${x} ≤ ${p[2]}`]);
      if (c < d) rows.push([`(${p[3]} − ${x}) / ${n2(d - c)}`, `${p[2]} ≤ ${x} ≤ ${p[3]}`]);
      rows.push(["0", t("sc_elsewhere")]);
      return rows;
    }
    if (k === "gaussian") return [[`exp(−(${x} − ${p[0]})² / (2·${p[1]}²))`, ""]];
    return [["1", `${x} = ${p[0]}`], ["0", t("sc_elsewhere")]];
  }
  const piecewise = (lhs, rows) => {
    const IF = { fr: "si", en: "if", ar: "إذا" }[window.FS.S.lang];
    const cond = (c) => (!c ? "" : c === t("sc_elsewhere") ? `<span class="pw-if">${esc(c)}</span>` : `<span class="pw-if">${IF}</span> ${c}`);
    return `<div class="pw" dir="ltr"><span class="pw-l">${lhs} =</span><span class="pw-b"><table>${rows.map(([e, c]) => `<tr><td>${e}</td><td>${cond(c)}</td></tr>`).join("")}</table></span></div>`;
  };
  const mu = (label, x) => `μ<sub>${esc(label)}</sub>(${x})`;
  /** Linear expression of one piece of the aggregated function. */
  function lin(p) {
    const w = n2(p.b - p.a), one = (h) => Math.abs(h - 1) < 1e-6;
    if (p.kind === "rect") return n2(p.ya);
    if (p.ya < 1e-6) return `${one(p.yb) ? "" : n2(p.yb) + " · "}(y − ${n2(p.a)}) / ${w}`;
    if (p.yb < 1e-6) return `${one(p.ya) ? "" : n2(p.ya) + " · "}(${n2(p.b)} − y) / ${w}`;
    return `${n2(p.ya)} ${p.yb > p.ya ? "+" : "−"} ${n2(Math.abs(p.yb - p.ya))} · (y − ${n2(p.a)}) / ${w}`;
  }
  /** Step 1: the membership formulas of the terms an input activates, with the value substituted. */
  function mathIn(v, obs, deg) {
    const active = v.terms.filter((tm) => deg[tm.label] > 0);
    if (obs.degrees) return `<p class="small muted">${t("sc_given")}</p>`;
    return active.map((tm) => {
      let sub;
      if (typeof obs === "number") sub = `${mu(tm.label, n2(obs))} = <b>${fmt(deg[tm.label], 2)}</b>`;
      else if (obs.interval) sub = `Π<sub>${esc(tm.label)}</sub>([${obs.interval.map(n2).join(" ; ")}]) = sup ${mu(tm.label, "x")} = <b>${fmt(deg[tm.label], 2)}</b> <small>(${t("sc_sup")})</small>`;
      else sub = `${mu(tm.label, "x")} → <b>1</b> <small>(${t("sc_cat_one")})</small>`;
      return `<div class="mathbox">${piecewise(mu(tm.label, "x"), muRows(tm, "x"))}<div class="sub" dir="ltr">${sub}</div></div>`;
    }).join("");
  }
  /** Step 3: μ_out written as a function: max of the clipped terms, then piecewise. */
  function aggMath(out, contribs, ps, product) {
    if (!contribs.length) return "";
    const clip = (c) => (product ? `${fmt(c.alpha, 2)} · ${mu(c.term.label, "y")}` : `min(${fmt(c.alpha, 2)}, ${mu(c.term.label, "y")})`);
    const general = `μ<sub>out</sub>(y) = ${contribs.length > 1 ? `max( ${contribs.map(clip).join(", ")} )` : clip(contribs[0])}`;
    const terms = [...new Set(contribs.map((c) => c.term))];
    return `<div class="mathbox"><div class="sub" dir="ltr">${general}</div>${terms.map((tm) => piecewise(mu(tm.label, "y"), muRows(tm, "y"))).join("")}
      <div class="sub" dir="ltr">⇒</div>${piecewise("μ<sub>out</sub>(y)", [...ps.map((p) => [lin(p), `${n2(p.a)} ≤ y ≤ ${n2(p.b)}`]), ["0", t("sc_elsewhere")]])}</div>`;
  }
  /** Step 4: the centroid integral written out with every piece, then the engine's discrete sum. */
  function integralMath(out, ps, engineValue) {
    const [lo, hi] = out.universe;
    const num = ps.map((p) => `∫<sub>${n2(p.a)}</sub><sup>${n2(p.b)}</sup> y·(${lin(p)}) dy`).join(" + ");
    const den = ps.map((p) => `∫<sub>${n2(p.a)}</sub><sup>${n2(p.b)}</sup> (${lin(p)}) dy`).join(" + ");
    const M = ps.reduce((s, p) => s + p.area * p.centre, 0), A = ps.reduce((s, p) => s + p.area, 0);
    return `<div class="mathbox"><h6>${t("sc_integral")}</h6><div class="frac" dir="ltr"><span class="lhs">y* = </span><span class="fr"><span class="num">∫ y · μ<sub>out</sub>(y) dy</span><span class="den">∫ μ<sub>out</sub>(y) dy</span></span><span class="lhs"> = </span><span class="fr"><span class="num">${num}</span><span class="den">${den}</span></span><span class="lhs"> = </span><span class="fr"><span class="num">${ps.map((p) => n2(p.area * p.centre)).join(" + ")}</span><span class="den">${ps.map((p) => n2(p.area)).join(" + ")}</span></span><span class="lhs"> = <b>${fmt(M / A, 3)}</b></span></div>
      <h6>${t("sc_discrete")}</h6><div class="frac" dir="ltr"><span class="lhs">y* ≈ </span><span class="fr"><span class="num">Σ<sub>k=0</sub><sup>500</sup> y<sub>k</sub> · μ<sub>out</sub>(y<sub>k</sub>)</span><span class="den">Σ<sub>k=0</sub><sup>500</sup> μ<sub>out</sub>(y<sub>k</sub>)</span></span><span class="lhs">, y<sub>k</sub> = ${n2(lo)} + k · ${n2((hi - lo) / 500)} &nbsp;⇒&nbsp; <b>${fmt(engineValue, 3)}</b></span></div></div>`;
  }

  // ------------------------------------------------------------------ svg helpers
  function frame(v, w, h, pad = { l: 34, r: 14, t: 24, b: 26 }, noX = false) {
    const [lo, hi] = v.universe;
    const X = (x) => pad.l + ((x - lo) / (hi - lo)) * (w - pad.l - pad.r);
    const Y = (m) => pad.t + (1 - m) * (h - pad.t - pad.b);
    let s = "";
    for (const m of [0, 0.5, 1]) s += `<line class="grid" x1="${pad.l}" x2="${w - pad.r}" y1="${Y(m)}" y2="${Y(m)}"/><text class="axis" x="${pad.l - 6}" y="${Y(m) + 3}" text-anchor="end">${m}</text>`;
    const step = (hi - lo) / 10;
    if (!noX) for (let k = 0; k <= 10; k += hi - lo > 20 ? 1 : 2) { const x = lo + k * step; s += `<text class="axis" x="${X(x)}" y="${h - 8}" text-anchor="middle">${n2(x)}</text>`; }
    return { X, Y, s, pad };
  }
  const termPath = (v, term, X, Y, f = (y) => term.mu(y)) => {
    const xs = [...new Set([...FZ.grid(v.universe[0], v.universe[1], 241), ...term.params.filter((p) => p >= v.universe[0] && p <= v.universe[1])])].sort((a, b) => a - b);
    return xs.map((x, k) => `${k ? "L" : "M"}${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`).join(" ");
  };
  const polyOf = (p, X, Y) => `${X(p.a).toFixed(1)},${Y(0).toFixed(1)} ${X(p.a).toFixed(1)},${Y(p.ya).toFixed(1)} ${X(p.b).toFixed(1)},${Y(p.yb).toFixed(1)} ${X(p.b).toFixed(1)},${Y(0).toFixed(1)}`;

  /** The aggregated shape on a balance beam whose pivot slides to the centre of gravity. */
  function seesaw(v, ps, opts = {}) {
    const w = opts.w || 760, h = 250;
    const F = frame(v, w, h, { l: 34, r: 14, t: 26, b: 64 }, true);
    const { X, Y } = F;
    const c = centroidOf(ps);
    const yAxis = Y(0), beamY = yAxis + 26, mid = (v.universe[0] + v.universe[1]) / 2;
    let s = `<svg class="seesaw" viewBox="0 0 ${w} ${h}" dir="ltr">${F.s}`;
    v.terms.forEach((term, k) => (s += `<path class="curve faint t${k % 6}" d="${termPath(v, term, X, Y)}"/>`));
    ps.forEach((p, k) => {
      s += `<polygon class="piece pc${k % 4}" style="--k:${k}" points="${polyOf(p, X, Y)}"/>`;
      const lx = X(p.centre), ly = Y(Math.max(p.ya, p.yb) / 2) + 4;
      s += `<g class="pl" style="--k:${k}"><circle cx="${lx}" cy="${beamY}" r="5"/><text x="${lx}" y="${ly}" text-anchor="middle">${t("sc_area")} ${n2(p.area)}</text><text x="${lx}" y="${ly + 13}" text-anchor="middle" class="sub">c = ${n2(p.centre)}</text></g>`;
    });
    if (c !== null) {
      const tilt = Math.max(-7, Math.min(7, (c - mid) / (v.universe[1] - v.universe[0]) * 22));
      s += `<g class="beam" style="transform-origin:${X(c)}px ${beamY}px;--tilt:${tilt}deg"><rect x="${X(v.universe[0])}" y="${beamY - 3}" width="${X(v.universe[1]) - X(v.universe[0])}" height="6" rx="3"/></g>`;
      s += `<g class="pivot" style="--dx:${(X(mid) - X(c)).toFixed(1)}px"><path d="M${X(c)},${beamY + 3} l-11,20 h22 z"/><line class="cg" x1="${X(c)}" x2="${X(c)}" y1="${F.pad.t - 8}" y2="${beamY - 3}"/><text class="cg-l" x="${X(c)}" y="${h - 6}" text-anchor="middle">y* = ${fmt(c, 2)}</text></g>`;
    }
    for (let k = 0; k <= 10; k += 2) { const x = v.universe[0] + (k * (v.universe[1] - v.universe[0])) / 10; s += `<text class="axis" x="${X(x)}" y="${yAxis + 13}" text-anchor="middle">${n2(x)}</text>`; }
    return s + "</svg>";
  }

  /** Range bar: the universe, the reachable band [floor, ceiling], optional dots and a marker. */
  function rangeBar(v, ext, { value = null, dots = [] } = {}) {
    const [lo, hi] = v.universe, P = (x) => ((x - lo) / (hi - lo)) * 100;
    const f = ext.lo.engine, c = ext.hi.engine;
    return `<div class="rbar" dir="ltr"><div class="rb-track"><i class="dead" style="left:0;width:${P(f)}%" title="${t("sc_dead")}"></i><i class="live" style="left:${P(f)}%;width:${P(c) - P(f)}%"></i><i class="dead" style="left:${P(c)}%;width:${100 - P(c)}%" title="${t("sc_dead")}"></i>
      ${dots.map((d, k) => `<b class="dot" style="left:${P(d.value)}%;--k:${k}" title="${esc(d.id)} ${fmt(d.value, 1)}"></b>`).join("")}
      ${value !== null ? `<span class="rb-mark" style="left:${P(value)}%"><em>${fmt(value, 1)}</em></span>` : ""}</div>
      <div class="rb-scale"><span style="left:0">${n2(lo)}</span><span class="fl" style="left:${P(f)}%">${t("sc_floor")} ${fmt(f, 1)}</span><span class="ce" style="left:${P(c)}%">${t("sc_ceiling")} ${fmt(c, 1)}</span><span style="left:100%">${n2(hi)}</span></div></div>`;
  }

  const noData = (host) => (host.innerHTML = `<p class="callout info">${{ fr: "Aucun joueur du jeu de données n'atteint encore cette base.", en: "No player of the dataset reaches this base yet.", ar: "لا يصل أي لاعب من مجموعة البيانات إلى هذه القاعدة بعد." }[window.FS.S.lang]}</p>`);
  // ------------------------------------------------------------------ 1. anatomy of a score (the 5 steps)
  W["score-anatomy"] = (el) => {
    let stage = STAGES[0], pid = null, timer = null;
    const stageSel = () => {
      const groups = [...new Set(STAGES.map((s) => s.g))];
      return `<select data-stage>${groups.map((g) => `<optgroup label="${esc(t("sc_g_" + g))}">${STAGES.filter((s) => s.g === g).map((s) => `<option value="${s.p}" ${s === stage ? "selected" : ""}>${esc(stageLabel(s))}</option>`).join("")}</optgroup>`).join("")}</select>`;
    };
    const draw = () => {
      const list = runs(stage.p);
      if (!list.length) { el.querySelector("[data-player]").innerHTML = ""; return noData(el.querySelector(".sa-body")); }
      if (!pid || !list.find((x) => x.id === pid)) pid = list[0].id;
      const run = list.find((x) => x.id === pid), r = run.r, sys = r.system, out = sys.outputs[0];
      const value = run.value, ext = extremes(out);
      el.querySelector("[data-player]").innerHTML = list.map((x) => `<option value="${x.id}" ${x.id === pid ? "selected" : ""}>${esc(x.id)} · ${esc(x.nom)} (${esc(x.poste)}) — ${fmt(x.value, 1)}</option>`).join("");
      const fired = r.activations.filter((a) => a.strength > 0);
      const contribs = [];
      fired.forEach((a) => a.rule.consequents.forEach((c) => { if (c.variable === out.name) contribs.push({ term: out.term(c.term), alpha: a.strength, act: a }); }));
      const product = sys.implication !== FZ.IMPLICATIONS.min;
      const ps = pieces(out, contribs, product);
      const exact = centroidOf(ps);
      // step 1
      const s1 = sys.inputs.map((v) => {
        const obs = r.inputs[v.name], deg = r.degrees[v.name];
        const opts = { h: 118, w: 300, legend: true };
        if (typeof obs === "number") opts.value = obs; else if (obs.interval) opts.band = obs.interval;
        return `<div class="mm-in"><div class="mm-in-h"><code>${esc(v.name)}</code> = <b>${esc(obsText(obs))}</b> ${esc(v.unit)}${obs.degrees ? ` <small class="muted">(${t("sc_handed")})</small>` : ""}</div>${window.FS_CHART.chart(v, opts)}
          <div class="chips">${v.terms.map((tm, k) => `<span class="chip t${k % 6} ${deg[tm.label] > 0 ? "on" : ""}">${esc(tm.label)} ${fmt(deg[tm.label], 2)}</span>`).join("")}</div>${mathIn(v, obs, deg)}</div>`;
      }).join("");
      // step 2
      const s2 = `<p>${t("sc_fired", { n: fired.length, m: r.activations.length })}</p><ol class="rules static sc-rules">${fired.sort((a, b) => b.strength - a.strength).map((a, k) => `<li class="fired" style="--k:${k}"><span class="rid">${esc(a.rule.id)}</span><span class="rtext" dir="ltr">${hlRule(a.rule.text)}${a.rule.description ? `<small class="muted"> — ${esc(a.rule.description)}</small>` : ""}<br><span class="fx">${t("sc_strength")} = ${formula(a, sys.ops)}</span></span><span class="ralpha"><i style="width:${(a.strength * 100).toFixed(1)}%"></i><b>${fmt(a.strength, 2)}</b></span></li>`).join("")}</ol>
        <p class="small muted">${t("sc_idle", { k: r.activations.length - fired.length })}</p>`;
      // step 3
      const byTerm = {};
      contribs.forEach((c) => (byTerm[c.term.label] = byTerm[c.term.label] || []).push(c));
      const s3txt = Object.entries(byTerm).map(([label, cs]) => {
        const term = out.term(label), k = out.terms.indexOf(term);
        return `<li><span class="chip t${k % 6} on">${esc(label)}</span> ${t("sc_term_shape")} : ${L(shapeText(term))}.<br>${cs.map((c) => `<b>${esc(c.act.rule.id)}</b> ${t("sc_cut_at")} ${fmt(c.alpha, 2)}`).join(" · ")}${cs.length > 1 ? ` → ${t("sc_keep_max")} : <b>${fmt(Math.max(...cs.map((c) => c.alpha)), 2)}</b>` : ""}</li>`;
      }).join("");
      const F = frame(out, 760, 230);
      let s3svg = `<svg class="agg-anim" viewBox="0 0 760 230" dir="ltr">${F.s}`;
      out.terms.forEach((term, k) => (s3svg += `<path class="curve faint t${k % 6}" d="${termPath(out, term, F.X, F.Y)}"/><text class="tl t${k % 6}" x="${F.X(term.params[Math.min(1, term.params.length - 1)] + (term.params[term.params.length - 2] - term.params[1]) / 2 || term.params[1])}" y="14" text-anchor="middle">${esc(term.label)}</text>`));
      contribs.forEach((c, k) => {
        const tk = out.terms.indexOf(c.term);
        s3svg += `<path class="clipshape t${tk % 6}" style="--k:${k}" d="${termPath(out, c.term, F.X, F.Y, (y) => (product ? c.alpha * c.term.mu(y) : Math.min(c.alpha, c.term.mu(y))))} L${F.X(out.universe[1])},${F.Y(0)} L${F.X(out.universe[0])},${F.Y(0)} Z"/>`;
        s3svg += `<g class="cutline" style="--k:${k}"><line x1="${F.pad.l}" x2="${760 - F.pad.r}" y1="${F.Y(c.alpha)}" y2="${F.Y(c.alpha)}"/><text x="${760 - F.pad.r - 4}" y="${F.Y(c.alpha) + 13 + k * 12}" text-anchor="end">${esc(c.act.rule.id)} α = ${fmt(c.alpha, 2)}</text></g>`;
      });
      if (ps.length) s3svg += `<path class="envelope" style="--k:${contribs.length}" d="M${ps.map((p) => `${F.X(p.a).toFixed(1)},${F.Y(p.ya).toFixed(1)} L${F.X(p.b).toFixed(1)},${F.Y(p.yb).toFixed(1)}`).join(" L")}" pathLength="1"/>`;
      s3svg += "</svg>";
      // step 4
      const A = ps.reduce((s, p) => s + p.area, 0);
      const s4 = ps.length ? `${integralMath(out, ps, value)}<div class="table-wrap"><table class="pieces"><thead><tr><th>${t("sc_piece")}</th><th>${t("sc_area")}</th><th>${t("sc_centre")}</th><th dir="ltr">${t("sc_area")} × ${t("sc_centre")}</th></tr></thead><tbody>
          ${ps.map((p, k) => `<tr><td><span class="sw pc${k % 4}"></span>${t("sc_" + p.kind)} ${t("sc_from_to", { a: n2(p.a), b: n2(p.b) })}${p.kind === "tri" ? ` <small class="muted" dir="ltr">(c = ${n2(p.a)} + ${n2(p.b - p.a)}·${p.ya > p.yb ? "1" : "2"}/3)</small>` : ""}</td><td>${n2(p.area)}</td><td>${n2(p.centre)}</td><td>${n2(p.area * p.centre)}</td></tr>`).join("")}
          <tr class="tot"><td>Σ</td><td>${n2(A)}</td><td></td><td>${n2(ps.reduce((s, p) => s + p.area * p.centre, 0))}</td></tr></tbody></table></div>
        <p class="eq" dir="ltr">y* = (${ps.map((p) => `${n2(p.area)} × ${n2(p.centre)}`).join(" + ")}) / ${n2(A)} = <b>${fmt(exact, 2)}</b></p>
        ${seesaw(out, ps)}<p class="small muted">${t("sc_balance")}</p>
        <div class="two eq2"><div><span>${t("sc_exact")}</span><b>${fmt(exact, 2)}</b></div><div><span>${t("sc_engine")}</span><b>${fmt(value, 2)}</b></div></div><p class="small muted">${t("sc_engine_note")}</p>`
        : `<p class="callout warn">${t("w_empty_output")}</p>`;
      // step 5
      const f = ext.lo.engine, c = ext.hi.engine;
      let reading;
      if (Math.abs(value - f) < 0.05) reading = t("sc_at_floor", { v: fmt(value, 1) });
      else if (Math.abs(value - c) < 0.05) reading = t("sc_at_ceiling");
      else reading = t("sc_between", { p: fmt(((value - f) / (c - f)) * 100, 0), f: fmt(f, 1), c: fmt(c, 1), l: esc(r.labels[out.name]) });
      const nextVar = stage.p.startsWith("aptitude") || stage.p.endsWith("niveau.toml") ? null : out;
      const reread = nextVar ? t("sc_next", { v: fmt(value, 1), d: Object.entries(nextVar.fuzzify(value)).map(([k, d]) => `<code>${esc(k)} ${fmt(d, 2)}</code>`).join(" ") }) : "";
      const s5 = `${rangeBar(out, ext, { value, dots: list.map((x) => ({ id: x.id, value: x.value })) })}<p>${reading}</p>${reread ? `<p class="small">${reread}${stage.g === "commande" ? "" : ""}</p>` : ""}`;

      el.querySelector(".sa-body").innerHTML = `
        <div class="sa-head"><span class="sa-player">👤 <b>${esc(run.nom)}</b> [${esc(run.id)}] · ${esc(run.poste)}</span><span class="sa-sys"><code>${esc(sys.name)}</code> · ${ex(KB + stage.p)}</span><span class="sa-res"><code>${esc(out.name)}</code> = <b>${fmt(value, 1)}</b> « ${esc(r.labels[out.name])} »</span></div>
        <div class="mm-step" data-step="0"><h5>1 · ${t("sc_step1")}</h5><div class="mm-inputs">${s1}</div></div>
        <div class="mm-step" data-step="1"><h5>2 · ${t("sc_step2")}</h5>${s2}</div>
        <div class="mm-step" data-step="2"><h5>3 · ${t("sc_step3")} <small dir="ltr">μ_out(y) = max ${product ? "α·μ(y)" : "min(α, μ(y))"}</small></h5><ul class="sc-terms">${s3txt}</ul>${aggMath(out, contribs, ps, product)}${s3svg}<p class="small muted">${t("sc_merge")}</p></div>
        <div class="mm-step" data-step="3"><h5>4 · ${t("sc_step4")} <small dir="ltr">y* = Σ aire·centre / Σ aire</small></h5>${s4}</div>
        <div class="mm-step" data-step="4"><h5>5 · ${t("sc_step5")}</h5>${s5}</div>`;
      play();
    };
    const play = () => {
      clearInterval(timer);
      const steps = [...el.querySelectorAll(".mm-step")];
      steps.forEach((s) => s.classList.remove("shown", "live"));
      let k = 0;
      const show = () => { if (k < steps.length) { steps[k].classList.add("shown", "live"); k++; } else clearInterval(timer); };
      show();
      timer = setInterval(show, 1100);
    };
    el.innerHTML = `<div class="w-head"><h4>${T3("Anatomie d'un score, pas à pas", "Anatomy of a score, step by step", "تشريح درجة، خطوة بخطوة")[window.FS.S.lang]}</h4><p class="muted">${ex("src/fuzzyengine/inference.py", "MamdaniInference")} · ${ex("src/fuzzyengine/defuzzification.py", "Centroid")} · ${ex(KB + "variables.toml")}</p></div>
      <div class="row sa-ctrl"><label>${t("sc_stage")} ${stageSel()}</label><label>${t("sc_player")} <select data-player></select></label>
        <button type="button" class="btn small" data-x="lo">⬇ ${t("sc_lowest")}</button><button type="button" class="btn small" data-x="hi">⬆ ${t("sc_highest")}</button><button type="button" class="btn small" data-x="replay">↻ ${t("sc_replay")}</button></div>
      <div class="sa-body"></div>`;
    el.querySelector("[data-stage]").onchange = (e) => { stage = STAGES.find((s) => s.p === e.target.value); pid = null; draw(); };
    el.querySelector("[data-player]").onchange = (e) => { pid = e.target.value; draw(); };
    el.querySelectorAll("[data-x]").forEach((b) => (b.onclick = () => {
      const list = runs(stage.p);
      if (!list.length) return;
      if (b.dataset.x === "lo") { pid = list[0].id; draw(); } else if (b.dataset.x === "hi") { pid = list[list.length - 1].id; draw(); } else play();
    }));
    // other widgets can ask this one to load a stage / player
    el.addEventListener("fs-score-load", (e) => {
      stage = STAGES.find((s) => s.p === e.detail.stage) || stage; pid = e.detail.player || null;
      el.querySelector("[data-stage]").value = stage.p; draw();
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    draw();
  };

  // ------------------------------------------------------------------ 2. floors and ceilings of every score
  const OUTPUTS = [
    { v: "technique", used: "technique/*.toml" }, { v: "physique", used: "physique/*.toml" }, { v: "profil", used: "profil/commun.toml" },
    { v: "aptitude", used: "aptitude/commun.toml" }, { v: "vitesse", used: "commande/vitesse.toml" }, { v: "acceleration", used: "commande/acceleration.toml" },
    { v: "tacle", used: "commande/tacle.toml" }, { v: "niveau", used: "commande/niveau.toml" },
  ];
  W["score-range"] = (el) => {
    let sel = "technique";
    const lib = FZ.scoutLibrary();
    const draw = () => {
      const v = lib[sel], ext = extremes(v);
      const psLo = pieces(v, [{ term: ext.lo.term, alpha: 1 }]), psHi = pieces(v, [{ term: ext.hi.term, alpha: 1 }]);
      el.querySelector(".sr-detail").innerHTML = `<div class="two"><div><h5>${t("sc_floor")} : <code>${esc(ext.lo.term.label)}</code> ${t("sc_cut_at")} 1</h5><p class="small">${L(shapeText(ext.lo.term))}</p>${seesaw(v, psLo, { w: 520 })}<p class="eq" dir="ltr">(${psLo.map((p) => `${n2(p.area)} × ${n2(p.centre)}`).join(" + ")}) / ${n2(psLo.reduce((s, p) => s + p.area, 0))} = <b>${fmt(ext.lo.exact, 2)}</b> · engine ${fmt(ext.lo.engine, 2)}</p></div>
        <div><h5>${t("sc_ceiling")} : <code>${esc(ext.hi.term.label)}</code> ${t("sc_cut_at")} 1</h5><p class="small">${L(shapeText(ext.hi.term))}</p>${seesaw(v, psHi, { w: 520 })}<p class="eq" dir="ltr">(${psHi.map((p) => `${n2(p.area)} × ${n2(p.centre)}`).join(" + ")}) / ${n2(psHi.reduce((s, p) => s + p.area, 0))} = <b>${fmt(ext.hi.exact, 2)}</b> · engine ${fmt(ext.hi.engine, 2)}</p></div></div>`;
      el.querySelectorAll("tr[data-v]").forEach((tr) => tr.classList.toggle("on", tr.dataset.v === sel));
    };
    const rows = OUTPUTS.map((o) => {
      const v = lib[o.v], e = extremes(v), b = extremes(v, "bisector"), m = extremes(v, "mom");
      return `<tr data-v="${o.v}"><td><code>${o.v}</code><br><small class="muted">${esc(o.used)}</small></td><td><code>${esc(e.lo.term.label)}</code><br><small class="muted" dir="ltr">${e.lo.term.kind}(${e.lo.term.params.map(n2).join(", ")})</small></td><td><code>${esc(e.hi.term.label)}</code><br><small class="muted" dir="ltr">${e.hi.term.kind}(${e.hi.term.params.map(n2).join(", ")})</small></td>
        <td class="num"><b>${fmt(e.lo.engine, 1)}</b> – <b>${fmt(e.hi.engine, 1)}</b></td><td class="num">${fmt(b.lo.engine, 1)} – ${fmt(b.hi.engine, 1)}</td><td class="num">${fmt(m.lo.engine, 1)} – ${fmt(m.hi.engine, 1)}</td><td class="rcell">${rangeBar(v, e)}</td></tr>`;
    }).join("");
    el.innerHTML = `<div class="w-head"><h4>${T3("Plancher et plafond de chaque score", "Floor and ceiling of every score", "الحد الأدنى والأعلى لكل درجة")[window.FS.S.lang]}</h4><p class="muted">${ex(KB + "variables.toml")} · ${ex("src/fuzzyengine/defuzzification.py", "DEFUZZIFIERS")} — ${T3("cliquez une ligne", "click a row", "انقر على سطر")[window.FS.S.lang]}</p></div>
      <div class="table-wrap"><table class="ranges"><thead><tr><th>${t("sc_var")}</th><th>${t("sc_lowest_term")}</th><th>${t("sc_highest_term")}</th><th>centroid</th><th>bisector</th><th>mom</th><th>${t("sc_range")} (centroid)</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="sr-detail"></div>`;
    el.querySelectorAll("tr[data-v]").forEach((tr) => (tr.onclick = () => { sel = tr.dataset.v; draw(); }));
    draw();
  };

  // ------------------------------------------------------------------ 3. one card per score (all of them)
  W["score-cards"] = (el) => {
    el.innerHTML = `<div class="score-cards">${STAGES.map((s, k) => {
      const list = runs(s.p), sys = FZ.scoutSystem(s.p), out = sys.outputs[0], ext = extremes(out);
      if (!list.length) return `<div class="scard" style="--i:${k}"><div class="scard-h"><span class="grp g-${s.g}">${esc(t("sc_g_" + s.g))}</span><b>${esc(s.p.split("/")[1].replace(".toml", ""))}</b></div>${rangeBar(out, ext)}</div>`;
      const lo = list[0], hi = list[list.length - 1];
      return `<div class="scard" style="--i:${k}"><div class="scard-h"><span class="grp g-${s.g}">${esc(t("sc_g_" + s.g))}</span><b>${esc(s.p.split("/")[1].replace(".toml", ""))}</b><a href="#/explorer/${KB + s.p}" class="small">${esc(s.p)}</a></div>
        <p class="small"><span class="muted">${t("sc_inputs")} :</span> ${sys.inputs.map((v) => `<code>${esc(v.name)}</code>`).join(" ")} → <code>${esc(out.name)}</code> · ${t("sc_rules_n", { n: sys.rules.length })}</p>
        ${rangeBar(out, ext, { dots: list.map((x) => ({ id: x.id, value: x.value })) })}
        <p class="small">${t("sc_dataset")} (${list.length}) : ⬇ <b>${esc(lo.id)}</b> ${fmt(lo.value, 1)} · ⬆ <b>${esc(hi.id)}</b> ${fmt(hi.value, 1)}</p>
        <div class="scard-b"><button type="button" class="btn small" data-load="${s.p}" data-p="${lo.id}">⬇ ${t("sc_walk")}</button><button type="button" class="btn small" data-load="${s.p}" data-p="${hi.id}">⬆ ${t("sc_walk")}</button></div></div>`;
    }).join("")}</div>`;
    el.querySelectorAll("[data-load]").forEach((b) => (b.onclick = () => {
      const target = document.querySelector('[data-widget="score-anatomy"]');
      if (target) target.dispatchEvent(new CustomEvent("fs-score-load", { detail: { stage: b.dataset.load, player: b.dataset.p } }));
    }));
  };

  // ------------------------------------------------------------------ 4. centroid vs bisector vs mom: response curves
  const asNumber = (v, o) => {
    if (typeof o === "number") return o;
    if (o.interval) return (o.interval[0] + o.interval[1]) / 2;
    const label = o.category || Object.entries(o.degrees).sort((a, b) => b[1] - a[1])[0][0];
    const term = v.term(label), xs = FZ.grid(v.universe[0], v.universe[1], 401), top = xs.filter((x) => term.mu(x) >= 0.999);
    return top.length ? (top[0] + top[top.length - 1]) / 2 : (v.universe[0] + v.universe[1]) / 2;
  };
  W["defuzz-sweep"] = (el) => {
    let stage = STAGES[0], pid = null, input = null;
    const draw = () => {
      const list = runs(stage.p);
      if (!list.length) return noData(el.querySelector(".sw-body"));
      if (!pid || !list.find((x) => x.id === pid)) pid = list[Math.floor(list.length / 2)].id;
      const run = list.find((x) => x.id === pid), sys = run.r.system, out = sys.outputs[0];
      if (!input || !sys.inputs.find((v) => v.name === input)) input = sys.inputs[0].name;
      const base = {};
      sys.inputs.forEach((v) => (base[v.name] = asNumber(v, run.r.inputs[v.name])));
      const v = sys.inputs.find((x) => x.name === input);
      const xs = FZ.grid(v.universe[0], v.universe[1], 121);
      const kinds = ["centroid", "bisector", "mom"];
      const curves = kinds.map((kd) => {
        const s2 = { ...sys, defuzzifier: kd };
        return xs.map((x) => FZ.evaluate(s2, { ...base, [input]: x }).outputs[out.name]);
      });
      const w = 760, h = 300, pad = { l: 44, r: 16, t: 16, b: 34 };
      const X = (x) => pad.l + ((x - v.universe[0]) / (v.universe[1] - v.universe[0])) * (w - pad.l - pad.r);
      const Y = (y) => pad.t + (1 - (y - out.universe[0]) / (out.universe[1] - out.universe[0])) * (h - pad.t - pad.b);
      const ext = extremes(out);
      let s = `<svg class="sweep" viewBox="0 0 ${w} ${h}" dir="ltr">`;
      for (let k = 0; k <= 4; k++) { const y = out.universe[0] + (k * (out.universe[1] - out.universe[0])) / 4; s += `<line class="grid" x1="${pad.l}" x2="${w - pad.r}" y1="${Y(y)}" y2="${Y(y)}"/><text class="axis" x="${pad.l - 6}" y="${Y(y) + 3}" text-anchor="end">${n2(y)}</text>`; }
      for (let k = 0; k <= 5; k++) { const x = v.universe[0] + (k * (v.universe[1] - v.universe[0])) / 5; s += `<text class="axis" x="${X(x)}" y="${h - 14}" text-anchor="middle">${n2(x)}</text>`; }
      s += `<text class="axis" x="${w - pad.r}" y="${h - 2}" text-anchor="end">${esc(v.name)} (${esc(v.unit)})</text><text class="axis" x="${pad.l}" y="${pad.t - 4}">${esc(out.name)}</text>`;
      s += `<rect class="deadband" x="${pad.l}" y="${Y(ext.lo.engine)}" width="${w - pad.l - pad.r}" height="${Y(out.universe[0]) - Y(ext.lo.engine)}"/><rect class="deadband" x="${pad.l}" y="${Y(out.universe[1])}" width="${w - pad.l - pad.r}" height="${Y(ext.hi.engine) - Y(out.universe[1])}"/>`;
      curves.forEach((ys, k) => (s += `<path class="sw-c sw${k}" d="${ys.map((y, i) => `${i ? "L" : "M"}${X(xs[i]).toFixed(1)},${Y(y).toFixed(1)}`).join(" ")}" pathLength="1"/>`));
      const zc = sugenoConsts(out, "ext");
      const sug = xs.map((x) => sugenoValue(FZ.evaluate(sys, { ...base, [input]: x }), out, zc));
      s += `<path class="sw-c sw3" d="${sug.map((y, i) => (y === null ? "" : `${i && sug[i - 1] !== null ? "L" : "M"}${X(xs[i]).toFixed(1)},${Y(y).toFixed(1)}`)).join(" ")}" pathLength="1"/>`;
      const cur = FZ.evaluate(sys, base).outputs[out.name];
      s += `<circle class="sw-dot" cx="${X(base[input])}" cy="${Y(cur)}" r="5"/></svg>`;
      el.querySelector(".sw-body").innerHTML = `${s}<div class="legend"><span class="lg sw0">centroid</span><span class="lg sw1">bisector</span><span class="lg sw2">mom</span><span class="lg sw3">Takagi–Sugeno 0 (0 → ${n2(out.universe[1])})</span><span class="lg dead">${t("sc_dead")} (centroid)</span></div><p class="small muted">${t("sc_sweep_note")}</p>`;
      el.querySelector("[data-player]").innerHTML = list.map((x) => `<option value="${x.id}" ${x.id === pid ? "selected" : ""}>${esc(x.id)} · ${esc(x.nom)}</option>`).join("");
      el.querySelector("[data-input]").innerHTML = sys.inputs.map((x) => `<option ${x.name === input ? "selected" : ""}>${esc(x.name)}</option>`).join("");
    };
    const groups = [...new Set(STAGES.map((s) => s.g))];
    el.innerHTML = `<div class="w-head"><h4>${T3("Centroïde, bissectrice ou moyenne des maxima ?", "Centroid, bisector or mean of maximum?", "مركز الثقل أم المنصِّف أم متوسط القيم العظمى؟")[window.FS.S.lang]}</h4><p class="muted">${ex("src/fuzzyengine/defuzzification.py", "defuzzifier_from_name")}</p></div>
      <div class="row"><label>${t("sc_stage")} <select data-stage>${groups.map((g) => `<optgroup label="${esc(t("sc_g_" + g))}">${STAGES.filter((s) => s.g === g).map((s) => `<option value="${s.p}">${esc(stageLabel(s))}</option>`).join("")}</optgroup>`).join("")}</select></label>
      <label>${t("sc_player")} <select data-player></select></label><label>${t("sc_sweep_input")} <select data-input></select></label></div><div class="sw-body"></div>`;
    el.querySelector("[data-stage]").onchange = (e) => { stage = STAGES.find((s) => s.p === e.target.value); pid = null; input = null; draw(); };
    el.querySelector("[data-player]").onchange = (e) => { pid = e.target.value; draw(); };
    el.querySelector("[data-input]").onchange = (e) => { input = e.target.value; draw(); };
    draw();
  };

  // ------------------------------------------------------------------ 5. the closed-form floor formula, live
  /** Centroid of the left-shoulder trapezoid (0, 0, c, d) clipped at α:
   *  y_α = d − α(d − c)  and  y* = (y_α² + y_α·d + d²) / (3(y_α + d)). */
  const floorFormula = (c, d, a) => { const ya = d - a * (d - c); return { ya, y: (ya * ya + ya * d + d * d) / (3 * (ya + d)) }; };
  W["centroid-formula"] = (el) => {
    let c = 25, d = 45, a = 1;
    const presets = [
      [T3("technique / physique / profil / aptitude « faible »", "technique / physique / profil / aptitude \"faible\"", "technique / physique / profil / aptitude «faible»"), 25, 45, 1],
      [T3("commande « faible »", "commande \"faible\"", "commande «faible»"), 20, 45, 1],
      [T3("une seule règle « faible » à 0,40", "a single \"faible\" rule at 0.40", "قاعدة «faible» واحدة بقوة 0.40"), 25, 45, 0.4],
      [T3("miroir de « excellente » (plafond)", "mirror of \"excellente\" (ceiling)", "انعكاس «excellente» (الحد الأعلى)"), 12, 28, 1],
    ];
    const draw = () => {
      if (c > d - 0.5) c = d - 0.5;
      const { ya, y } = floorFormula(c, d, a);
      const v = { universe: [0, 100], terms: [{ label: "faible", params: [0, 0, c, d], mu: (x) => Math.min(a, FZ.mf("trapezoid", [0, 0, c, d])(x)) }], term() {} };
      const xs = FZ.grid(0, 100, 2001), mus = xs.map((x) => v.terms[0].mu(x));
      const mom = FZ.DEFUZZ.mom(xs, mus), bis = FZ.DEFUZZ.bisector(xs, mus);
      el.querySelector(".cf-shape").innerHTML = window.FS_CHART.chart(v, { fill: true, w: 640, h: 210, legend: false, markers: [{ x: y, label: "", cls: "c1" }, { x: bis, label: "", cls: "c2" }, { x: mom, label: "", cls: "c3" }] }) + `<div class="legend"><span class="lg mk1">centroid ${fmt(y, 2)}</span><span class="lg mk2">bisector ${fmt(bis, 2)}</span><span class="lg mk3">mom ${fmt(mom, 2)}</span></div>`;
      // y*(α) curve
      const W2 = 640, H2 = 200, pl = 44, pr = 14, pt = 14, pb = 30, ys = [];
      for (let k = 1; k <= 100; k++) ys.push([k / 100, floorFormula(c, d, k / 100).y]);
      const yMin = floorFormula(c, d, 1).y, yMax = d / 2, span = Math.max(yMax - yMin, 0.5);
      const X = (al) => pl + al * (W2 - pl - pr), Y = (val) => pt + (1 - (val - yMin + span * 0.1) / (span * 1.2)) * (H2 - pt - pb);
      let s = `<svg class="sweep" viewBox="0 0 ${W2} ${H2}" dir="ltr">`;
      for (const val of [yMin, (yMin + yMax) / 2, yMax]) s += `<line class="grid" x1="${pl}" x2="${W2 - pr}" y1="${Y(val)}" y2="${Y(val)}"/><text class="axis" x="${pl - 6}" y="${Y(val) + 3}" text-anchor="end">${fmt(val, 2)}</text>`;
      for (const al of [0, 0.25, 0.5, 0.75, 1]) s += `<text class="axis" x="${X(al)}" y="${H2 - 12}" text-anchor="middle">${al}</text>`;
      s += `<text class="axis" x="${W2 - pr}" y="${H2 - 1}" text-anchor="end">α</text><path class="sw-c sw0" d="${ys.map(([al, val], k) => `${k ? "L" : "M"}${X(al).toFixed(1)},${Y(val).toFixed(1)}`).join(" ")}" pathLength="1"/>`;
      s += `<line class="grid" x1="${pl}" x2="${W2 - pr}" y1="${Y(yMax)}" y2="${Y(yMax)}" stroke-dasharray="4 4"/><text class="axis" x="${W2 - pr}" y="${Y(yMax) - 4}" text-anchor="end">α → 0 : d/2 = ${fmt(yMax, 2)}</text><circle class="sw-dot" cx="${X(a)}" cy="${Y(y)}" r="5"/></svg>`;
      el.querySelector(".cf-curve").innerHTML = s;
      const mirror = c === 12 && d === 28;
      el.querySelector(".cf-math").innerHTML = `<div class="mathbox">${piecewise(mu("faible", "y"), [["1", `0 ≤ y ≤ ${n2(c)}`], [`(${n2(d)} − y) / ${n2(d - c)}`, `${n2(c)} ≤ y ≤ ${n2(d)}`], ["0", t("sc_elsewhere")]])}
        <div class="sub" dir="ltr">μ'(y) = min(α, μ<sub>faible</sub>(y)), &nbsp; α = ${fmt(a, 2)} &nbsp;⇒&nbsp; y<sub>α</sub> = d − α(d − c) = ${n2(d)} − ${fmt(a, 2)} × ${n2(d - c)} = <b>${fmt(ya, 2)}</b></div>
        <div class="frac" dir="ltr"><span class="lhs">y* = </span><span class="fr"><span class="num">y<sub>α</sub>² + y<sub>α</sub>·d + d²</span><span class="den">3 (y<sub>α</sub> + d)</span></span><span class="lhs"> = </span><span class="fr"><span class="num">${fmt(ya, 2)}² + ${fmt(ya, 2)} × ${n2(d)} + ${n2(d)}²</span><span class="den">3 × (${fmt(ya, 2)} + ${n2(d)})</span></span><span class="lhs"> = <b>${fmt(y, 3)}</b>${mirror ? ` &nbsp;⇒&nbsp; ${t("sc_ceiling")} = 100 − ${fmt(y, 3)} = <b>${fmt(100 - y, 3)}</b>` : ""}</span></div>
        <div class="sub" dir="ltr">mom = y<sub>α</sub> / 2 = ${fmt(ya / 2, 2)} &nbsp;·&nbsp; bisector : ∫<sub>0</sub><sup>m</sup> μ' = ∫<sub>m</sub><sup>100</sup> μ' ⇒ m = ${fmt(bis, 2)}</div></div>`;
      el.querySelectorAll("output")[0].textContent = n2(c); el.querySelectorAll("output")[1].textContent = n2(d); el.querySelectorAll("output")[2].textContent = fmt(a, 2);
    };
    el.innerHTML = `<div class="w-head"><h4>${t("sc_cf_title")}</h4><p class="muted">${ex("src/fuzzyengine/defuzzification.py", "Centroid")} · ${ex("src/fuzzyengine/membership.py", "Trapezoidal")}</p></div>
      <div class="row"><span class="small muted">${t("sc_cf_preset")} :</span>${presets.map((p, k) => `<button type="button" class="btn small" data-pre="${k}">${esc(L(p[0]))}</button>`).join("")}</div>
      <div class="sliders4"><label class="sl"><span>${t("sc_cf_c")}</span><input type="range" dir="ltr" min="0" max="95" step="0.5" value="${c}" data-k="c"><output></output></label>
      <label class="sl"><span>${t("sc_cf_d")}</span><input type="range" dir="ltr" min="5" max="100" step="0.5" value="${d}" data-k="d"><output></output></label>
      <label class="sl"><span>${t("sc_cf_alpha")}</span><input type="range" dir="ltr" min="0.01" max="1" step="0.01" value="${a}" data-k="a"><output></output></label></div>
      <div class="cf-math"></div><div class="two"><div class="cf-shape"></div><div><h5 class="small">${t("sc_cf_curve")}</h5><div class="cf-curve"></div></div></div>`;
    const sync = () => { el.querySelector('[data-k="c"]').value = c; el.querySelector('[data-k="d"]').value = d; el.querySelector('[data-k="a"]').value = a; };
    el.querySelectorAll("input[data-k]").forEach((inp) => (inp.oninput = () => {
      const val = +inp.value;
      if (inp.dataset.k === "c") c = val; else if (inp.dataset.k === "d") { d = val; if (c > d - 0.5) { c = d - 0.5; sync(); } } else a = val;
      draw();
    }));
    el.querySelectorAll("[data-pre]").forEach((b) => (b.onclick = () => { [, c, d, a] = presets[+b.dataset.pre]; sync(); draw(); }));
    draw();
  };

  // ------------------------------------------------------------------ 6. Takagi–Sugeno (comparison, not part of the engine)
  /** Constant attached to each output term for a zero-order Sugeno version of a rule base. */
  function sugenoConsts(out, kind) {
    const [lo, hi] = out.universe, z = {};
    const core = (tm) => {
      const p = tm.params;
      if (tm.kind === "triangle") return p[1];
      if (tm.kind === "trapezoid") return (p[1] + p[2]) / 2;
      if (tm.kind === "ramp_up") return (p[1] + hi) / 2;
      if (tm.kind === "ramp_down") return (lo + p[0]) / 2;
      return p[0];
    };
    out.terms.forEach((tm, k) => {
      if (kind === "centroid") z[tm.label] = centroidOf(pieces(out, [{ term: tm, alpha: 1 }]));
      else if (kind === "core") z[tm.label] = core(tm);
      // an edge value only for shoulder terms already fully true at the edge of the universe
      else z[tm.label] = k === 0 && tm.mu(lo) >= 0.999 ? lo : k === out.terms.length - 1 && tm.mu(hi) >= 0.999 ? hi : core(tm);
    });
    return z;
  }
  /** z* = Σ α_r z_r / Σ α_r over the rules' consequents on `out` (null when no rule fires). */
  function sugenoValue(result, out, z) {
    let num = 0, den = 0;
    for (const a of result.activations) for (const c of a.rule.consequents) if (c.variable === out.name && a.strength > 0) { num += a.strength * z[c.term]; den += a.strength; }
    return den > 0 ? num / den : null;
  }
  W["sugeno-zero"] = (el) => {
    let stage = STAGES[0], pid = "P002", kind = "ext", custom = null;
    const KINDS = { ext: T3("extrêmes : terme le plus bas → min, le plus haut → max", "extremes: lowest term → min, highest → max", "الطرفان: أدنى حدّ ← الأدنى، أعلى حدّ ← الأعلى"), core: T3("noyaux : milieu de la zone où μ = 1", "cores: middle of the zone where μ = 1", "النوى: منتصف المنطقة حيث μ = 1"), centroid: T3("centroïdes des termes (≈ Mamdani)", "centroids of the terms (≈ Mamdani)", "مراكز ثقل الحدود (≈ ماماداني)") };
    const draw = () => {
      const list = runs(stage.p);
      if (!list.length) return noData(el.querySelector(".sz-body"));
      if (!list.find((x) => x.id === pid)) pid = list[0].id;
      const run = list.find((x) => x.id === pid), r = run.r, out = r.system.outputs[0];
      const z = custom || sugenoConsts(out, kind);
      const contribs = [];
      r.activations.forEach((a) => a.rule.consequents.forEach((c) => { if (c.variable === out.name && a.strength > 0) contribs.push({ id: a.rule.id, term: c.term, alpha: a.strength, z: z[c.term] }); }));
      const den = contribs.reduce((s, c) => s + c.alpha, 0), num = contribs.reduce((s, c) => s + c.alpha * c.z, 0);
      const zs = den ? num / den : null;
      const w = 760, h = 250, pl = 34, pr = 14, pt = 26, pb = 64;
      const [lo, hi] = out.universe;
      const X = (x) => pl + ((x - lo) / (hi - lo)) * (w - pl - pr), Y = (m) => pt + (1 - m) * (h - pt - pb);
      let s = `<svg class="seesaw sugeno" viewBox="0 0 ${w} ${h}" dir="ltr">`;
      for (const m of [0, 0.5, 1]) s += `<line class="grid" x1="${pl}" x2="${w - pr}" y1="${Y(m)}" y2="${Y(m)}"/><text class="axis" x="${pl - 6}" y="${Y(m) + 3}" text-anchor="end">${m}</text>`;
      out.terms.forEach((tm, k) => (s += `<path class="curve faint t${k % 6}" d="${termPath(out, tm, X, Y)}"/><g class="zc"><line x1="${X(z[tm.label])}" x2="${X(z[tm.label])}" y1="${Y(0)}" y2="${Y(0) + 6}"/><text x="${X(z[tm.label])}" y="${Y(0) + 17}" text-anchor="middle">z<tspan baseline-shift="sub" font-size="8">${esc(tm.label)}</tspan>=${n2(z[tm.label])}</text></g>`));
      contribs.forEach((c, k) => {
        const tk = out.terms.findIndex((tm) => tm.label === c.term);
        s += `<g class="spike t${tk % 6}" style="--k:${k}"><line x1="${X(c.z)}" x2="${X(c.z)}" y1="${Y(0)}" y2="${Y(c.alpha)}"/><circle cx="${X(c.z)}" cy="${Y(c.alpha)}" r="6"/><text x="${X(c.z) + 9}" y="${Y(c.alpha) + 4}">${esc(c.id)} α=${fmt(c.alpha, 2)}</text></g>`;
      });
      const beamY = Y(0) + 30;
      if (zs !== null) {
        const mid = (lo + hi) / 2, tilt = Math.max(-7, Math.min(7, ((zs - mid) / (hi - lo)) * 22));
        s += `<g class="beam" style="transform-origin:${X(zs)}px ${beamY}px;--tilt:${tilt}deg"><rect x="${X(lo)}" y="${beamY - 3}" width="${X(hi) - X(lo)}" height="6" rx="3"/></g>`;
        s += `<g class="pivot" style="--dx:${(X(mid) - X(zs)).toFixed(1)}px"><path d="M${X(zs)},${beamY + 3} l-11,20 h22 z"/><line class="cg" x1="${X(zs)}" x2="${X(zs)}" y1="${pt - 8}" y2="${beamY - 3}"/><text class="cg-l" x="${X(zs)}" y="${h - 4}" text-anchor="middle">z* = ${fmt(zs, 2)}</text></g>`;
      }
      s += `<g class="mam"><line x1="${X(run.value)}" x2="${X(run.value)}" y1="${pt - 8}" y2="${Y(0)}"/><text x="${X(run.value) + 4}" y="${pt - 2}">Mamdani ${fmt(run.value, 2)}</text></g></svg>`;
      el.querySelector(".sz-body").innerHTML = `${s}
        <div class="mathbox"><div class="frac" dir="ltr"><span class="lhs">z* = </span><span class="fr"><span class="num">Σ α<sub>r</sub> · z<sub>r</sub></span><span class="den">Σ α<sub>r</sub></span></span><span class="lhs"> = </span><span class="fr"><span class="num">${contribs.map((c) => `${fmt(c.alpha, 2)} × ${n2(c.z)}`).join(" + ") || "0"}</span><span class="den">${contribs.map((c) => fmt(c.alpha, 2)).join(" + ") || "0"}</span></span><span class="lhs"> = <b>${zs === null ? "—" : fmt(zs, 2)}</b></span></div></div>
        <div class="two eq2"><div><span>Mamdani (centroid)</span><b>${fmt(run.value, 2)}</b></div><div><span>Takagi–Sugeno (${T3("ordre 0", "order 0", "الرتبة 0")[window.FS.S.lang]})</span><b>${zs === null ? "—" : fmt(zs, 2)}</b></div></div>`;
      el.querySelector(".sz-z").innerHTML = out.terms.map((tm, k) => `<label class="obs-in"><span class="chip t${k % 6} on">z<sub>${esc(tm.label)}</sub></span><input type="number" step="0.5" value="${n2(z[tm.label])}" data-z="${esc(tm.label)}"></label>`).join("");
      el.querySelectorAll("[data-z]").forEach((inp) => (inp.onchange = () => { custom = { ...z, [inp.dataset.z]: +inp.value }; draw(); }));
      el.querySelector("[data-player]").innerHTML = list.map((x) => `<option value="${x.id}" ${x.id === pid ? "selected" : ""}>${esc(x.id)} · ${esc(x.nom)} — Mamdani ${fmt(x.value, 1)}</option>`).join("");
    };
    const groups = [...new Set(STAGES.map((s) => s.g))];
    el.innerHTML = `<div class="w-head"><h4>${T3("Takagi–Sugeno d'ordre 0 sur les vraies règles", "Zero-order Takagi–Sugeno on the real rules", "تاكاجي–سوجينو من الرتبة 0 على القواعد الحقيقية")[window.FS.S.lang]}</h4><p class="muted">${T3("comparaison calculée dans le navigateur — le moteur du projet utilise Mamdani", "comparison computed in the browser — the project's engine uses Mamdani", "مقارنة محسوبة في المتصفح — محرك المشروع يستعمل ماماداني")[window.FS.S.lang]} · ${ex("src/fuzzyengine/inference.py", "InferenceMethod")} · ${ex("docs/adr/ADR-002-mamdani-chainage-avant.md")}</p></div>
      <div class="row"><label>${t("sc_stage")} <select data-stage>${groups.map((g) => `<optgroup label="${esc(t("sc_g_" + g))}">${STAGES.filter((s) => s.g === g).map((s) => `<option value="${s.p}" ${s === stage ? "selected" : ""}>${esc(stageLabel(s))}</option>`).join("")}</optgroup>`).join("")}</select></label><label>${t("sc_player")} <select data-player></select></label></div>
      <div class="seg">${Object.keys(KINDS).map((k) => `<button type="button" data-kind="${k}" class="${k === kind ? "on" : ""}">${esc(L(KINDS[k]))}</button>`).join("")}</div>
      <div class="obs-grid sz-z"></div><div class="sz-body"></div>`;
    el.querySelector("[data-stage]").onchange = (e) => { stage = STAGES.find((s) => s.p === e.target.value); custom = null; draw(); };
    el.querySelector("[data-player]").onchange = (e) => { pid = e.target.value; draw(); };
    el.querySelectorAll("[data-kind]").forEach((b) => (b.onclick = () => { kind = b.dataset.kind; custom = null; el.querySelectorAll("[data-kind]").forEach((x) => x.classList.toggle("on", x === b)); draw(); }));
    draw();
  };

  /** First-order Sugeno on one real input: local linear models blended by the membership degrees. */
  W["sugeno-first"] = (el) => {
    const v = FZ.scoutLibrary().vitesse_max_kmh;
    const models = { lente: [1.5, -37.5], moyenne: [10, -290], rapide: [5, -100] }; // z = p·x + q (illustrative)
    let x = 33.4;
    const draw = () => {
      const deg = v.fuzzify(x);
      const den = v.terms.reduce((s, tm) => s + deg[tm.label], 0);
      const zf = (tm, xx) => models[tm.label][0] * xx + models[tm.label][1];
      const blend = (xx) => { const d = v.fuzzify(xx); let n = 0, w = 0; v.terms.forEach((tm) => { n += d[tm.label] * zf(tm, xx); w += d[tm.label]; }); return w ? n / w : null; };
      const W2 = 760, H2 = 340, pl = 44, pr = 14, pt = 16, [lo, hi] = v.universe;
      const zBot = 236, mTop = 262, mBot = 312;
      const X = (xx) => pl + ((xx - lo) / (hi - lo)) * (W2 - pl - pr), Y = (z) => pt + (1 - z / 100) * (zBot - pt);
      const Ym = (m) => mBot - m * (mBot - mTop);
      const anchor = { lente: 27.5, moyenne: 31.8, rapide: 36.8 };
      let s = `<svg class="sweep sug1" viewBox="0 0 ${W2} ${H2}" dir="ltr"><defs><clipPath id="sgclip"><rect x="${pl}" y="${pt}" width="${W2 - pl - pr}" height="${zBot - pt}"/></clipPath></defs>`;
      for (const z of [0, 25, 50, 75, 100]) s += `<line class="grid" x1="${pl}" x2="${W2 - pr}" y1="${Y(z)}" y2="${Y(z)}"/><text class="axis" x="${pl - 6}" y="${Y(z) + 3}" text-anchor="end">${z}</text>`;
      s += `<text class="axis" x="${pl}" y="${pt - 4}">z</text><line class="grid" x1="${pl}" x2="${W2 - pr}" y1="${mBot}" y2="${mBot}"/><line class="grid" x1="${pl}" x2="${W2 - pr}" y1="${mTop}" y2="${mTop}" stroke-dasharray="3 3"/><text class="axis" x="${pl - 6}" y="${mTop + 3}" text-anchor="end">1</text><text class="axis" x="${pl - 6}" y="${mBot + 3}" text-anchor="end">0</text><text class="axis" x="${pl}" y="${mTop - 5}">μ(x)</text>`;
      for (let xx = 26; xx <= 38; xx += 2) s += `<text class="axis" x="${X(xx)}" y="${H2 - 12}" text-anchor="middle">${xx}</text>`;
      s += `<text class="axis" x="${W2 - pr}" y="${H2 - 1}" text-anchor="end">vitesse_max_kmh (km/h)</text>`;
      v.terms.forEach((tm, k) => {
        const pts = FZ.grid(lo, hi, 121).map((xx, i) => `${i ? "L" : "M"}${X(xx).toFixed(1)},${Ym(tm.mu(xx)).toFixed(1)}`).join(" ");
        s += `<path class="mf-under t${k % 6}" d="${pts}"/><text class="lm-l t${k % 6}" x="${X(anchor[tm.label])}" y="${mTop - 5}" text-anchor="middle">${esc(tm.label)} ${fmt(deg[tm.label], 2)}</text>`;
        const ax = anchor[tm.label], az = Math.max(4, Math.min(96, zf(tm, ax)));
        s += `<path class="lm t${k % 6}" style="--k:${k}" clip-path="url(#sgclip)" d="M${X(lo)},${Y(zf(tm, lo))} L${X(hi)},${Y(zf(tm, hi))}" pathLength="1"/><text class="lm-l t${k % 6}" x="${X(ax)}" y="${Y(az) - 8}" text-anchor="middle">z = ${models[tm.label][0]}x ${models[tm.label][1] < 0 ? "−" : "+"} ${Math.abs(models[tm.label][1])}</text>`;
      });
      const curve = FZ.grid(lo, hi, 241).map((xx) => [xx, blend(xx)]).filter((p) => p[1] !== null);
      s += `<path class="blend" clip-path="url(#sgclip)" d="${curve.map(([xx, z], i) => `${i ? "L" : "M"}${X(xx).toFixed(1)},${Y(z).toFixed(1)}`).join(" ")}" pathLength="1"/>`;
      const zx = blend(x);
      s += `<line class="marker" x1="${X(x)}" x2="${X(x)}" y1="${pt}" y2="${mBot}"/>${zx === null ? "" : `<circle class="sw-dot" cx="${X(x)}" cy="${Y(zx)}" r="6"/>`}</svg>`;
      el.querySelector(".s1-svg").innerHTML = s;
      const act = v.terms.filter((tm) => deg[tm.label] > 0);
      el.querySelector(".s1-math").innerHTML = `<div class="mathbox"><div class="frac" dir="ltr"><span class="lhs">z(x) = </span><span class="fr"><span class="num">Σ μ<sub>i</sub>(x) · (p<sub>i</sub> x + q<sub>i</sub>)</span><span class="den">Σ μ<sub>i</sub>(x)</span></span><span class="lhs"> = </span><span class="fr"><span class="num">${act.map((tm) => `${fmt(deg[tm.label], 2)} × ${fmt(zf(tm, x), 1)}`).join(" + ")}</span><span class="den">${act.map((tm) => fmt(deg[tm.label], 2)).join(" + ")}</span></span><span class="lhs"> = <b>${zx === null ? "—" : fmt(zx, 2)}</b></span></div>
        <div class="sub" dir="ltr">x = ${fmt(x, 1)} km/h · ${v.terms.map((tm) => `μ<sub>${esc(tm.label)}</sub> = ${fmt(deg[tm.label], 2)}`).join(" · ")} · Σμ = ${fmt(den, 2)}</div></div>`;
      el.querySelector("output").textContent = fmt(x, 1);
    };
    el.innerHTML = `<div class="w-head"><h4>${T3("Takagi–Sugeno d'ordre 1 : des modèles linéaires locaux mélangés", "First-order Takagi–Sugeno: local linear models blended", "تاكاجي–سوجينو من الرتبة 1: نماذج خطية محلية ممزوجة")[window.FS.S.lang]}</h4><p class="muted">${T3("vraie variable <code>vitesse_max_kmh</code> ; coefficients p, q choisis pour l'illustration (le projet n'en a pas)", "real variable <code>vitesse_max_kmh</code>; coefficients p, q chosen for illustration (the project has none)", "المتغير الحقيقي <code>vitesse_max_kmh</code>؛ المعاملات p وq مختارة للتوضيح (لا يحتوي المشروع عليها)")[window.FS.S.lang]}</p></div>
      <label class="sl"><span>${t("w_speed")}</span><input type="range" dir="ltr" min="${v.universe[0]}" max="${v.universe[1]}" step="0.1" value="${x}"><output></output><small>km/h</small></label>
      <div class="s1-math"></div><div class="s1-svg"></div>
      <p class="small muted">${T3("Courbes fines en bas : degrés μ<sub>i</sub>(x). Droites colorées : z<sub>i</sub>(x) = p<sub>i</sub>x + q<sub>i</sub> de chaque règle. Courbe épaisse : leur moyenne pondérée par les degrés — elle suit chaque droite là où sa règle domine et passe en douceur de l'une à l'autre.", "Thin curves at the bottom: degrees μ<sub>i</sub>(x). Coloured lines: each rule's z<sub>i</sub>(x) = p<sub>i</sub>x + q<sub>i</sub>. Thick curve: their degree-weighted average — it follows each line where its rule dominates and moves smoothly from one to the next.", "المنحنيات الرفيعة في الأسفل: الدرجات μ<sub>i</sub>(x). الخطوط الملوّنة: z<sub>i</sub>(x) = p<sub>i</sub>x + q<sub>i</sub> لكل قاعدة. المنحنى السميك: متوسطها الموزون بالدرجات — يتبع كل خط حيث تهيمن قاعدته وينتقل بسلاسة من خط إلى آخر.")[window.FS.S.lang]}</p>`;
    el.querySelector("input").oninput = (e) => { x = +e.target.value; draw(); };
    draw();
  };

  window.FS_SCORES = { pieces, centroidOf, extremes, runs, STAGES };
})();
