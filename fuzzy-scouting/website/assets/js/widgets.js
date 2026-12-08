/* Interactive, animated widgets (theory + applications). Every computation goes through
 * window.FZ, the verified JS port of fuzzyengine, on the project's real knowledge bases. */
(function () {
  "use strict";
  const { esc, t, L, fmt, hlRule } = window.FS;
  const FZ = window.FZ;
  const W = (window.FS_WIDGETS = window.FS_WIDGETS || {});
  const KB = "src/fuzzyscout/knowledge/";
  const ex = (path, qual, label) => `<a href="#/explorer/${path}${qual ? "::" + qual : ""}"><code>${esc(label || qual || path.split("/").pop())}</code></a>`;

  // ------------------------------------------------------------------ chart helper
  const linspace = (lo, hi, n) => Array.from({ length: n }, (_, k) => lo + ((hi - lo) * k) / (n - 1));
  function samples(v, n = 260) {
    const [lo, hi] = v.universe;
    const pts = new Set(linspace(lo, hi, n));
    for (const term of v.terms) for (const p of term.params || []) {
      if (p >= lo && p <= hi) { pts.add(p); pts.add(Math.max(lo, p - 1e-9 * (hi - lo))); pts.add(Math.min(hi, p + 1e-9 * (hi - lo))); }
    }
    return [...pts].sort((a, b) => a - b);
  }
  function niceTicks(lo, hi, n = 5) {
    const span = hi - lo, raw = span / n, mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n + 0.5) || mag * 10;
    const out = [];
    for (let x = Math.ceil(lo / step) * step; x <= hi + 1e-9; x += step) out.push(+x.toFixed(10));
    return out;
  }
  const short = (x) => (Math.abs(x) >= 100 ? fmt(x, 0) : Math.abs(x) >= 10 ? fmt(x, 1) : fmt(x, 2));
  /**
   * Membership chart. o: {w,h,value,band:[a,b],fill,only:[labels],extra:[{mu,label,cls,dash}],
   *  clips:[{label,alpha,k}], agg:{xs,mus}, markers:[{x,label,cls}], legend, hover}
   */
  function chart(v, o = {}) {
    const w = o.w || 560, h = o.h || 200, p = { l: 34, r: 12, t: o.legend === false ? 10 : 22, b: 26 };
    const [lo, hi] = v.universe;
    const X = (x) => p.l + ((x - lo) / (hi - lo || 1)) * (w - p.l - p.r);
    const Y = (m) => p.t + (1 - m) * (h - p.t - p.b);
    const xs = samples(v);
    let s = `<svg class="mfc" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img" data-lo="${lo}" data-hi="${hi}" data-pl="${p.l}" data-pr="${p.r}" data-w="${w}">`;
    for (const m of [0, 0.5, 1]) s += `<line class="grid" x1="${p.l}" x2="${w - p.r}" y1="${Y(m)}" y2="${Y(m)}"/><text class="axis" x="${p.l - 6}" y="${Y(m) + 3}" text-anchor="end">${m}</text>`;
    for (const x of niceTicks(lo, hi)) s += `<text class="axis" x="${X(x)}" y="${h - 8}" text-anchor="middle">${short(x)}</text>`;
    if (o.band) {
      const [a, b] = o.band;
      s += `<rect class="band" x="${X(a)}" y="${p.t}" width="${Math.max(1.5, X(b) - X(a))}" height="${h - p.t - p.b}"/>`;
    }
    if (o.agg) {
      const pts = o.agg.xs.map((x, k) => `${X(x).toFixed(1)},${Y(o.agg.mus[k]).toFixed(1)}`);
      s += `<path class="agg" d="M${X(o.agg.xs[0])},${Y(0)} L${pts.join(" L")} L${X(o.agg.xs[o.agg.xs.length - 1])},${Y(0)} Z"/>`;
    }
    (o.clips || []).forEach((c) => {
      const term = v.term(c.label);
      const pts = xs.map((x) => `${X(x).toFixed(1)},${Y(c.product ? c.alpha * term.mu(x) : Math.min(c.alpha, term.mu(x))).toFixed(1)}`);
      s += `<path class="clip t${c.k % 6}" d="M${X(lo)},${Y(0)} L${pts.join(" L")} L${X(hi)},${Y(0)} Z"/>`;
    });
    v.terms.forEach((term, k) => {
      if (o.only && !o.only.includes(term.label)) return;
      const pts = xs.map((x) => `${X(x).toFixed(1)},${Y(term.mu(x)).toFixed(1)}`);
      if (o.fill) s += `<path class="area t${k % 6}" d="M${X(lo)},${Y(0)} L${pts.join(" L")} L${X(hi)},${Y(0)} Z"/>`;
      s += `<path class="curve t${k % 6}${o.faint ? " faint" : ""}" d="M${pts.join(" L")}" pathLength="1"/>`;
      if (o.legend !== false) {
        let best = xs[0], top = -1, run = [];
        for (const x of xs) { const m = term.mu(x); if (m > top + 1e-9) { top = m; run = [x]; } else if (Math.abs(m - top) < 1e-9) run.push(x); }
        best = (run[0] + run[run.length - 1]) / 2;
        s += `<text class="tl t${k % 6}" x="${Math.min(w - p.r - 4, Math.max(p.l + 4, X(best)))}" y="${p.t - 7}" text-anchor="middle">${esc(term.label)}</text>`;
      }
    });
    (o.extra || []).forEach((e) => {
      const pts = xs.map((x) => `${X(x).toFixed(1)},${Y(e.mu(x)).toFixed(1)}`);
      s += `<path class="curve ${e.cls || ""}" d="M${pts.join(" L")}" ${e.dash ? 'stroke-dasharray="5 4"' : ""}/>`;
    });
    if (o.value !== undefined && o.value !== null) {
      const x = Math.min(hi, Math.max(lo, o.value));
      s += `<line class="marker" x1="${X(x)}" x2="${X(x)}" y1="${p.t - 2}" y2="${h - p.b}"/>`;
      v.terms.forEach((term, k) => {
        if (o.only && !o.only.includes(term.label)) return;
        const m = term.mu(x);
        if (m > 0) s += `<circle class="dot t${k % 6}" cx="${X(x)}" cy="${Y(m)}" r="4.2"/>`;
      });
    }
    (o.markers || []).forEach((mk) => {
      s += `<line class="mk ${mk.cls || ""}" x1="${X(mk.x)}" x2="${X(mk.x)}" y1="${p.t - 4}" y2="${h - p.b}"/><text class="mk-l ${mk.cls || ""}" x="${X(mk.x) + 4}" y="${p.t + 8 + (mk.dy || 0)}">${esc(mk.label)}</text>`;
    });
    s += `<line class="hover-line" x1="0" x2="0" y1="${p.t}" y2="${h - p.b}" style="opacity:0"/></svg>`;
    return s;
  }
  /** Shows a vertical guide and μ values when hovering a chart. */
  function hoverable(svgHost, v, onX) {
    const svg = svgHost.querySelector("svg.mfc");
    if (!svg) return;
    const line = svg.querySelector(".hover-line");
    svg.addEventListener("pointermove", (e) => {
      const r = svg.getBoundingClientRect();
      const w = +svg.dataset.w, pl = +svg.dataset.pl, pr = +svg.dataset.pr;
      const px = ((e.clientX - r.left) / r.width) * w;
      const x = v.universe[0] + ((px - pl) / (w - pl - pr)) * (v.universe[1] - v.universe[0]);
      if (x < v.universe[0] || x > v.universe[1]) return;
      line.setAttribute("x1", px); line.setAttribute("x2", px); line.style.opacity = 1;
      if (onX) onX(x);
    });
    svg.addEventListener("pointerleave", () => { line.style.opacity = 0; if (onX) onX(null); });
  }
  function bars(v, degrees, { hand = false } = {}) {
    return `<div class="bars">${v.terms.map((term, k) => {
      const d = degrees[term.label] || 0;
      return `<div class="bar-row"><span class="bl t${k % 6}">${esc(term.label)}</span><span class="bt"><i class="t${k % 6}" style="width:${(d * 100).toFixed(1)}%"></i></span><span class="bv">${fmt(d, 2)}</span></div>`;
    }).join("")}${hand ? "" : ""}</div>`;
  }
  const slider = (name, v, value, label) => {
    const [lo, hi] = v.universe, step = (hi - lo) / 500;
    return `<label class="sl"><span>${label || `<code>${esc(name)}</code>`}</span><input type="range" dir="ltr" data-sl="${esc(name)}" min="${lo}" max="${hi}" step="${+step.toPrecision(2)}" value="${value}"><output>${short(value)}</output>${v.unit ? `<small>${esc(v.unit)}</small>` : ""}</label>`;
  };
  const varSelect = (vars, current, attr = "data-var") => `<select ${attr}>${vars.map((v) => `<option value="${esc(v.name)}" ${v.name === current ? "selected" : ""}>${esc(v.name)}${v.description ? " — " + esc(v.description) : ""}</option>`).join("")}</select>`;
  const lib = () => FZ.scoutLibrary();
  const libVars = () => Object.values(lib());

  // ------------------------------------------------------------------ 1. crisp vs fuzzy
  W["crisp-vs-fuzzy"] = (el) => {
    const v = lib().vitesse_max_kmh;
    const fast = v.term("rapide");
    const crispVar = { universe: v.universe, terms: [{ label: t("w_crisp") + " ≥ 34", params: [34], mu: (x) => (x >= 34 ? 1 : 0) }], term() {} };
    const fuzzyVar = { universe: v.universe, terms: [fast], term: (l) => (l === fast.label ? fast : null) };
    let x = 34.6;
    const draw = () => {
      const c = x >= 34 ? 1 : 0, f = fast.mu(x);
      const prev = Math.max(v.universe[0], x - 0.1);
      el.querySelector(".cmp").innerHTML = `
        <div class="pane"><h4>${t("w_classical")}</h4>${chart(crispVar, { value: x, h: 170 })}
          <p class="big ${c ? "ok" : "ko"}">Rapide(${fmt(x, 1)}) = ${c ? t("w_true") : t("w_false")}</p></div>
        <div class="pane"><h4>${t("w_fuzzy")}</h4>${chart(fuzzyVar, { value: x, h: 170 })}
          <p class="big">μ<sub>rapide</sub>(${fmt(x, 1)}) = <b>${fmt(f, 2)}</b></p></div>`;
      el.querySelector(".delta").innerHTML = '<span class="ci">⚖️</span><div>' + t("w_delta", {
        a: fmt(prev, 1), b: fmt(x, 1),
        c: fmt(Math.abs((x >= 34 ? 1 : 0) - (prev >= 34 ? 1 : 0)), 0),
        f: fmt(Math.abs(fast.mu(x) - fast.mu(prev)), 3),
      }) + "</div>";
      el.querySelector("output").textContent = fmt(x, 1);
    };
    el.innerHTML = `<div class="w-head"><h4>${t("w_crisp_title")}</h4><p class="muted">${ex("src/fuzzyscout/knowledge/variables.toml", "", "vitesse_max_kmh")} · ${t("w_drag")}</p></div>
      <label class="sl"><span>${t("w_speed")}</span><input type="range" dir="ltr" min="${v.universe[0]}" max="${v.universe[1]}" step="0.1" value="${x}"><output></output><small>km/h</small></label>
      <div class="cmp two"></div><div class="delta callout info"></div>`;
    el.querySelector("input").oninput = (e) => { x = +e.target.value; draw(); };
    draw();
  };

  // ------------------------------------------------------------------ 2. membership shapes
  W["membership-shapes"] = (el) => {
    const defs = [
      ["triangle", [2, 5, 8], "Triangular", "μ(x) = max(0, min((x−a)/(b−a), (c−x)/(c−b)))"],
      ["trapezoid", [1, 3, 7, 9], "Trapezoidal", "μ(x) = max(0, min((x−a)/(b−a), 1, (d−x)/(d−c)))"],
      ["ramp_up", [3, 7], "RampUp", "μ(x) = 0 si x ≤ a · 1 si x ≥ b · (x−a)/(b−a)"],
      ["ramp_down", [3, 7], "RampDown", "μ(x) = 1 si x ≤ a · 0 si x ≥ b · (b−x)/(b−a)"],
      ["gaussian", [5, 1.4], "Gaussian", "μ(x) = exp(−(x−m)² / (2σ²))"],
      ["singleton", [5], "Singleton", "μ(x) = 1 si x = v, 0 sinon"],
    ];
    const mp = "src/fuzzyengine/membership.py";
    el.innerHTML = `<div class="w-head"><h4>${t("w_shapes_title")}</h4><p class="muted">${ex(mp, "MEMBERSHIP_REGISTRY")} · ${t("w_hover")}</p></div>
      <div class="shape-grid">${defs.map(([kind, params, cls, formula], k) => {
        const v = { universe: [0, 10], terms: [{ label: kind, params, mu: FZ.mf(kind, params) }], term() {} };
        return `<div class="shape-card" style="--i:${k}" data-k="${k}"><div class="sc-head"><code>kind = "${kind}"</code><span class="muted">(${params.join(", ")})</span></div>${chart(v, { h: 130, w: 300, legend: false, fill: true })}
          <p class="formula" dir="ltr">${esc(formula)}</p><p class="sc-foot">${ex(mp, cls)} <span class="mu-read"></span></p></div>`;
      }).join("")}</div>`;
    el.querySelectorAll(".shape-card").forEach((card) => {
      const [kind, params] = defs[+card.dataset.k];
      const v = { universe: [0, 10], terms: [{ label: kind, params, mu: FZ.mf(kind, params) }] };
      hoverable(card, v, (x) => {
        card.querySelector(".mu-read").textContent = x === null ? "" : `μ(${fmt(x, 2)}) = ${fmt(v.terms[0].mu(x), 3)}`;
      });
    });
  };

  // ------------------------------------------------------------------ 3. linguistic variable
  W["linguistic-variable"] = (el) => {
    let name = "age", x = 24;
    const draw = () => {
      const v = lib()[name];
      const deg = v.fuzzify(x);
      el.querySelector(".lv-chart").innerHTML = chart(v, { value: x, fill: true });
      el.querySelector(".lv-bars").innerHTML = bars(v, deg);
      el.querySelector(".lv-delta").innerHTML = v.terms.map((tm) => `<code>δ(${esc(name)} EST ${esc(tm.label)}) = ${fmt(deg[tm.label], 2)}</code>`).join(" ");
      el.querySelector(".lv-meta").innerHTML = `${t("w_universe")} <code>[${v.universe.join(", ")}]</code> ${esc(v.unit)} · ${v.terms.map((tm) => `<code>${esc(tm.label)} = ${tm.kind}(${tm.params.join(", ")})</code>`).join(" ")}`;
      hoverable(el.querySelector(".lv-chart"), v);
    };
    const setup = () => {
      const v = lib()[name];
      el.querySelector(".lv-slider").innerHTML = slider(name, v, x);
      el.querySelector(".lv-slider input").oninput = (e) => { x = +e.target.value; e.target.nextElementSibling.textContent = short(x); draw(); };
      draw();
    };
    el.innerHTML = `<div class="w-head"><h4>${t("w_lv_title")}</h4><p class="muted">${ex(KB + "variables.toml")} · ${ex("src/fuzzyengine/variables.py", "LinguisticVariable")} · ${ex("src/fuzzyengine/fuzzification.py", "Fuzzifier")}</p></div>
      <div class="row">${varSelect(libVars(), name)}</div><p class="lv-meta muted small"></p><div class="lv-slider"></div>
      <div class="two"><div class="lv-chart"></div><div><div class="lv-bars"></div><p class="lv-delta small"></p></div></div>`;
    el.querySelector("select").onchange = (e) => {
      name = e.target.value; const v = lib()[name];
      x = +((v.universe[0] + v.universe[1]) / 2).toPrecision(3); setup();
    };
    setup();
  };

  // ------------------------------------------------------------------ 4. observations
  W["observations"] = (el) => {
    const names = ["temps_30m_s", "vitesse_max_kmh", "sprints_p90", "temps_reaction_s", "tacles_reussis_pct", "fautes_p90"];
    let name = "temps_30m_s", mode = "interval", value = 4.15, a = 4.05, b = 4.35, cat = "court";
    const modes = ["precise", "interval", "category"];
    const draw = () => {
      const v = lib()[name];
      let deg, band = null, val = null, obsText = "";
      if (mode === "precise") { deg = v.fuzzify(value); val = value; obsText = short(value); }
      else if (mode === "interval") {
        const lo = Math.min(a, b), hi = Math.max(a, b);
        deg = FZ.fuzzifyObservation(v, { interval: [lo, hi] }, []); band = [lo, hi]; obsText = `${short(lo)}..${short(hi)}`;
      } else { deg = FZ.fuzzifyObservation(v, { category: cat }, []); obsText = cat; }
      el.querySelector(".ob-chart").innerHTML = chart(v, { value: val, band, fill: mode === "category" ? false : true, only: mode === "category" ? null : null });
      el.querySelector(".ob-bars").innerHTML = bars(v, deg);
      el.querySelector(".ob-syntax").innerHTML = `${t("w_cli_syntax")} <code dir="ltr">--obs ${esc(name)}=${esc(obsText)}</code> · ${t("w_csv_cell")} <code dir="ltr">${esc(obsText)}</code>`;
      el.querySelector(".ob-formula").innerHTML = mode === "interval" ? `<code dir="ltr">Π(T) = sup { μ_T(x) : x ∈ [${short(Math.min(a, b))} ; ${short(Math.max(a, b))}] }</code>` : mode === "precise" ? `<code dir="ltr">μ_T(${short(value)})</code>` : `<code dir="ltr">μ(${esc(cat)}) = 1, ${t("w_others")} = 0</code>`;
    };
    const controls = () => {
      const v = lib()[name];
      const c = el.querySelector(".ob-ctrl");
      if (mode === "precise") c.innerHTML = slider("value", v, value, t("w_value"));
      else if (mode === "interval") c.innerHTML = slider("a", v, a, t("w_lower")) + slider("b", v, b, t("w_upper"));
      else c.innerHTML = `<div class="chips">${v.terms.map((tm, k) => `<button type="button" class="chip t${k % 6} ${tm.label === cat ? "on" : ""}" data-cat="${esc(tm.label)}">${esc(tm.label)}</button>`).join("")}</div>`;
      c.querySelectorAll("input").forEach((inp) => (inp.oninput = () => {
        const val = +inp.value; inp.nextElementSibling.textContent = short(val);
        if (inp.dataset.sl === "value") value = val; else if (inp.dataset.sl === "a") a = val; else b = val;
        draw();
      }));
      c.querySelectorAll("[data-cat]").forEach((btn) => (btn.onclick = () => { cat = btn.dataset.cat; controls(); }));
      draw();
    };
    el.innerHTML = `<div class="w-head"><h4>${t("w_obs_title")}</h4><p class="muted">${ex("src/fuzzyengine/observations.py")} · ${ex("src/fuzzyengine/fuzzification.py", "_possibility")}</p></div>
      <div class="row">${varSelect(names.map((n) => lib()[n]), name)}<div class="seg">${modes.map((m) => `<button type="button" data-mode="${m}" class="${m === mode ? "on" : ""}">${t("w_" + m)}</button>`).join("")}</div></div>
      <div class="ob-ctrl"></div><div class="two"><div class="ob-chart"></div><div><div class="ob-bars"></div><p class="ob-formula small"></p><p class="ob-syntax small muted"></p></div></div>`;
    el.querySelector("select").onchange = (e) => {
      name = e.target.value; const v = lib()[name];
      const span = v.universe[1] - v.universe[0];
      value = +(v.universe[0] + span * 0.45).toPrecision(3); a = +(v.universe[0] + span * 0.3).toPrecision(3); b = +(v.universe[0] + span * 0.5).toPrecision(3);
      cat = v.terms[0].label; controls();
    };
    el.querySelectorAll("[data-mode]").forEach((btn) => (btn.onclick = () => {
      mode = btn.dataset.mode; el.querySelectorAll("[data-mode]").forEach((x) => x.classList.toggle("on", x === btn)); controls();
    }));
    controls();
  };

  // ------------------------------------------------------------------ 5. operators
  W["operators"] = (el) => {
    let a = 0.6, b = 0.3;
    const fams = [["zadeh", "Zadeh", "min(a, b)", "max(a, b)"], ["probabilistic", t("w_probabilistic"), "a · b", "a + b − a·b"], ["lukasiewicz", "Łukasiewicz", "max(0, a + b − 1)", "min(1, a + b)"]];
    const cell = (x) => `<span class="cv"><i style="width:${(x * 100).toFixed(0)}%"></i><b>${fmt(x, 2)}</b></span>`;
    const heat = (fam) => {
      const op = FZ.FAMILIES[fam].and, n = 16, size = 120;
      let s = `<svg viewBox="0 0 ${size} ${size}" class="heat">`;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = (i + 0.5) / n, y = (j + 0.5) / n, val = op(x, y);
        s += `<rect x="${(i * size) / n}" y="${size - ((j + 1) * size) / n}" width="${size / n + 0.3}" height="${size / n + 0.3}" style="fill-opacity:${(0.08 + val * 0.92).toFixed(2)}"/>`;
      }
      return s + `<circle class="hd" cx="${a * size}" cy="${size - b * size}" r="4"/></svg>`;
    };
    const draw = () => {
      el.querySelector("tbody").innerHTML = fams.map(([k, label, and, or]) => {
        const F = FZ.FAMILIES[k];
        return `<tr><th>${esc(label)}<br><small dir="ltr">${esc(and)} · ${esc(or)}</small></th><td>${cell(F.and(a, b))}</td><td>${cell(F.or(a, b))}</td><td>${cell(F.not(a))}</td><td>${cell(F.or(a, F.not(a)))}</td><td>${cell(F.not(F.and(a, F.not(a))))}</td></tr>`;
      }).join("");
      el.querySelector(".heats").innerHTML = fams.map(([k, label]) => `<figure>${heat(k)}<figcaption>${esc(label)} : a ∧ b</figcaption></figure>`).join("");
      el.querySelectorAll("output")[0].textContent = fmt(a, 2); el.querySelectorAll("output")[1].textContent = fmt(b, 2);
    };
    el.innerHTML = `<div class="w-head"><h4>${t("w_ops_title")}</h4><p class="muted">${ex("src/fuzzyengine/operators.py", "OPERATOR_FAMILIES")} · ${t("w_drag")}</p></div>
      <label class="sl"><span><code>a</code></span><input type="range" dir="ltr" min="0" max="1" step="0.01" value="${a}" data-x="a"><output></output></label>
      <label class="sl"><span><code>b</code></span><input type="range" dir="ltr" min="0" max="1" step="0.01" value="${b}" data-x="b"><output></output></label>
      <div class="seg small-btns"><button type="button" data-set="0,0">a=0 b=0</button><button type="button" data-set="0,1">a=0 b=1</button><button type="button" data-set="1,0">a=1 b=0</button><button type="button" data-set="1,1">a=1 b=1</button><button type="button" data-set="0.5,0.5">a=b=0.5</button></div>
      <div class="table-wrap"><table class="ops"><thead><tr><th>${t("w_family")}</th><th dir="ltr">a ∧ b</th><th dir="ltr">a ∨ b</th><th dir="ltr">¬a</th><th dir="ltr">a ∨ ¬a <small>(${t("w_excluded_middle")})</small></th><th dir="ltr">¬(a ∧ ¬a) <small>(${t("w_non_contradiction")})</small></th></tr></thead><tbody></tbody></table></div>
      <div class="heats"></div><p class="small muted">${t("w_ops_note")}</p>`;
    el.querySelectorAll("input").forEach((inp) => (inp.oninput = () => { if (inp.dataset.x === "a") a = +inp.value; else b = +inp.value; draw(); }));
    el.querySelectorAll("[data-set]").forEach((btn) => (btn.onclick = () => {
      [a, b] = btn.dataset.set.split(",").map(Number);
      el.querySelector('[data-x="a"]').value = a; el.querySelector('[data-x="b"]').value = b; draw();
    }));
    draw();
  };

  // ------------------------------------------------------------------ 6. modifiers
  W["modifiers"] = (el) => {
    let name = "vitesse_max_kmh", term = "rapide", x = 34.8;
    const draw = () => {
      const v = lib()[name], tm = v.term(term);
      const vv = { universe: v.universe, terms: [tm], term: () => tm };
      const extra = [
        { mu: (z) => FZ.MODIFIERS.very(tm.mu(z)), cls: "mod1" },
        { mu: (z) => FZ.MODIFIERS.somewhat(tm.mu(z)), cls: "mod2", dash: true },
        { mu: (z) => FZ.MODIFIERS.extremely(tm.mu(z)), cls: "mod3" },
      ];
      el.querySelector(".md-chart").innerHTML = chart(vv, { value: x, extra, legend: true });
      const d = tm.mu(x);
      el.querySelector(".md-vals").innerHTML = `<table class="mini"><tbody>
        <tr><td><span class="sw base"></span><code>${esc(name)} EST ${esc(term)}</code></td><td dir="ltr">μ</td><td>${fmt(d, 3)}</td></tr>
        <tr><td><span class="sw mod1"></span><code>EST très ${esc(term)}</code> · <em>very</em></td><td dir="ltr">μ²</td><td>${fmt(FZ.MODIFIERS.very(d), 3)}</td></tr>
        <tr><td><span class="sw mod2"></span><code>EST assez ${esc(term)}</code> · <em>somewhat</em></td><td dir="ltr">√μ</td><td>${fmt(FZ.MODIFIERS.somewhat(d), 3)}</td></tr>
        <tr><td><span class="sw mod3"></span><code>EST extrêmement ${esc(term)}</code> · <em>extremely</em></td><td dir="ltr">μ³</td><td>${fmt(FZ.MODIFIERS.extremely(d), 3)}</td></tr></tbody></table>`;
    };
    const setup = () => {
      const v = lib()[name];
      el.querySelector(".md-term").innerHTML = v.terms.map((tm, k) => `<button type="button" class="chip t${k % 6} ${tm.label === term ? "on" : ""}" data-term="${esc(tm.label)}">${esc(tm.label)}</button>`).join("");
      el.querySelectorAll("[data-term]").forEach((b) => (b.onclick = () => { term = b.dataset.term; setup(); }));
      el.querySelector(".md-slider").innerHTML = slider(name, v, x);
      el.querySelector(".md-slider input").oninput = (e) => { x = +e.target.value; e.target.nextElementSibling.textContent = short(x); draw(); };
      draw();
    };
    el.innerHTML = `<div class="w-head"><h4>${t("w_mod_title")}</h4><p class="muted">${ex("src/fuzzyengine/modifiers.py", "MODIFIERS")}</p></div>
      <div class="row">${varSelect(libVars(), name)}<div class="chips md-term"></div></div><div class="md-slider"></div>
      <div class="two"><div class="md-chart"></div><div class="md-vals"></div></div>`;
    el.querySelector("select").onchange = (e) => {
      name = e.target.value; const v = lib()[name];
      term = v.terms[v.terms.length - 1].label; x = (v.universe[0] + v.universe[1]) / 2; setup();
    };
    setup();
  };

  // ------------------------------------------------------------------ 7. Mamdani step by step (real irrigation system)
  function ruleList(acts, { limit = 99, onlyFired = false } = {}) {
    const list = acts.slice().sort((x, y) => y.strength - x.strength).filter((a) => !onlyFired || a.strength > 0).slice(0, limit);
    return `<ol class="rules">${list.map((a) => `<li class="${a.strength > 0 ? "fired" : "idle"}"><span class="rid">${esc(a.rule.id)}</span><span class="rtext" dir="ltr">${hlRule(a.rule.text)}</span>
      <span class="ralpha"><i style="width:${(a.strength * 100).toFixed(1)}%"></i><b>α = ${fmt(a.strength, 2)}</b>${a.rule.weight !== 1 ? `<small> (w=${a.rule.weight})</small>` : ""}</span></li>`).join("")}</ol>`;
  }
  W["mamdani"] = (el) => {
    const sys = FZ.irrigationSystem();
    const out = sys.outputs[0];
    const vals = {};
    const defaults = { humidite_sol: 24, temperature: 31, humidite_air: 35, pluie_prevue_mm: 2 };
    sys.inputs.forEach((v) => (vals[v.name] = defaults[v.name] ?? (v.universe[0] + v.universe[1]) / 2));
    let step = 0, timer = null;
    const STEPS = ["w_fuzzify", "w_activate", "w_implication", "w_aggregate", "w_defuzzify"];
    const draw = () => {
      const r = sys.evaluate(vals);
      const fired = r.activations.filter((a) => a.strength > 0);
      el.querySelector(".mm-inputs").innerHTML = sys.inputs.map((v) => `<div class="mm-in"><div class="mm-in-h"><code>${esc(v.name)}</code> = <b>${short(vals[v.name])}</b> ${esc(v.unit)}</div>${chart(v, { value: vals[v.name], h: 120, w: 300 })}<div class="chips">${v.terms.map((tm, k) => `<span class="chip t${k % 6} ${r.degrees[v.name][tm.label] > 0 ? "on" : ""}">${esc(tm.label)} ${fmt(r.degrees[v.name][tm.label], 2)}</span>`).join("")}</div></div>`).join("");
      el.querySelector(".mm-rules").innerHTML = ruleList(r.activations);
      const clips = [];
      fired.forEach((a) => a.rule.consequents.forEach((c) => {
        if (c.variable === out.name) clips.push({ label: c.term, alpha: a.strength, k: out.terms.findIndex((tm) => tm.label === c.term) });
      }));
      const value = r.outputs[out.name];
      el.querySelector(".mm-clip").innerHTML = chart(out, { clips, faint: true, h: 190 });
      el.querySelector(".mm-agg").innerHTML = chart(out, { agg: r.distributions[out.name], faint: true, w: 980, h: 230 });
      el.querySelector(".mm-defuzz").innerHTML = chart(out, { agg: r.distributions[out.name], faint: true, w: 980, h: 230, markers: [{ x: value, label: `${t("w_centroid")} = ${fmt(value, 1)}`, cls: "c1" }] });
      el.querySelector(".mm-result").innerHTML = `<code>${esc(out.name)}</code> = <b>${fmt(value, 1)}</b> ${esc(out.unit)} → « ${esc(r.labels[out.name])} » · ${t("w_rules_fired", { n: fired.length, total: r.activations.length })}${r.warnings.length ? `<br><span class="warn">${esc(r.warnings.join(" · "))}</span>` : ""}`;
      el.querySelector(".mm-conc").innerHTML = bars(out, r.conclusions[out.name]);
    };
    const setStep = (k) => {
      step = Math.max(0, Math.min(STEPS.length - 1, k));
      el.querySelectorAll(".mm-step").forEach((s) => s.classList.toggle("shown", +s.dataset.step <= step));
      el.querySelectorAll(".stepper button[data-go]").forEach((b) => b.classList.toggle("on", +b.dataset.go === step));
      const cur = el.querySelector(`.mm-step[data-step="${step}"]`);
      if (cur && timer) cur.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    const play = () => {
      if (timer) { clearInterval(timer); timer = null; el.querySelector(".play").textContent = "▶ " + t("w_play"); return; }
      setStep(0); el.querySelector(".play").textContent = "⏸ " + t("w_pause");
      timer = setInterval(() => { if (step >= STEPS.length - 1) { clearInterval(timer); timer = null; el.querySelector(".play").textContent = "▶ " + t("w_play"); } else setStep(step + 1); }, 1700);
    };
    el.innerHTML = `<div class="w-head"><h4>${t("w_mamdani_title")}</h4><p class="muted">${ex("src/fuzzyirrigation/knowledge/irrigation.toml")} · ${ex("src/fuzzyengine/inference.py", "MamdaniInference")} · ${ex("src/fuzzyengine/defuzzification.py", "Centroid")}</p></div>
      <div class="sliders4">${sys.inputs.map((v) => slider(v.name, v, vals[v.name])).join("")}</div>
      <div class="stepper"><button type="button" class="play">▶ ${t("w_play")}</button>${STEPS.map((s, k) => `<button type="button" data-go="${k}"><span>${k + 1}</span>${t(s)}</button>`).join("")}</div>
      <div class="mm-step" data-step="0"><h5>1 · ${t("w_fuzzify")} <small>${t("w_fuzzify_d")}</small></h5><div class="mm-inputs"></div></div>
      <div class="mm-step" data-step="1"><h5>2 · ${t("w_activate")} <small dir="ltr">α = w × v(antecedent)</small></h5><div class="mm-rules"></div></div>
      <div class="mm-step" data-step="2"><h5>3 · ${t("w_implication")} <small dir="ltr">μ'(y) = min(α, μ_term(y))</small></h5><div class="two"><div class="mm-clip"></div><div class="mm-conc"></div></div></div>
      <div class="mm-step" data-step="3"><h5>4 · ${t("w_aggregate")} <small dir="ltr">μ_out(y) = max_r μ'_r(y)</small></h5><div class="mm-agg"></div></div>
      <div class="mm-step" data-step="4"><h5>5 · ${t("w_defuzzify")} <small dir="ltr">y* = Σ y·μ(y) / Σ μ(y)</small></h5><div class="mm-defuzz"></div><p class="mm-result big"></p></div>`;
    el.querySelectorAll("input[data-sl]").forEach((inp) => (inp.oninput = () => { vals[inp.dataset.sl] = +inp.value; inp.nextElementSibling.textContent = short(+inp.value); draw(); }));
    el.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => setStep(+b.dataset.go)));
    el.querySelector(".play").onclick = play;
    draw(); setStep(4);
  };

  // ------------------------------------------------------------------ 8. defuzzifiers
  W["defuzzifiers"] = (el) => {
    const v = lib().aptitude;
    const alphas = { faible: 0, moyenne: 0.25, bonne: 0.7, excellente: 0.35 };
    const draw = () => {
      const xs = FZ.grid(v.universe[0], v.universe[1], 501);
      const mus = xs.map((x) => Math.max(...v.terms.map((tm) => Math.min(alphas[tm.label], tm.mu(x)))));
      const c = FZ.DEFUZZ.centroid(xs, mus), bi = FZ.DEFUZZ.bisector(xs, mus), mo = FZ.DEFUZZ.mom(xs, mus);
      const markers = [];
      if (c !== null) markers.push({ x: c, label: `${t("w_centroid")} ${fmt(c, 1)}`, cls: "c1" });
      if (bi !== null) markers.push({ x: bi, label: `${t("w_bisector")} ${fmt(bi, 1)}`, cls: "c2", dy: 14 });
      if (mo !== null) markers.push({ x: mo, label: `${t("w_mom")} ${fmt(mo, 1)}`, cls: "c3", dy: 28 });
      el.querySelector(".df-chart").innerHTML = chart(v, { agg: { xs, mus }, faint: true, markers, w: 980, h: 250 });
      el.querySelector(".df-note").innerHTML = c === null ? `<span class="warn">${t("w_empty_output")}</span>` : `${t("w_label_of")} « ${esc(Object.entries(v.fuzzify(c)).sort((a, b) => b[1] - a[1])[0][0])} »`;
    };
    el.innerHTML = `<div class="w-head"><h4>${t("w_defuzz_title")}</h4><p class="muted">${ex("src/fuzzyengine/defuzzification.py", "DEFUZZIFIERS")} · <code>aptitude</code> · 501 ${t("w_points")}</p></div>
      <div class="sliders4">${v.terms.map((tm, k) => `<label class="sl"><span class="t${k % 6}c">α(<code>${esc(tm.label)}</code>)</span><input type="range" dir="ltr" min="0" max="1" step="0.01" value="${alphas[tm.label]}" data-t="${esc(tm.label)}"><output>${alphas[tm.label]}</output></label>`).join("")}</div>
      <div class="df-chart"></div><p class="df-note small"></p>`;
    el.querySelectorAll("input").forEach((inp) => (inp.oninput = () => { alphas[inp.dataset.t] = +inp.value; inp.nextElementSibling.textContent = fmt(+inp.value, 2); draw(); }));
    draw();
  };

  // ------------------------------------------------------------------ pipelines (position = crisp, commande = fuzzy)
  function eligiblePlayers(code) {
    const need = FZ.positionPipeline(code).requiredInputs();
    return FZ.players().filter((p) => need.every((n) => p[n] !== "" && p[n] !== undefined));
  }
  function playerValues(p, need) { const o = {}; need.forEach((n) => (o[n] = Number(p[n]))); return o; }
  const gauge = (value, max, label) => {
    const pct = Math.max(0, Math.min(1, value / max));
    const r = 52, c = Math.PI * r;
    return `<svg class="gauge" viewBox="0 0 130 78"><path class="g-bg" d="M13,70 A${r},${r} 0 0 1 117,70"/><path class="g-fg" d="M13,70 A${r},${r} 0 0 1 117,70" style="stroke-dasharray:${(pct * c).toFixed(1)} ${c.toFixed(1)}"/><text x="65" y="58" text-anchor="middle" class="g-v">${fmt(value, 1)}</text><text x="65" y="74" text-anchor="middle" class="g-l">${esc(label)}</text></svg>`;
  };
  function stageCard(r, k, chaining) {
    const outName = Object.keys(r.outputs)[0];
    const outVar = r.system.outputs[0];
    const ins = r.system.inputs.map((v) => {
      const obs = r.inputs[v.name];
      const shown = typeof obs === "number" ? short(obs) : obs.interval ? `${obs.interval.join("..")}` : obs.category ? obs.category : "≈ " + Object.entries(obs.degrees).filter(([, d]) => d > 0).map(([tl, d]) => `${tl}:${fmt(d, 2)}`).join(" ");
      return `<li><code>${esc(v.name)}</code><span>${esc(shown)}</span></li>`;
    }).join("");
    const fired = r.activations.filter((a) => a.strength > 0).length;
    return `<div class="stage" style="--i:${k}"><h5>${esc(r.system.name)}</h5><ul class="kv">${ins}</ul>
      <div class="stage-out"><span>${esc(outName)}</span><b>${fmt(r.outputs[outName], 1)}</b><em>${esc(r.labels[outName])}</em></div>
      ${chaining === "fuzzy" ? bars(outVar, r.conclusions[outName]) : `<span class="meter"><i style="width:${(r.outputs[outName] / outVar.universe[1]) * 100}%"></i></span>`}
      <p class="small muted">${t("w_rules_fired", { n: fired, total: r.activations.length })}</p></div>`;
  }
  function stagesFlow(res, chaining) {
    const n = res.results.length;
    const firsts = res.results.slice(0, n - 1).map((r, k) => stageCard(r, k, chaining)).join("");
    return `<div class="flow"><div class="flow-col">${firsts}</div><div class="flow-arrows"><span>${chaining === "fuzzy" ? t("w_handover_fuzzy") : t("w_handover_crisp")}</span><i></i></div><div class="flow-col final">${stageCard(res.results[n - 1], n - 1, chaining)}</div></div>`;
  }
  W["pipeline"] = (el) => {
    let tab = "crisp", code = "attaquant", pid = "P036", oid = null;
    const draw = () => {
      const body = el.querySelector(".pl-body");
      if (tab === "crisp") {
        const players = eligiblePlayers(code);
        if (!players.find((p) => p.id === pid)) pid = players[0] && players[0].id;
        const pl = FZ.positionPipeline(code);
        const p = players.find((x) => x.id === pid);
        const res = pl.evaluate(playerValues(p, pl.requiredInputs()));
        body.innerHTML = `<div class="row"><select data-pos>${FZ.positions().map((x) => `<option value="${x.code}" ${x.code === code ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</select>
          <select data-player>${players.map((x) => `<option value="${x.id}" ${x.id === pid ? "selected" : ""}>${esc(x.id)} · ${esc(x.nom)} (${esc(x.poste)})</option>`).join("")}</select></div>
          ${stagesFlow(res, "crisp")}<div class="pl-final">${gauge(res.outputs.aptitude, 100, res.labels.aptitude)}<p>${t("w_crisp_note")}</p></div>`;
        body.querySelector("[data-pos]").onchange = (e) => { code = e.target.value; draw(); };
        body.querySelector("[data-player]").onchange = (e) => { pid = e.target.value; draw(); };
      } else {
        const rows = FZ.observations();
        oid = oid || rows[1].id;
        const row = rows.find((x) => x.id === oid);
        const pl = FZ.commandPipeline();
        const vals = {}; pl.requiredInputs().forEach((n) => (vals[n] = FZ.parseObservation(row[n])));
        const res = pl.evaluate(vals);
        const lvl = Math.min(6, Math.max(1, Math.floor(res.outputs.niveau + 0.5)));
        body.innerHTML = `<div class="row"><select data-obs>${rows.map((x) => `<option value="${x.id}" ${x.id === oid ? "selected" : ""}>${esc(x.id)} · ${esc(x.nom)}</option>`).join("")}</select></div>
          ${stagesFlow(res, "fuzzy")}<div class="pl-final"><div class="levels">${[1, 2, 3, 4, 5, 6].map((k) => `<span class="${k === lvl ? "on" : k < lvl ? "below" : ""}">${k}</span>`).join("")}</div><p>${t("w_level_is", { v: fmt(res.outputs.niveau, 2), l: lvl })} · ${t("w_fuzzy_note")}</p></div>`;
        body.querySelector("[data-obs]").onchange = (e) => { oid = e.target.value; draw(); };
      }
    };
    el.innerHTML = `<div class="w-head"><h4>${t("w_pipeline_title")}</h4><p class="muted">${ex("src/fuzzyengine/pipeline.py", "FuzzyPipeline")} · ${ex("src/fuzzyengine/pipeline.py", "CHAININGS")}</p></div>
      <div class="seg"><button type="button" data-tab="crisp" class="on">${t("w_crisp_chain")}</button><button type="button" data-tab="fuzzy">${t("w_fuzzy_chain")}</button></div><div class="pl-body"></div>`;
    el.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; el.querySelectorAll("[data-tab]").forEach((x) => x.classList.toggle("on", x === b)); draw(); }));
    draw();
  };

  // ------------------------------------------------------------------ scouting flow (apps)
  W["scouting-flow"] = (el) => {
    let code = "attaquant", pid = "P036";
    const draw = () => {
      const players = eligiblePlayers(code);
      if (!players.find((p) => p.id === pid)) pid = players[0].id;
      const p = players.find((x) => x.id === pid);
      const pl = FZ.positionPipeline(code);
      const need = pl.requiredInputs();
      const res = pl.evaluate(playerValues(p, need));
      const acts = res.results.flatMap((r) => r.activations.map((a) => ({ ...a, stage: r.system.name }))).filter((a) => a.strength > 0).sort((x, y) => y.strength - x.strength).slice(0, 6);
      const missing = FZ.players().filter((x) => !players.includes(x)).length;
      el.querySelector(".sf-body").innerHTML = `
        <div class="sf-grid">
          <div class="sf-card"><h5>👤 ${esc(p.nom)} <small>[${esc(p.id)}]</small></h5><p class="small muted">${esc(p.club)} · ${esc(p.nationalite)} · ${esc(p.poste)} · ${esc(p.age)} ${t("w_years")} · ${esc(p.valeur_marche_meur)} M€</p>
            <ul class="kv">${need.map((n) => `<li><code>${esc(n)}</code><span>${esc(p[n])}</span></li>`).join("")}</ul></div>
          <div class="sf-card">${stagesFlow(res, "crisp")}</div>
          <div class="sf-card center">${gauge(res.outputs.aptitude, 100, res.labels.aptitude)}
            <p class="small">${["technique", "physique", "profil"].map((k) => `${k} <b>${fmt(res.outputs[k], 1)}</b>`).join(" · ")}</p></div>
        </div>
        <h5>${t("w_why")}</h5>${ruleListStage(acts)}
        <p class="small muted">${t("w_skipped_note", { n: missing, total: FZ.players().length })}</p>`;
    };
    const ruleListStage = (acts) => `<ol class="rules">${acts.map((a) => `<li class="fired"><span class="rid">${esc(a.rule.id)}</span><span class="rtext" dir="ltr"><small class="muted">${esc(a.stage)}</small> ${hlRule(a.rule.text)}</span><span class="ralpha"><i style="width:${(a.strength * 100).toFixed(1)}%"></i><b>${fmt(a.strength, 2)}</b></span></li>`).join("")}</ol>`;
    el.innerHTML = `<div class="w-head"><h4>${t("w_sf_title")}</h4><p class="muted">${ex("src/fuzzyscout/domain/evaluator.py", "evaluate_player")} · ${ex("src/fuzzyscout/data/joueurs_exemple.csv")}</p></div>
      <div class="row"><select data-pos>${FZ.positions().map((x) => `<option value="${x.code}" ${x.code === code ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</select><select data-player></select></div><div class="sf-body"></div>`;
    const fillPlayers = () => {
      const players = eligiblePlayers(code);
      if (!players.find((p) => p.id === pid)) pid = players[0].id;
      el.querySelector("[data-player]").innerHTML = players.map((x) => `<option value="${x.id}" ${x.id === pid ? "selected" : ""}>${esc(x.id)} · ${esc(x.nom)} (${esc(x.poste)})</option>`).join("");
    };
    el.querySelector("[data-pos]").onchange = (e) => { code = e.target.value; fillPlayers(); draw(); };
    el.querySelector("[data-player]").onchange = (e) => { pid = e.target.value; draw(); };
    fillPlayers(); draw();
  };

  // ------------------------------------------------------------------ commande Scout (apps)
  W["command-flow"] = (el) => {
    const rows = FZ.observations();
    const pl = FZ.commandPipeline();
    const need = pl.requiredInputs();
    let current = { ...rows[0] };
    const draw = () => {
      const out = el.querySelector(".cf-out");
      try {
        const vals = {};
        need.forEach((n) => {
          const o = FZ.parseObservation(current[n]);
          if (o === undefined) throw new Error(t("w_missing_obs", { n }));
          const v = lib()[n];
          if (o.category && !v.term(o.category)) throw new Error(t("w_unknown_cat", { c: o.category, n, terms: v.terms.map((x) => x.label).join(", ") }));
          vals[n] = o;
        });
        const res = pl.evaluate(vals);
        const lvl = Math.min(6, Math.max(1, Math.floor(res.outputs.niveau + 0.5)));
        out.innerHTML = `${stagesFlow(res, "fuzzy")}<div class="pl-final"><div class="levels">${[1, 2, 3, 4, 5, 6].map((k) => `<span class="${k === lvl ? "on" : k < lvl ? "below" : ""}">${k}</span>`).join("")}</div><p class="big">${t("w_level_is", { v: fmt(res.outputs.niveau, 2), l: lvl })}</p></div>`;
      } catch (e) { out.innerHTML = `<p class="callout warn">${esc(e.message)}</p>`; }
    };
    const fill = () => {
      el.querySelector(".cf-inputs").innerHTML = need.map((n) => {
        const v = lib()[n];
        return `<label class="obs-in"><code>${esc(n)}</code><input type="text" dir="ltr" data-n="${esc(n)}" value="${esc(current[n])}" spellcheck="false"><small>${esc(v.unit)} · ${v.terms.map((x) => x.label).join(" / ")}</small></label>`;
      }).join("");
      el.querySelectorAll("[data-n]").forEach((inp) => (inp.oninput = () => { current[inp.dataset.n] = inp.value; draw(); }));
      draw();
    };
    el.innerHTML = `<div class="w-head"><h4>${t("w_cf_title")}</h4><p class="muted">${ex("src/fuzzyscout/application/scout_command.py", "ScoutCommand")} · ${ex("src/fuzzyscout/data/observations_commande.csv")} · ${ex(KB + "commande/niveau.toml")}</p></div>
      <div class="row"><select>${rows.map((x) => `<option value="${x.id}">${esc(x.id)} · ${esc(x.nom)} (${esc(x.poste)})</option>`).join("")}</select><span class="small muted">${t("w_obs_hint")}</span></div>
      <div class="cf-inputs obs-grid"></div><div class="cf-out"></div>`;
    el.querySelector("select").onchange = (e) => { current = { ...rows.find((x) => x.id === e.target.value) }; fill(); };
    fill();
  };

  // ------------------------------------------------------------------ irrigation demo (apps)
  W["irrigation-demo"] = (el) => {
    const sys = FZ.irrigationSystem();
    const out = sys.outputs[0];
    const vals = { humidite_sol: 18, temperature: 34, humidite_air: 28, pluie_prevue_mm: 0 };
    sys.inputs.forEach((v) => { if (vals[v.name] === undefined) vals[v.name] = (v.universe[0] + v.universe[1]) / 2; });
    const draw = () => {
      const r = sys.evaluate(vals);
      const value = r.outputs[out.name];
      el.querySelector(".ir-out").innerHTML = `<div class="two"><div class="center">${gauge(value, out.universe[1], r.labels[out.name])}<p class="small"><code>${esc(out.name)}</code> = <b>${fmt(value, 1)}</b> ${esc(out.unit)}</p></div><div>${chart(out, { agg: r.distributions[out.name], faint: true, h: 170, markers: [{ x: value, label: fmt(value, 1), cls: "c1" }] })}</div></div>${ruleList(r.activations, { onlyFired: true, limit: 6 })}`;
    };
    el.innerHTML = `<div class="w-head"><h4>${t("w_ir_title")}</h4><p class="muted">${ex("src/fuzzyirrigation/advisor.py", "IrrigationAdvisor")} · ${ex("src/fuzzyirrigation/knowledge/irrigation.toml")}</p></div>
      <div class="sliders4">${sys.inputs.map((v) => slider(v.name, v, vals[v.name])).join("")}</div><div class="ir-out"></div>`;
    el.querySelectorAll("input[data-sl]").forEach((inp) => (inp.oninput = () => { vals[inp.dataset.sl] = +inp.value; inp.nextElementSibling.textContent = short(+inp.value); draw(); }));
    draw();
  };

  // ------------------------------------------------------------------ test statistics (quality)
  W["test-stats"] = (el) => {
    const files = window.FS_CODE.files.filter((f) => f.path.startsWith("tests/") && f.py);
    const rows = files.map((f) => {
      const syms = f.py.symbols;
      return { f, tests: syms.filter((s) => !s.parent && s.name.startsWith("test_")).length, fixtures: syms.filter((s) => s.decorators.some((d) => d.includes("fixture"))).length };
    }).filter((r) => r.tests || r.fixtures);
    const total = rows.reduce((a, r) => a + r.tests, 0);
    const max = Math.max(...rows.map((r) => r.tests), 1);
    const groups = {};
    rows.forEach((r) => { const g = r.f.dir.split("/")[1] || "tests"; (groups[g] = groups[g] || []).push(r); });
    el.innerHTML = `<div class="w-head"><h4>${t("w_tests_title", { n: total })}</h4><p class="muted">${t("w_tests_note")}</p></div>
      ${Object.entries(groups).map(([g, list]) => `<h5>${esc(g)} · ${list.reduce((a, r) => a + r.tests, 0)}</h5><div class="hbars">${list.map((r, k) => `<a class="hbar" style="--i:${k}" href="#/explorer/${r.f.path}"><span class="hl">${esc(r.f.name)}</span><span class="ht"><i style="width:${((r.tests / max) * 100).toFixed(1)}%"></i></span><span class="hv">${r.tests}${r.fixtures ? ` <small>+${r.fixtures} fixt.</small>` : ""}</span></a>`).join("")}</div>`).join("")}`;
  };

  window.FS_CHART = { chart, bars, hoverable, slider, short, gauge, ruleList, stagesFlow };
})();
