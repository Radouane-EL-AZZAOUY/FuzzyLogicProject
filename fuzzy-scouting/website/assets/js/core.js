/* Core of the documentation website: language & theme state, translation helpers,
 * syntax highlighter, mini Markdown renderer, block renderer (FS_PAGES format), router. */
(function () {
  "use strict";
  const LANGS = ["fr", "en", "ar"];
  const store = {
    get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };
  const urlLang = new URLSearchParams(location.search).get("lang");
  const S = {
    lang: LANGS.includes(urlLang) ? urlLang : store.get("fs-lang", (navigator.language || "fr").slice(0, 2)),
    route: "", depth: 0,
  };
  if (!LANGS.includes(S.lang)) S.lang = "fr";

  // ------------------------------------------------------------------ text helpers
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /** Translated value: string stays as is, {fr,en,ar} picks the current language. */
  const L = (v) => {
    if (v == null) return "";
    if (typeof v !== "object") return String(v);
    return v[S.lang] || v.en || v.fr || "";
  };
  /** UI string by key. */
  const t = (key, vars) => {
    const entry = (window.FS_I18N.ui || {})[key];
    let s = entry ? L(entry) : key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
    return s;
  };
  const nf = (v, d = 0) => Number(v).toLocaleString(S.lang === "ar" ? "ar-MA" : S.lang, { maximumFractionDigits: d, minimumFractionDigits: d });
  const fmt = (v, d = 2) => (Math.round(v * 10 ** d) / 10 ** d).toString();

  // ------------------------------------------------------------------ syntax highlighter
  const KW = {
    python: "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case type",
    javascript: "async await break case catch class const continue default delete do else export extends finally for function if import in instanceof let new of return switch this throw try typeof var void while yield null true false undefined",
    shell: "if then else elif fi for in do done case esac function return exit export local while until echo set source",
    powershell: "param if else elseif foreach for while function return switch try catch finally throw exit begin process end",
    batch: "echo off on set if else goto call exit not exist defined errorlevel setlocal endlocal",
  };
  const kwSets = {};
  for (const [k, v] of Object.entries(KW)) kwSets[k] = new Set(v.split(" "));
  const PY_BUILTINS = new Set("self cls print len range dict list tuple set frozenset str int float bool isinstance super property staticmethod classmethod dataclass field sorted min max sum any all zip enumerate map filter iter next open Path Exception ValueError TypeError KeyError".split(" "));
  const R = (re) => new RegExp(re.source, "y" + re.flags.replace(/[gy]/g, ""));
  const RULES = {
    python: [
      ["com", /#[^\n]*/], ["str", /[rRbBfFuU]{0,2}("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/],
      ["dec", /@[\w.]+/], ["num", /\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?\b/], ["word", /[A-Za-z_]\w*/],
    ],
    javascript: [
      ["com", /\/\/[^\n]*|\/\*[\s\S]*?\*\//], ["str", /`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/],
      ["num", /\b\d+(?:\.\d+)?\b/], ["word", /[A-Za-z_$][\w$]*/],
    ],
    toml: [
      ["com", /#[^\n]*/], ["sec", /^[ \t]*\[\[?[^\]\n]+\]\]?/m], ["str", /"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'[^'\n]*'/],
      ["key", /[A-Za-z_][\w.-]*(?=\s*=)/], ["num", /-?\b\d+(?:\.\d+)?\b/], ["kw", /\b(?:true|false)\b/],
    ],
    json: [
      ["key", /"(?:\\.|[^"\\])*"(?=\s*:)/], ["str", /"(?:\\.|[^"\\])*"/], ["num", /-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b/], ["kw", /\b(?:true|false|null)\b/],
    ],
    shell: [
      ["com", /(?:^|(?<=\s))#[^\n]*/], ["str", /"(?:\\.|[^"\\])*"|'[^']*'/], ["var", /\$\{?[\w:]+\}?|%\w+%/],
      ["flag", /(?<=\s)--?[\w-]+/], ["num", /\b\d+(?:\.\d+)?\b/], ["word", /[A-Za-z_][\w-]*/],
    ],
    css: [
      ["com", /\/\*[\s\S]*?\*\//], ["str", /"[^"\n]*"|'[^'\n]*'/], ["key", /[\w-]+(?=\s*:[^{;]*[;}])/],
      ["var", /--[\w-]+/], ["num", /-?\b\d+(?:\.\d+)?(?:px|rem|em|%|s|ms|vh|vw|fr|deg)?\b/], ["sec", /[.#]?[\w-]+(?=[^;{}]*\{)/], ["kw", /#[0-9a-fA-F]{3,8}\b/],
    ],
    html: [
      ["com", /<!--[\s\S]*?-->/], ["sec", /<\/?[\w-]+/], ["key", /[\w-]+(?==)/], ["str", /"[^"]*"|'[^']*'/], ["sec2", /\/?>/],
    ],
    markdown: [
      ["sec", /^#{1,6} [^\n]*/m], ["str", /```[\s\S]*?```|`[^`\n]+`/], ["kw", /\*\*[^*\n]+\*\*/], ["key", /^[ \t]*(?:[-*]|\d+\.) /m], ["com", /^>[^\n]*/m],
    ],
    yaml: [["com", /#[^\n]*/], ["key", /[\w.-]+(?=\s*:)/], ["str", /"[^"\n]*"|'[^'\n]*'/], ["num", /\b\d+(?:\.\d+)?\b/]],
    rule: [],
  };
  RULES.bash = RULES.shell; RULES.powershell = RULES.shell; RULES.batch = RULES.shell;
  RULES.make = RULES.shell; RULES.docker = RULES.shell; RULES.http = RULES.shell;
  const COMPILED = {};
  for (const [k, rules] of Object.entries(RULES)) COMPILED[k] = rules.map(([c, re]) => [c, R(re)]);

  function highlight(code, lang) {
    if (lang === "rule") return hlRule(code);
    const rules = COMPILED[lang];
    if (!rules || !rules.length || code.length > 400000) return esc(code);
    const kws = kwSets[lang] || kwSets[lang === "bash" || lang === "make" || lang === "docker" ? "shell" : lang];
    let out = "", plain = "", i = 0, prev = "";
    const flush = () => { if (plain) { out += esc(plain); plain = ""; } };
    while (i < code.length) {
      let hit = null;
      for (const [cls, re] of rules) {
        re.lastIndex = i;
        const m = re.exec(code);
        if (m && m[0].length) { hit = [cls, m[0]]; break; }
      }
      if (!hit) { plain += code[i++]; continue; }
      let [cls, text] = hit;
      if (cls === "word") {
        if (kws && kws.has(text)) cls = "kw";
        else if (lang === "python" && PY_BUILTINS.has(text)) cls = "bi";
        else if (/^(def|class|function)$/.test(prev)) cls = "fn";
        else if (/^[A-Z][A-Z0-9_]{2,}$/.test(text)) cls = "const";
        else if (/^[A-Z]/.test(text) && lang !== "shell") cls = "type";
        else { plain += text; i += text.length; prev = text; continue; }
      }
      if (cls !== "word") prev = text;
      flush();
      out += text.split("\n").map((part) => (part ? `<span class="tk-${cls}">${esc(part)}</span>` : "")).join("\n");
      i += text.length;
    }
    flush();
    return out;
  }
  const RULE_KW = /^(si|alors|et|ou|non|est|n'est|pas|if|then|and|or|not|is|regle|règle|rule)$/i;
  const RULE_MOD = /^(très|tres|assez|plutôt|plutot|extrêmement|extremement|very|somewhat|extremely)$/i;
  function hlRule(text) {
    const parts = String(text).split(/(\s+|[()])/);
    let expectTerm = false;
    return parts.map((p) => {
      if (!p.trim() || p === "(" || p === ")") return esc(p);
      if (RULE_KW.test(p)) { expectTerm = /^(est|is|pas|not)$/i.test(p) ? true : expectTerm && /^(not)$/i.test(p); return `<span class="rk">${esc(p)}</span>`; }
      if (RULE_MOD.test(p)) return `<span class="rm">${esc(p)}</span>`;
      const cls = expectTerm ? "rt" : "rv";
      expectTerm = false;
      return `<span class="${cls}">${esc(p)}</span>`;
    }).join("");
  }

  function codeBlock(code, lang, { title = "", start = 1, numbers = true, highlightLines = null, id = "" } = {}) {
    const lines = highlight(code.replace(/\n$/, ""), lang).split("\n");
    const body = lines.map((l, k) => {
      const n = start + k;
      const hot = highlightLines && n >= highlightLines[0] && n <= highlightLines[1] ? " hot" : "";
      return `<span class="ln${hot}" data-n="${n}">${numbers ? `<i>${n}</i>` : ""}${l || " "}</span>`;
    }).join("");
    return `<figure class="code" ${id ? `id="${id}"` : ""} dir="ltr">
      <figcaption><span class="lang">${esc(title || lang)}</span><button class="copy" type="button" data-copy>${t("copy")}</button></figcaption>
      <pre><code class="${numbers ? "numbered" : ""}">${body}</code></pre><textarea hidden>${esc(code)}</textarea></figure>`;
  }

  // ------------------------------------------------------------------ mini markdown
  function inlineMd(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, txt, href) => `<a href="${mdHref(href)}">${txt}</a>`);
  }
  let mdBase = "";
  function mdHref(href) {
    if (/^https?:/.test(href)) return href + '" target="_blank" rel="noopener';
    if (href.startsWith("#")) return href;
    const parts = (mdBase ? mdBase.split("/") : []);
    for (const seg of href.split("#")[0].split("/")) {
      if (seg === "..") parts.pop(); else if (seg && seg !== ".") parts.push(seg);
    }
    return "#/explorer/" + parts.join("/");
  }
  function markdown(src, base = "") {
    mdBase = base;
    const lines = src.replace(/\r/g, "").split("\n");
    let html = "", i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (/^```/.test(line)) {
        const lang = line.slice(3).trim() || "text"; const buf = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
        i++;
        html += codeBlock(buf.join("\n"), lang === "mermaid" ? "text" : lang, { title: lang, numbers: false });
        continue;
      }
      if (/^#{1,6} /.test(line)) {
        const lvl = Math.min(6, line.match(/^#+/)[0].length + 1);
        html += `<h${lvl}>${inlineMd(line.replace(/^#+ /, ""))}</h${lvl}>`; i++; continue;
      }
      if (/^\|/.test(line)) {
        const rows = [];
        while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
        const cells = (r) => r.replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim());
        const body = rows.filter((r, k) => k !== 1 || !/^[\s|:-]+$/.test(r));
        html += `<div class="table-wrap"><table><thead><tr>${cells(body[0]).map((c) => `<th>${inlineMd(c)}</th>`).join("")}</tr></thead><tbody>${body.slice(1).map((r) => `<tr>${cells(r).map((c) => `<td>${inlineMd(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
        continue;
      }
      if (/^\s*([-*]|\d+\.) /.test(line)) {
        const ordered = /^\s*\d+\./.test(line); const items = [];
        while (i < lines.length && (/^\s*([-*]|\d+\.) /.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
          if (/^\s*([-*]|\d+\.) /.test(lines[i])) items.push(lines[i].replace(/^\s*([-*]|\d+\.) /, ""));
          else items[items.length - 1] += " " + lines[i].trim();
          i++;
        }
        html += `<${ordered ? "ol" : "ul"}>${items.map((x) => `<li>${inlineMd(x)}</li>`).join("")}</${ordered ? "ol" : "ul"}>`;
        continue;
      }
      if (/^>/.test(line)) {
        const buf = [];
        while (i < lines.length && /^>/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""));
        html += `<blockquote>${inlineMd(buf.join(" "))}</blockquote>`; continue;
      }
      if (!line.trim()) { i++; continue; }
      const buf = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,6} |```|\||>|\s*([-*]|\d+\.) )/.test(lines[i])) buf.push(lines[i++]);
      html += `<p>${inlineMd(buf.join(" "))}</p>`;
    }
    return `<div class="md">${html}</div>`;
  }

  // ------------------------------------------------------------------ blocks
  let uid = 0;
  function renderBlocks(blocks) { return (blocks || []).map(renderBlock).join(""); }
  function renderBlock(b) {
    if (b.p) return `<p class="reveal">${L(b.p)}</p>`;
    if (b.h3) return `<h3 class="reveal">${L(b.h3)}</h3>`;
    if (b.list) {
      const tag = b.ordered ? "ol" : "ul";
      return `<${tag} class="reveal">${b.list.map((x) => `<li>${L(x)}</li>`).join("")}</${tag}>`;
    }
    if (b.code !== undefined) return `<div class="reveal">${codeBlock(L(b.code), b.lang || "text", { title: L(b.title) || b.lang, numbers: false })}</div>`;
    if (b.tabs) {
      const id = "tabs" + ++uid;
      return `<div class="tabs reveal" id="${id}"><div class="tab-bar" role="tablist">${b.tabs.map((tb, k) => `<button type="button" role="tab" class="${k ? "" : "on"}" data-tab="${k}">${L(tb.label)}</button>`).join("")}</div>${b.tabs.map((tb, k) => `<div class="tab-panel ${k ? "" : "on"}" data-panel="${k}">${renderBlocks(tb.blocks)}</div>`).join("")}</div>`;
    }
    if (b.table) {
      const cell = (c, tag) => `<${tag}>${L(c)}</${tag}>`;
      return `<div class="table-wrap reveal"><table><thead><tr>${b.table.head.map((c) => cell(c, "th")).join("")}</tr></thead><tbody>${b.table.rows.map((r) => `<tr>${r.map((c) => cell(c, "td")).join("")}</tr>`).join("")}</tbody></table></div>`;
    }
    if (b.callout) {
      const icon = { info: "ℹ️", tip: "💡", warn: "⚠️" }[b.kind || "info"] || "ℹ️";
      return `<div class="callout ${b.kind || "info"} reveal"><span class="ci">${icon}</span><div>${L(b.callout)}</div></div>`;
    }
    if (b.steps) {
      return `<ol class="steps reveal">${b.steps.map((s, k) => `<li style="--i:${k}"><span class="sn">${k + 1}</span><div class="sb"><h4>${L(s.title)}</h4><p>${L(s.body)}</p>${s.code ? codeBlock(L(s.code), s.lang || "bash", { numbers: false }) : ""}</div></li>`).join("")}</ol>`;
    }
    if (b.terminal) {
      const data = esc(JSON.stringify(b.terminal.map((x) => ({ cmd: L(x.cmd), out: L(x.out) }))));
      return `<div class="terminal reveal" data-terminal="${data}" dir="ltr"><div class="term-bar"><i></i><i></i><i></i><span>${esc(L(b.title) || "terminal")}</span><button type="button" class="replay" title="${t("replay")}">↻</button></div><pre class="term-body"></pre></div>`;
    }
    if (b.endpoint) {
      const e = b.endpoint;
      const extra = (label, json) => json ? `<details><summary>${label}</summary>${codeBlock(json, "json", { numbers: false })}</details>` : "";
      return `<div class="endpoint reveal"><div class="ep-head" dir="ltr"><span class="method m-${esc(e.method).toLowerCase()}">${esc(e.method)}</span><code>${esc(e.path)}</code>${e.codes ? `<span class="codes">${esc(e.codes)}</span>` : ""}</div><p>${L(e.desc)}</p>${extra(t("requestBody"), e.body)}${extra(t("response"), e.response)}</div>`;
    }
    if (b.cards) {
      return `<div class="cards reveal">${b.cards.map((c, k) => {
        const inner = `<span class="card-ico">${c.icon || "•"}</span><h4>${L(c.title)}</h4><p>${L(c.body)}</p>`;
        return c.link ? `<a class="card" style="--i:${k}" href="${c.link}">${inner}</a>` : `<div class="card" style="--i:${k}">${inner}</div>`;
      }).join("")}</div>`;
    }
    if (b.glossary) {
      return `<dl class="glossary reveal">${b.glossary.map((g) => `<div class="gl-item"><dt>${L(g.term)}</dt><dd>${L(g.def)}</dd></div>`).join("")}</dl>`;
    }
    if (b.widget) return `<div class="widget reveal" data-widget="${esc(b.widget)}"></div>`;
    if (b.html) return L(b.html);
    return "";
  }

  // ------------------------------------------------------------------ behaviours after render
  function enhance(root) {
    root.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.onclick = () => {
        const text = btn.closest("figure").querySelector("textarea").value;
        const done = () => { btn.textContent = t("copied"); setTimeout(() => (btn.textContent = t("copy")), 1400); };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done); else done();
      };
    });
    root.querySelectorAll(".tabs").forEach((tabs) => {
      tabs.querySelectorAll(":scope > .tab-bar button").forEach((btn) => {
        btn.onclick = () => {
          tabs.querySelectorAll(":scope > .tab-bar button").forEach((b) => b.classList.toggle("on", b === btn));
          tabs.querySelectorAll(":scope > .tab-panel").forEach((p) => p.classList.toggle("on", p.dataset.panel === btn.dataset.tab));
        };
      });
    });
    root.querySelectorAll("[data-terminal]").forEach(setupTerminal);
    root.querySelectorAll("[data-widget]").forEach((el) => {
      const fn = (window.FS_WIDGETS || {})[el.dataset.widget];
      if (fn) { try { fn(el); } catch (e) { console.error(e); el.innerHTML = `<p class="muted">widget error: ${esc(e.message)}</p>`; } }
      else el.innerHTML = `<p class="muted">[${esc(el.dataset.widget)}]</p>`;
    });
    observeReveal(root);
  }
  let io = null;
  function observeReveal(root) {
    const items = root.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { items.forEach((x) => x.classList.add("in")); return; }
    if (!io) io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -6% 0px" });
    items.forEach((x) => io.observe(x));
  }
  function setupTerminal(el) {
    const items = JSON.parse(el.dataset.terminal);
    const body = el.querySelector(".term-body");
    let timer = null, started = false;
    const run = () => {
      clearTimeout(timer); body.innerHTML = ""; started = true;
      let k = 0;
      const next = () => {
        if (k >= items.length) { body.insertAdjacentHTML("beforeend", `<span class="prompt">$</span> <span class="cursor"></span>`); return; }
        const { cmd, out } = items[k++];
        const line = document.createElement("div");
        line.innerHTML = `<span class="prompt">$</span> <span class="cmd"></span><span class="cursor"></span>`;
        body.appendChild(line);
        const span = line.querySelector(".cmd");
        let c = 0;
        const type = () => {
          if (c <= cmd.length) { span.textContent = cmd.slice(0, c++); timer = setTimeout(type, 12 + Math.random() * 22); }
          else {
            line.querySelector(".cursor").remove();
            if (out) { const o = document.createElement("div"); o.className = "out"; o.textContent = out; body.appendChild(o); }
            body.scrollTop = body.scrollHeight;
            timer = setTimeout(next, 420);
          }
        };
        type();
      };
      next();
    };
    el.querySelector(".replay").onclick = run;
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver((en) => { if (en[0].isIntersecting && !started) { run(); obs.disconnect(); } });
      obs.observe(el);
    } else run();
  }

  // ------------------------------------------------------------------ generic page (FS_PAGES)
  function renderDataPage(page, key) {
    if (!page) return `<section class="page-hero"><h1>${esc(key)}</h1><p class="muted">${t("pageMissing")}</p></section>`;
    const toc = page.sections.map((s) => `<a href="#/${key}/${s.id}" data-sec="${s.id}">${L(s.title)}</a>`).join("");
    const body = page.sections.map((s, k) => `<section class="doc-section" id="sec-${s.id}"><h2 class="reveal"><span class="sec-n">${String(k + 1).padStart(2, "0")}</span>${L(s.title)}</h2>${renderBlocks(s.blocks)}</section>`).join("");
    return `<header class="page-hero"><div class="hero-bg" data-hero-curves></div><p class="eyebrow">${t("nav_" + key)}</p><h1>${L(page.title)}</h1><p class="lead">${L(page.intro)}</p></header>
      <div class="doc-layout"><nav class="toc" aria-label="${t("onThisPage")}"><p>${t("onThisPage")}</p>${toc}</nav><article class="doc">${body}</article></div>`;
  }
  function scrollSpy(root) {
    const links = [...root.querySelectorAll(".toc a")];
    if (!links.length || !("IntersectionObserver" in window)) return;
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const id = en.target.id.replace("sec-", "");
          links.forEach((a) => a.classList.toggle("on", a.dataset.sec === id));
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    root.querySelectorAll(".doc-section").forEach((s) => spy.observe(s));
  }

  // ------------------------------------------------------------------ router
  const PAGES = ["home", "theory", "architecture", "explorer", "knowledge", "apps", "scores", "setup", "usage", "quality", "adr", "glossary"];
  function parseHash() {
    const raw = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    const [page, ...rest] = raw.split("/");
    return { page: PAGES.includes(page) ? page : "home", rest: rest.join("/") };
  }
  function render(force) {
    const { page, rest } = parseHash();
    const main = document.getElementById("main");
    const routeKey = page === "explorer" ? "explorer" : page;
    const samePage = routeKey === S.route && !force;
    document.querySelectorAll(".nav a[data-page]").forEach((a) => a.classList.toggle("on", a.dataset.page === page));
    document.body.dataset.page = page;
    if (page === "explorer") {
      if (!samePage) { main.innerHTML = `<div id="explorer"></div>`; }
      window.FS_EXPLORER.render(document.getElementById("explorer"), rest, !samePage);
      S.route = routeKey;
      closeMenu();
      return;
    }
    if (samePage && rest) { scrollToSection(rest); return; }
    S.route = routeKey;
    const custom = (window.FS_CUSTOM_PAGES || {})[page];
    main.classList.remove("page-in"); void main.offsetWidth;
    main.innerHTML = custom ? custom() : renderDataPage((window.FS_PAGES || {})[page], page);
    main.classList.add("page-in");
    enhance(main);
    scrollSpy(main);
    if (window.FS_WIDGETS && window.FS_WIDGETS.heroCurves) main.querySelectorAll("[data-hero-curves]").forEach(window.FS_WIDGETS.heroCurves);
    closeMenu();
    if (rest) setTimeout(() => scrollToSection(rest), 60); else window.scrollTo({ top: 0 });
  }
  function scrollToSection(id) {
    const el = document.getElementById("sec-" + id) || document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function closeMenu() { document.body.classList.remove("menu-open"); }

  // ------------------------------------------------------------------ chrome (header, lang, theme)
  function setLang(lang) {
    S.lang = lang; store.set("fs-lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t("siteTitle");
    renderChrome();
    S.route = "";
    render(true);
  }
  function setTheme(theme) {
    if (theme === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.dataset.theme = theme;
    store.set("fs-theme", theme);
    const btn = document.getElementById("theme-btn");
    if (btn) btn.textContent = { light: "☀️", dark: "🌙", auto: "🌓" }[theme];
  }
  function renderChrome() {
    const nav = document.getElementById("nav");
    nav.innerHTML = PAGES.map((p) => `<a href="#/${p}" data-page="${p}">${t("nav_" + p)}</a>`).join("");
    document.getElementById("lang").innerHTML = LANGS.map((l) => `<button type="button" data-lang="${l}" class="${l === S.lang ? "on" : ""}" lang="${l}">${{ fr: "FR", en: "EN", ar: "ع" }[l]}</button>`).join("");
    document.querySelectorAll("#lang button").forEach((b) => (b.onclick = () => setLang(b.dataset.lang)));
    document.getElementById("brand-sub").textContent = t("brandSub");
    document.getElementById("search-input").placeholder = t("searchPlaceholder");
    document.getElementById("footer").innerHTML = t("footer", { year: "2026" });
    document.getElementById("menu-btn").setAttribute("aria-label", t("menu"));
  }

  function boot() {
    setTheme(store.get("fs-theme", "auto"));
    document.getElementById("theme-btn").onclick = () => {
      const cur = store.get("fs-theme", "auto");
      setTheme({ auto: "dark", dark: "light", light: "auto" }[cur]);
    };
    document.getElementById("menu-btn").onclick = () => document.body.classList.toggle("menu-open");
    document.documentElement.lang = S.lang;
    document.documentElement.dir = S.lang === "ar" ? "rtl" : "ltr";
    document.title = t("siteTitle");
    renderChrome();
    if (window.FS_SEARCH) window.FS_SEARCH.setup();
    window.addEventListener("hashchange", () => render(false));
    render(true);
  }

  window.FS = {
    S, LANGS, esc, L, t, nf, fmt, highlight, hlRule, codeBlock, markdown, renderBlocks, enhance,
    observeReveal, render, setLang, store,
  };
  document.addEventListener("DOMContentLoaded", boot);
})();
