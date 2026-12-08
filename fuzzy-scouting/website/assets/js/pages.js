/* Custom pages: home, knowledge bases (data-driven from the TOML files), docs & ADR. */
(function () {
  "use strict";
  const { esc, t, L, nf, fmt, hlRule, markdown, renderBlocks } = window.FS;
  const P = (window.FS_CUSTOM_PAGES = window.FS_CUSTOM_PAGES || {});
  const H = () => window.FS_I18N.home;
  const file = (p) => window.FS_CODE.files.find((f) => f.path === p);
  const X = (p, q) => `#/explorer/${p}${q ? "::" + q : ""}`;

  // ------------------------------------------------------------------ home
  P.home = () => {
    const h = H();
    const sec = (id, title, body, extra = "") => `<section class="home-sec ${extra}" id="sec-${id}"><h2 class="reveal">${L(title)}</h2>${body}</section>`;
    return `<header class="hero"><div class="hero-bg" data-hero-curves></div>
        <p class="eyebrow reveal">${L(h.eyebrow)}</p>
        <h1 class="reveal"><span class="grad">Fuzzy</span> Scouting</h1>
        <p class="lead reveal">${L(h.lead)}</p>
        <div class="cta reveal"><a class="btn primary" href="#/explorer">🔭 ${L(h.ctaExplore)}</a><a class="btn" href="#/theory">〰️ ${L(h.ctaTheory)}</a><a class="btn" href="#/setup">🚀 ${L(h.ctaSetup)}</a></div>
        <div class="widget reveal" data-widget="stats"></div></header>
      ${sec("problem", h.problemTitle, `<p class="reveal">${L(h.problem)}</p>${renderBlocks([{ cards: h.whyCards }])}`)}
      ${sec("how", h.howTitle, `<p class="reveal">${L(h.how)}</p><div class="widget reveal" data-widget="how-it-works"></div>`)}
      ${sec("packages", h.pkgTitle, `<p class="reveal">${L(h.pkg)}</p>${renderBlocks([{ cards: h.pkgCards }])}`)}
      ${sec("zoom", h.zoomTitle, `<div class="two"><div><p class="reveal">${L(h.zoom)}</p><ul class="reveal">${h.zoomList.map((x) => `<li>${L(x)}</li>`).join("")}</ul><a class="btn primary reveal" href="#/explorer">🔭 ${L(h.ctaExplore)}</a></div><div class="widget reveal" data-widget="zoom-levels"></div></div>`)}
      ${sec("map", h.mapTitle, renderBlocks([{ cards: h.mapCards }]))}
      ${sec("stack", h.stackTitle, `<div class="stack reveal">${h.stack.map(([name, what]) => `<span class="tech"><b>${esc(name)}</b><small>${L(what)}</small></span>`).join("")}</div>`)}`;
  };

  // ------------------------------------------------------------------ knowledge
  const KB = "src/fuzzyscout/knowledge/";
  function stageFiles() {
    return window.FS_CODE.files.filter((f) => f.toml && f.toml.rules && f.path.startsWith(KB)).map((f) => f.path);
  }
  function ruleMatrix(path) {
    const f = file(path), FZ = window.FZ;
    const sys = FZ.scoutSystem(path.replace(KB, ""));
    if (sys.inputs.length !== 3) return "";
    const [a, b, c] = sys.inputs, out = sys.outputs[0];
    const find = (ta, tb, tc) => sys.rules.find((r) => {
      const atoms = r.atoms;
      return atoms.length === 3 && atoms[0].term === ta && atoms[1].term === tb && atoms[2].term === tc;
    });
    const cls = (term) => out.terms.findIndex((x) => x.label === term);
    let html = `<div class="matrix-wrap" dir="ltr"><table class="matrix"><thead><tr><th rowspan="2"><code>${esc(a.name)}</code></th>${b.terms.map((tb) => `<th colspan="${c.terms.length}"><code>${esc(b.name)}</code> = ${esc(tb.label)}</th>`).join("")}</tr><tr>${b.terms.map(() => c.terms.map((tc) => `<th class="sub">${esc(tc.label)}</th>`).join("")).join("")}</tr></thead><tbody>`;
    for (const ta of a.terms) {
      html += `<tr><th>${esc(ta.label)}</th>`;
      for (const tb of b.terms) for (const tc of c.terms) {
        const r = find(ta.label, tb.label, tc.label);
        const term = r ? r.consequents[0].term : "?";
        html += `<td class="mx t${cls(term) % 6}" title="${r ? esc(r.id + " : " + r.text) : ""}">${esc(term.replace("niveau_", "N"))}<small>${r ? esc(r.id) : ""}</small></td>`;
      }
      html += "</tr>";
    }
    return html + `</tbody></table><p class="small muted">${t("kb_matrix_note", { c: esc(c.name) })} <a href="${X(path)}">${esc(f.name)}</a></p></div>`;
  }
  function stageExplorer(path) {
    const FZ = window.FZ, C = window.FS_CHART;
    const sys = path.startsWith(KB) ? FZ.scoutSystem(path.replace(KB, "")) : FZ.irrigationSystem();
    const d = window.FS_DESC[path] || {};
    return `<div class="stage-x" data-stage="${esc(path)}"><div class="kv-box"><b>${esc(sys.name)}</b> — ${esc(sys.description)} · <a href="${X(path)}">${esc(path)}</a></div>
      <p>${L(d.summary)}</p>
      <div class="sliders4">${sys.inputs.map((v) => C.slider(v.name, v, +((v.universe[0] + v.universe[1]) / 2).toPrecision(3))).join("")}</div>
      <div class="stage-res"></div></div>`;
  }
  function bindStage(root) {
    const host = root.querySelector(".stage-x");
    if (!host) return;
    const FZ = window.FZ, C = window.FS_CHART;
    const path = host.dataset.stage;
    const sys = path.startsWith(KB) ? FZ.scoutSystem(path.replace(KB, "")) : FZ.irrigationSystem();
    const vals = {};
    host.querySelectorAll("input[data-sl]").forEach((inp) => (vals[inp.dataset.sl] = +inp.value));
    const draw = () => {
      const r = sys.evaluate(vals);
      const out = sys.outputs[0], v = r.outputs[out.name];
      host.querySelector(".stage-res").innerHTML = `<div class="two"><div>${C.chart(out, { agg: r.distributions[out.name], faint: true, h: 170, markers: [{ x: v, label: fmt(v, 1), cls: "c1" }] })}<p class="big center"><code>${esc(out.name)}</code> = <b>${fmt(v, 1)}</b> « ${esc(r.labels[out.name])} »</p></div><div>${C.bars(out, r.conclusions[out.name])}</div></div>${C.ruleList(r.activations)}`;
    };
    host.querySelectorAll("input[data-sl]").forEach((inp) => (inp.oninput = () => { vals[inp.dataset.sl] = +inp.value; inp.nextElementSibling.textContent = C.short(+inp.value); draw(); }));
    draw();
  }
  P.knowledge = () => {
    const k = window.FS_I18N.knowledge;
    const lib = file(KB + "variables.toml").toml.variables;
    const stages = stageFiles();
    const html = `<header class="page-hero"><div class="hero-bg" data-hero-curves></div><p class="eyebrow">${t("nav_knowledge")}</p><h1>${L(k.title)}</h1><p class="lead">${L(k.intro)}</p></header>
      <div class="doc-layout"><nav class="toc"><p>${t("onThisPage")}</p>${k.sections.map((s) => `<a href="#/knowledge/${s.id}" data-sec="${s.id}">${L(s.title)}</a>`).join("")}</nav><article class="doc">
      <section class="doc-section" id="sec-format"><h2 class="reveal"><span class="sec-n">01</span>${L(k.sections[0].title)}</h2><p class="reveal">${L(k.format)}</p>
        ${window.FS.codeBlock(file(KB + "technique/attaquant.toml").source.split("\n").slice(0, 26).join("\n") + "\n…", "toml", { title: "technique/attaquant.toml" })}</section>
      <section class="doc-section" id="sec-positions"><h2 class="reveal"><span class="sec-n">02</span>${L(k.sections[1].title)}</h2><p class="reveal">${L(k.positions)}</p><div class="widget reveal" data-widget="pipelines"></div></section>
      <section class="doc-section" id="sec-library"><h2 class="reveal"><span class="sec-n">03</span>${L(k.sections[2].title)}</h2><p class="reveal">${L(k.library).replace("{n}", lib.length)}</p>
        <input class="filter" type="search" placeholder="${t("kb_filter")}" data-filter>
        <div class="var-grid lib">${lib.map((v) => `<div class="var-card" data-name="${esc(v.name)} ${esc(v.description)}"><h5><code>${esc(v.name)}</code> <small>${esc(v.unit || "")}</small></h5><p class="small muted">${esc(v.description || "")}</p>${window.FS_CHART.chart(window.FZ.variable(v), { h: 118, w: 320, fill: true })}</div>`).join("")}</div></section>
      <section class="doc-section" id="sec-rules"><h2 class="reveal"><span class="sec-n">04</span>${L(k.sections[3].title)}</h2><p class="reveal">${L(k.rules)}</p>
        <select data-stage-pick>${[...stages, "src/fuzzyirrigation/knowledge/irrigation.toml"].map((p) => `<option value="${esc(p)}">${esc(p.replace(KB, "").replace("src/", ""))} · ${file(p).toml.rules.length} ${t("rules")}</option>`).join("")}</select>
        <div class="stage-host">${stageExplorer(stages[0])}</div></section>
      <section class="doc-section" id="sec-command"><h2 class="reveal"><span class="sec-n">05</span>${L(k.sections[4].title)}</h2><p class="reveal">${L(k.command)}</p>
        <div class="seg" data-mx>${["vitesse", "acceleration", "tacle", "niveau"].map((s, i) => `<button type="button" data-m="${s}" class="${i ? "" : "on"}">${s}</button>`).join("")}</div><div class="mx-host">${ruleMatrix(KB + "commande/vitesse.toml")}</div>
        <p class="reveal"><a class="btn" href="#/apps/commande-scout">${L(k.commandLink)}</a></p></section>
      </article></div>`;
    setTimeout(() => {
      const main = document.getElementById("main");
      bindStage(main);
      const pick = main.querySelector("[data-stage-pick]");
      if (pick) pick.onchange = () => { main.querySelector(".stage-host").innerHTML = stageExplorer(pick.value); bindStage(main); };
      main.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => {
        main.querySelectorAll("[data-m]").forEach((x) => x.classList.toggle("on", x === b));
        main.querySelector(".mx-host").innerHTML = ruleMatrix(KB + `commande/${b.dataset.m}.toml`);
      }));
      const filter = main.querySelector("[data-filter]");
      if (filter) filter.oninput = () => main.querySelectorAll(".var-grid.lib .var-card").forEach((c) => (c.hidden = !c.dataset.name.toLowerCase().includes(filter.value.toLowerCase())));
    }, 0);
    return html;
  };

  // ------------------------------------------------------------------ docs & ADR
  P.adr = () => {
    const a = window.FS_I18N.adr;
    const docs = window.FS_CODE.files.filter((f) => f.path.startsWith("docs/") && f.lang === "markdown");
    const card = (f, k) => {
      const d = window.FS_DESC[f.path] || {};
      const title = (f.source.match(/^#\s+(.+)$/m) || [, f.name])[1];
      return `<article class="adr reveal" style="--i:${k}"><header><span class="adr-n">${esc(f.name.replace(/\.md$/, "").split("-")[0] + (f.name.startsWith("ADR") ? "-" + f.name.split("-")[1] : ""))}</span><h3>${esc(title)}</h3><a class="small" href="${X(f.path)}">${esc(f.path)}</a></header>
        <p class="lead-s">${L(d.summary)}</p>${d.details ? `<div class="details">${L(d.details)}</div>` : ""}
        <details><summary>${t("adr_original")}</summary>${markdown(f.source, f.dir)}</details></article>`;
    };
    const adrs = docs.filter((f) => f.dir === "docs/adr"), chapters = docs.filter((f) => f.dir === "docs");
    return `<header class="page-hero"><div class="hero-bg" data-hero-curves></div><p class="eyebrow">${t("nav_adr")}</p><h1>${L(a.title)}</h1><p class="lead">${L(a.intro)}</p></header>
      <div class="doc-layout"><nav class="toc"><p>${t("onThisPage")}</p><a href="#/adr/decisions" data-sec="decisions">${L(a.decisions)}</a><a href="#/adr/chapters" data-sec="chapters">${L(a.chapters)}</a></nav><article class="doc">
      <section class="doc-section" id="sec-decisions"><h2 class="reveal"><span class="sec-n">01</span>${L(a.decisions)}</h2><p class="reveal">${L(a.decisionsIntro)}</p><div class="adr-list">${adrs.map(card).join("")}</div></section>
      <section class="doc-section" id="sec-chapters"><h2 class="reveal"><span class="sec-n">02</span>${L(a.chapters)}</h2><p class="reveal">${L(a.chaptersIntro)}</p><div class="adr-list">${chapters.map(card).join("")}</div></section></article></div>`;
  };
})();
