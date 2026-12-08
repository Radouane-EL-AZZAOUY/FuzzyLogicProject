/* The code explorer — "scope mode": zoom from the whole system to packages, folders, files,
 * classes, functions and finally the code itself. Plus the global search. */
(function () {
  "use strict";
  const { esc, t, L, nf, codeBlock, markdown, highlight, hlRule, enhance } = window.FS;
  const CODE = () => window.FS_CODE;
  const DESC = () => window.FS_DESC || {};
  let FILES = null, DIRS = null;
  function index() {
    if (FILES) return;
    FILES = {}; DIRS = {};
    for (const d of CODE().dirs) DIRS[d] = { path: d, dirs: [], files: [] };
    for (const d of CODE().dirs) if (d) DIRS[parentOf(d)].dirs.push(d);
    for (const f of CODE().files) { FILES[f.path] = f; DIRS[f.dir].files.push(f); }
    for (const d of Object.values(DIRS)) { d.dirs.sort(); d.files.sort((a, b) => a.name.localeCompare(b.name)); }
  }
  const parentOf = (p) => (p.includes("/") ? p.slice(0, p.lastIndexOf("/")) : "");
  const baseName = (p) => (p ? p.split("/").pop() : CODE().project);
  const href = (path, qual) => `#/explorer/${path}${qual ? "::" + qual : ""}`;
  function dirStats(path) {
    let files = 0, lines = 0, symbols = 0;
    for (const f of CODE().files) {
      if (path === "" || f.path.startsWith(path + "/")) { files++; lines += f.lines; symbols += symbolsOf(f).length; }
    }
    return { files, lines, symbols };
  }
  const symbolsOf = (f) => (f.py || f.js || {}).symbols || [];
  const LANG_ICON = { python: "🐍", toml: "⚙️", csv: "📊", markdown: "📝", javascript: "🟨", css: "🎨", html: "🌐", yaml: "🔁", docker: "🐳", make: "🛠️", shell: "💲", batch: "🪟", powershell: "🪟", text: "📄" };
  const KIND_BADGE = { class: "C", function: "F", method: "M", property: "P", staticmethod: "S", classmethod: "S", nested: "N", route: "R", handler: "H", constant: "K" };
  const isTest = (f, s) => f.path.startsWith("tests/") && s.name.startsWith("test_");
  const kindOf = (f, s) => (isTest(f, s) ? "test" : s.kind);
  const badge = (f, s) => { const k = kindOf(f, s); return `<span class="kb k-${k}" title="${esc(t("kind_" + k))}">${k === "test" ? "T" : KIND_BADGE[k] || "?"}</span>`; };
  const symDesc = (f, qual) => L(((DESC()[f.path] || {}).symbols || {})[qual]);
  const fileDesc = (path) => DESC()[path] || {};
  const dirDesc = (path) => DESC()["dir:" + path] || {};

  // ------------------------------------------------------------------ squarified treemap
  function squarify(items, W, H) {
    const total = items.reduce((a, b) => a + b.value, 0) || 1;
    const scale = (W * H) / total;
    const out = [];
    let r = { x: 0, y: 0, w: W, h: H }, row = [];
    const worst = (rw, side) => {
      const s = rw.reduce((a, b) => a + b.area, 0);
      const mx = Math.max(...rw.map((x) => x.area)), mn = Math.min(...rw.map((x) => x.area));
      return Math.max((side * side * mx) / (s * s), (s * s) / (side * side * mn));
    };
    const layout = (rw) => {
      const s = rw.reduce((a, b) => a + b.area, 0);
      if (r.w >= r.h) {
        const cw = s / r.h; let yy = r.y;
        for (const it of rw) { const hh = it.area / cw; out.push({ ...it, x: r.x, y: yy, w: cw, h: hh }); yy += hh; }
        r = { x: r.x + cw, y: r.y, w: r.w - cw, h: r.h };
      } else {
        const rh = s / r.w; let xx = r.x;
        for (const it of rw) { const ww = it.area / rh; out.push({ ...it, x: xx, y: r.y, w: ww, h: rh }); xx += ww; }
        r = { x: r.x, y: r.y + rh, w: r.w, h: r.h - rh };
      }
    };
    for (const it of items.map((x) => ({ ...x, area: x.value * scale }))) {
      const side = Math.min(r.w, r.h);
      if (!row.length || worst(row.concat(it), side) <= worst(row, side)) row.push(it);
      else { layout(row); row = [it]; }
    }
    if (row.length) layout(row);
    return out;
  }
  function tmItems(path) {
    const d = DIRS[path];
    return [
      ...d.dirs.map((p) => ({ kind: "dir", path: p, value: Math.max(dirStats(p).lines, 8), label: baseName(p) })),
      ...d.files.map((f) => ({ kind: "file", path: f.path, value: Math.max(f.lines, 4), label: f.name, lang: f.lang })),
    ].sort((a, b) => b.value - a.value);
  }
  /** Two-level squarified treemap: big folder tiles show their own children inside them. */
  function treemap(path) {
    const narrow = window.innerWidth < 700;
    const W = 1000, H = narrow ? 1200 : 560, HEAD = 40, PAD = 5;
    const rects = squarify(tmItems(path), W, H);
    const inner = [];
    const nest = (list, level) => {
      for (const r of list) {
        if (r.kind !== "dir" || r.w < 150 || r.h < 140 || level > 2) continue;
        r.nested = true;
        const kids = squarify(tmItems(r.path), r.w - 2 * PAD, r.h - HEAD - PAD).map((c) => ({ ...c, x: c.x + r.x + PAD, y: c.y + r.y + HEAD, sub: true }));
        inner.push(...kids);
        nest(kids, level + 1);
      }
    };
    nest(rects, 1);
    const pos = (r) => `left:${(r.x / W) * 100}%;top:${(r.y / H) * 100}%;width:${(r.w / W) * 100}%;height:${(r.h / H) * 100}%`;
    const tile = (r, k) => {
      const area = r.w * r.h;
      const big = !r.nested && area > (r.sub ? 16000 : 26000), mid = r.nested || area > (r.sub ? 4500 : 6000);
      const sum = r.kind === "dir" ? dirDesc(r.path).summary : fileDesc(r.path).summary;
      const st = r.kind === "dir" ? dirStats(r.path) : null;
      const meta = r.kind === "dir" ? `${st.files} ${t("files")} · ${nf(st.lines)} ${t("lines")}` : `${nf(FILES[r.path].lines)} ${t("lines")}`;
      const tiny = area < (r.sub ? 1400 : 900);
      return `<a class="tm ${r.kind} lang-${r.lang || "dir"}${r.sub ? " sub" : ""}${r.nested ? " nested" : ""}" href="${href(r.path)}" data-zoom style="${pos(r)};--i:${k}" title="${esc(r.path)} — ${esc(meta)}">
        <span class="tm-in">${tiny ? "" : `<b>${r.kind === "dir" ? "📁" : LANG_ICON[r.lang] || "📄"} ${esc(r.label)}</b>`}${mid && !tiny ? `<small>${meta}</small>` : ""}${big && sum ? `<em>${L(sum).replace(/<[^>]+>/g, "")}</em>` : ""}</span></a>`;
    };
    return `<div class="treemap" dir="ltr" style="aspect-ratio:${W}/${H}">${rects.map(tile).join("")}${inner.map((r, k) => tile(r, rects.length + k)).join("")}</div>`;
  }

  // ------------------------------------------------------------------ scope bar + breadcrumbs
  function levelOf(path, sym) {
    if (sym) return sym.parent ? 5 : 4;
    if (path === "") return 0;
    if (FILES[path]) return 3;
    const parts = path.split("/");
    if ((parts[0] === "src" && parts.length === 2) || (parts[0] !== "src" && parts.length === 1) || path === "src") return 1;
    return 2;
  }
  function scopeBar(path, sym) {
    const lvl = levelOf(path, sym);
    const parts = path ? path.split("/") : [];
    const ancestors = [""];
    for (let k = 1; k <= parts.length; k++) ancestors.push(parts.slice(0, k).join("/"));
    const targets = {};
    for (const a of ancestors) targets[levelOf(a, null)] = targets[levelOf(a, null)] ?? a;
    for (const a of ancestors) if (levelOf(a, null) === 2) targets[2] = a; // deepest folder
    const file = FILES[path];
    const levels = [["🌐", "scope_system"], ["📦", "scope_package"], ["🗂️", "scope_folder"], ["📄", "scope_file"], ["🧱", "scope_symbol"], ["⚙️", "scope_member"]];
    return `<div class="scope" role="navigation" aria-label="${t("scope")}"><span class="scope-l">${t("scope")}</span>${levels.map(([ico, key], k) => {
      let h = null;
      if (k < 4 && targets[k] !== undefined) h = href(targets[k]);
      if (k === 4 && sym && file) h = href(path, sym.parent ? sym.parent.split(".")[0] : sym.qual);
      if (k === 5 && sym && sym.parent) h = href(path, sym.qual);
      const cls = k === lvl ? "on" : k < lvl ? "up" : "down";
      return `${k ? '<span class="scope-sep">›</span>' : ""}${h && k !== lvl ? `<a class="${cls}" href="${h}">${ico} ${t(key)}</a>` : `<span class="${cls}">${ico} ${t(key)}</span>`}`;
    }).join("")}<span class="scope-zoom"><button type="button" data-zoomout title="${t("zoomOut")}" ${lvl ? "" : "disabled"}>−</button><span class="lvl">${lvl}/5</span></span></div>`;
  }
  function crumbs(path, sym) {
    const parts = path ? path.split("/") : [];
    let html = `<a href="#/explorer">${esc(CODE().project)}</a>`;
    parts.forEach((p, k) => (html += `<span>/</span><a href="${href(parts.slice(0, k + 1).join("/"))}">${esc(p)}</a>`));
    if (sym) {
      const segs = sym.qual.split(".");
      segs.forEach((s, k) => (html += `<span>${k ? "." : "::"}</span><a href="${href(path, segs.slice(0, k + 1).join("."))}">${esc(s)}</a>`));
    }
    return `<nav class="crumbs" dir="ltr">${html}</nav>`;
  }
  function parentRoute(path, sym) {
    if (sym) return sym.parent ? href(path, sym.parent) : href(path);
    return path ? href(parentOf(path)) : null;
  }

  // ------------------------------------------------------------------ tree (left)
  const expanded = new Set(["", "src"]);
  function tree(curPath, curSym) {
    const parts = curPath ? curPath.split("/") : [];
    for (let k = 0; k <= parts.length; k++) expanded.add(parts.slice(0, k).join("/"));
    const node = (dir, depth) => {
      const d = DIRS[dir];
      let html = "";
      for (const sub of d.dirs) {
        const open = expanded.has(sub);
        html += `<li><div class="tn dir ${sub === curPath ? "on" : ""}" style="--d:${depth}"><button type="button" class="tw" data-toggle="${esc(sub)}">${open ? "▾" : "▸"}</button><a href="${href(sub)}">📁 ${esc(baseName(sub))}</a></div>${open ? `<ul>${node(sub, depth + 1)}</ul>` : ""}</li>`;
      }
      for (const f of d.files) {
        const on = f.path === curPath;
        let kids = "";
        if (on && symbolsOf(f).length) {
          kids = `<ul>${symbolsOf(f).filter((s) => !s.parent && s.kind !== "constant").map((s) => `<li><div class="tn sym ${curSym && (curSym.qual === s.qual || curSym.qual.startsWith(s.qual + ".")) ? "on" : ""}" style="--d:${depth + 1}">${badge(f, s)}<a href="${href(f.path, s.qual)}">${esc(s.name)}</a></div></li>`).join("")}</ul>`;
        }
        html += `<li><div class="tn file ${on && !curSym ? "on" : ""}" style="--d:${depth}"><span class="tw"></span><a href="${href(f.path)}">${LANG_ICON[f.lang] || "📄"} ${esc(f.name)}</a></div>${kids}</li>`;
      }
      return html;
    };
    return `<div class="tn root ${curPath === "" ? "on" : ""}"><a href="#/explorer">🌐 ${esc(CODE().project)}</a></div><ul class="tree-ul">${node("", 0)}</ul>`;
  }

  // ------------------------------------------------------------------ views
  function descBlock(d) {
    if (!d || (!d.summary && !d.details)) return `<p class="muted">${t("noDescription")}</p>`;
    return `<p class="lead-s">${L(d.summary)}</p>${d.details ? `<div class="details">${L(d.details)}</div>` : ""}`;
  }
  function viewDir(path) {
    const d = DIRS[path];
    const st = dirStats(path);
    const isRoot = path === "";
    const kids = [...d.dirs.map((p) => ({ p, dir: true })), ...d.files.map((f) => ({ p: f.path, dir: false }))];
    return `<header class="xh"><span class="xh-ico">${isRoot ? "🌐" : "📁"}</span><div><h1>${esc(isRoot ? CODE().project : baseName(path) + "/")}</h1>
        <p class="xh-meta"><code>${esc(path || "/")}</code> · ${st.files} ${t("files")} · ${nf(st.lines)} ${t("lines")} · ${nf(st.symbols)} ${t("symbols")}</p></div></header>
      ${descBlock(dirDesc(path))}
      ${isRoot ? `<div class="cards">${["src/fuzzyengine", "src/fuzzyscout", "src/fuzzyirrigation"].map((p, k) => `<a class="card" style="--i:${k}" href="${href(p)}"><span class="card-ico">${["⚙️", "⚽", "💧"][k]}</span><h4>${esc(baseName(p))}</h4><p>${L(dirDesc(p).summary)}</p></a>`).join("")}<a class="card" href="#/architecture"><span class="card-ico">🏛️</span><h4>${t("nav_architecture")}</h4><p>${t("xp_arch_link")}</p></a></div>` : ""}
      <h3 class="xs">${t("xp_map")} <small class="muted">${t("xp_map_note")}</small></h3>${treemap(path)}
      <h3 class="xs">${t("xp_contents")}</h3>
      <div class="child-list">${kids.map(({ p, dir }, k) => {
        const f = FILES[p];
        const sum = dir ? dirDesc(p).summary : fileDesc(p).summary;
        const meta = dir ? `${dirStats(p).files} ${t("files")} · ${nf(dirStats(p).lines)} ${t("lines")}` : `${f.lang} · ${nf(f.lines)} ${t("lines")}${symbolsOf(f).length ? ` · ${symbolsOf(f).length} ${t("symbols")}` : ""}`;
        return `<a class="child" style="--i:${k}" href="${href(p)}" data-zoom><span class="ci">${dir ? "📁" : LANG_ICON[f.lang] || "📄"}</span><span class="cn"><b>${esc(baseName(p))}${dir ? "/" : ""}</b><small>${meta}</small></span><span class="cs">${L(sum)}</span></a>`;
      }).join("")}</div>`;
  }

  function anatomy(f) {
    const syms = symbolsOf(f).filter((s) => !s.parent);
    if (!syms.length || !f.lines) return "";
    return `<h3 class="xs">${t("xp_anatomy")} <small class="muted">${t("xp_anatomy_note")}</small></h3><div class="anatomy" dir="ltr">${syms.map((s) => {
      const left = ((s.line - 1) / f.lines) * 100, width = Math.max(0.35, ((s.end - s.line + 1) / f.lines) * 100);
      return `<a href="${href(f.path, s.qual)}" class="seg-a k-${kindOf(f, s)}" style="left:${left}%;width:${width}%" title="${esc(s.qual)} · ${s.line}–${s.end}"></a>`;
    }).join("")}</div><div class="anatomy-legend">${["class", "function", "constant", "test", "route"].filter((k) => syms.some((s) => kindOf(f, s) === k || (k === "route" && s.kind === "route"))).map((k) => `<span><i class="k-${k}"></i>${t("kind_" + k)}</span>`).join("")}</div>`;
  }
  function symbolCard(f, s, k) {
    const kids = symbolsOf(f).filter((c) => c.parent === s.qual);
    return `<div class="sym-card" style="--i:${k}"><a class="sym-head" href="${href(f.path, s.qual)}" data-zoom>${badge(f, s)}<b>${esc(s.name)}</b>${s.flags.map((x) => `<span class="flag">${esc(x)}</span>`).join("")}<span class="sym-lines">L${s.line}–${s.end}</span></a>
      <pre class="sig" dir="ltr"><code>${highlight(s.kind === "constant" ? s.sig : (s.decorators.length ? s.decorators.map((d) => "@" + d).join("\n") + "\n" : "") + s.sig, f.lang === "javascript" ? "javascript" : "python")}</code></pre>
      <div class="sym-desc">${symDesc(f, s.qual) || `<span class="muted">${t("noDescription")}</span>`}</div>
      ${kids.length ? `<div class="members">${kids.map((c) => `<a href="${href(f.path, c.qual)}" class="member" title="${esc(symDesc(f, c.qual).replace(/<[^>]+>/g, ""))}">${badge(f, c)}${esc(c.name)}</a>`).join("")}</div>` : ""}</div>`;
  }
  function specialView(f) {
    if (f.lang === "markdown") return `<div class="md-wrap">${markdown(f.source, f.dir)}</div>`;
    if (f.lang === "csv") {
      const rows = f.source.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
      const sep = (rows[0].match(/;/g) || []).length > (rows[0].match(/,/g) || []).length ? ";" : ",";
      return `<div class="table-wrap csv" dir="ltr"><table><thead><tr>${rows[0].split(sep).map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.split(sep).map((c) => `<td class="${/\.\./.test(c) ? "iv" : /^[a-z]/.test(c) && !/^P\d/.test(c) ? "cat" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    }
    if (f.toml) return tomlView(f);
    return "";
  }
  function tomlView(f) {
    const T = f.toml;
    const C = window.FS_CHART;
    let html = "";
    const lib = f.path.startsWith("src/fuzzyscout/") ? window.FZ.scoutLibrary() : {};
    const varCard = (spec) => {
      const v = spec.ref ? lib[spec.ref] : window.FZ.variable(spec);
      if (!v) return `<div class="var-card"><code>${esc(spec.ref || spec.name)}</code></div>`;
      return `<div class="var-card"><h5><code>${esc(v.name)}</code> <small>${esc(v.unit)}</small>${spec.ref ? ` <a class="ref" href="${href("src/fuzzyscout/knowledge/variables.toml")}">ref</a>` : ""}</h5><p class="small muted">${esc(v.description)}</p>${C.chart(v, { h: 120, w: 320, fill: true })}<p class="small" dir="ltr">${v.terms.map((tm) => `<code>${esc(tm.label)}=${tm.kind}(${tm.params.join(",")})</code>`).join(" ")}</p></div>`;
    };
    if (T.system) html += `<div class="kv-box"><b>[system]</b> ${Object.entries(T.system).map(([k, v]) => `<code>${esc(k)} = ${esc(JSON.stringify(v))}</code>`).join(" ")}</div>`;
    if (T.inputs) html += `<h3 class="xs">${t("kb_inputs")}</h3><div class="var-grid">${T.inputs.map(varCard).join("")}</div>`;
    if (T.outputs) html += `<h3 class="xs">${t("kb_outputs")}</h3><div class="var-grid">${T.outputs.map(varCard).join("")}</div>`;
    if (T.rules) html += `<h3 class="xs">${t("kb_rules")} (${T.rules.length})</h3><ol class="rules static">${T.rules.map((r, k) => `<li><span class="rid">${esc(r.id || "R" + (k + 1))}</span><span class="rtext" dir="ltr">${hlRule(r.text)}${r.description ? `<small class="muted"> — ${esc(r.description)}</small>` : ""}</span>${r.weight !== undefined ? `<span class="w">w = ${r.weight}</span>` : ""}</li>`).join("")}</ol>`;
    if (T.variables) html += `<h3 class="xs">${t("kb_library")} (${T.variables.length})</h3><div class="var-grid">${T.variables.map(varCard).join("")}</div>`;
    if (T.positions) html += `<h3 class="xs">${t("kb_positions")}</h3><div class="pos-list">${T.positions.map((p) => `<div class="pos"><b><code>${esc(p.code)}</code> ${esc(p.label)}</b><p class="small muted">${esc(p.description || "")}</p><div class="pipe-s" dir="ltr">${p.stages.map((s) => `<a class="stg" href="${href("src/fuzzyscout/knowledge/" + s)}">${esc(s)}</a>`).join('<span class="pa">➜</span>')}</div></div>`).join("")}</div>`;
    if (T.project) html += `<div class="kv-box">${Object.entries(T.project).filter(([, v]) => v).map(([k, v]) => `<div><b>${esc(k)}</b> <code>${esc(typeof v === "string" ? v : JSON.stringify(v))}</code></div>`).join("")}</div>`;
    return html;
  }
  function relations(f) {
    if (!f.py || (!f.py.deps.length && !f.py.usedBy.length)) return "";
    const chips = (list) => list.map((p) => `<a class="rel" href="${href(p)}">${esc(p.replace(/^src\//, ""))}</a>`).join("") || `<span class="muted">—</span>`;
    return `<div class="rels"><div><h5>⬅ ${t("xp_imports")}</h5>${chips(f.py.deps)}</div><div><h5>➡ ${t("xp_usedby")}</h5>${chips(f.py.usedBy)}</div></div>`;
  }
  function viewFile(f) {
    const syms = symbolsOf(f);
    const top = syms.filter((s) => !s.parent);
    const groups = [
      ["xp_classes", top.filter((s) => s.kind === "class")],
      ["xp_functions", top.filter((s) => s.kind !== "class" && s.kind !== "constant" && !isTest(f, s))],
      ["xp_tests", top.filter((s) => isTest(f, s))],
      ["xp_constants", top.filter((s) => s.kind === "constant")],
    ].filter(([, list]) => list.length);
    const special = specialView(f);
    const counts = groups.map(([key, list]) => `${list.length} ${t(key).toLowerCase()}`).join(" · ");
    return `<header class="xh"><span class="xh-ico">${LANG_ICON[f.lang] || "📄"}</span><div><h1>${esc(f.name)}</h1>
        <p class="xh-meta"><code>${esc(f.path)}</code> · ${esc(f.lang)} · ${nf(f.lines)} ${t("lines")}${counts ? " · " + counts : ""}${f.py && f.py.module ? ` · <code>import ${esc(f.py.module)}</code>` : ""}</p></div></header>
      ${descBlock(fileDesc(f.path))}
      ${f.py && f.py.doc ? `<details class="docstring" open><summary>${t("xp_module_doc")}</summary><pre dir="ltr">${esc(f.py.doc)}</pre></details>` : ""}
      ${relations(f)}${anatomy(f)}
      ${groups.map(([key, list]) => `<h3 class="xs">${t(key)} <small class="muted">(${list.length})</small></h3><div class="sym-grid">${list.map((s, k) => symbolCard(f, s, k)).join("")}</div>`).join("")}
      ${special ? `<h3 class="xs">${t("xp_rendered")}</h3>${special}` : ""}
      <details class="source" ${f.lines <= 260 || !special ? "open" : ""}><summary>${t("xp_source")} <small class="muted">(${nf(f.lines)} ${t("lines")})</small></summary>${f.lines ? codeBlock(f.source, f.lang, { title: f.path }) : `<p class="muted">${t("xp_empty")}</p>`}</details>`;
  }
  function viewSymbol(f, s) {
    const syms = symbolsOf(f);
    const siblings = syms.filter((x) => x.parent === s.parent && x.kind !== "constant");
    const i = siblings.indexOf(s);
    const prev = siblings[i - 1], next = siblings[i + 1];
    const kids = syms.filter((c) => c.parent === s.qual);
    const lines = f.source.split("\n").slice(s.line - 1, s.end).join("\n");
    const lang = f.lang === "javascript" ? "javascript" : "python";
    return `<header class="xh"><span class="xh-ico big-badge">${badge(f, s)}</span><div><h1 dir="ltr">${esc(s.qual)}</h1>
        <p class="xh-meta">${t("kind_" + kindOf(f, s))}${s.flags.map((x) => ` · <span class="flag">${esc(x)}</span>`).join("")} · <a href="${href(f.path)}"><code>${esc(f.path)}</code></a> · ${t("xp_lines_range", { a: s.line, b: s.end })}${s.parent ? ` · ${t("xp_in")} <a href="${href(f.path, s.parent)}"><code>${esc(s.parent)}</code></a>` : ""}</p></div></header>
      <pre class="sig big" dir="ltr"><code>${highlight((s.decorators.length ? s.decorators.map((d) => "@" + d).join("\n") + "\n" : "") + s.sig, lang)}</code></pre>
      <div class="sym-desc big">${symDesc(f, s.qual) || `<span class="muted">${t("noDescription")}</span>`}</div>
      ${s.doc ? `<details class="docstring" open><summary>${t("xp_docstring")}</summary><pre dir="ltr">${esc(s.doc)}</pre></details>` : ""}
      ${kids.length ? `<h3 class="xs">${t("xp_members")} <small class="muted">(${kids.length})</small></h3><div class="sym-grid">${kids.filter((c) => c.kind !== "constant").map((c, k) => symbolCard(f, c, k)).join("")}</div>` : ""}
      <h3 class="xs">${t("xp_code")}</h3>${codeBlock(lines, lang, { title: `${f.path} · L${s.line}–${s.end}`, start: s.line })}
      <div class="sib-nav">${prev ? `<a href="${href(f.path, prev.qual)}">← ${esc(prev.name)}</a>` : "<span></span>"}<a href="${parentRoute(f.path, s)}">↑ ${t("zoomOut")}</a>${next ? `<a href="${href(f.path, next.qual)}">${esc(next.name)} →</a>` : "<span></span>"}</div>`;
  }

  // ------------------------------------------------------------------ render
  let lastDepth = 0, zoomOrigin = null;
  function render(host, rest, fresh) {
    index();
    const [pathRaw, qual] = (rest || "").split("::");
    let path = (pathRaw || "").replace(/\/$/, "");
    if (!FILES[path] && !DIRS[path]) path = "";
    const f = FILES[path];
    const sym = f && qual ? symbolsOf(f).find((s) => s.qual === qual) : null;
    if (fresh || !host.querySelector(".xp")) {
      host.innerHTML = `<div class="xp"><aside class="xp-tree"><div class="xp-tree-h">${t("xp_tree")}</div><div class="xp-tree-b"></div></aside><section class="xp-main"><div class="xp-top"></div><div class="xp-view"></div></section></div>`;
      host.addEventListener("click", (e) => {
        const tog = e.target.closest("[data-toggle]");
        if (tog) { const p = tog.dataset.toggle; expanded.has(p) ? expanded.delete(p) : expanded.add(p); host.querySelector(".xp-tree-b").innerHTML = tree(currentPath, currentSym); return; }
        const z = e.target.closest("[data-zoom]");
        if (z) { const r = z.getBoundingClientRect(); zoomOrigin = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
        if (e.target.closest("[data-zoomout]")) { const up = parentRoute(currentPath, currentSym); if (up) location.hash = up; }
      });
    }
    currentPath = path; currentSym = sym;
    const treeBox = host.querySelector(".xp-tree-b");
    const scroll = treeBox.scrollTop;
    treeBox.innerHTML = tree(path, sym);
    treeBox.scrollTop = scroll;
    const on = treeBox.querySelector(".tn.on");
    if (on && fresh) on.scrollIntoView({ block: "center" });
    host.querySelector(".xp-top").innerHTML = scopeBar(path, sym) + crumbs(path, sym);
    const view = host.querySelector(".xp-view");
    view.innerHTML = sym ? viewSymbol(f, sym) : f ? viewFile(f) : viewDir(path);
    const depth = levelOf(path, sym) * 10 + (path ? path.split("/").length : 0);
    view.classList.remove("zoom-in", "zoom-out");
    void view.offsetWidth;
    if (zoomOrigin && depth > lastDepth) {
      const vr = view.getBoundingClientRect();
      view.style.transformOrigin = `${zoomOrigin.x - vr.left}px ${Math.max(0, zoomOrigin.y - vr.top)}px`;
    } else view.style.transformOrigin = "50% 0";
    view.classList.add(depth >= lastDepth ? "zoom-in" : "zoom-out");
    zoomOrigin = null; lastDepth = depth;
    enhance(view);
    const main = document.querySelector(".xp-main");
    if (main && main.getBoundingClientRect().top < 0) window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = `${sym ? sym.qual + " · " : ""}${baseName(path)} — ${t("siteTitle")}`;
  }
  let currentPath = "", currentSym = null;
  window.addEventListener("keydown", (e) => {
    if (document.body.dataset.page !== "explorer" || /input|textarea|select/i.test(document.activeElement.tagName)) return;
    if (e.key === "Escape" || e.key === "Backspace") { const up = parentRoute(currentPath, currentSym); if (up) { e.preventDefault(); location.hash = up; } }
  });

  // ------------------------------------------------------------------ global search
  function searchIndex() {
    index();
    const items = [];
    for (const d of CODE().dirs) if (d) items.push({ type: "dir", label: d + "/", sub: L(dirDesc(d).summary), href: href(d), key: d.toLowerCase() });
    for (const f of CODE().files) {
      items.push({ type: "file", icon: LANG_ICON[f.lang], label: f.path, sub: L(fileDesc(f.path).summary), href: href(f.path), key: f.path.toLowerCase() });
      for (const s of symbolsOf(f)) items.push({ type: "sym", f, s, label: s.qual, sub: `${f.path} · ${symDesc(f, s.qual)}`, href: href(f.path, s.qual), key: s.qual.toLowerCase() });
    }
    for (const [k, p] of Object.entries(window.FS_PAGES || {})) {
      items.push({ type: "page", icon: "📖", label: L(p.title), sub: L(p.intro), href: `#/${k}`, key: L(p.title).toLowerCase() });
      for (const s of p.sections || []) items.push({ type: "page", icon: "§", label: `${L(p.title)} › ${L(s.title)}`, sub: "", href: `#/${k}/${s.id}`, key: L(s.title).toLowerCase() });
    }
    return items;
  }
  function setupSearch() {
    const input = document.getElementById("search-input");
    const box = document.getElementById("search-results");
    let items = null, sel = 0, results = [];
    const strip = (s) => String(s).replace(/<[^>]+>/g, "");
    const run = () => {
      const q = input.value.trim().toLowerCase();
      if (!q) { box.hidden = true; return; }
      if (!items || items.lang !== window.FS.S.lang) { items = searchIndex(); items.lang = window.FS.S.lang; }
      const scored = [];
      for (const it of items) {
        let sc = 0;
        const name = it.key.split(/[/.]/).pop();
        if (name === q) sc = 100; else if (name.startsWith(q)) sc = 80; else if (it.key.includes(q)) sc = 60;
        else if (strip(it.sub).toLowerCase().includes(q)) sc = 20;
        if (sc) scored.push([sc - it.label.length / 100 + (it.type === "file" ? 5 : it.type === "page" ? 3 : 0), it]);
      }
      results = scored.sort((a, b) => b[0] - a[0]).slice(0, 40).map((x) => x[1]);
      sel = 0;
      box.innerHTML = results.length ? results.map((it, k) => `<a href="${it.href}" class="sr ${k === sel ? "on" : ""}" data-k="${k}">${it.type === "sym" ? badge(it.f, it.s) : `<span class="sr-i">${it.icon || "📁"}</span>`}<span><b>${esc(it.label)}</b><small>${esc(strip(it.sub).slice(0, 140))}</small></span></a>`).join("") : `<p class="muted">${t("searchNoResults")}</p>`;
      box.hidden = false;
    };
    const move = (d) => {
      const links = box.querySelectorAll(".sr");
      if (!links.length) return;
      sel = (sel + d + links.length) % links.length;
      links.forEach((a, k) => a.classList.toggle("on", k === sel));
      links[sel].scrollIntoView({ block: "nearest" });
    };
    input.addEventListener("input", run);
    input.addEventListener("focus", run);
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter" && results[sel]) { location.hash = results[sel].href; box.hidden = true; input.blur(); }
      else if (e.key === "Escape") { box.hidden = true; input.blur(); }
    });
    box.addEventListener("click", () => { box.hidden = true; input.value = ""; });
    document.addEventListener("click", (e) => { if (!e.target.closest(".search")) box.hidden = true; });
    window.addEventListener("keydown", (e) => {
      if ((e.key === "/" || (e.key === "k" && (e.ctrlKey || e.metaKey))) && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); }
    });
  }

  window.FS_EXPLORER = { render, squarify };
  window.FS_SEARCH = { setup: setupSearch };
})();
