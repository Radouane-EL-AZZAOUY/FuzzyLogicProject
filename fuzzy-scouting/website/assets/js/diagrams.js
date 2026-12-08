/* Animated diagrams (home + architecture). Data-driven from window.FS_CODE whenever possible. */
(function () {
  "use strict";
  const { esc, t, L, nf, fmt, hlRule } = window.FS;
  const W = (window.FS_WIDGETS = window.FS_WIDGETS || {});
  const files = () => window.FS_CODE.files;
  const byPath = (p) => files().find((f) => f.path === p);
  const X = (p, q) => `#/explorer/${p}${q ? "::" + q : ""}`;

  // ------------------------------------------------------------------ hero background curves
  W.heroCurves = (el) => {
    const curves = [];
    const w = 1200, h = 320;
    for (let k = 0; k < 7; k++) {
      const c = 80 + k * 170, s = 120 + (k % 3) * 40;
      const pts = [];
      for (let x = -200; x <= w + 200; x += 12) pts.push(`${x},${(h - 20 - (h - 80) * Math.exp(-0.5 * ((x - c) / s) ** 2)).toFixed(1)}`);
      curves.push(`<path class="hc t${k % 6}" style="--d:${k * 0.6}s" d="M${pts.join(" L")}"/>`);
    }
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${curves.join("")}</svg>`;
  };

  // ------------------------------------------------------------------ stats counters
  function projectStats() {
    const py = files().filter((f) => f.lang === "python");
    const syms = py.flatMap((f) => f.py.symbols);
    const tomls = files().filter((f) => f.toml && f.toml.rules);
    return {
      files: files().length,
      pyLines: py.reduce((a, f) => a + f.lines, 0),
      classes: syms.filter((s) => s.kind === "class").length,
      functions: syms.filter((s) => !["class", "constant"].includes(s.kind)).length,
      tests: py.filter((f) => f.path.startsWith("tests/")).flatMap((f) => f.py.symbols).filter((s) => !s.parent && s.name.startsWith("test_")).length,
      kbs: tomls.length,
      rules: tomls.reduce((a, f) => a + f.toml.rules.length, 0),
      variables: (byPath("src/fuzzyscout/knowledge/variables.toml").toml.variables || []).length,
      positions: (byPath("src/fuzzyscout/knowledge/positions.toml").toml.positions || []).length,
    };
  }
  W.stats = (el) => {
    const s = projectStats();
    const items = [["pyLines", "📜"], ["files", "🗂️"], ["classes", "🧱"], ["functions", "ƒ"], ["tests", "✅"], ["kbs", "📚"], ["rules", "⚖️"], ["variables", "〰️"], ["positions", "⚽"]];
    el.innerHTML = `<div class="stats">${items.map(([k, ico], i) => `<div class="stat" style="--i:${i}"><span class="si">${ico}</span><b data-to="${s[k]}">0</b><span>${t("stat_" + k)}</span></div>`).join("")}</div>`;
    const run = () => el.querySelectorAll("b[data-to]").forEach((b) => {
      const to = +b.dataset.to, t0 = performance.now(), dur = 1400;
      const tick = (now) => { const p = Math.min(1, (now - t0) / dur); b.textContent = nf(Math.round(to * (1 - (1 - p) ** 3))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { run(); io.disconnect(); } });
    io.observe(el);
  };

  // ------------------------------------------------------------------ how it works (real example: P036 / attaquant)
  W["how-it-works"] = (el) => {
    const FZ = window.FZ;
    const p = FZ.players().find((x) => x.id === "P036") || FZ.players()[0];
    const pl = FZ.positionPipeline("attaquant");
    const vals = {}; pl.requiredInputs().forEach((n) => (vals[n] = Number(p[n])));
    const res = pl.evaluate(vals);
    const tech = res.results[0];
    const v = tech.system.inputs[0];
    const deg = tech.degrees[v.name];
    const top = tech.activations.slice().sort((a, b) => b.strength - a.strength)[0];
    const steps = [
      ["📊", t("hiw_data"), `<code>${esc(v.name)} = ${esc(p[v.name])}</code><br><small>${esc(p.nom)} · ${esc(p.club)}</small>`],
      ["〰️", t("hiw_fuzzify"), Object.entries(deg).map(([k, d]) => `<code>μ<sub>${esc(k)}</sub> = ${fmt(d, 2)}</code>`).join("<br>")],
      ["⚖️", t("hiw_infer"), `<span class="rule-mini" dir="ltr">${hlRule(top.rule.text)}</span><br><code>α = ${fmt(top.strength, 2)}</code>`],
      ["🎯", t("hiw_defuzz"), `<code>technique = ${fmt(res.outputs.technique, 1)}</code><br><code>physique = ${fmt(res.outputs.physique, 1)}</code><br><code>profil = ${fmt(res.outputs.profil, 1)}</code>`],
      ["🏆", t("hiw_verdict"), `<b class="verdict">${fmt(res.outputs.aptitude, 1)}/100</b><br>« ${esc(res.labels.aptitude)} » + ${t("hiw_why")}`],
    ];
    el.innerHTML = `<div class="hiw">${steps.map(([ico, title, body], k) => `<div class="hiw-step" style="--i:${k}"><span class="hiw-ico">${ico}</span><h4>${title}</h4><div class="hiw-body">${body}</div></div>${k < steps.length - 1 ? `<div class="hiw-arrow" style="--i:${k}"><i></i></div>` : ""}`).join("")}</div>
      <p class="small muted center">${t("hiw_note", { player: esc(p.nom), id: esc(p.id) })}</p>`;
  };

  // ------------------------------------------------------------------ zoom levels
  W["zoom-levels"] = (el) => {
    const levels = [
      ["🌐", "scope_system", "#/explorer"],
      ["📦", "scope_package", X("src/fuzzyengine")],
      ["📄", "scope_file", X("src/fuzzyengine/membership.py")],
      ["🧱", "scope_class", X("src/fuzzyengine/membership.py", "Triangular")],
      ["ƒ", "scope_function", X("src/fuzzyengine/membership.py", "Triangular.__call__")],
    ];
    const examples = ["fuzzy-scouting", "src/fuzzyengine", "membership.py", "class Triangular", "__call__(x)"];
    let html = "";
    for (let k = levels.length - 1; k >= 0; k--) {
      const [ico, key, href] = levels[k];
      html = `<a class="zl" style="--k:${k}" href="${href}"><span class="zl-h">${ico} ${t(key)} <code>${esc(examples[k])}</code></span>${html}</a>`;
    }
    el.innerHTML = `<div class="zoom-levels" dir="ltr">${html}</div>`;
  };

  // ------------------------------------------------------------------ system context
  W["system-context"] = (el) => {
    const box = (x, y, w, h, title, sub, href, cls) => `<a href="${href}" class="sc-box ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><text x="${x + w / 2}" y="${y + h / 2 - (sub ? 4 : -4)}" text-anchor="middle" class="sc-t">${esc(title)}</text>${sub ? `<text x="${x + w / 2}" y="${y + h / 2 + 14}" text-anchor="middle" class="sc-s">${esc(sub)}</text>` : ""}</a>`;
    const arrow = (d, cls = "") => `<path class="sc-arrow ${cls}" d="${d}" marker-end="url(#ah)"/>`;
    el.innerHTML = `<svg class="sysctx" viewBox="0 0 960 470" dir="ltr">
      <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah"/></marker></defs>
      <text x="90" y="24" class="sc-g" text-anchor="middle">${t("arch_interfaces")}</text>
      <text x="470" y="24" class="sc-g" text-anchor="middle">${t("arch_apps")}</text>
      <text x="842" y="24" class="sc-g" text-anchor="middle">${t("arch_data")}</text>
      ${box(10, 50, 160, 54, "fuzzyscout CLI", "cli.py", X("src/fuzzyscout/interfaces/cli.py"), "iface")}
      ${box(10, 126, 160, 54, "HTTP API", "FastAPI · app.py", X("src/fuzzyscout/interfaces/api/app.py"), "iface")}
      ${box(10, 202, 160, 54, "Web UI", "web/ (HTML·CSS·JS)", X("src/fuzzyscout/interfaces/web"), "iface")}
      ${box(10, 330, 160, 54, "fuzzyirrigation CLI", "cli.py", X("src/fuzzyirrigation/cli.py"), "iface")}
      ${box(330, 60, 280, 150, "fuzzyscout", t("arch_scout_sub"), X("src/fuzzyscout"), "app")}
      ${box(330, 300, 280, 84, "fuzzyirrigation", t("arch_irr_sub"), X("src/fuzzyirrigation"), "app")}
      ${box(660, 210, 0, 0, "", "", "#", "")}
      ${box(735, 50, 215, 54, "knowledge/*.toml", t("arch_kb_sub"), X("src/fuzzyscout/knowledge"), "data")}
      ${box(735, 126, 215, 54, "joueurs_exemple.csv", t("arch_players_sub"), X("src/fuzzyscout/data/joueurs_exemple.csv"), "data")}
      ${box(735, 202, 215, 54, "observations_commande.csv", t("arch_obs_sub"), X("src/fuzzyscout/data/observations_commande.csv"), "data")}
      ${box(735, 330, 215, 54, "irrigation.toml", t("arch_kb_sub"), X("src/fuzzyirrigation/knowledge/irrigation.toml"), "data")}
      ${box(300, 410, 340, 52, "fuzzyengine", t("arch_engine_sub"), X("src/fuzzyengine"), "engine")}
      ${arrow("M170,77 C250,77 260,110 330,110")}${arrow("M170,153 C250,153 260,135 330,135")}${arrow("M170,229 C230,229 250,175 330,165", "")}
      ${arrow("M170,229 C200,229 200,160 170,153", "dim")}
      ${arrow("M170,357 L330,342")}
      ${arrow("M735,77 C680,77 680,100 610,100", "rev")}${arrow("M735,153 C680,153 680,135 610,135", "rev")}${arrow("M735,229 C680,229 680,180 610,175", "rev")}${arrow("M735,357 L610,342", "rev")}
      ${arrow("M470,210 L470,300", "dim")}
      ${arrow("M400,210 C400,330 420,380 430,410")}${arrow("M520,384 L510,410")}
    </svg><p class="small muted center">${t("arch_ctx_note")}</p>`;
    el.querySelector('a[href="#"]').remove();
  };

  // ------------------------------------------------------------------ engine module flow
  W["engine-flow"] = (el) => {
    const E = "src/fuzzyengine/";
    const mod = (name) => {
      const f = byPath(E + name);
      if (!f) return "";
      const n = f.py.symbols.filter((s) => s.kind === "class").length;
      const desc = (window.FS_DESC[f.path] || {}).summary;
      return `<a class="mod" href="${X(f.path)}" title="${esc(L(desc).replace(/<[^>]+>/g, ""))}"><b>${esc(name.replace(".py", ""))}</b><small>${f.lines} ${t("lines")} · ${n} ${t("classes")}</small></a>`;
    };
    const chain = [
      ["membership.py", "universe.py"], ["variables.py"], ["fuzzification.py", "observations.py"],
      ["operators.py", "modifiers.py", "formulas.py"], ["rules.py"], ["inference.py"], ["defuzzification.py"], ["system.py"], ["pipeline.py"],
    ];
    const stepLabels = ["ef_sets", "ef_vars", "ef_fuzz", "ef_logic", "ef_rules", "ef_infer", "ef_defuzz", "ef_system", "ef_pipe"];
    el.innerHTML = `<div class="eflow" dir="ltr">${chain.map((group, k) => `<div class="ef-col" style="--i:${k}"><span class="ef-step">${k + 1}. ${t(stepLabels[k])}</span>${group.map(mod).join("")}</div>`).join('<span class="ef-arrow">➜</span>')}</div>
      <div class="ef-side" dir="ltr"><div><span class="ef-step">${t("ef_text")}</span>${mod("dsl/syntax.py")}${mod("dsl/lexer.py")}${mod("dsl/parser.py")}</div>
      <div><span class="ef-step">${t("ef_files")}</span>${mod("loaders/toml_loader.py")}</div>
      <div><span class="ef-step">${t("ef_explain")}</span>${mod("explanation.py")}</div>
      <div><span class="ef-step">${t("ef_misc")}</span>${mod("exceptions.py")}${mod("console.py")}${mod("__init__.py")}</div></div>`;
  };

  // ------------------------------------------------------------------ class model (inheritance from code + composition)
  W["class-model"] = (el) => {
    const classes = [];
    files().filter((f) => f.path.startsWith("src/fuzzyengine/") && f.py).forEach((f) => f.py.symbols.filter((s) => s.kind === "class" && !s.parent).forEach((s) => {
      const m = s.sig.match(/\((.*)\)/);
      classes.push({ name: s.name, file: f.path, bases: m ? m[1].split(",").map((b) => b.trim().split("[")[0]) : [], flags: s.flags });
    }));
    const names = new Set(classes.map((c) => c.name));
    const roots = classes.filter((c) => !c.bases.some((b) => names.has(b)) && classes.some((d) => d.bases.includes(c.name)));
    const node = (c) => {
      const kids = classes.filter((d) => d.bases.includes(c.name));
      return `<li><a href="${X(c.file, c.name)}" class="cls ${c.flags.join(" ").replace(/\s+/g, "-")}">${esc(c.name)}${c.flags.includes("abstract") ? " <small>«abstract»</small>" : ""}${c.flags.includes("exception") ? "" : ""}</a>${kids.length ? `<ul>${kids.map(node).join("")}</ul>` : ""}</li>`;
    };
    const comp = `<ul><li><a class="cls" href="${X("src/fuzzyengine/pipeline.py", "FuzzyPipeline")}">FuzzyPipeline</a><span class="card">1..*</span><ul>
      <li><a class="cls" href="${X("src/fuzzyengine/system.py", "FuzzySystem")}">FuzzySystem</a><ul>
        <li><a class="cls" href="${X("src/fuzzyengine/variables.py", "LinguisticVariable")}">LinguisticVariable</a> <span class="card">inputs · outputs</span><ul>
          <li><a class="cls" href="${X("src/fuzzyengine/universe.py", "Universe")}">Universe</a></li>
          <li><a class="cls" href="${X("src/fuzzyengine/variables.py", "FuzzySet")}">FuzzySet</a> <span class="card">1..*</span><ul><li><a class="cls" href="${X("src/fuzzyengine/membership.py", "MembershipFunction")}">MembershipFunction</a></li></ul></li></ul></li>
        <li><a class="cls" href="${X("src/fuzzyengine/rules.py", "RuleBase")}">RuleBase</a><ul><li><a class="cls" href="${X("src/fuzzyengine/rules.py", "Rule")}">Rule</a> <span class="card">*</span><ul>
          <li><a class="cls" href="${X("src/fuzzyengine/formulas.py", "Formula")}">Formula</a> <span class="card">antecedent</span></li><li><a class="cls" href="${X("src/fuzzyengine/rules.py", "Consequent")}">Consequent</a> <span class="card">1..*</span></li></ul></li></ul></li>
        <li><a class="cls" href="${X("src/fuzzyengine/inference.py", "InferenceMethod")}">InferenceMethod</a><ul><li><a class="cls" href="${X("src/fuzzyengine/operators.py", "FuzzyOperators")}">FuzzyOperators</a> · <span class="card">implication · aggregation</span></li></ul></li>
        <li><a class="cls" href="${X("src/fuzzyengine/defuzzification.py", "Defuzzifier")}">Defuzzifier</a></li></ul></li></ul></li></ul>`;
    el.innerHTML = `<div class="two"><div><h5>${t("cm_inherit")}</h5><div class="tree" dir="ltr"><ul>${roots.map(node).join("")}</ul></div></div>
      <div><h5>${t("cm_compose")}</h5><div class="tree" dir="ltr">${comp}</div></div></div>`;
  };

  // ------------------------------------------------------------------ sequence diagrams
  function sequence(el, parts, msgs, note) {
    const colW = 170, w = parts.length * colW, rowH = 36, h = 70 + msgs.length * rowH + 20;
    const cx = (k) => k * colW + colW / 2;
    let s = `<svg class="seq" viewBox="0 0 ${w} ${h}" dir="ltr"><defs><marker id="sq" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="ah"/></marker></defs>`;
    parts.forEach(([name, href], k) => {
      s += `<line class="life" x1="${cx(k)}" x2="${cx(k)}" y1="46" y2="${h - 10}"/><a href="${href}"><rect class="part" x="${cx(k) - 74}" y="8" width="148" height="34" rx="8"/><text class="part-t" x="${cx(k)}" y="30" text-anchor="middle">${esc(name)}</text></a>`;
    });
    msgs.forEach(([from, to, label, kind], i) => {
      const y = 72 + i * rowH;
      const delay = `style="--d:${i * 0.45}s"`;
      if (from === to) {
        s += `<g class="msg self" ${delay}><path d="M${cx(from)},${y - 8} h36 v16 h-34" marker-end="url(#sq)"/><text x="${cx(from) + 42}" y="${y + 3}">${esc(label)}</text></g>`;
      } else {
        const x1 = cx(from), x2 = cx(to);
        s += `<g class="msg ${kind || ""}" ${delay}><line x1="${x1}" x2="${x2 + (x2 > x1 ? -3 : 3)}" y1="${y}" y2="${y}" marker-end="url(#sq)"/><text x="${(x1 + x2) / 2}" y="${y - 6}" text-anchor="middle">${esc(label)}</text></g>`;
      }
    });
    s += "</svg>";
    el.innerHTML = `<div class="seq-wrap"><button type="button" class="replay-btn">↻ ${t("replay")}</button>${s}</div>${note ? `<p class="small muted">${note}</p>` : ""}`;
    const svg = el.querySelector("svg");
    el.querySelector(".replay-btn").onclick = () => { svg.classList.remove("play"); void svg.getBoundingClientRect(); svg.classList.add("play"); };
    const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { svg.classList.add("play"); io.disconnect(); } });
    io.observe(el);
  }
  W["eval-sequence"] = (el) => sequence(el, [
    ["Client", "#/usage"], ["FuzzySystem", X("src/fuzzyengine/system.py", "FuzzySystem")], ["Fuzzifier", X("src/fuzzyengine/fuzzification.py", "Fuzzifier")],
    ["MamdaniInference", X("src/fuzzyengine/inference.py", "MamdaniInference")], ["Defuzzifier", X("src/fuzzyengine/defuzzification.py", "Defuzzifier")],
  ], [
    [0, 1, "evaluate({vitesse: 34.6, age: 23})"], [1, 2, "fuzzify(values)"], [2, 1, "Interpretation δ + warnings", "ret"],
    [1, 3, "infer(rule_base, δ, outputs)"], [3, 3, "α = w × truth(δ)"], [3, 1, "activations + distributions", "ret"],
    [1, 4, "defuzzify(μ_out, universe)"], [4, 1, "crisp value", "ret"], [1, 0, "EvaluationResult", "ret"],
  ], t("seq_eval_note"));
  W["rank-sequence"] = (el) => sequence(el, [
    ["CLI / API", X("src/fuzzyscout/interfaces")], ["ScoutingService", X("src/fuzzyscout/application/scouting_service.py", "ScoutingService")],
    ["RankPlayers", X("src/fuzzyscout/application/rank_players.py", "RankPlayers")], ["PipelineProvider", X("src/fuzzyscout/domain/ports.py", "PipelineProvider")],
    ["evaluate_player", X("src/fuzzyscout/domain/evaluator.py", "evaluate_player")],
  ], [
    [0, 1, "rank(RankingRequest)"], [1, 2, "execute(request)"], [2, 3, "pipeline_for(position)"], [3, 2, "FuzzyPipeline (cache)", "ret"],
    [2, 2, "filters.rejection_reason(p)"], [2, 4, "evaluate_player(p, pos, pipeline)"], [4, 2, "PlayerEvaluation | MissingAttributes", "ret"],
    [2, 1, "RankingReport", "ret"], [1, 0, "→ presenters → text / JSON", "ret"],
  ], t("seq_rank_note"));

  // ------------------------------------------------------------------ hexagonal architecture
  W["hexagon"] = (el) => {
    const S = "src/fuzzyscout/";
    const hex = (cx, cy, r) => Array.from({ length: 6 }, (_, k) => { const a = (Math.PI / 3) * k + Math.PI / 6; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(" ");
    const tag = (x, y, label, href, cls, anchor = "middle") => `<a href="${href}" class="hx-tag ${cls}"><text x="${x}" y="${y}" text-anchor="${anchor}">${esc(label)}</text></a>`;
    const cx = 470, cy = 250;
    el.innerHTML = `<svg class="hexa" viewBox="0 0 940 500" dir="ltr">
      <polygon class="hx outer" points="${hex(cx, cy, 235)}"/><polygon class="hx mid" points="${hex(cx, cy, 160)}"/><polygon class="hx core" points="${hex(cx, cy, 88)}"/>
      <polygon class="hx spin" points="${hex(cx, cy, 250)}"/>
      <text class="hx-l" x="${cx}" y="${cy - 52}" text-anchor="middle">domain</text>
      ${tag(cx, cy - 26, "Player · Position", X(S + "domain/player.py", "Player"), "core")}
      ${tag(cx, cy - 6, "RankingFilters", X(S + "domain/filters.py", "RankingFilters"), "core")}
      ${tag(cx, cy + 14, "evaluate_player", X(S + "domain/evaluator.py", "evaluate_player"), "core")}
      ${tag(cx, cy + 34, "ports (Protocol)", X(S + "domain/ports.py"), "core port")}
      ${tag(cx, cy + 54, "fuzzyengine", X("src/fuzzyengine"), "core eng")}
      <text class="hx-l" x="${cx}" y="${cy - 128}" text-anchor="middle">application</text>
      ${tag(cx, cy - 106, "ScoutingService", X(S + "application/scouting_service.py", "ScoutingService"), "app")}
      ${tag(cx - 120, cy + 6, "EvaluatePlayer", X(S + "application/evaluate_player.py", "EvaluatePlayer"), "app")}
      ${tag(cx + 120, cy + 6, "RankPlayers", X(S + "application/rank_players.py", "RankPlayers"), "app")}
      ${tag(cx, cy + 128, "ScoutCommand", X(S + "application/scout_command.py", "ScoutCommand"), "app")}
      ${tag(cx - 96, cy + 84, "EditKnowledge", X(S + "application/edit_knowledge.py", "EditKnowledge"), "app")}
      <text class="hx-l" x="${cx - 200}" y="${cy - 150}" text-anchor="middle">interfaces</text>
      <text class="hx-l" x="${cx + 200}" y="${cy - 150}" text-anchor="middle">infrastructure</text>
      ${tag(20, 120, "cli.py  (fuzzyscout)", X(S + "interfaces/cli.py"), "pri", "start")}
      ${tag(20, 170, "api/app.py + schemas.py", X(S + "interfaces/api/app.py"), "pri", "start")}
      ${tag(20, 220, "web/ (app.js, editor.js)", X(S + "interfaces/web"), "pri", "start")}
      ${tag(20, 270, "presenters.py", X(S + "interfaces/presenters.py"), "pri", "start")}
      ${tag(920, 110, "CsvPlayerRepository", X(S + "infrastructure/csv_player_repository.py", "CsvPlayerRepository"), "sec", "end")}
      ${tag(920, 160, "CsvObservationRepository", X(S + "infrastructure/csv_observation_repository.py", "CsvObservationRepository"), "sec", "end")}
      ${tag(920, 210, "TomlPositionCatalog", X(S + "infrastructure/toml_position_catalog.py", "TomlPositionCatalog"), "sec", "end")}
      ${tag(920, 260, "TomlPipelineProvider", X(S + "infrastructure/toml_pipeline_provider.py", "TomlPipelineProvider"), "sec", "end")}
      ${tag(920, 310, "FileKnowledgeRepository", X(S + "infrastructure/file_knowledge_repository.py", "FileKnowledgeRepository"), "sec", "end")}
      ${tag(920, 360, "InMemory* (tests)", X(S + "infrastructure/memory.py"), "sec", "end")}
      ${tag(cx, 492, "bootstrap.py — composition root · config.py", X(S + "bootstrap.py"), "boot")}
      <path class="hx-flow" d="M200,170 C260,170 270,200 300,215"/><path class="hx-flow" d="M200,220 C250,220 270,230 300,240"/>
      <path class="hx-flow rev" d="M740,160 C690,160 680,200 640,215"/><path class="hx-flow rev" d="M740,260 C690,260 680,255 640,255"/><path class="hx-flow rev" d="M740,310 C690,310 670,300 630,290"/>
    </svg><div class="legend"><span class="lg pri">${t("hx_primary")}</span><span class="lg app">${t("hx_app")}</span><span class="lg core">${t("hx_core")}</span><span class="lg sec">${t("hx_secondary")}</span></div>`;
  };

  // ------------------------------------------------------------------ dependency graph from imports
  W["dep-graph"] = (el) => {
    const pkgs = ["fuzzyengine", "fuzzyscout", "fuzzyirrigation"];
    let pkg = "fuzzyscout";
    const draw = () => {
      const mods = files().filter((f) => f.py && f.py.module && f.py.module.split(".")[0] === pkg && f.name !== "__init__.py");
      const set = new Set(mods.map((m) => m.path));
      const deps = {}; mods.forEach((m) => (deps[m.path] = m.py.deps.filter((d) => set.has(d))));
      const depth = {};
      const dfs = (p, seen = new Set()) => {
        if (depth[p] !== undefined) return depth[p];
        if (seen.has(p)) return 0;
        seen.add(p);
        const d = deps[p].length ? 1 + Math.max(...deps[p].map((q) => dfs(q, seen))) : 0;
        return (depth[p] = d);
      };
      mods.forEach((m) => dfs(m.path));
      const layers = [];
      mods.forEach((m) => (layers[depth[m.path]] = layers[depth[m.path]] || []).push(m));
      layers.forEach((l) => l.sort((a, b) => a.path.localeCompare(b.path)));
      const colW = 190, rowH = 34, w = Math.max(layers.length * colW + 20, 600), h = Math.max(...layers.map((l) => l.length)) * rowH + 50;
      const pos = {};
      layers.forEach((l, i) => l.forEach((m, j) => (pos[m.path] = { x: 20 + i * colW, y: 30 + j * rowH + (h - 50 - l.length * rowH) / 2 })));
      let edges = "";
      mods.forEach((m) => deps[m.path].forEach((d) => {
        const a = pos[m.path], b = pos[d];
        edges += `<path class="dg-e" data-from="${esc(m.path)}" data-to="${esc(d)}" d="M${a.x},${a.y + 11} C${a.x - 50},${a.y + 11} ${b.x + 200},${b.y + 11} ${b.x + 160},${b.y + 11}"/>`;
      }));
      const nodes = mods.map((m) => { const p = pos[m.path]; const label = m.path.replace(`src/${pkg}/`, ""); return `<a href="${X(m.path)}" class="dg-n" data-p="${esc(m.path)}"><rect x="${p.x}" y="${p.y}" width="160" height="22" rx="6"/><text x="${p.x + 8}" y="${p.y + 15}">${esc(label.length > 24 ? "…" + label.slice(-23) : label)}</text></a>`; }).join("");
      el.querySelector(".dg").innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="min-width:${Math.min(w, 1100)}px" dir="ltr">${layers.map((_, i) => `<text class="dg-layer" x="${20 + i * colW}" y="16">${t("dg_layer")} ${i}</text>`).join("")}${edges}${nodes}</svg>`;
      el.querySelectorAll(".dg-n").forEach((n) => {
        n.onmouseenter = () => { el.querySelector("svg").classList.add("focus"); el.querySelectorAll(`.dg-e[data-from="${n.dataset.p}"], .dg-e[data-to="${n.dataset.p}"]`).forEach((e) => e.classList.add("hot")); n.classList.add("hot"); };
        n.onmouseleave = () => { el.querySelector("svg").classList.remove("focus"); el.querySelectorAll(".hot").forEach((e) => e.classList.remove("hot")); };
      });
    };
    el.innerHTML = `<div class="seg">${pkgs.map((p) => `<button type="button" data-pkg="${p}" class="${p === pkg ? "on" : ""}">${p}</button>`).join("")}</div><p class="small muted">${t("dg_note")}</p><div class="dg scroll-x"></div>`;
    el.querySelectorAll("[data-pkg]").forEach((b) => (b.onclick = () => { pkg = b.dataset.pkg; el.querySelectorAll("[data-pkg]").forEach((x) => x.classList.toggle("on", x === b)); draw(); }));
    draw();
  };

  // ------------------------------------------------------------------ positions → stages (DRY sharing)
  W["pipelines"] = (el) => {
    const pos = byPath("src/fuzzyscout/knowledge/positions.toml").toml.positions;
    const count = {}; pos.forEach((p) => p.stages.forEach((s) => (count[s] = (count[s] || 0) + 1)));
    const stageChip = (s) => {
      const f = byPath("src/fuzzyscout/knowledge/" + s);
      const n = f && f.toml.rules ? f.toml.rules.length : 0;
      return `<a class="stg ${count[s] > 1 ? "shared" : ""}" href="${X("src/fuzzyscout/knowledge/" + s)}"><b>${esc(s.split("/")[0])}</b><small>${esc(s.split("/")[1].replace(".toml", ""))} · ${n} ${t("rules")}</small></a>`;
    };
    const cmd = ["vitesse", "acceleration", "tacle", "niveau"].map((s) => `commande/${s}.toml`);
    el.innerHTML = `<div class="pipes">${pos.map((p, k) => `<div class="pipe" style="--i:${k}"><div class="pipe-h"><code>${esc(p.code)}</code><span>${esc(p.label)}</span></div><div class="pipe-s" dir="ltr">${p.stages.slice(0, -1).map(stageChip).join("")}<span class="pa">➜</span>${stageChip(p.stages[p.stages.length - 1])}</div></div>`).join("")}
      <div class="pipe cmd" style="--i:${pos.length}"><div class="pipe-h"><code>commande</code><span>${t("pipe_cmd")}</span></div><div class="pipe-s" dir="ltr">${cmd.slice(0, 3).map(stageChip).join("")}<span class="pa fz">➜ μ</span>${stageChip(cmd[3])}</div></div></div>
      <p class="small muted"><span class="stg shared mini">■</span> ${t("pipe_shared")}</p>`;
  };
})();
