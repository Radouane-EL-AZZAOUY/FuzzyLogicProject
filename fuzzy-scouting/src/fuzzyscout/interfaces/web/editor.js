/* Fuzzy Scouting — éditeur de la base de connaissances (écran « Connaissances »).
 *
 * Sans dépendance ni étape de build. Tout passe par l'API /editeur : le serveur revalide
 * toute la base avant d'écrire un fichier. Cette page n'offre qu'un formulaire structuré
 * (ou le TOML brut), des contrôles immédiats et l'aperçu des fonctions d'appartenance.
 *
 * Tout le module est enfermé dans une fonction : app.js déclare déjà des constantes globales
 * ($, esc, S…) et deux scripts classiques partagent la même portée lexicale.
 */
"use strict";

(function () {
  // ================================================================ utilitaires

  const app = () => window.FS_APP;
  const esc = (s) => app().esc(s);
  const nf = (v, d) => app().nf(v, d);
  const toast = (m) => app().toast(m);
  const api = (path, body, method) => app().api(path, body, method);

  const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");
  const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const fileUrl = (chemin) => "/editeur/fichiers/" + chemin.split("/").map(encodeURIComponent).join("/");
  const baseName = (p) => p.split("/").pop().replace(/\.toml$/, "");
  const folderOf = (p) => (p.includes("/") ? p.slice(0, p.indexOf("/")) : "");
  const fmtNum = (v, d = 6) =>
    Number.isFinite(v) ? Number(v).toLocaleString("fr-FR", { maximumFractionDigits: d }) : String(v);
  const decimalsFor = (w) => (w <= 5 ? 2 : w <= 30 ? 1 : 0);

  const NUM_RE = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)([eE][+-]?\d+)?$/;
  /** Nombre saisi (virgule ou point décimal) ; NaN si la saisie n'est pas un nombre. */
  const parseNum = (s) => {
    const t = String(s ?? "").trim();
    return NUM_RE.test(t) ? Number(t.replace(",", ".")) : NaN;
  };
  /** Valeur envoyée au serveur : le nombre, ou le texte tel quel (le serveur dira ce qui ne va pas). */
  const toNum = (s) => {
    const n = parseNum(s);
    return Number.isFinite(n) ? n : String(s ?? "").trim();
  };
  const numStr = (v) => (v == null ? "" : String(v));

  const store = {
    get(key) {
      try {
        return localStorage.getItem("fuzzyscout.editeur." + key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem("fuzzyscout.editeur." + key, value);
      } catch {
        /* stockage indisponible : sans conséquence */
      }
    },
  };

  /** Appel brut : renvoie aussi le statut et le corps complet (utile pour les 422 et 403). */
  async function call(path, body, method = "POST") {
    let res;
    try {
      res = await fetch(path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (err) {
      return { ok: false, status: 0, data: null, message: `Serveur injoignable (${err.message}).` };
    }
    const data = await res.json().catch(() => null);
    const d = data && data.detail;
    const message = res.ok ? "" : typeof d === "string" ? d : d ? JSON.stringify(d) : `Erreur ${res.status}`;
    return { ok: res.ok, status: res.status, data, message };
  }

  // ================================================================ TOML (secours local)
  //
  // Le serveur reste la référence : ce petit lecteur/écrivain ne sert que lorsqu'il refuse un
  // document invalide (422 sans « texte » ni « document »), pour ne jamais bloquer le passage
  // d'un mode à l'autre.

  function parseToml(src) {
    let i = 0;
    const n = src.length;
    const root = {};
    let table = root;
    const BARE = /[A-Za-z0-9_-]+/y;
    const NUM = /[+-]?(?:0x[0-9A-Fa-f_]+|0o[0-7_]+|0b[01_]+|inf|nan|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?)/y;
    const lineAt = () => src.slice(0, i).split("\n").length;
    const fail = (msg) => {
      throw new Error(`TOML invalide (ligne ${lineAt()}) : ${msg}`);
    };
    const ws = () => {
      while (i < n && (src[i] === " " || src[i] === "\t")) i++;
    };
    const comment = () => {
      if (src[i] === "#") while (i < n && src[i] !== "\n") i++;
    };
    const wsnl = () => {
      for (;;) {
        ws();
        comment();
        if (src[i] === "\r" || src[i] === "\n") i++;
        else return;
      }
    };
    const endOfLine = () => {
      ws();
      comment();
      if (i >= n) return;
      if (src[i] === "\r") i++;
      if (src[i] !== "\n") fail("fin de ligne attendue");
      i++;
    };
    const escape = () => {
      const c = src[i + 1];
      i += 2;
      const map = { b: "\b", t: "\t", n: "\n", f: "\f", r: "\r", e: "\x1b", '"': '"', "\\": "\\" };
      if (c in map) return map[c];
      if (c === "u" || c === "U") {
        const len = c === "u" ? 4 : 8;
        const hex = src.substr(i, len);
        if (hex.length !== len || !/^[0-9A-Fa-f]+$/.test(hex)) fail("séquence \\u invalide");
        i += len;
        return String.fromCodePoint(parseInt(hex, 16));
      }
      return fail(`séquence d'échappement inconnue \\${c}`);
    };
    const basic = () => {
      if (src.startsWith('"""', i)) {
        i += 3;
        if (src[i] === "\r") i++;
        if (src[i] === "\n") i++;
        let out = "";
        while (i < n) {
          if (src.startsWith('"""', i)) {
            let q = 0;
            while (src[i + q] === '"') q++;
            out += '"'.repeat(Math.min(2, q - 3));
            i += q;
            return out;
          }
          if (src[i] === "\\") {
            const m = /\\[ \t]*\r?\n/y;
            m.lastIndex = i;
            if (m.test(src)) {
              i = m.lastIndex;
              while (i < n && /\s/.test(src[i])) i++;
              continue;
            }
            out += escape();
            continue;
          }
          out += src[i++];
        }
        return fail("chaîne multiligne non terminée");
      }
      i++;
      let out = "";
      while (i < n) {
        const c = src[i];
        if (c === '"') {
          i++;
          return out;
        }
        if (c === "\n") break;
        if (c === "\\") out += escape();
        else {
          out += c;
          i++;
        }
      }
      return fail("chaîne non terminée");
    };
    const literal = () => {
      if (src.startsWith("'''", i)) {
        i += 3;
        if (src[i] === "\r") i++;
        if (src[i] === "\n") i++;
        let end = src.indexOf("'''", i);
        if (end < 0) fail("chaîne multiligne non terminée");
        while (src[end + 3] === "'" && end + 3 - src.indexOf("'''", i) < 2) end++;
        const out = src.slice(i, end);
        i = end + 3;
        return out;
      }
      i++;
      const end = src.indexOf("'", i);
      const nl = src.indexOf("\n", i);
      if (end < 0 || (nl >= 0 && nl < end)) fail("chaîne non terminée");
      const out = src.slice(i, end);
      i = end + 1;
      return out;
    };
    const keyPath = () => {
      const parts = [];
      for (;;) {
        ws();
        if (src[i] === '"') parts.push(basic());
        else if (src[i] === "'") parts.push(literal());
        else {
          BARE.lastIndex = i;
          const m = BARE.exec(src);
          if (!m) fail("clé attendue");
          parts.push(m[0]);
          i += m[0].length;
        }
        ws();
        if (src[i] !== ".") return parts;
        i++;
      }
    };
    const setPath = (obj, parts, value) => {
      let t = obj;
      for (const p of parts.slice(0, -1)) {
        if (t[p] === undefined) t[p] = {};
        if (!isObj(t[p])) fail(`« ${p} » n'est pas une table`);
        t = t[p];
      }
      const last = parts[parts.length - 1];
      if (Object.prototype.hasOwnProperty.call(t, last)) fail(`clé « ${last} » définie deux fois`);
      t[last] = value;
    };
    const number = (s) => {
      const t = s.replace(/_/g, "");
      const sign = t[0] === "-" ? -1 : 1;
      const u = t.replace(/^[+-]/, "");
      if (u === "inf") return sign * Infinity;
      if (u === "nan") return NaN;
      if (/^0[xob]/.test(u)) return sign * parseInt(u.slice(2), { x: 16, o: 8, b: 2 }[u[1]]);
      return Number(t);
    };
    const value = () => {
      ws();
      const c = src[i];
      if (c === '"') return basic();
      if (c === "'") return literal();
      if (c === "[") {
        i++;
        const out = [];
        for (;;) {
          wsnl();
          if (src[i] === "]") {
            i++;
            return out;
          }
          out.push(value());
          wsnl();
          if (src[i] === ",") {
            i++;
            continue;
          }
          wsnl();
          if (src[i] === "]") {
            i++;
            return out;
          }
          fail("« , » ou « ] » attendu");
        }
      }
      if (c === "{") {
        i++;
        const out = {};
        ws();
        if (src[i] === "}") {
          i++;
          return out;
        }
        for (;;) {
          const k = keyPath();
          if (src[i] !== "=") fail("« = » attendu");
          i++;
          setPath(out, k, value());
          ws();
          if (src[i] === ",") {
            i++;
            continue;
          }
          if (src[i] === "}") {
            i++;
            return out;
          }
          fail("« , » ou « } » attendu");
        }
      }
      if (src.startsWith("true", i)) {
        i += 4;
        return true;
      }
      if (src.startsWith("false", i)) {
        i += 5;
        return false;
      }
      NUM.lastIndex = i;
      const m = NUM.exec(src);
      if (m) {
        i += m[0].length;
        return number(m[0]);
      }
      return fail("valeur attendue");
    };

    for (;;) {
      wsnl();
      if (i >= n) return root;
      if (src[i] === "[") {
        const arr = src[i + 1] === "[";
        i += arr ? 2 : 1;
        const parts = keyPath();
        if (arr ? !src.startsWith("]]", i) : src[i] !== "]") fail(arr ? "« ]] » attendu" : "« ] » attendu");
        i += arr ? 2 : 1;
        endOfLine();
        let t = root;
        for (const p of parts.slice(0, -1)) {
          if (t[p] === undefined) t[p] = {};
          let next = t[p];
          if (Array.isArray(next)) next = next[next.length - 1];
          if (!isObj(next)) fail(`« ${p} » n'est pas une table`);
          t = next;
        }
        const last = parts[parts.length - 1];
        if (arr) {
          if (t[last] === undefined) t[last] = [];
          if (!Array.isArray(t[last])) fail(`« ${last} » n'est pas un tableau de tables`);
          table = {};
          t[last].push(table);
        } else {
          if (t[last] === undefined) t[last] = {};
          if (!isObj(t[last])) fail(`« ${last} » n'est pas une table`);
          table = t[last];
        }
      } else {
        const k = keyPath();
        if (src[i] !== "=") fail("« = » attendu");
        i++;
        setPath(table, k, value());
        endOfLine();
      }
    }
  }

  /** Écrit un document en TOML (mêmes conventions que les fichiers du projet). */
  function toToml(doc, header = "") {
    const out = [];
    const key = (k) => (/^[A-Za-z0-9_-]+$/.test(k) ? k : JSON.stringify(k));
    const tableArray = (v) => Array.isArray(v) && v.length > 0 && v.every(isObj);
    const val = (v) => {
      if (typeof v === "string") return JSON.stringify(v);
      if (typeof v === "number") {
        if (Number.isFinite(v)) return Object.is(v, -0) ? "0" : String(v);
        return Number.isNaN(v) ? "nan" : v > 0 ? "inf" : "-inf";
      }
      if (typeof v === "boolean") return String(v);
      if (Array.isArray(v)) {
        const items = v.map(val);
        const one = `[${items.join(", ")}]`;
        return one.length <= 88 ? one : `[\n${items.map((s) => `  ${s},`).join("\n")}\n]`;
      }
      if (isObj(v)) return `{ ${Object.entries(v).map(([k, x]) => `${key(k)} = ${val(x)}`).join(", ")} }`;
      return '""';
    };
    const body = (path, obj) => {
      const tables = [];
      const arrays = [];
      for (const [k, v] of Object.entries(obj)) {
        if (v === undefined || v === null) continue;
        if (isObj(v)) tables.push([k, v]);
        else if (tableArray(v)) arrays.push([k, v]);
        else out.push(`${key(k)} = ${val(v)}`);
      }
      for (const [k, v] of tables) {
        const p = [...path, k];
        out.push("", `[${p.map(key).join(".")}]`);
        const entries = Object.entries(v);
        // Table de tables (les termes d'une variable) : une table en ligne par entrée.
        if (path.length && entries.length && entries.every(([, x]) => isObj(x)))
          for (const [label, t] of entries) out.push(`${key(label)} = ${val(t)}`);
        else body(p, v);
      }
      for (const [k, arr] of arrays)
        for (const el of arr) {
          out.push("", `[[${[...path, k].map(key).join(".")}]]`);
          body([...path, k], el);
        }
    };
    body([], doc);
    const text = out.join("\n").replace(/^\n+/, "").replace(/\n{3,}/g, "\n\n");
    return (header ? header.trimEnd() + "\n\n" : "") + text + "\n";
  }

  /** Commentaires et lignes vides avant la première instruction (le serveur les conserve aussi). */
  function leadingComments(text) {
    const lines = String(text || "").split(/\r?\n/);
    const k = lines.findIndex((l) => l.trim() && !l.trim().startsWith("#"));
    return (k < 0 ? lines : lines.slice(0, k)).map((l) => l.trimEnd()).join("\n").trim();
  }
  /** Le fichier contient-il des commentaires après l'en-tête (perdus en mode formulaire) ? */
  function hasInnerComments(text) {
    const lines = String(text || "").split(/\r?\n/);
    const k = lines.findIndex((l) => l.trim() && !l.trim().startsWith("#"));
    return k >= 0 && lines.slice(k).some((l) => /^\s*#/.test(l) || /^[^"'#]*#/.test(l));
  }

  /** Comparaison de documents : clés triées, sauf l'ordre des termes qui compte. */
  function canon(v, ordered = false) {
    if (Array.isArray(v)) return "[" + v.map((x) => canon(x)).join(",") + "]";
    if (isObj(v)) {
      const keys = Object.keys(v);
      if (!ordered) keys.sort();
      return "{" + keys.map((k) => JSON.stringify(k) + ":" + canon(v[k], k === "terms")).join(",") + "}";
    }
    return JSON.stringify(v);
  }

  // ================================================================ langage des règles

  const KEYWORDS = {
    if: "IF", then: "THEN", and: "AND", or: "OR", not: "NOT", is: "IS", rule: "RULE",
    si: "IF", alors: "THEN", et: "AND", ou: "OR", non: "NOT", est: "IS", "n'est": "IS_NOT",
    pas: "PAS", regle: "RULE", "règle": "RULE",
  };
  const MODIFIERS = new Set([
    "very", "somewhat", "extremely", "tres", "très", "assez", "plutot", "plutôt", "extremement", "extrêmement",
  ]);
  const IDENT_RE = /^[\p{L}_][\p{L}\p{N}_'’-]*$/u;
  const kwOf = (w) => KEYWORDS[w.toLowerCase().replace("’", "'")];

  class RuleError extends Error {}

  function lexRule(text) {
    const toks = [];
    let i = 0;
    while (i < text.length) {
      const ch = text[i];
      if (/\s/.test(ch)) {
        i++;
      } else if ("():".includes(ch)) {
        toks.push({ t: ch, v: ch });
        i++;
      } else if (/\d/.test(ch)) {
        let j = i;
        while (j < text.length && /[\d.]/.test(text[j])) j++;
        toks.push({ t: "NUM", v: text.slice(i, j) });
        i = j;
      } else if (/[\p{L}_]/u.test(ch)) {
        let j = i + 1;
        while (j < text.length && /[\p{L}\p{N}_'’-]/u.test(text[j])) j++;
        const w = text.slice(i, j);
        const kw = kwOf(w);
        toks.push(kw ? { t: "KW", v: kw, w } : { t: "ID", v: w });
        i = j;
      } else {
        throw new RuleError(`caractère inattendu « ${ch} »`);
      }
    }
    toks.push({ t: "EOF", v: "" });
    return toks;
  }

  /** Contrôle local d'une règle (même grammaire que le moteur) : liste de messages d'erreur. */
  function checkRule(text, ins, outs) {
    const atoms = [];
    const cons = [];
    let toks;
    let p = 0;
    const peek = (o = 0) => toks[Math.min(p + o, toks.length - 1)];
    const isKw = (tok, v) => tok.t === "KW" && tok.v === v;
    const desc = (tok) => (tok.t === "EOF" ? "la fin du texte" : `« ${tok.w || tok.v} »`);
    const fail = (m) => {
      throw new RuleError(m);
    };
    const formula = () => {
      conj();
      while (isKw(peek(), "OR")) {
        p++;
        conj();
      }
    };
    const conj = () => {
      neg();
      while (isKw(peek(), "AND")) {
        p++;
        neg();
      }
    };
    const neg = () => {
      if (isKw(peek(), "NOT")) {
        p++;
        return neg();
      }
      if (peek().t === "(") {
        p++;
        formula();
        if (peek().t !== ")") fail(`« ) » attendue, trouvé ${desc(peek())}`);
        p++;
        return;
      }
      atom();
    };
    const atom = () => {
      const v = peek();
      if (v.t !== "ID") fail(`nom de variable attendu, trouvé ${desc(v)}`);
      p++;
      if (isKw(peek(), "IS")) {
        p++;
        if (isKw(peek(), "NOT")) p++;
      } else if (isKw(peek(), "IS_NOT")) {
        p++;
        if (!isKw(peek(), "PAS")) fail(`« PAS » attendu après « N'EST », trouvé ${desc(peek())}`);
        p++;
      } else fail(`« EST » attendu après « ${v.v} », trouvé ${desc(peek())}`);
      if (peek().t === "ID" && MODIFIERS.has(peek().v.toLowerCase()) && peek(1).t === "ID") p++;
      const t = peek();
      if (t.t !== "ID") fail(`nom de terme attendu après « ${v.v} EST », trouvé ${desc(t)}`);
      p++;
      atoms.push([v.v, t.v]);
    };
    const consequent = () => {
      const v = peek();
      if (v.t !== "ID") fail(`variable de sortie attendue après ALORS, trouvé ${desc(v)}`);
      p++;
      if (!isKw(peek(), "IS")) fail(`« EST » attendu après « ${v.v} », trouvé ${desc(peek())}`);
      p++;
      const t = peek();
      if (t.t !== "ID") fail(`terme de sortie attendu après « ${v.v} EST », trouvé ${desc(t)}`);
      p++;
      cons.push([v.v, t.v]);
    };
    try {
      toks = lexRule(text);
      if (isKw(peek(), "RULE")) {
        p++;
        if (peek().t !== "ID" && peek().t !== "NUM") fail("identifiant de règle attendu après RÈGLE");
        p++;
        if (peek().t !== ":") fail("« : » attendu après l'identifiant de règle");
        p++;
      }
      if (!isKw(peek(), "IF")) fail(`la règle doit commencer par SI (trouvé ${desc(peek())})`);
      p++;
      formula();
      if (!isKw(peek(), "THEN")) fail(`« ALORS » attendu, trouvé ${desc(peek())}`);
      p++;
      consequent();
      while (isKw(peek(), "AND")) {
        p++;
        consequent();
      }
      if (peek().t !== "EOF") fail(`texte inattendu après la conclusion : ${desc(peek())}`);
    } catch (err) {
      if (err instanceof RuleError) return [err.message];
      throw err;
    }
    const errors = [];
    const known = (map, v, t, role) => {
      if (!map.has(v)) {
        const other = role === "entrée" ? outs : ins;
        errors.push(
          other.has(v)
            ? `« ${v} » est une ${role === "entrée" ? "sortie" : "entrée"} de l'étape : elle ne peut pas apparaître ${role === "entrée" ? "après SI" : "après ALORS"}`
            : `variable d'${role} inconnue « ${v} »`,
        );
      } else if (!map.get(v).includes(t)) {
        errors.push(`terme inconnu « ${t} » pour « ${v} » (termes : ${map.get(v).join(", ") || "aucun"})`);
      }
    };
    for (const [v, t] of atoms) known(ins, v, t, "entrée");
    for (const [v, t] of cons) known(outs, v, t, "sortie");
    return [...new Set(errors)];
  }

  // ================================================================ fonctions d'appartenance

  const SHAPE_LABEL = {
    triangle: "Triangle",
    trapezoid: "Trapèze",
    ramp_up: "Rampe montante",
    ramp_down: "Rampe descendante",
    gaussian: "Gaussienne",
    singleton: "Singleton",
  };
  const DEFAULT_FORMES = {
    triangle: ["a", "b", "c"],
    trapezoid: ["a", "b", "c", "d"],
    ramp_up: ["a", "b"],
    ramp_down: ["a", "b"],
    gaussian: ["moyenne", "sigma"],
    singleton: ["valeur"],
  };
  const formes = () => (E.meta && E.meta.formes) || DEFAULT_FORMES;

  /** Degré d'appartenance, calculé exactement comme fuzzyengine.membership. */
  function mu(kind, p, x) {
    const [a, b, c, d] = p;
    let y;
    switch (kind) {
      case "triangle":
        y = x < a || x > c ? 0 : x === b ? 1 : x < b ? (x - a) / (b - a) : (c - x) / (c - b);
        break;
      case "trapezoid":
        y = x < a || x > d ? 0 : x >= b && x <= c ? 1 : x < b ? (x - a) / (b - a) : (d - x) / (d - c);
        break;
      case "ramp_up":
        y = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a);
        break;
      case "ramp_down":
        y = x <= a ? 1 : x >= b ? 0 : (b - x) / (b - a);
        break;
      case "gaussian": {
        const z = (x - a) / b;
        y = Math.exp(-0.5 * z * z);
        break;
      }
      case "singleton":
        y = x === a ? 1 : 0;
        break;
      default:
        y = 0;
    }
    return Number.isFinite(y) ? clamp(y, 0, 1) : 0;
  }

  /** Problèmes d'un terme (forme, nombre et ordre des paramètres). */
  function termProblems(t) {
    const names = formes()[t.kind];
    if (!names) return [`forme inconnue « ${t.kind} »`];
    if (t.params.length !== names.length)
      return [`${names.length} paramètres attendus (${names.join(", ")}), ${t.params.length} fourni(s)`];
    const v = t.params.map(parseNum);
    const bad = v.map((x, i) => (Number.isFinite(x) ? null : names[i])).filter(Boolean);
    if (bad.length) return [`paramètre ${bad.join(", ")} non numérique`];
    const [a, b, c, d] = v;
    switch (t.kind) {
      case "triangle":
        if (!(a <= b && b <= c)) return ["paramètres non triés : il faut a ≤ b ≤ c"];
        if (a === c) return ["base de largeur nulle : il faut a < c"];
        break;
      case "trapezoid":
        if (!(a <= b && b <= c && c <= d)) return ["paramètres non triés : il faut a ≤ b ≤ c ≤ d"];
        if (a === d) return ["base de largeur nulle : il faut a < d"];
        break;
      case "ramp_up":
      case "ramp_down":
        if (!(a < b)) return ["il faut a < b"];
        break;
      case "gaussian":
        if (!(b > 0)) return ["sigma doit être strictement positif"];
        break;
    }
    return [];
  }
  const termValid = (t) => termProblems(t).length === 0;

  /** Abscisses remarquables d'un terme (marquées sur l'axe). */
  function positional(kind, p) {
    const names = formes()[kind] || [];
    if (kind === "gaussian")
      return [
        { x: p[0], name: "moyenne" },
        { x: p[0] - p[1], name: "moyenne − sigma", minor: true },
        { x: p[0] + p[1], name: "moyenne + sigma", minor: true },
      ];
    if (kind === "singleton") return [{ x: p[0], name: "valeur" }];
    return p.map((x, i) => ({ x, name: names[i] || `p${i + 1}` }));
  }

  function peakX(kind, p, lo, hi) {
    const c = (x) => clamp(x, lo, hi);
    switch (kind) {
      case "triangle":
        return c(p[1]);
      case "trapezoid":
        return c((c(p[1]) + c(p[2])) / 2);
      case "ramp_up":
        return (c(p[1]) + hi) / 2;
      case "ramp_down":
        return (lo + c(p[0])) / 2;
      default:
        return c(p[0]);
    }
  }

  /** Points du tracé : exacts aux paramètres (arêtes verticales comprises), échantillonnés pour la gaussienne. */
  function termPoints(kind, p, lo, hi) {
    const w = hi - lo;
    const eps = w * 1e-9;
    let xs = [lo, hi, ...positional(kind, p).map((q) => q.x).filter((x) => x > lo && x < hi)];
    if (kind === "gaussian") for (let k = 1; k < 240; k++) xs.push(lo + (w * k) / 240);
    xs = [...new Set(xs)].sort((a, b) => a - b);
    const pts = [];
    for (const x of xs) {
      const y = mu(kind, p, x);
      if (x > lo) {
        const yl = mu(kind, p, x - eps);
        if (Math.abs(yl - y) > 1e-6) pts.push([x, yl]);
      }
      pts.push([x, y]);
      if (x < hi) {
        const yr = mu(kind, p, x + eps);
        if (Math.abs(yr - y) > 1e-6) pts.push([x, yr]);
      }
    }
    return pts;
  }

  function niceTicks(lo, hi, count) {
    const raw = (hi - lo) / Math.max(1, count);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const r = raw / mag;
    const step = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag;
    const out = [];
    for (let k = Math.ceil(lo / step - 1e-9); k * step <= hi + step * 1e-9; k++) out.push(+(k * step).toFixed(10));
    return out;
  }

  /** Zones de l'univers où aucun terme n'a un degré non nul. */
  function coverageGaps(v, lo, hi) {
    if (!v.terms.length || !v.terms.every(termValid)) return [];
    const terms = v.terms.map((t) => [t.kind, t.params.map(parseNum)]);
    const snaps = terms.flatMap(([k, p]) => positional(k, p).map((q) => q.x));
    const N = 400;
    const step = (hi - lo) / N;
    // les bornes d'un trou sont des paramètres : on recale l'échantillon sur le plus proche
    const snap = (x) => {
      let best = x;
      let dist = step * 1.01;
      for (const s of snaps)
        if (Math.abs(s - x) <= dist) {
          best = s;
          dist = Math.abs(s - x);
        }
      return best;
    };
    const gaps = [];
    let start = null;
    for (let k = 0; k <= N + 1; k++) {
      const x = lo + step * k;
      const empty = k <= N && Math.max(...terms.map(([kind, p]) => mu(kind, p, x))) <= 1e-9;
      if (empty && start == null) start = k;
      else if (!empty && start != null) {
        if (k - 1 > start) gaps.push([snap(lo + step * (start - (start ? 1 : 0))), snap(lo + step * Math.min(N, k))]);
        start = null;
      }
    }
    return gaps;
  }

  /** Paramètres d'un terme quand on change sa forme : on garde à peu près le même support. */
  function convertParams(oldKind, oldParams, newKind, lo, hi) {
    const v = oldParams.map(parseNum).filter(Number.isFinite);
    const okU = Number.isFinite(lo) && Number.isFinite(hi) && lo < hi;
    const L = okU ? lo : 0;
    const H = okU ? hi : 1;
    let a;
    let b;
    if (oldKind === "gaussian" && v.length >= 2) {
      a = v[0] - 2 * Math.abs(v[1]);
      b = v[0] + 2 * Math.abs(v[1]);
    } else if (v.length) {
      a = Math.min(...v);
      b = Math.max(...v);
    } else {
      a = L + (H - L) * 0.25;
      b = L + (H - L) * 0.75;
    }
    if (a === b) {
      a -= (H - L) * 0.1;
      b += (H - L) * 0.1;
    }
    const m = (a + b) / 2;
    const nice = (x) => String(+x.toPrecision(4));
    const map = {
      triangle: [a, m, b],
      trapezoid: [a, a + (b - a) / 3, a + (2 * (b - a)) / 3, b],
      ramp_up: [a, b],
      ramp_down: [a, b],
      gaussian: [m, (b - a) / 4],
      singleton: [m],
    };
    const names = formes()[newKind] || [];
    return (map[newKind] || names.map((_, i) => (v[i] != null ? v[i] : m))).map(nice);
  }

  // ================================================================ état

  const E = {
    meta: null,
    root: null,
    path: null,
    file: null, // réponse du serveur, ou brouillon { …, isNew: true }
    model: null, // modèle du formulaire
    pristine: "", // forme canonique du document d'origine
    text: "", // texte TOML brut
    mode: "form", // "form" | "raw"
    source: "text", // côté modifié en dernier : "text" | "model"
    synced: true, // l'autre côté reflète-t-il ce dernier état ?
    check: null,
    busy: "",
    notice: "",
    loadError: "",
    lib: null, // variables de la bibliothèque enregistrée (pour les étapes)
    usage: null, // variable → postes qui l'utilisent
    loadSeq: 0,
    ui: freshUi(),
  };
  function freshUi() {
    return { varQ: "", vi: 0, probe: {}, focus: null, lastRule: null, hl: null, scrollHl: false, badLine: null, helpOpen: true, nf: null, np: null };
  }

  const ro = () => !!(E.meta && E.meta.lecture_seule);
  const isStage = (type) => type === "etape" || type === "commande";
  const mounted = () => !!(E.root && E.root.isConnected);
  const qs = (sel) => (E.root ? E.root.querySelector(sel) : null);
  const qsa = (sel) => (E.root ? [...E.root.querySelectorAll(sel)] : []);

  // ================================================================ modèle du formulaire
  //
  // Les nombres sont gardés tels que saisis (chaînes) et les termes en tableau ordonné ; les clés
  // inconnues (« extra ») sont conservées pour ne rien perdre en réécrivant le document.

  function varToModel(v) {
    const { name, description, unit, universe, terms, ...extra } = isObj(v) ? v : {};
    return {
      name: numStr(name),
      description: numStr(description),
      unit: numStr(unit),
      orig: { description, unit },
      universe: Array.isArray(universe) ? [numStr(universe[0]), numStr(universe[1])] : ["", ""],
      terms: Object.entries(isObj(terms) ? terms : {}).map(([label, t]) => {
        const { kind, params, ...textra } = isObj(t) ? t : {};
        return { label, kind: numStr(kind), params: Array.isArray(params) ? params.map(numStr) : [], extra: textra };
      }),
      extra,
    };
  }
  function varFromModel(m) {
    const out = { name: m.name };
    if (m.description !== "" || m.orig.description === "") out.description = m.description;
    if (m.unit !== "" || m.orig.unit === "") out.unit = m.unit;
    out.universe = m.universe.map(toNum);
    Object.assign(out, m.extra);
    out.terms = {};
    for (const t of m.terms) out.terms[t.label] = { kind: t.kind, params: t.params.map(toNum), ...t.extra };
    return out;
  }
  function ruleToModel(r) {
    const { id, text, weight, description, ...extra } = isObj(r) ? r : {};
    return {
      id: numStr(id),
      idNum: typeof id === "number",
      text: numStr(text),
      weight: numStr(weight),
      description: numStr(description),
      origDesc: description,
      extra,
    };
  }
  function ruleFromModel(m) {
    const out = {};
    if (m.id.trim() !== "") out.id = m.idNum && /^\d+$/.test(m.id.trim()) ? Number(m.id) : m.id.trim();
    out.text = m.text;
    if (m.weight.trim() !== "") out.weight = toNum(m.weight);
    if (m.description !== "" || m.origDesc === "") out.description = m.description;
    return Object.assign(out, m.extra);
  }
  function ioToModel(e) {
    if (isObj(e) && "ref" in e) {
      const { ref, ...extra } = e;
      return { ref: numStr(ref), extra };
    }
    return { inline: varToModel(e) };
  }
  const ioFromModel = (m) => (m.inline ? varFromModel(m.inline) : { ref: m.ref, ...m.extra });
  function posToModel(p) {
    const { code, label, description, stages, ...extra } = isObj(p) ? p : {};
    return {
      code: numStr(code),
      origCode: numStr(code),
      label: numStr(label),
      description: numStr(description),
      origDesc: description,
      stages: Array.isArray(stages) ? stages.map(numStr) : [],
      extra,
    };
  }
  function posFromModel(m) {
    const out = { code: m.code.trim(), label: m.label };
    if (m.description !== "" || m.origDesc === "") out.description = m.description;
    out.stages = [...m.stages];
    return Object.assign(out, m.extra);
  }

  function toModel(type, doc) {
    doc = isObj(doc) ? doc : {};
    if (type === "bibliotheque") {
      const { variables, ...extra } = doc;
      return { variables: (Array.isArray(variables) ? variables : []).map(varToModel), extra };
    }
    if (type === "catalogue") {
      const { positions, ...extra } = doc;
      return { positions: (Array.isArray(positions) ? positions : []).map(posToModel), extra };
    }
    const { system, inputs, outputs, rules, ...extra } = doc;
    const { name, description, operators, implication, aggregation, defuzzifier, resolution, ...sysExtra } = isObj(system)
      ? system
      : {};
    return {
      system: {
        name: numStr(name),
        description: numStr(description),
        origDesc: description,
        operators: numStr(operators),
        implication: numStr(implication),
        aggregation: numStr(aggregation),
        defuzzifier: numStr(defuzzifier),
        resolution: numStr(resolution),
        extra: sysExtra,
      },
      inputs: (Array.isArray(inputs) ? inputs : []).map(ioToModel),
      outputs: (Array.isArray(outputs) ? outputs : []).map(ioToModel),
      rules: (Array.isArray(rules) ? rules : []).map(ruleToModel),
      extra,
    };
  }

  function fromModel(type, m) {
    if (type === "bibliotheque") return { ...m.extra, variables: m.variables.map(varFromModel) };
    if (type === "catalogue") return { ...m.extra, positions: m.positions.map(posFromModel) };
    const s = m.system;
    const system = { name: s.name };
    if (s.description !== "" || s.origDesc === "") system.description = s.description;
    for (const k of ["operators", "implication", "aggregation", "defuzzifier"]) if (s[k]) system[k] = s[k];
    if (s.resolution.trim() !== "") {
      const r = s.resolution.trim();
      system.resolution = /^\d+$/.test(r) ? Number(r) : r;
    }
    Object.assign(system, s.extra);
    return {
      ...m.extra,
      system,
      inputs: m.inputs.map(ioFromModel),
      outputs: m.outputs.map(ioFromModel),
      rules: m.rules.map(ruleFromModel),
    };
  }

  const currentDoc = () => fromModel(E.file.type, E.model);

  function isDirty() {
    if (!E.file) return false;
    if (E.file.isNew) return true;
    if (E.source === "text") return E.text !== E.file.texte;
    return canon(currentDoc()) !== E.pristine;
  }

  /** Ce qu'on envoie au serveur : le texte s'il fait foi (il garde les commentaires), sinon le document. */
  const payload = () => (E.source === "text" ? { texte: E.text } : { document: currentDoc() });

  // ================================================================ bibliothèque, usages

  function libVars() {
    if (E.file && E.file.type === "bibliotheque" && E.model)
      return E.model.variables.map((v) => ({
        name: v.name,
        description: v.description,
        unit: v.unit,
        universe: v.universe.map(parseNum),
        terms: v.terms.map((t) => t.label),
      }));
    return E.lib || [];
  }

  async function ensureLib(force = false) {
    if (E.lib && !force) return;
    try {
      const f = await api(fileUrl("variables.toml"));
      const vars = (f.document && f.document.variables) || [];
      E.lib = vars.map((v) => ({
        name: String(v.name),
        description: v.description || "",
        unit: v.unit || "",
        universe: Array.isArray(v.universe) ? v.universe : [NaN, NaN],
        terms: Object.keys(v.terms || {}),
      }));
    } catch (err) {
      E.lib = [];
      toast("Bibliothèque de variables illisible : " + err.message);
    }
  }

  /** Qui utilise chaque variable : postes (via /knowledge) et système de commande. */
  async function ensureUsage() {
    if (E.usage) return;
    const usage = {};
    const add = (name, who) => (usage[name] = usage[name] || new Set()).add(who);
    for (const k of Object.values(app().S.knowledge || {}))
      for (const st of k.etapes || []) for (const n of [...(st.entrees || []), ...(st.sorties || [])]) add(n, k.poste);
    try {
      const sys = await api("/commande");
      for (const st of sys.etapes || []) for (const n of [...(st.entrees || []), ...(st.sorties || [])]) add(n, "#commande");
    } catch {
      /* système de commande indisponible : on s'en passe */
    }
    E.usage = usage;
  }

  function usageText(name) {
    const who = E.usage && E.usage[name];
    if (!E.usage) return "";
    if (!who || !who.size) return "Utilisée par aucun poste pour l'instant.";
    const cmd = who.has("#commande");
    const posts = [...who].filter((w) => w !== "#commande").map((c) => app().posLabel(c));
    const parts = [];
    if (posts.length) parts.push(`${plural(posts.length, "poste", "postes")} (${posts.join(", ")})`);
    if (cmd) parts.push("le système de commande Scout");
    return "Utilisée par " + parts.join(" et ") + ".";
  }

  // ================================================================ contrôles locaux

  const err = (msg, box, fk, extra) => ({ lvl: "err", msg, box, fk, ...extra });
  const warn = (msg, box, fk) => ({ lvl: "warn", msg, box, fk });

  function nameProblem(name, what) {
    if (!name.trim()) return `${what} est obligatoire`;
    if (!IDENT_RE.test(name)) return `${what} « ${name} » invalide : il doit commencer par une lettre et ne contenir que des lettres, chiffres, _ , - ou '`;
    if (kwOf(name)) return `« ${name} » est un mot-clé du langage des règles`;
    return "";
  }

  function varIssues(v, box, p) {
    const out = [];
    const np = nameProblem(v.name, "le nom");
    if (np) out.push(err(cap(np), box, `${p}-name`));
    const lo = parseNum(v.universe[0]);
    const hi = parseNum(v.universe[1]);
    if (!Number.isFinite(lo)) out.push(err("Univers : la borne min n'est pas un nombre", box, `${p}-umin`));
    if (!Number.isFinite(hi)) out.push(err("Univers : la borne max n'est pas un nombre", box, `${p}-umax`));
    const uOk = Number.isFinite(lo) && Number.isFinite(hi) && lo < hi;
    if (Number.isFinite(lo) && Number.isFinite(hi) && lo >= hi)
      out.push(err(`Univers invalide : min (${fmtNum(lo)}) doit être strictement inférieur à max (${fmtNum(hi)})`, box, `${p}-umin`));
    if (!v.terms.length) out.push(err("La variable doit avoir au moins un terme", box));
    const seen = new Map();
    v.terms.forEach((t, ti) => {
      const who = t.label ? `Terme « ${t.label} »` : `Terme n° ${ti + 1}`;
      const lp = nameProblem(t.label, "le libellé");
      if (lp) out.push(err(`${who} : ${lp}`, box, `${p}-t${ti}-label`));
      if (t.label && seen.has(t.label))
        out.push(err(`Libellé en double « ${t.label} » (termes n° ${seen.get(t.label) + 1} et ${ti + 1})`, box, `${p}-t${ti}-label`, { blocking: true }));
      else seen.set(t.label, ti);
      for (const msg of termProblems(t)) {
        const fk = /forme|attendus/.test(msg) ? `${p}-t${ti}-kind` : `${p}-t${ti}-p0`;
        out.push(err(`${who} : ${msg}`, box, fk, { ti }));
      }
      if (uOk && termValid(t)) {
        const pos = positional(t.kind, t.params.map(parseNum)).filter((q) => !q.minor);
        if (pos.some((q) => q.x < lo || q.x > hi)) out.push(warn(`${who} : un paramètre sort de l'univers [${fmtNum(lo)} ; ${fmtNum(hi)}]`, box));
        const top = Math.max(...termPoints(t.kind, t.params.map(parseNum), lo, hi).map((q) => q[1]));
        if (top < 0.999) out.push(warn(`${who} : n'atteint jamais le degré 1 dans l'univers (maximum ${nf(top, 2)})`, box));
      }
    });
    if (uOk)
      for (const [a, b] of coverageGaps(v, lo, hi))
        out.push(warn(`Aucun terme ne couvre [${fmtNum(a)} ; ${fmtNum(b)}] : une valeur dans cette zone n'appartient à aucun terme`, box));
    return out;
  }

  function libIssues(m) {
    const out = [];
    const names = m.variables.map((v) => v.name);
    m.variables.forEach((v, vi) => {
      const box = `lib:${vi}`;
      const first = names.indexOf(v.name);
      if (v.name && first !== vi) out.push(err(`Nom en double : la variable n° ${first + 1} s'appelle déjà « ${v.name} »`, box, `lib${vi}-name`));
      out.push(...varIssues(v, box, `lib${vi}`));
    });
    return out;
  }

  const ioName = (it) => (it.inline ? it.inline.name : it.ref);

  function stageVars() {
    const lib = new Map(libVars().map((v) => [v.name, v]));
    const conv = (it) =>
      it.inline
        ? { name: it.inline.name, terms: it.inline.terms.map((t) => t.label) }
        : { name: it.ref, terms: lib.has(it.ref) ? lib.get(it.ref).terms : [] };
    return { inputs: E.model.inputs.map(conv), outputs: E.model.outputs.map(conv) };
  }

  function stageIssues(m) {
    const out = [];
    const s = m.system;
    if (!s.name.trim()) out.push(err("Le nom du système est obligatoire", "system", "s-name"));
    const res = s.resolution.trim();
    if (res && !(/^\d+$/.test(res) && +res >= 2)) out.push(err("La résolution doit être un entier supérieur ou égal à 2", "system", "s-res"));
    const lib = new Map(libVars().map((v) => [v.name, v]));
    const all = [
      ...m.inputs.map((it, ii) => ({ it, list: "inputs", ii })),
      ...m.outputs.map((it, ii) => ({ it, list: "outputs", ii })),
    ];
    for (const { it, list, ii } of all) {
      const box = `${list}:${ii}`;
      const p = `${list === "inputs" ? "in" : "out"}${ii}`;
      const name = ioName(it);
      const fk = it.inline ? `${p}-name` : `${p}-ref`;
      const twin = all.find((o) => o.it !== it && ioName(o.it) === name);
      if (name && twin)
        out.push(err(twin.list === list ? `« ${name} » est déclarée deux fois` : `« ${name} » est à la fois une entrée et une sortie`, box, fk));
      if (it.inline) out.push(...varIssues(it.inline, box, p));
      else if (!lib.has(it.ref)) out.push(err(`Variable inconnue « ${it.ref} » : elle n'existe pas dans variables.toml`, box, fk));
    }
    if (!m.inputs.length) out.push(err("L'étape doit déclarer au moins une entrée", "inputs"));
    if (!m.outputs.length) out.push(err("L'étape doit déclarer au moins une sortie", "outputs"));
    const vars = stageVars();
    const ins = new Map(vars.inputs.map((v) => [v.name, v.terms]));
    const outs = new Map(vars.outputs.map((v) => [v.name, v.terms]));
    const ids = m.rules.map((r, ri) => r.id.trim() || `R${ri + 1}`);
    m.rules.forEach((r, ri) => {
      const box = `rule:${ri}`;
      const p = `r${ri}`;
      const first = ids.indexOf(ids[ri]);
      if (first !== ri) out.push(err(`Identifiant en double « ${ids[ri]} » (déjà pris par la règle n° ${first + 1})`, box, `${p}-id`));
      const w = r.weight.trim();
      if (w) {
        const x = parseNum(w);
        if (!Number.isFinite(x)) out.push(err("Le poids n'est pas un nombre", box, `${p}-w`));
        else if (!(x > 0 && x <= 1)) out.push(err("Le poids doit être compris dans ]0 ; 1] (vide = 1)", box, `${p}-w`));
      }
      if (!r.text.trim()) out.push(err("Le texte de la règle est vide", box, `${p}-text`));
      else for (const msg of checkRule(r.text, ins, outs)) out.push(err(cap(msg), box, `${p}-text`));
    });
    return out;
  }

  function stageFiles() {
    return (E.meta ? E.meta.fichiers : []).filter((f) => f.type === "etape").map((f) => f.chemin);
  }

  function catIssues(m) {
    const out = [];
    const known = new Set((E.meta ? E.meta.fichiers : []).map((f) => f.chemin));
    const stages = new Set(stageFiles());
    const codes = m.positions.map((p) => p.code.trim());
    m.positions.forEach((p, i) => {
      const box = `pos:${i}`;
      const code = p.code.trim();
      if (!code) out.push(err("Le code est obligatoire", box, `p${i}-code`));
      else if (!/^[a-z][a-z0-9_]*$/.test(code))
        out.push(err("Code invalide : minuscules, chiffres et _ uniquement, en commençant par une lettre", box, `p${i}-code`));
      if (code && codes.indexOf(code) !== i) out.push(err(`Code en double « ${code} »`, box, `p${i}-code`));
      if (!p.label.trim()) out.push(err("Le libellé est obligatoire", box, `p${i}-label`));
      if (!p.stages.length) out.push(err("Le poste doit enchaîner au moins une étape", box));
      p.stages.forEach((s, si) => {
        if (!known.has(s)) out.push(err(`Étape ${si + 1} : fichier introuvable « ${s} »`, box, `p${i}-s${si}`));
        else if (!stages.has(s)) out.push(err(`Étape ${si + 1} : « ${s} » n'est pas un fichier d'étape`, box, `p${i}-s${si}`));
        if (p.stages.indexOf(s) !== si) out.push(warn(`L'étape « ${s} » apparaît deux fois`, box, `p${i}-s${si}`));
      });
      const last = p.stages[p.stages.length - 1];
      if (last && !last.startsWith("aptitude/"))
        out.push(warn("La dernière étape doit produire la seule variable « aptitude » (en général aptitude/commun.toml)", box));
    });
    return out;
  }

  function computeIssues() {
    if (!E.file || !E.model) return [];
    const t = E.file.type;
    if (t === "bibliotheque") return libIssues(E.model);
    if (t === "catalogue") return catIssues(E.model);
    if (isStage(t)) return stageIssues(E.model);
    return [];
  }

  const issuesHtml = (list) =>
    list.map((i) => `<li class="${i.lvl}">${i.lvl === "err" ? "✕" : "!"} ${esc(i.msg)}</li>`).join("");

  /** Met à jour les encadrés d'erreurs, les champs invalides et le résumé, sans toucher aux saisies. */
  function refreshIssues() {
    const all = computeIssues();
    for (const box of qsa("[data-issues]")) box.innerHTML = issuesHtml(all.filter((i) => i.box === box.dataset.issues));
    for (const el of qsa("[aria-invalid]")) el.removeAttribute("aria-invalid");
    for (const i of all) {
      if (i.lvl !== "err" || !i.fk) continue;
      const el = qs(`[data-fk="${CSS.escape(i.fk)}"]`);
      if (el) el.setAttribute("aria-invalid", "true");
    }
    const n = all.filter((i) => i.lvl === "err").length;
    const box = qs("#ed-local");
    if (box)
      box.innerHTML = n
        ? `<span class="ed-localerr">✕ ${plural(n, "erreur détectée", "erreurs détectées")} dans le formulaire</span> <button class="link" data-ed="goto-local">voir</button>`
        : E.mode === "form"
          ? `<span class="muted">Aucune erreur détectée dans le formulaire.</span>`
          : "";
    if (E.file && E.file.type === "bibliotheque") {
      const list = qs("#ed-vlist");
      if (list) list.innerHTML = varListItems(all);
    }
    return all;
  }

  // ================================================================ rendu : page et fichiers

  const TYPE_LABEL = {
    bibliotheque: "Bibliothèque de variables",
    catalogue: "Catalogue des postes",
    etape: "Étape d'un poste",
    commande: "Étape de la commande Scout",
  };
  const FOLDER_ORDER = ["technique", "physique", "profil", "aptitude"];
  const OPTION_LABEL = {
    operators: "Opérateurs ET / OU",
    implication: "Implication",
    aggregation: "Agrégation",
    defuzzifier: "Défuzzification",
  };
  const OPTION_HELP = {
    zadeh: "min / max",
    probabilistic: "produit / somme probabiliste",
    lukasiewicz: "Łukasiewicz",
    min: "min (Mamdani)",
    product: "produit (Larsen)",
    max: "max",
    probabilistic_sum: "somme probabiliste",
    bounded_sum: "somme bornée",
    centroid: "centre de gravité",
    bisector: "bissectrice",
    mom: "moyenne des maxima",
  };
  const DEFAULT_OPTION = { operators: "zadeh", implication: "min", aggregation: "max", defuzzifier: "centroid" };

  function allFiles() {
    const files = E.meta ? [...E.meta.fichiers] : [];
    if (E.file && E.file.isNew && !files.some((f) => f.chemin === E.file.chemin))
      files.push({ chemin: E.file.chemin, type: E.file.type, taille: 0, postes: [], isNew: true });
    return files.sort((a, b) => a.chemin.localeCompare(b.chemin));
  }
  const fileMeta = (chemin) => allFiles().find((f) => f.chemin === chemin);

  function usedBy(f) {
    const S = app().S;
    if (f.type === "bibliotheque") {
      const n = E.file && E.file.type === "bibliotheque" && E.model ? E.model.variables.length : E.lib ? E.lib.length : 0;
      return n ? plural(n, "variable partagée", "variables partagées") : "variables partagées";
    }
    if (f.type === "catalogue") return `${plural((S.positions || []).length, "poste", "postes")}`;
    if (f.type === "commande") return "système de commande Scout";
    if (f.isNew) return "brouillon non enregistré";
    const p = f.postes || [];
    if (!p.length) return "utilisée par aucun poste";
    const total = (S.positions || []).length;
    if (p.length > 2 && p.length === total) return `tous les postes (${p.length})`;
    const labels = p.map((c) => app().posLabel(c));
    return p.length <= 2 ? labels.join(", ") : `${labels.slice(0, 2).join(", ")} +${p.length - 2}`;
  }

  function fileItem(f) {
    const cur = f.chemin === E.path;
    const deletable = !ro() && f.type === "etape" && !(f.postes || []).length && !f.isNew;
    const name = f.type === "bibliotheque" || f.type === "catalogue" ? f.chemin : baseName(f.chemin);
    return `<li class="ed-fitem${cur ? " on" : ""}">
      <button class="ed-fbtn" data-ed="open" data-path="${esc(f.chemin)}" ${cur ? 'aria-current="true"' : ""}
        title="${esc(f.chemin)}${f.taille ? ` — ${nf(f.taille / 1024, 1)} ko` : ""}">
        <span class="ed-fname"><code>${esc(name)}</code><span class="ed-dot" ${cur && isDirty() ? "" : "hidden"}
          title="Modifications non enregistrées"><span class="sr">(modifié)</span></span>${f.isNew ? `<em class="chip">nouveau</em>` : ""}</span>
        <span class="ed-fmeta">${esc(usedBy(f))}</span></button>
      ${deletable ? `<button class="icon sm" data-ed="del-file" data-path="${esc(f.chemin)}" aria-label="Supprimer ${esc(f.chemin)}" title="Supprimer ce fichier (aucun poste ne l'utilise)">✕</button>` : ""}
    </li>`;
  }

  function filesHtml() {
    const files = allFiles();
    const group = (title, list, sub = "") =>
      list.length ? `${sub ? `<h4>${esc(title)}</h4>` : `<h3>${esc(title)}</h3>`}<ul class="ed-flist">${list.map(fileItem).join("")}</ul>` : "";
    const stages = files.filter((f) => f.type === "etape");
    const folders = [...new Set(stages.map((f) => folderOf(f.chemin)))].sort((a, b) => {
      const ia = FOLDER_ORDER.indexOf(a);
      const ib = FOLDER_ORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
    });
    const others = files.filter((f) => !["bibliotheque", "catalogue", "etape", "commande"].includes(f.type));
    return `<div class="panel-head"><h2>Fichiers</h2>
        <button class="btn sm" data-ed="nf-open" ${ro() ? "disabled" : ""}>+ Nouveau fichier</button></div>
      <nav class="ed-fnav" aria-label="Fichiers de la base de connaissances">
        ${group("Bibliothèque de variables", files.filter((f) => f.type === "bibliotheque"))}
        ${group("Catalogue des postes", files.filter((f) => f.type === "catalogue"))}
        ${stages.length ? `<h3>Étapes</h3>${folders.map((d) => group(cap(d) || "Racine", stages.filter((f) => folderOf(f.chemin) === d), "sub")).join("")}` : ""}
        ${group("Commande Scout", files.filter((f) => f.type === "commande"))}
        ${group("Autres fichiers", others)}
      </nav>
      <div id="ed-fmsg" role="status" aria-live="polite"></div>`;
  }

  function renderFiles() {
    const box = qs("#ed-files");
    if (!box || !E.meta) return;
    const nav = box.querySelector(".ed-fnav");
    const top = nav ? nav.scrollTop : 0;
    box.innerHTML = filesHtml();
    const nav2 = box.querySelector(".ed-fnav");
    if (nav2) nav2.scrollTop = top;
  }

  function renderBanner() {
    const box = qs("#ed-banner");
    if (!box) return;
    box.innerHTML = ro()
      ? `<div class="ed-ro" role="note"><b>Lecture seule.</b> Le serveur n'autorise pas la modification de la base de connaissances :
          vous pouvez parcourir les fichiers et vérifier des modifications, mais pas les enregistrer.</div>`
      : "";
  }

  function introHtml() {
    const S = app().S;
    const files = allFiles();
    const nStages = files.filter((f) => f.type === "etape").length;
    return `<div class="panel ed-intro">
      <h2>Choisissez un fichier à modifier</h2>
      <p>La base de connaissances est un ensemble de fichiers TOML. Chacun s'édite ici avec un formulaire, ou directement en TOML.</p>
      <ul>
        <li><b>Bibliothèque de variables</b> — ${plural(E.lib ? E.lib.length : Object.keys(S.vars || {}).length, "variable linguistique", "variables linguistiques")} partagées : univers, termes et fonctions d'appartenance.</li>
        <li><b>Catalogue des postes</b> — ${plural((S.positions || []).length, "poste", "postes")} ; chacun enchaîne des étapes, la dernière produit l'aptitude.</li>
        <li><b>Étapes</b> — ${plural(nStages, "petit système flou", "petits systèmes flous")} : entrées, sorties et règles « SI … ALORS … ».</li>
        <li><b>Commande Scout</b> — les systèmes qui déduisent vitesse, accélération, tacle puis le niveau de 1 à 6.</li>
      </ul>
      <p class="muted small">Chaque enregistrement est d'abord validé sur toute la base : un fichier qui casserait un poste n'est jamais écrit, et la version précédente est sauvegardée.${E.meta && E.meta.repertoire ? ` Répertoire : <code>${esc(E.meta.repertoire)}</code>.` : ""}</p>
      <div class="btns">
        <button class="btn" data-ed="open" data-path="variables.toml">Ouvrir la bibliothèque</button>
        <button class="btn" data-ed="open" data-path="positions.toml">Ouvrir le catalogue des postes</button>
      </div></div>`;
  }

  // ================================================================ rendu : éditeur d'un fichier

  function dirtyBadge() {
    if (!E.file) return "";
    if (E.file.isNew) return `<span class="chip ed-mod">nouveau — pas encore enregistré</span>`;
    return isDirty() ? `<span class="chip ed-mod">modifié</span>` : "";
  }

  function checkHtml() {
    const c = E.check;
    if (!c) return "";
    if (c.state === "busy") return `<p class="ed-msg busy">${esc(c.message || "Vérification de toute la base…")}</p>`;
    if (c.state === "ok") return `<p class="ed-msg ok">✓ ${esc(c.message)}</p>`;
    const other = c.loc && c.loc.other;
    return `<div class="ed-msg err"><p><b>${esc(c.title || "Base invalide")}</b> — ${esc(c.message)}</p>
      ${other ? `<p class="small">L'erreur se trouve dans <code>${esc(other)}</code> : ce fichier ne serait plus valide avec votre modification.
        <button class="link" data-ed="open" data-path="${esc(other)}">Ouvrir ${esc(other)}</button></p>` : ""}
      ${c.loc && !other ? `<button class="link" data-ed="goto-err">Aller à l'élément en cause</button>` : ""}
      ${c.note ? `<p class="small">${esc(c.note)}</p>` : ""}</div>`;
  }

  function renderCheck() {
    const box = qs("#ed-check");
    if (box) box.innerHTML = checkHtml();
  }

  function headHtml() {
    const f = E.file;
    const meta = fileMeta(f.chemin) || f;
    const rules = isStage(f.type) && E.model ? ` · <span id="ed-nrules">${plural(E.model.rules.length, "règle", "règles")}</span>` : "";
    const lossHint =
      E.mode === "form" && !f.isNew && hasInnerComments(f.texte)
        ? `<p class="muted small ed-hint">Enregistré depuis le formulaire, le fichier ne garde que son commentaire d'en-tête ; le mode « TOML brut » conserve tous les commentaires.</p>`
        : "";
    return `<div class="panel ed-head">
      <div class="ed-head-top">
        <div class="ed-head-title">
          <h2><code>${esc(f.chemin)}</code> <span id="ed-dirty">${dirtyBadge()}</span></h2>
          <p class="muted small">${esc(TYPE_LABEL[f.type] || f.type)} · ${esc(usedBy(meta))}${rules}</p>
        </div>
        <div class="seg" role="group" aria-label="Mode d'édition">
          <button data-ed="mode" data-mode="form" aria-pressed="${E.mode === "form"}">Formulaire</button>
          <button data-ed="mode" data-mode="raw" aria-pressed="${E.mode === "raw"}">TOML brut</button>
        </div>
      </div>
      <div class="ed-actions">
        <button class="btn" data-ed="check">Vérifier</button>
        <button class="btn primary" data-ed="save" title="${ro() ? "Lecture seule" : "Enregistrer (Ctrl+S)"}">Enregistrer</button>
        <button class="btn" data-ed="revert">${f.isNew ? "Abandonner le brouillon" : "Annuler les modifications"}</button>
        <span class="small grow" id="ed-local"></span>
      </div>
      <div id="ed-check" role="status" aria-live="polite">${checkHtml()}</div>
      ${lossHint}
    </div>`;
  }

  /** Synchronise l'indicateur « modifié », les boutons et la pastille de la liste des fichiers. */
  function syncState() {
    const dirty = isDirty();
    const d = qs("#ed-dirty");
    if (d) d.innerHTML = dirtyBadge();
    const set = (sel, disabled) => {
      const el = qs(sel);
      if (el) el.disabled = disabled;
    };
    set('[data-ed="save"]', ro() || !dirty || !!E.busy);
    set('[data-ed="revert"]', !dirty || !!E.busy);
    set('[data-ed="check"]', !!E.busy);
    for (const b of qsa('[data-ed="mode"]')) b.disabled = !!E.busy;
    const dot = qs('.ed-fbtn[aria-current] .ed-dot');
    if (dot) dot.hidden = !dirty;
    const nr = qs("#ed-nrules");
    if (nr && E.model && E.model.rules) nr.textContent = plural(E.model.rules.length, "règle", "règles");
    const rc = qs("#ed-rcount");
    if (rc && E.model && E.model.rules) rc.textContent = plural(E.model.rules.length, "règle", "règles");
  }

  function renderMain() {
    const main = qs("#ed-main");
    if (!main) return;
    if (E.ui.nf) {
      main.innerHTML = newFileHtml();
      return;
    }
    if (!E.path) {
      main.innerHTML = introHtml();
      return;
    }
    if (!E.file || !E.model) {
      main.innerHTML = E.loadError
        ? `<div class="panel"><p class="error">${esc(E.loadError)}</p></div>`
        : `<div class="panel"><p class="loading">Chargement de ${esc(E.path)}…</p></div>`;
      return;
    }
    main.innerHTML = `${headHtml()}<div id="ed-body">${bodyHtml()}</div>`;
    afterBody();
  }

  function renderBody() {
    const body = qs("#ed-body");
    if (!body) return renderMain();
    const focus = focusState();
    body.innerHTML = bodyHtml();
    afterBody();
    restoreFocus(focus);
  }

  function bodyHtml() {
    if (E.mode === "raw") return rawHtml();
    const t = E.file.type;
    if (t === "bibliotheque") return libHtml();
    if (t === "catalogue") return catHtml();
    if (isStage(t)) return stageHtml();
    return `<div class="panel"><p class="muted">Pas de formulaire pour ce type de fichier : utilisez le mode « TOML brut ».</p></div>`;
  }

  function afterBody() {
    if (E.mode === "raw") {
      const ta = qs("#ed-text");
      if (ta) {
        ta.value = E.text;
        ta.readOnly = false;
      }
      syncGutter();
    } else {
      drawCharts();
      for (const ta of qsa("textarea[data-f=rtext]")) autosize(ta);
    }
    refreshIssues();
    syncState();
    if (E.ui.scrollHl) {
      E.ui.scrollHl = false;
      const el = qs(".ed-hl");
      if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
      if (E.mode === "raw") scrollToBadLine();
    }
  }

  function autosize(ta) {
    ta.style.height = "auto";
    ta.style.height = ta.scrollHeight + 2 + "px";
  }

  // ---------------------------------------------------------------- TOML brut

  function rawHtml() {
    return `<div class="panel ed-rawp">
      ${E.notice ? `<p class="warn">${esc(E.notice)}</p>` : ""}
      <div class="ed-code">
        <div class="ed-gutter" aria-hidden="true"><div class="ed-gutter-in"></div></div>
        <textarea id="ed-text" data-f="text" data-fk="text" spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off"
          aria-label="Contenu TOML de ${esc(E.file.chemin)}"></textarea>
      </div>
      <p class="muted small" id="ed-rawinfo"></p></div>`;
  }

  function syncGutter(force = true) {
    const ta = qs("#ed-text");
    const g = qs(".ed-gutter-in");
    if (!ta || !g) return;
    const n = ta.value.split("\n").length;
    if (force || +g.dataset.n !== n || +g.dataset.bad !== (E.ui.badLine || 0)) {
      let s = "";
      for (let i = 1; i <= n; i++) s += i === E.ui.badLine ? `<b>${i}</b>\n` : i + "\n";
      g.innerHTML = s;
      g.dataset.n = n;
      g.dataset.bad = E.ui.badLine || 0;
      const info = qs("#ed-rawinfo");
      if (info) info.textContent = `${plural(n, "ligne", "lignes")} · le mode brut conserve tous les commentaires du fichier.`;
    }
    g.style.transform = `translateY(${-ta.scrollTop}px)`;
  }

  function scrollToBadLine(select = false) {
    const ta = qs("#ed-text");
    const line = E.ui.badLine;
    if (!ta || !line) return;
    const lh = parseFloat(getComputedStyle(ta).lineHeight) || 18;
    ta.scrollTop = Math.max(0, (line - 4) * lh);
    if (select) {
      const lines = ta.value.split("\n");
      const start = lines.slice(0, line - 1).reduce((a, l) => a + l.length + 1, 0);
      ta.focus();
      ta.setSelectionRange(start, start + (lines[line - 1] || "").length);
    }
    syncGutter(false);
  }

  // ---------------------------------------------------------------- variable (bibliothèque ou locale)

  function varListItems(all) {
    const m = E.model;
    const q = E.ui.varQ.trim().toLocaleLowerCase("fr");
    const errs = (vi) => all.filter((i) => i.box === `lib:${vi}` && i.lvl === "err").length;
    const items = m.variables
      .map((v, vi) => ({ v, vi }))
      .filter(({ v }) => !q || v.name.toLocaleLowerCase("fr").includes(q) || v.description.toLocaleLowerCase("fr").includes(q))
      .map(({ v, vi }) => {
        const n = errs(vi);
        return `<li><button class="ed-vitem${vi === E.ui.vi ? " on" : ""}" data-ed="var-sel" data-vi="${vi}" ${vi === E.ui.vi ? 'aria-current="true"' : ""}>
          <span class="ed-vname"><code>${esc(v.name || "(sans nom)")}</code>${n ? `<span class="ed-bad" title="${plural(n, "erreur", "erreurs")}">✕ ${n}</span>` : ""}</span>
          <span class="ed-vdesc">${esc(v.description || "—")}</span></button></li>`;
      });
    const count = qs("#ed-varcount");
    if (count) count.textContent = q ? `${items.length} sur ${m.variables.length} variables` : plural(m.variables.length, "variable", "variables");
    return items.join("") || `<li class="muted small ed-none">Aucune variable ne correspond.</li>`;
  }

  function libHtml() {
    const m = E.model;
    E.ui.vi = clamp(E.ui.vi, 0, Math.max(0, m.variables.length - 1));
    const v = m.variables[E.ui.vi];
    return `<div class="ed-lib">
      <div class="panel ed-varlist">
        <div class="ed-varlist-head">
          <input type="search" data-f="varq" data-fk="varq" placeholder="Rechercher…" aria-label="Rechercher une variable (nom ou description)" value="${esc(E.ui.varQ)}">
          <button class="btn sm" data-ed="var-add">+ Variable</button>
        </div>
        <p class="muted small" id="ed-varcount"></p>
        <ul class="ed-vlist" id="ed-vlist"></ul>
      </div>
      <div class="ed-vdetail">${
        v
          ? varEditorHtml(v, `lib:${E.ui.vi}`, true)
          : `<div class="panel empty"><strong>Aucune variable.</strong><p>Ajoutez-en une avec « + Variable ».</p></div>`
      }</div>
    </div>`;
  }

  function varEditorHtml(v, ctx, lib = false) {
    const p = ctx.replace(":", "");
    const hl = E.ui.hl;
    const hlTerm = hl && hl.term && ((lib && hl.list === "variables" && `lib:${hl.index}` === ctx) || `${hl.list}:${hl.index}` === ctx) ? hl.term : null;
    return `<div class="${lib ? "panel " : ""}ed-var" data-vctx="${ctx}">
      ${
        lib
          ? `<div class="ed-var-head"><h3>Variable <code data-vtitle>${esc(v.name || "(sans nom)")}</code></h3>
              <div class="btns">
                <button class="icon" data-ed="var-up" data-fk="${p}-up" aria-label="Monter la variable" title="Monter dans la liste">↑</button>
                <button class="icon" data-ed="var-down" data-fk="${p}-down" aria-label="Descendre la variable" title="Descendre dans la liste">↓</button>
                <button class="btn sm" data-ed="var-dup">Dupliquer</button>
                <button class="btn sm danger" data-ed="var-del">Supprimer</button>
              </div></div>
            <p class="muted small">${esc(usageText(v.name))}</p>`
          : ""
      }
      <div class="ed-fields">
        <label class="field"><span>Nom</span><input type="text" data-f="vname" data-fk="${p}-name" value="${esc(v.name)}" spellcheck="false" autocomplete="off"></label>
        <label class="field"><span>Unité</span><input type="text" data-f="vunit" data-fk="${p}-unit" value="${esc(v.unit)}" autocomplete="off"></label>
        <label class="field ed-wide"><span>Description</span><input type="text" data-f="vdesc" data-fk="${p}-desc" value="${esc(v.description)}" autocomplete="off"></label>
        <label class="field"><span>Univers — min</span><input type="text" inputmode="decimal" data-f="umin" data-fk="${p}-umin" value="${esc(v.universe[0])}" autocomplete="off"></label>
        <label class="field"><span>Univers — max</span><input type="text" inputmode="decimal" data-f="umax" data-fk="${p}-umax" value="${esc(v.universe[1])}" autocomplete="off"></label>
      </div>
      <ul class="ed-issues" data-issues="${ctx}"></ul>
      <div class="ed-chartbox">
        <div class="ed-chart" data-chart="${ctx}"></div>
        <div class="ed-probe">
          <label><span>Degrés pour la valeur</span>
            <input type="text" inputmode="decimal" data-f="probe" data-fk="${p}-probe" value="${esc(E.ui.probe[ctx] || "")}" placeholder="ex. ${esc(probeExample(v))}" autocomplete="off"></label>
          <div class="chips" data-probe="${ctx}" aria-live="polite">${probeChips(v, ctx)}</div>
        </div>
      </div>
      <div class="ed-terms-head"><h4>Termes <small>${plural(v.terms.length, "terme", "termes")} · ordre des libellés, du plus bas au plus haut</small></h4>
        <button class="btn sm" data-ed="term-add">+ Terme</button></div>
      <ol class="ed-terms">${v.terms.map((t, ti) => termRowHtml(t, ti, p, t.label === hlTerm)).join("")}</ol>
    </div>`;
  }

  function termRowHtml(t, ti, p, hl) {
    const F = formes();
    const names = F[t.kind] || t.params.map((_, i) => `p${i + 1}`);
    const kinds = Object.keys(F);
    if (!kinds.includes(t.kind)) kinds.push(t.kind);
    const label = esc(t.label || `n° ${ti + 1}`);
    return `<li class="ed-term${hl ? " ed-hl" : ""}" data-ti="${ti}">
      <span class="ed-term-ord"><i class="swatch s${(ti % 4) + 1}"></i><span class="ed-idx">${ti + 1}</span></span>
      <label class="ed-tl"><span>Libellé</span><input type="text" data-f="tlabel" data-fk="${p}-t${ti}-label" value="${esc(t.label)}" spellcheck="false" autocomplete="off"></label>
      <label class="ed-tk"><span>Forme</span><select data-f="tkind" data-fk="${p}-t${ti}-kind">${kinds
        .map((k) => `<option value="${esc(k)}" ${k === t.kind ? "selected" : ""}>${esc(SHAPE_LABEL[k] || k)}</option>`)
        .join("")}</select></label>
      <div class="ed-tp" role="group" aria-label="Paramètres du terme ${label}">${names
        .map(
          (nm, pi) => `<label><span>${esc(nm)}</span><input type="text" inputmode="decimal" data-f="tparam" data-pi="${pi}"
            data-fk="${p}-t${ti}-p${pi}" value="${esc(t.params[pi] ?? "")}" autocomplete="off"></label>`,
        )
        .join("")}</div>
      <div class="ed-tact">
        <button class="icon sm" data-ed="term-up" data-fk="${p}-t${ti}-up" aria-label="Monter le terme ${label}" title="Monter">↑</button>
        <button class="icon sm" data-ed="term-down" data-fk="${p}-t${ti}-down" aria-label="Descendre le terme ${label}" title="Descendre">↓</button>
        <button class="icon sm" data-ed="term-del" data-fk="${p}-t${ti}-del" aria-label="Supprimer le terme ${label}" title="Supprimer">✕</button>
      </div>
    </li>`;
  }

  function probeExample(v) {
    const lo = parseNum(v.universe[0]);
    const hi = parseNum(v.universe[1]);
    return Number.isFinite(lo) && Number.isFinite(hi) ? fmtNum((lo + hi) / 2, 2) : "12,5";
  }

  function probeChips(v, ctx, at) {
    const x = at != null ? at : parseNum(E.ui.probe[ctx]);
    return v.terms
      .map((t, i) => {
        const ok = termValid(t);
        const d = ok && Number.isFinite(x) ? mu(t.kind, t.params.map(parseNum), x) : null;
        const shape = `${t.kind}(${t.params.join(" ; ")})`;
        return `<span class="chip${d != null && d <= 0 ? " off" : ""}${ok ? "" : " ed-chipbad"}" title="${esc(shape)}"><i class="swatch s${(i % 4) + 1}"></i>${esc(t.label || "?")}${
          d != null ? ` <b>${nf(d, 2)}</b>` : ok ? "" : " <b>invalide</b>"
        }</span>`;
      })
      .join("");
  }

  // ---------------------------------------------------------------- graphique des courbes

  function varAt(ctx) {
    if (!ctx || !E.model) return null;
    const [list, idx] = ctx.split(":");
    const i = +idx;
    if (list === "lib") return E.model.variables ? E.model.variables[i] : null;
    const it = E.model[list] && E.model[list][i];
    return it && it.inline ? it.inline : null;
  }

  function drawCharts() {
    for (const el of qsa("[data-chart]")) drawChart(el);
  }

  function drawChart(el) {
    const v = varAt(el.dataset.chart);
    if (!v) return;
    const W = Math.max(280, Math.round(el.clientWidth || 600));
    el.innerHTML = chartSvg(v, el.dataset.chart, W);
  }

  function chartSvg(v, ctx, W) {
    const lo = parseNum(v.universe[0]);
    const hi = parseNum(v.universe[1]);
    if (!(Number.isFinite(lo) && Number.isFinite(hi) && lo < hi))
      return `<p class="ed-nochart">Univers invalide : corrigez min et max pour voir les courbes.</p>`;
    const H = 232;
    const L = 34;
    const R = 16;
    const T = 38;
    const B = 64;
    const pw = W - L - R;
    const ph = H - T - B;
    const X = (x) => L + ((clamp(x, lo, hi) - lo) / (hi - lo)) * pw;
    const Y = (y) => T + (1 - y) * ph;
    const y0 = Y(0);
    const focus = E.ui.focus && E.ui.focus.ctx === ctx ? E.ui.focus.ti : null;
    const terms = v.terms.map((t, i) => ({ t, i, c: (i % 4) + 1, p: t.params.map(parseNum), ok: termValid(t) }));
    const dim = (it) => (focus != null && focus !== it.i ? " dim" : "");
    const tw = (s) => String(s).length * 6.4 + 6;
    let s = "";
    // grille et axe vertical
    for (const y of [1, 0.5]) s += `<line class="ed-grid" x1="${L}" x2="${W - R}" y1="${Y(y)}" y2="${Y(y)}"/>`;
    s += `<line class="base" x1="${L}" x2="${W - R}" y1="${y0}" y2="${y0}"/>`;
    for (const y of [0, 0.5, 1]) s += `<text class="ed-yl" x="${L - 7}" y="${Y(y) + 4}" text-anchor="end">${y === 0.5 ? "0,5" : y}</text>`;
    // graduations : bornes de l'univers + valeurs « rondes » qui ne les chevauchent pas
    const ticks = [{ x: lo, a: "start" }, { x: hi, a: "end" }];
    for (const x of niceTicks(lo, hi, Math.max(2, Math.floor(pw / 80))))
      if (Math.abs(X(x) - X(lo)) > 34 && Math.abs(X(x) - X(hi)) > 34) ticks.push({ x, a: "middle" });
    for (const t of ticks)
      s += `<line class="ed-tick" x1="${X(t.x)}" x2="${X(t.x)}" y1="${y0}" y2="${y0 + 4}"/>
        <text class="ed-xl" x="${X(t.x) + (t.a === "start" ? -2 : t.a === "end" ? 2 : 0)}" y="${y0 + 17}" text-anchor="${t.a}">${fmtNum(t.x)}</text>`;
    // repères du terme mis en avant
    if (focus != null && terms[focus] && terms[focus].ok) {
      const it = terms[focus];
      for (const q of positional(it.t.kind, it.p))
        if (q.x >= lo && q.x <= hi)
          s += `<line class="ed-guide c${it.c}" x1="${X(q.x)}" x2="${X(q.x)}" y1="${T - 2}" y2="${y0}"/>`;
    }
    // courbes
    for (const it of terms) {
      if (!it.ok) continue;
      const pts = termPoints(it.t.kind, it.p, lo, hi);
      s += `<path class="s${it.c}${dim(it)}${focus === it.i ? " ed-focus" : ""}" d="M${pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join("L")}"/>`;
      if (it.t.kind === "singleton" && it.p[0] >= lo && it.p[0] <= hi)
        s += `<circle class="c${it.c}${dim(it)}" cx="${X(it.p[0])}" cy="${Y(1)}" r="3"/>`;
    }
    // libellés des termes au-dessus de leur sommet (deux rangées pour éviter les chevauchements)
    const rows = [[], []];
    const placeIn = (rowSet, cx, w) => {
      const r = rowSet.findIndex((row) => row.every(([a, b]) => cx + w / 2 < a || cx - w / 2 > b));
      if (r >= 0) rowSet[r].push([cx - w / 2 - 4, cx + w / 2 + 4]);
      return r;
    };
    for (const it of terms) {
      const label = it.t.label || `terme ${it.i + 1}`;
      const w = tw(label);
      const cx = it.ok ? clamp(X(peakX(it.t.kind, it.p, lo, hi)), L + w / 2, W - R - w / 2) : null;
      if (cx == null) continue;
      const r = Math.max(0, placeIn(rows, cx, w));
      s += `<text class="ed-tlab c${it.c}${dim(it)}" x="${cx.toFixed(1)}" y="${T - 10 - r * 14}" text-anchor="middle">${esc(label)}</text>`;
    }
    // paramètres marqués sur l'axe, valeurs sous les graduations
    const marks = [];
    for (const it of terms) {
      if (!it.ok) continue;
      for (const q of positional(it.t.kind, it.p)) if (q.x >= lo && q.x <= hi) marks.push({ ...q, it });
    }
    for (const m of marks)
      s += `<path class="pm c${m.it.c}${m.minor ? " minor" : ""}${dim(m.it)}" d="M${X(m.x).toFixed(1)},${y0 + 1.5} l-4,7 h8z"><title>${esc(
        `${m.it.t.label} — ${m.name} = ${fmtNum(m.x)}`,
      )}</title></path>`;
    const prow = [[], []];
    const labelled = (focus != null ? marks.filter((m) => m.it.i === focus) : marks).filter((m) => !m.minor).sort((a, b) => a.x - b.x);
    const seen = new Set();
    for (const m of labelled) {
      const key = m.x.toPrecision(12);
      if (seen.has(key)) continue;
      seen.add(key);
      const label = fmtNum(m.x);
      const w = tw(label);
      const cx = clamp(X(m.x), L - 6 + w / 2, W - R + 6 - w / 2);
      const r = placeIn(prow, cx, w);
      if (r < 0) continue;
      s += `<text class="ed-pl c${m.it.c}${dim(m.it)}" x="${cx.toFixed(1)}" y="${y0 + 36 + r * 14}" text-anchor="middle">${label}</text>`;
    }
    // survol : réticule, points sur chaque courbe et valeur de x
    s += `<g class="ed-hover" visibility="hidden"><line class="ed-cross" x1="0" x2="0" y1="${T - 4}" y2="${y0}"/>
      ${terms.filter((it) => it.ok).map((it) => `<circle class="c${it.c}" data-c="${it.i}" r="4" cx="0" cy="0"/>`).join("")}
      <rect class="ed-xbadge" x="0" y="${y0 + 5}" width="10" height="16" rx="4"/><text class="ed-xval" x="0" y="${y0 + 17}" text-anchor="middle"></text></g>`;
    const summary = v.terms.map((t) => `${t.label} ${SHAPE_LABEL[t.kind] || t.kind} (${t.params.join(" ; ")})`).join(", ");
    return `<svg class="mf ed-mf" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" data-ctx="${esc(ctx)}" data-lo="${lo}" data-hi="${hi}"
        data-l="${L}" data-pw="${pw}" data-t="${T}" data-ph="${ph}" data-w="${W}" role="img"
        aria-label="${esc(`Fonctions d'appartenance de ${v.name || "la variable"} sur [${fmtNum(lo)} ; ${fmtNum(hi)}] ${v.unit} : ${summary}`)}">${s}</svg>`;
  }

  function showHover(svg, clientX, clientY) {
    const ctx = svg.dataset.ctx;
    const v = varAt(ctx);
    if (!v) return;
    const box = svg.getBoundingClientRect();
    const W = +svg.dataset.w;
    const L = +svg.dataset.l;
    const pw = +svg.dataset.pw;
    const lo = +svg.dataset.lo;
    const hi = +svg.dataset.hi;
    const T = +svg.dataset.t;
    const ph = +svg.dataset.ph;
    const px = ((clientX - box.left) * W) / box.width;
    const r = clamp((px - L) / pw, 0, 1);
    const x = lo + r * (hi - lo);
    const cx = L + r * pw;
    const g = svg.querySelector(".ed-hover");
    g.setAttribute("visibility", "visible");
    const line = g.querySelector(".ed-cross");
    line.setAttribute("x1", cx);
    line.setAttribute("x2", cx);
    const dec = decimalsFor(hi - lo);
    const degrees = v.terms.map((t) => (termValid(t) ? mu(t.kind, t.params.map(parseNum), x) : null));
    for (const c of g.querySelectorAll("circle")) {
      const d = degrees[+c.dataset.c];
      c.setAttribute("cx", cx);
      c.setAttribute("cy", T + (1 - (d || 0)) * ph);
    }
    const label = fmtNum(x, dec);
    const txt = g.querySelector(".ed-xval");
    const badge = g.querySelector(".ed-xbadge");
    const bw = label.length * 6.6 + 10;
    const bx = clamp(cx, L - 10 + bw / 2, W - 4 - bw / 2);
    txt.textContent = label;
    txt.setAttribute("x", bx);
    badge.setAttribute("x", bx - bw / 2);
    badge.setAttribute("width", bw);
    const tip = document.getElementById("tip");
    if (tip) {
      tip.dataset.kind = "mf"; // app.js la masque quand le pointeur quitte les courbes
      tip.innerHTML =
        `<strong>${esc(fmtNum(x, dec))} ${esc(v.unit)}</strong>` +
        v.terms
          .map((t, i) => `<span><i class="swatch s${(i % 4) + 1}"></i>${esc(t.label || "?")} <b>${degrees[i] == null ? "—" : nf(degrees[i], 2)}</b></span>`)
          .join("");
      tip.hidden = false;
      const twd = tip.offsetWidth;
      tip.style.left = Math.min(window.innerWidth - twd - 8, clientX + 14) + "px";
      tip.style.top = clientY + 14 + "px";
    }
    const chips = qs(`[data-probe="${CSS.escape(ctx)}"]`);
    if (chips) chips.innerHTML = probeChips(v, ctx, x);
    E.hover = svg;
  }

  function hideHover() {
    const svg = E.hover;
    if (!svg) return;
    E.hover = null;
    const g = svg.querySelector(".ed-hover");
    if (g) g.setAttribute("visibility", "hidden");
    const tip = document.getElementById("tip");
    if (tip && tip.dataset.kind === "mf") tip.hidden = true;
    const ctx = svg.dataset.ctx;
    const v = varAt(ctx);
    const chips = qs(`[data-probe="${CSS.escape(ctx)}"]`);
    if (v && chips) chips.innerHTML = probeChips(v, ctx);
  }

  // ---------------------------------------------------------------- étape (système, entrées, sorties, règles)

  function stageHtml() {
    const s = E.model.system;
    const opts = (E.meta && E.meta.options) || {};
    const select = (key) => {
      const list = [...(opts[key] || [])];
      if (s[key] && !list.includes(s[key])) list.push(s[key]);
      return `<label class="field"><span>${OPTION_LABEL[key]}</span><select data-f="sopt" data-key="${key}" data-fk="s-${key}">
        <option value="">Par défaut (${esc(DEFAULT_OPTION[key])})</option>${list
          .map((o) => `<option value="${esc(o)}" ${o === s[key] ? "selected" : ""}>${esc(o)}${OPTION_HELP[o] ? ` — ${esc(OPTION_HELP[o])}` : ""}</option>`)
          .join("")}</select></label>`;
    };
    return `
      <section class="panel ed-sec" aria-labelledby="ed-h-sys"><h3 id="ed-h-sys">Système</h3>
        <div class="ed-fields">
          <label class="field"><span>Nom</span><input type="text" data-f="sname" data-fk="s-name" value="${esc(s.name)}" spellcheck="false" autocomplete="off"></label>
          <label class="field ed-wide"><span>Description</span><input type="text" data-f="sdesc" data-fk="s-desc" value="${esc(s.description)}" autocomplete="off"></label>
          ${["operators", "implication", "aggregation", "defuzzifier"].map(select).join("")}
          <label class="field" title="Nombre de points utilisés pour la défuzzification"><span>Résolution</span><input type="text" inputmode="numeric" data-f="sres" data-fk="s-res"
            value="${esc(s.resolution)}" placeholder="par défaut" autocomplete="off"></label>
        </div>
        <ul class="ed-issues" data-issues="system"></ul>
      </section>
      ${ioSectionHtml("inputs")}
      ${ioSectionHtml("outputs")}
      ${rulesHtml()}`;
  }

  function ioSectionHtml(list) {
    const items = E.model[list];
    const title = list === "inputs" ? "Entrées" : "Sorties";
    const what = list === "inputs" ? "entrée" : "sortie";
    return `<section class="panel ed-sec" aria-labelledby="ed-h-${list}">
      <div class="ed-sec-head"><h3 id="ed-h-${list}">${title} <small>${items.length}</small></h3>
        <div class="btns">
          <button class="btn sm" data-ed="io-add" data-io="${list}">+ Variable de la bibliothèque</button>
          <button class="btn sm" data-ed="io-inline" data-io="${list}" title="Variable définie dans ce fichier seulement">+ Variable locale</button>
        </div></div>
      <ol class="ed-io">${items.map((it, ii) => ioRowHtml(list, it, ii)).join("") || `<li class="muted small ed-none">Aucune ${what}.</li>`}</ol>
      <ul class="ed-issues" data-issues="${list}"></ul>
    </section>`;
  }

  function ioRowHtml(list, it, ii) {
    const p = `${list === "inputs" ? "in" : "out"}${ii}`;
    const hl = E.ui.hl && E.ui.hl.list === list && E.ui.hl.index === ii;
    const nm = esc(ioName(it) || ii + 1);
    const acts = `<div class="btns ed-ioact">
      <button class="icon sm" data-ed="io-up" data-fk="${p}-up" aria-label="Monter ${nm}" title="Monter">↑</button>
      <button class="icon sm" data-ed="io-down" data-fk="${p}-down" aria-label="Descendre ${nm}" title="Descendre">↓</button>
      <button class="icon sm" data-ed="io-del" data-fk="${p}-del" aria-label="Retirer ${nm}" title="Retirer">✕</button></div>`;
    if (it.inline)
      return `<li class="ed-iorow inline${hl ? " ed-hl" : ""}" data-io="${list}" data-ii="${ii}">
        <div class="ed-iohead"><span class="ed-idx">${ii + 1}</span><b>Variable locale</b>
          <span class="muted small grow">définie dans ce fichier, absente de la bibliothèque</span>${acts}</div>
        ${varEditorHtml(it.inline, `${list}:${ii}`)}</li>`;
    const lib = libVars();
    const known = lib.find((v) => v.name === it.ref);
    const options =
      (known ? "" : `<option value="${esc(it.ref)}" selected>${esc(it.ref || "(vide)")} — inconnue</option>`) +
      lib
        .map((v) => `<option value="${esc(v.name)}" ${v.name === it.ref ? "selected" : ""}>${esc(v.name)}${v.description ? ` — ${esc(v.description)}` : ""}</option>`)
        .join("");
    const sv = app().S.vars[it.ref];
    return `<li class="ed-iorow${hl ? " ed-hl" : ""}" data-io="${list}" data-ii="${ii}">
      <span class="ed-idx">${ii + 1}</span>
      <div class="ed-iomain">
        <label class="ed-ref"><span class="sr">${list === "inputs" ? "Entrée" : "Sortie"} ${ii + 1}</span>
          <select data-f="ref" data-fk="${p}-ref">${options}</select></label>
        ${
          known
            ? `<div class="chips ed-ioterms"><span class="muted small">${esc(known.unit ? known.unit + " · " : "")}[${fmtNum(known.universe[0])} ; ${fmtNum(known.universe[1])}]</span>${known.terms
                .map((t, i) => `<span class="chip"><i class="swatch s${(i % 4) + 1}"></i>${esc(t)}</span>`)
                .join("")}</div>`
            : ""
        }
        <ul class="ed-issues" data-issues="${list}:${ii}"></ul>
      </div>
      ${sv ? `<div class="ed-iochart">${app().mfChart(sv, null, { w: 220, h: 46 })}</div>` : `<div class="ed-iochart"></div>`}
      ${acts}
    </li>`;
  }

  function helpHtml() {
    const kws = (E.meta && E.meta.mots_cles) || ["SI", "ALORS", "ET", "OU", "NON", "EST", "N'EST PAS", "très", "assez", "plutôt", "extrêmement"];
    const vars = stageVars();
    const block = (title, list) =>
      list.length
        ? `<div class="ed-hgroup"><h5>${title}</h5>${list
            .map(
              (v) => `<div class="ed-hvar"><button type="button" class="chip strong" data-ed="ins" data-text="${esc(v.name)}" title="Insérer « ${esc(v.name)} »">${esc(v.name)}</button>
                <span class="muted small">EST</span>${v.terms
                  .map(
                    (t, i) => `<button type="button" class="chip" data-ed="ins" data-text="${esc(`${v.name} EST ${t}`)}" title="Insérer « ${esc(`${v.name} EST ${t}`)} »"><i class="swatch s${(i % 4) + 1}"></i>${esc(t)}</button>`,
                  )
                  .join("")}</div>`,
            )
            .join("")}</div>`
        : "";
    return `<div class="ed-hgroup"><h5>Mots-clés</h5><div class="chips">${kws
      .map((k) => `<button type="button" class="chip ed-kw" data-ed="ins" data-text="${esc(k)}">${esc(k)}</button>`)
      .join("")}</div></div>
      ${block("Entrées — après SI", vars.inputs)}${block("Sorties — après ALORS", vars.outputs)}
      <p class="muted small">Forme : <code>SI variable EST [très|assez|extrêmement] terme [ET|OU …] ALORS sortie EST terme</code> ;
        <code>N'EST PAS</code> pour la négation, parenthèses permises. Un clic sur un terme insère « variable EST terme » dans la règle en cours.</p>`;
  }

  function rulesHtml() {
    const rules = E.model.rules;
    return `<section class="panel ed-sec" aria-labelledby="ed-h-rules">
      <div class="ed-sec-head"><h3 id="ed-h-rules">Règles <small id="ed-rcount">${plural(rules.length, "règle", "règles")}</small></h3>
        <div class="btns"><button class="btn sm" data-ed="rule-add" data-at="0">+ Règle en tête</button></div></div>
      <details class="ed-help" ${E.ui.helpOpen ? "open" : ""}><summary>Aide à la saisie</summary><div id="ed-help">${helpHtml()}</div></details>
      <ol class="ed-rules">${rules.map(ruleHtml).join("") || `<li class="muted small ed-none">Aucune règle : ajoutez-en une ci-dessous.</li>`}</ol>
      <div class="btns ed-after"><button class="btn sm" data-ed="rule-add">+ Règle</button></div>
    </section>`;
  }

  function ruleHtml(r, ri) {
    const p = `r${ri}`;
    const hl = E.ui.hl && E.ui.hl.list === "rules" && E.ui.hl.index === ri;
    const who = esc(r.id || `n° ${ri + 1}`);
    return `<li class="ed-rule${hl ? " ed-hl" : ""}" data-ri="${ri}">
      <div class="ed-rule-top">
        <span class="ed-idx" title="Position dans le fichier : rules[${ri}]">${ri + 1}</span>
        <label class="ed-rid"><span>Id</span><input type="text" data-f="rid" data-fk="${p}-id" value="${esc(r.id)}" placeholder="R${ri + 1}" spellcheck="false" autocomplete="off"></label>
        <label class="ed-rw"><span>Poids</span><input type="text" inputmode="decimal" data-f="rweight" data-fk="${p}-w" value="${esc(r.weight)}" placeholder="1" autocomplete="off"></label>
        <label class="ed-rdesc"><span>Description</span><input type="text" data-f="rdesc" data-fk="${p}-desc" value="${esc(r.description)}" placeholder="facultative" autocomplete="off"></label>
        <div class="btns ed-ract">
          <button class="icon sm" data-ed="rule-up" data-fk="${p}-up" aria-label="Monter la règle ${who}" title="Monter">↑</button>
          <button class="icon sm" data-ed="rule-down" data-fk="${p}-down" aria-label="Descendre la règle ${who}" title="Descendre">↓</button>
          <button class="icon sm" data-ed="rule-dup" data-fk="${p}-dup" aria-label="Dupliquer la règle ${who}" title="Dupliquer">⧉</button>
          <button class="icon sm" data-ed="rule-del" data-fk="${p}-del" aria-label="Supprimer la règle ${who}" title="Supprimer">✕</button>
        </div>
      </div>
      <label class="ed-rtext"><span class="sr">Texte de la règle ${who}</span>
        <textarea data-f="rtext" data-ri="${ri}" data-fk="${p}-text" rows="1" spellcheck="false">${esc(r.text)}</textarea></label>
      <ul class="ed-issues" data-issues="rule:${ri}"></ul>
    </li>`;
  }

  function insertIntoRule(text) {
    const ri = E.ui.lastRule;
    const ta = ri != null ? qs(`textarea[data-f="rtext"][data-ri="${ri}"]`) : null;
    if (!ta) return toast("Cliquez d'abord dans le texte d'une règle.");
    const s = ta.selectionStart;
    const e = ta.selectionEnd;
    const before = ta.value.slice(0, s);
    const after = ta.value.slice(e);
    const pre = before && !/\s$/.test(before) ? " " : "";
    const post = after && !/^\s/.test(after) ? " " : "";
    ta.value = before + pre + text + post + after;
    const caret = (before + pre + text + post).length;
    ta.focus();
    ta.setSelectionRange(caret, caret);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }

  // ---------------------------------------------------------------- catalogue des postes

  function stageOptions(selected) {
    const files = stageFiles();
    const list = files.includes(selected) || !selected ? files : [selected, ...files];
    return list
      .map((c) => `<option value="${esc(c)}" ${c === selected ? "selected" : ""}>${esc(c)}${files.includes(c) ? "" : " — introuvable"}</option>`)
      .join("");
  }

  function catHtml() {
    const m = E.model;
    return `<section class="panel ed-sec">
      <div class="ed-sec-head"><h3>Postes <small>${m.positions.length}</small></h3>
        <button class="btn sm" data-ed="np-open" ${ro() ? "disabled" : ""}>+ Nouveau poste</button></div>
      <p class="muted small">Chaque poste enchaîne des étapes : les sorties d'une étape alimentent les suivantes, la dernière produit « aptitude ».
        L'ordre des postes est celui des listes de l'application.</p>
      ${E.ui.np ? newPosteHtml() : ""}
      <ol class="ed-poslist">${m.positions.map(posHtml).join("")}</ol>
      <ul class="ed-issues" data-issues="catalogue"></ul>
    </section>`;
  }

  function posHtml(p, i) {
    const hl = E.ui.hl && E.ui.hl.list === "positions" && E.ui.hl.index === i;
    const who = esc(p.label || p.code || `n° ${i + 1}`);
    return `<li class="ed-pos${hl ? " ed-hl" : ""}" data-posi="${i}">
      <div class="ed-pos-head"><span class="ed-idx">${i + 1}</span><h4 data-ptitle>${who}</h4>
        <div class="btns">
          <button class="icon sm" data-ed="pos-up" data-fk="p${i}-up" aria-label="Monter le poste ${who}" title="Monter">↑</button>
          <button class="icon sm" data-ed="pos-down" data-fk="p${i}-down" aria-label="Descendre le poste ${who}" title="Descendre">↓</button>
          <button class="btn sm danger" data-ed="pos-del" ${ro() ? "disabled" : ""}>Supprimer</button>
        </div></div>
      <div class="ed-fields">
        <label class="field"><span>Code</span><input type="text" data-f="pcode" data-fk="p${i}-code" value="${esc(p.code)}" spellcheck="false" autocomplete="off"></label>
        <label class="field"><span>Libellé</span><input type="text" data-f="plabel" data-fk="p${i}-label" value="${esc(p.label)}" autocomplete="off"></label>
        <label class="field ed-wide"><span>Description</span><textarea data-f="pdesc" data-fk="p${i}-desc" rows="2">${esc(p.description)}</textarea></label>
      </div>
      <h5>Étapes <small>dans l'ordre d'exécution</small></h5>
      <ol class="ed-stages">${p.stages
        .map(
          (s, si) => `<li data-si="${si}"><span class="ed-idx">${si + 1}</span>
          <label class="grow"><span class="sr">Étape ${si + 1} du poste ${who}</span><select data-f="pstage" data-fk="p${i}-s${si}">${stageOptions(s)}</select></label>
          <button class="icon sm" data-ed="st-up" data-fk="p${i}-s${si}-up" aria-label="Monter l'étape ${si + 1}" title="Monter">↑</button>
          <button class="icon sm" data-ed="st-down" data-fk="p${i}-s${si}-down" aria-label="Descendre l'étape ${si + 1}" title="Descendre">↓</button>
          <button class="icon sm" data-ed="st-del" data-fk="p${i}-s${si}-del" aria-label="Retirer l'étape ${si + 1}" title="Retirer">✕</button></li>`,
        )
        .join("")}</ol>
      <div class="btns"><button class="btn sm" data-ed="st-add">+ Étape</button></div>
      <ul class="ed-issues" data-issues="pos:${i}"></ul>
    </li>`;
  }

  function newPosteHtml() {
    const np = E.ui.np;
    const techniques = stageFiles().filter((c) => c.startsWith("technique/"));
    return `<div class="ed-np" role="group" aria-labelledby="ed-np-h">
      <h4 id="ed-np-h">Nouveau poste</h4>
      <div class="ed-fields">
        <label class="field"><span>Code <small>minuscules, chiffres, _</small></span><input type="text" data-f="np-code" data-fk="np-code" value="${esc(np.code)}" placeholder="lateral" spellcheck="false" autocomplete="off"></label>
        <label class="field"><span>Libellé</span><input type="text" data-f="np-libelle" data-fk="np-libelle" value="${esc(np.libelle)}" placeholder="Latéral" autocomplete="off"></label>
        <label class="field ed-wide"><span>Description</span><input type="text" data-f="np-description" data-fk="np-description" value="${esc(np.description)}" autocomplete="off"></label>
      </div>
      <fieldset class="ed-choice"><legend>Étapes du poste</legend>
        <label class="check"><input type="radio" name="ed-np-mode" data-f="np-mode" value="modele" ${np.mode === "modele" ? "checked" : ""}>
          <span>Créer <code>technique/${esc(np.code || "<code>")}.toml</code> en copiant
            <select data-f="np-modele" data-fk="np-modele" aria-label="Fichier technique à copier">${techniques
              .map((c) => `<option value="${esc(c)}" ${c === np.modele ? "selected" : ""}>${esc(c)}</option>`)
              .join("")}</select>, puis les étapes communes (physique, profil, aptitude)</span></label>
        <label class="check"><input type="radio" name="ed-np-mode" data-f="np-mode" value="etapes" ${np.mode === "etapes" ? "checked" : ""}>
          <span>Choisir des étapes existantes</span></label>
        ${
          np.mode === "etapes"
            ? `<ol class="ed-stages">${np.etapes
                .map(
                  (s, si) => `<li data-si="${si}"><span class="ed-idx">${si + 1}</span>
                  <label class="grow"><span class="sr">Étape ${si + 1}</span><select data-f="np-etape" data-fk="np-s${si}">${stageOptions(s)}</select></label>
                  <button class="icon sm" data-ed="np-st-up" data-fk="np-s${si}-up" aria-label="Monter l'étape ${si + 1}" title="Monter">↑</button>
                  <button class="icon sm" data-ed="np-st-down" data-fk="np-s${si}-down" aria-label="Descendre l'étape ${si + 1}" title="Descendre">↓</button>
                  <button class="icon sm" data-ed="np-st-del" data-fk="np-s${si}-del" aria-label="Retirer l'étape ${si + 1}" title="Retirer">✕</button></li>`,
                )
                .join("")}</ol><button class="btn sm" data-ed="np-st-add">+ Étape</button>`
            : ""
        }
      </fieldset>
      ${np.error ? `<p class="error">${esc(np.error)}</p>` : ""}
      <div class="btns"><button class="btn primary" data-ed="np-create" ${np.busy || ro() ? "disabled" : ""}>${np.busy ? "Création…" : "Créer le poste"}</button>
        <button class="btn" data-ed="np-cancel">Annuler</button></div>
      <p class="muted small">Le poste est ajouté au catalogue en une seule opération validée, puis le catalogue est rechargé.</p>
    </div>`;
  }

  // ---------------------------------------------------------------- nouveau fichier

  function newFileHtml() {
    const nf2 = E.ui.nf;
    const files = allFiles();
    const folders = [...new Set([...FOLDER_ORDER, ...files.filter((f) => f.type === "etape" || f.type === "commande").map((f) => folderOf(f.chemin))])].filter(Boolean);
    const sources = files.filter((f) => isStage(f.type) && !f.isNew).map((f) => f.chemin);
    const path = newFilePath();
    return `<div class="panel ed-newfile" role="group" aria-labelledby="ed-nf-h">
      <h2 id="ed-nf-h">Nouveau fichier d'étape</h2>
      <p class="muted">Le fichier n'est créé sur le serveur qu'au premier enregistrement, après validation.</p>
      <div class="ed-fields">
        <label class="field"><span>Dossier</span><select data-f="nf-folder" data-fk="nf-folder">${folders
          .map((d) => `<option value="${esc(d)}" ${d === nf2.folder ? "selected" : ""}>${esc(d)}</option>`)
          .join("")}<option value="__autre" ${nf2.folder === "__autre" ? "selected" : ""}>Autre dossier…</option></select></label>
        ${
          nf2.folder === "__autre"
            ? `<label class="field"><span>Nom du dossier</span><input type="text" data-f="nf-folderNew" data-fk="nf-folderNew" value="${esc(nf2.folderNew)}" spellcheck="false" autocomplete="off"></label>`
            : ""
        }
        <label class="field"><span>Nom du fichier</span><span class="ed-suffix"><input type="text" data-f="nf-name" data-fk="nf-name" value="${esc(nf2.name)}"
          placeholder="lateral" spellcheck="false" autocomplete="off"><span>.toml</span></span></label>
      </div>
      <fieldset class="ed-choice"><legend>Point de départ</legend>
        <label class="check"><input type="radio" name="ed-nf-from" data-f="nf-from" value="vide" ${nf2.from === "vide" ? "checked" : ""}>
          <span>Modèle vide (système nommé, sans entrées ni règles)</span></label>
        <label class="check"><input type="radio" name="ed-nf-from" data-f="nf-from" value="copie" ${nf2.from === "copie" ? "checked" : ""}>
          <span>Copie de <select data-f="nf-src" data-fk="nf-src" aria-label="Fichier à copier">${sources
            .map((c) => `<option value="${esc(c)}" ${c === nf2.src ? "selected" : ""}>${esc(c)}</option>`)
            .join("")}</select></span></label>
      </fieldset>
      <p class="small">Chemin : <code id="ed-nf-path">${esc(path || "—")}</code>${nf2.folder === "commande" ? ` <span class="muted">(fichier du système de commande)</span>` : ""}</p>
      <p class="error" id="ed-nf-err" ${nf2.error ? "" : "hidden"}>${esc(nf2.error || "")}</p>
      <div class="btns"><button class="btn primary" data-ed="nf-create" ${nf2.busy ? "disabled" : ""}>Créer le brouillon</button>
        <button class="btn" data-ed="nf-cancel">Annuler</button></div>
    </div>`;
  }

  const SEGMENT_RE = /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/;
  function newFilePath() {
    const nf2 = E.ui.nf;
    const folder = (nf2.folder === "__autre" ? nf2.folderNew : nf2.folder).trim();
    const name = nf2.name.trim().replace(/\.toml$/i, "");
    return folder && name ? `${folder}/${name}.toml` : "";
  }

  // ================================================================ actions

  function focusState() {
    const a = document.activeElement;
    if (!a || !E.root || !E.root.contains(a) || !a.dataset || !a.dataset.fk) return null;
    let s = null;
    let e = null;
    try {
      s = a.selectionStart;
      e = a.selectionEnd;
    } catch {
      /* champ sans sélection */
    }
    return { fk: a.dataset.fk, s, e };
  }
  function restoreFocus(st) {
    if (!st) return;
    const el = qs(`[data-fk="${CSS.escape(st.fk)}"]`);
    if (!el) return;
    el.focus({ preventScroll: true });
    if (st.s != null && typeof el.setSelectionRange === "function")
      try {
        el.setSelectionRange(st.s, st.e);
      } catch {
        /* type de champ sans sélection */
      }
  }
  function focusKey(fk) {
    const el = qs(`[data-fk="${CSS.escape(fk)}"]`);
    if (el) el.focus({ preventScroll: false });
  }

  function setFile(f) {
    E.file = f;
    E.text = f.texte || "";
    E.model = toModel(f.type, f.document);
    E.pristine = canon(fromModel(f.type, E.model));
    E.source = "text";
    E.synced = true;
    E.notice = "";
    E.loadError = "";
    E.ui.badLine = null;
  }

  function confirmLeave(what) {
    return !isDirty() || window.confirm(`Les modifications non enregistrées de « ${E.path} » seront perdues${what ? " " + what : ""}. Continuer ?`);
  }

  async function openFile(path, { force = false, scroll = true } = {}) {
    if (!force && path === E.path && E.file && !E.ui.nf) return;
    if (!force && path !== E.path && !confirmLeave()) return;
    if (E.ui.nf && path === E.path && E.file) {
      E.ui.nf = null;
      renderFiles();
      renderMain();
      return;
    }
    const seq = ++E.loadSeq;
    const keepUi = path === E.path;
    E.path = path;
    E.file = null;
    E.model = null;
    E.check = null;
    E.loadError = "";
    if (!keepUi) {
      const helpOpen = E.ui.helpOpen;
      E.ui = freshUi();
      E.ui.helpOpen = helpOpen;
      E.mode = "form"; // chaque fichier s'ouvre sur son formulaire
    }
    E.ui.nf = null;
    renderFiles();
    renderMain();
    try {
      const f = await api(fileUrl(path));
      if (isStage(f.type)) await ensureLib();
      if (f.type === "bibliotheque") await ensureUsage();
      if (seq !== E.loadSeq) return;
      setFile(f);
      store.set("fichier", path);
    } catch (err) {
      if (seq !== E.loadSeq) return;
      E.loadError = `Impossible d'ouvrir « ${path} » : ${err.message}`;
    }
    if (!mounted()) return;
    renderFiles();
    renderMain();
    if (scroll && window.matchMedia("(max-width: 900px)").matches) {
      const main = qs("#ed-main");
      if (main) main.scrollIntoView({ block: "start" });
    }
  }

  async function refreshMeta() {
    try {
      E.meta = await api("/editeur");
    } catch (err) {
      toast("Liste des fichiers indisponible : " + err.message);
    }
    renderBanner();
    renderFiles();
  }

  async function reloadReference() {
    try {
      await app().reloadReference();
    } catch (err) {
      toast("Rechargement des données de l'application impossible : " + err.message);
    }
    E.usage = null;
  }

  /** Où se trouve l'erreur décrite par le serveur ? (élément du fichier courant, ou autre fichier) */
  function locate(message) {
    const msg = String(message || "").replace(/\\/g, "/");
    const chemin = E.file.chemin;
    const mentioned = allFiles()
      .map((f) => f.chemin)
      .filter((c) => new RegExp(`(^|[\\[/\\s'«"])${c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(msg));
    if (mentioned.length && !mentioned.includes(chemin)) return { other: mentioned[0] };
    const loc = {};
    let m = /\.(rules|inputs|outputs|variables|positions)\[(\d+)\]/.exec(msg);
    if (m) {
      loc.list = m[1];
      loc.index = +m[2];
      const t = /\.terms\.([^\]\s.]+)/.exec(msg.slice(m.index));
      if (t) loc.term = t[1];
    } else if (isStage(E.file.type) && E.model && (m = /[Rr][èe]gle '([^']+)'/.exec(msg))) {
      const ids = E.model.rules.map((r, ri) => r.id.trim() || `R${ri + 1}`);
      const idx = ids.indexOf(m[1]);
      if (idx >= 0) {
        loc.list = "rules";
        loc.index = idx;
      }
    }
    const ln = /TOML invalide[^]*?\bline (\d+)/i.exec(msg);
    if (ln) loc.line = +ln[1];
    return Object.keys(loc).length ? loc : null;
  }

  function failure(r, title = "Base invalide") {
    if (r.status === 403) {
      if (E.meta) E.meta.lecture_seule = true;
      renderBanner();
      return { state: "error", title: "Lecture seule", message: r.message };
    }
    if (r.status === 0) return { state: "error", title: "Serveur injoignable", message: r.message };
    const out = { state: "error", title, message: r.message, loc: E.file ? locate(r.message) : null };
    return out;
  }

  /** Montre l'élément en cause : règle, variable, poste, entrée… ou ligne du TOML. */
  function highlight(loc, { select = false } = {}) {
    if (!loc || loc.other) return;
    if (E.mode === "raw") {
      E.ui.badLine = loc.line || (loc.list ? lineOfTable(E.text, loc.list, loc.index) : null);
      syncGutter();
      scrollToBadLine(select);
      return;
    }
    if (!loc.list) return;
    E.ui.hl = loc;
    E.ui.scrollHl = true;
    if (loc.list === "variables" && E.file.type === "bibliotheque") {
      E.ui.vi = loc.index;
      E.ui.varQ = "";
    }
    renderBody();
  }

  function lineOfTable(text, list, index) {
    const re = new RegExp(`^\\s*\\[\\[\\s*${list}\\s*\\]\\]`, "gm");
    let m;
    let k = 0;
    while ((m = re.exec(text))) if (k++ === index) return text.slice(0, m.index).split("\n").length;
    return null;
  }

  function blockingProblem() {
    const b = computeIssues().find((i) => i.blocking);
    return b ? b.msg : "";
  }

  async function verify() {
    if (!E.file || E.busy) return;
    const blocking = E.source === "model" ? blockingProblem() : "";
    if (blocking) {
      E.check = { state: "error", title: "À corriger d'abord", message: blocking };
      return renderCheck();
    }
    E.busy = "check";
    E.check = { state: "busy" };
    renderCheck();
    syncState();
    const r = await call("/editeur/valider", { chemin: E.file.chemin, ...payload() });
    E.busy = "";
    if (!mounted()) return;
    E.check = r.ok
      ? { state: "ok", message: "Base valide : toute la base de connaissances a été revalidée avec ce fichier." }
      : failure(r);
    renderCheck();
    syncState();
    if (!r.ok && E.check.loc) highlight(E.check.loc);
  }

  async function save() {
    if (!E.file || E.busy || ro() || !isDirty()) return;
    const blocking = E.source === "model" ? blockingProblem() : "";
    if (blocking) {
      E.check = { state: "error", title: "À corriger d'abord", message: blocking };
      return renderCheck();
    }
    const chemin = E.file.chemin;
    const created = !!E.file.isNew;
    E.busy = "save";
    E.check = { state: "busy", message: "Validation et enregistrement…" };
    renderCheck();
    syncState();
    const r = await call(fileUrl(chemin), payload(), "PUT");
    E.busy = "";
    if (!r.ok) {
      E.check = failure(r, "Enregistrement refusé");
      if (!mounted()) return;
      renderCheck();
      syncState();
      if (E.check.loc) highlight(E.check.loc);
      return;
    }
    setFile(r.data);
    E.check = { state: "ok", message: created ? "Fichier créé : la base est valide et l'application utilise déjà la nouvelle version." : "Enregistré : la base est valide et l'application utilise déjà la nouvelle version." };
    toast(`« ${chemin} » ${created ? "créé" : "enregistré"}`);
    if (chemin === "variables.toml") E.lib = null;
    await reloadReference();
    await refreshMeta();
    if (E.file && isStage(E.file.type)) await ensureLib();
    if (E.file && E.file.type === "bibliotheque") await ensureUsage();
    if (!mounted()) return;
    const focus = focusState();
    renderMain();
    restoreFocus(focus);
  }

  async function revert() {
    if (!E.file || E.busy) return;
    if (E.file.isNew) {
      if (!window.confirm(`Abandonner le brouillon « ${E.file.chemin} » ?`)) return;
      E.path = null;
      E.file = null;
      E.model = null;
      E.check = null;
      renderFiles();
      renderMain();
      return;
    }
    if (isDirty() && !window.confirm("Annuler toutes les modifications non enregistrées de ce fichier ?")) return;
    try {
      const f = await api(fileUrl(E.file.chemin));
      setFile(f);
      E.check = null;
      E.ui.hl = null;
      toast("Modifications annulées");
    } catch (err) {
      E.check = { state: "error", title: "Rechargement impossible", message: err.message };
    }
    renderFiles();
    renderMain();
  }

  async function setMode(mode) {
    if (mode === E.mode || !E.file || E.busy) return;
    const chemin = E.file.chemin;
    if (mode === "raw") {
      if (E.source === "model" && !E.synced) {
        E.busy = "mode";
        syncState();
        const doc = currentDoc();
        const r = await call("/editeur/valider", { chemin, document: doc });
        E.busy = "";
        if (r.ok && r.data && typeof r.data.texte === "string") {
          E.text = r.data.texte;
          E.notice = "";
          E.check = { state: "ok", message: "Base valide. Voici le TOML qui serait enregistré." };
        } else if (r.data && typeof r.data.texte === "string") {
          E.text = r.data.texte;
          E.check = failure(r);
        } else {
          E.text = toToml(doc, leadingComments(E.file.texte));
          E.notice = "Le document n'est pas encore valide : ce TOML est un aperçu généré par le navigateur (le serveur le mettra en forme à sa façon une fois l'erreur corrigée — même contenu, présentation parfois différente).";
          E.check = failure(r);
        }
        E.synced = true;
      }
      E.mode = "raw";
      E.ui.badLine = null;
    } else {
      if (E.source === "text" && !E.synced) {
        let doc = null;
        if (E.text === E.file.texte && E.file.document) doc = E.file.document;
        else {
          E.busy = "mode";
          syncState();
          const r = await call("/editeur/valider", { chemin, texte: E.text });
          E.busy = "";
          if (r.ok && r.data && r.data.document) {
            doc = r.data.document;
            E.check = { state: "ok", message: "Base valide." };
          } else if (r.data && isObj(r.data.document)) {
            doc = r.data.document;
            E.check = failure(r);
          } else {
            try {
              doc = parseToml(E.text);
              E.check = r.status === 422 || r.status === 0 ? failure(r) : null;
            } catch (e) {
              // TOML illisible : on reste en mode brut, l'erreur pointée sur sa ligne.
              E.check = r.status === 422 ? failure(r, "TOML invalide") : { state: "error", title: "TOML invalide", message: e.message };
              const line = (E.check.loc && E.check.loc.line) || +((/ligne (\d+)/.exec(e.message) || [])[1] || 0);
              E.ui.badLine = line || null;
              renderCheck();
              syncGutter();
              scrollToBadLine();
              syncState();
              return;
            }
          }
        }
        E.model = toModel(E.file.type, doc);
        E.synced = true;
      }
      E.mode = "form";
      E.notice = "";
    }
    if (!mounted()) return;
    renderMain();
    const btn = qs(`[data-ed="mode"][data-mode="${mode}"]`);
    if (btn) btn.focus();
    if (E.check && E.check.state === "error" && E.check.loc) highlight(E.check.loc);
  }

  /** Une saisie du formulaire a modifié le modèle. */
  function modelChanged({ ctx = null, rerender = false } = {}) {
    E.source = "model";
    E.synced = false;
    E.notice = "";
    if (E.check && E.check.state !== "busy") {
      E.check = null;
      renderCheck();
    }
    if (E.ui.hl) {
      E.ui.hl = null;
      for (const el of qsa(".ed-hl")) el.classList.remove("ed-hl");
    }
    if (rerender) return renderBody();
    if (ctx) {
      const el = qs(`[data-chart="${CSS.escape(ctx)}"]`);
      if (el) drawChart(el);
      const v = varAt(ctx);
      const chips = qs(`[data-probe="${CSS.escape(ctx)}"]`);
      if (v && chips) chips.innerHTML = probeChips(v, ctx);
    }
    if (E.file && isStage(E.file.type)) {
      const help = qs("#ed-help");
      if (help) help.innerHTML = helpHtml();
    }
    refreshIssues();
    syncState();
  }

  const move = (arr, i, d) => {
    const j = i + d;
    if (i < 0 || j < 0 || j >= arr.length) return false;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    return true;
  };
  const uniqueName = (base, taken) => {
    if (!taken.includes(base)) return base;
    let k = 2;
    while (taken.includes(`${base}_${k}`)) k++;
    return `${base}_${k}`;
  };

  function nextRuleId(rules) {
    const ids = rules.map((r, ri) => r.id.trim() || `R${ri + 1}`);
    const counts = {};
    let max = {};
    for (const id of ids) {
      const m = /^(.*?)(\d+)$/.exec(id);
      if (!m) continue;
      counts[m[1]] = (counts[m[1]] || 0) + 1;
      max[m[1]] = Math.max(max[m[1]] || 0, +m[2]);
    }
    const prefix = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] ?? "R";
    let n = (max[prefix] || 0) + 1;
    while (ids.includes(`${prefix}${n}`)) n++;
    return `${prefix}${n}`;
  }

  function newVariable(taken) {
    return {
      name: uniqueName("nouvelle_variable", taken),
      description: "",
      unit: "",
      orig: {},
      universe: ["0", "100"],
      terms: [
        { label: "faible", kind: "ramp_down", params: ["25", "45"], extra: {} },
        { label: "moyen", kind: "triangle", params: ["30", "50", "70"], extra: {} },
        { label: "eleve", kind: "ramp_up", params: ["55", "75"], extra: {} },
      ],
      extra: {},
    };
  }

  function onClick(e) {
    const el = e.target.closest("[data-ed]");
    if (!el || !E.root.contains(el) || el.disabled) return;
    const act = el.dataset.ed;
    const ctx = (el.closest("[data-vctx]") || {}).dataset?.vctx;
    const v = ctx ? varAt(ctx) : null;
    const tiEl = el.closest("[data-ti]");
    const ti = tiEl ? +tiEl.dataset.ti : null;
    const riEl = el.closest("[data-ri]");
    const ri = riEl ? +riEl.dataset.ri : null;
    const ioEl = el.closest("[data-io][data-ii]");
    const posEl = el.closest("[data-posi]");
    const pi = posEl ? +posEl.dataset.posi : null;
    const siEl = el.closest("[data-si]");
    const si = siEl ? +siEl.dataset.si : null;
    const m = E.model;
    switch (act) {
      case "open":
        return openFile(el.dataset.path);
      case "mode":
        return setMode(el.dataset.mode);
      case "check":
        return verify();
      case "save":
        return save();
      case "revert":
        return revert();
      case "goto-err":
        return E.check && highlight(E.check.loc, { select: true });
      case "goto-local": {
        const first = computeIssues().find((i) => i.lvl === "err");
        if (!first) return;
        const [list, idx] = first.box.split(":");
        if (list === "lib") {
          E.ui.vi = +idx;
          E.ui.varQ = "";
          renderBody();
        }
        const target = (first.fk && qs(`[data-fk="${CSS.escape(first.fk)}"]`)) || qs(`[data-issues="${CSS.escape(first.box)}"]`);
        if (target) {
          target.scrollIntoView({ block: "center", behavior: "smooth" });
          if (target.focus) target.focus({ preventScroll: true });
        }
        return;
      }
      // --- fichiers
      case "nf-open": {
        const cur = E.path ? folderOf(E.path) : "";
        E.ui.nf = { folder: FOLDER_ORDER.includes(cur) || cur === "commande" ? cur : "technique", folderNew: "", name: "", from: "vide", src: E.file && isStage(E.file.type) ? E.file.chemin : "technique/milieu_central.toml", error: "", busy: false };
        renderMain();
        return focusKey("nf-name");
      }
      case "nf-cancel":
        E.ui.nf = null;
        renderMain();
        return;
      case "nf-create":
        return createDraft();
      case "del-file":
        return deleteFile(el.dataset.path);
      // --- bibliothèque
      case "var-sel":
        E.ui.vi = +el.dataset.vi;
        E.ui.focus = null;
        E.ui.hl = null;
        renderBody();
        return focusKey(`lib${E.ui.vi}-name`) || null;
      case "var-add": {
        m.variables.splice(E.ui.vi + 1, 0, newVariable(m.variables.map((x) => x.name)));
        E.ui.vi = Math.min(E.ui.vi + 1, m.variables.length - 1);
        E.ui.varQ = "";
        modelChanged({ rerender: true });
        return focusKey(`lib${E.ui.vi}-name`);
      }
      case "var-up":
      case "var-down": {
        const d = act === "var-up" ? -1 : 1;
        if (!move(m.variables, E.ui.vi, d)) return;
        E.ui.vi += d;
        modelChanged({ rerender: true });
        return focusKey(`lib${E.ui.vi}-${act === "var-up" ? "up" : "down"}`);
      }
      case "var-dup": {
        const copy = clone(m.variables[E.ui.vi]);
        copy.name = uniqueName(copy.name + "_copie", m.variables.map((x) => x.name));
        copy.orig = {};
        m.variables.splice(E.ui.vi + 1, 0, copy);
        E.ui.vi += 1;
        modelChanged({ rerender: true });
        return focusKey(`lib${E.ui.vi}-name`);
      }
      case "var-del": {
        const cur = m.variables[E.ui.vi];
        const used = usageText(cur.name);
        const usedWarn = E.usage && E.usage[cur.name] && E.usage[cur.name].size ? `\n\n${used} L'enregistrement sera refusé tant qu'elle reste utilisée.` : "";
        if (!window.confirm(`Supprimer la variable « ${cur.name} » ?${usedWarn}`)) return;
        m.variables.splice(E.ui.vi, 1);
        E.ui.vi = Math.max(0, E.ui.vi - 1);
        return modelChanged({ rerender: true });
      }
      // --- termes (variable de la bibliothèque ou locale)
      case "term-add": {
        if (!v) return;
        const lo = parseNum(v.universe[0]);
        const hi = parseNum(v.universe[1]);
        const okU = Number.isFinite(lo) && Number.isFinite(hi) && lo < hi;
        const L = okU ? lo : 0;
        const H = okU ? hi : 1;
        v.terms.push({
          label: uniqueName("terme", v.terms.map((t) => t.label)),
          kind: "triangle",
          params: [L + (H - L) * 0.25, L + (H - L) * 0.5, L + (H - L) * 0.75].map((x) => String(+x.toPrecision(4))),
          extra: {},
        });
        modelChanged({ rerender: true });
        return focusKey(`${ctx.replace(":", "")}-t${v.terms.length - 1}-label`);
      }
      case "term-up":
      case "term-down": {
        const d = act === "term-up" ? -1 : 1;
        if (!v || !move(v.terms, ti, d)) return;
        modelChanged({ rerender: true });
        return focusKey(`${ctx.replace(":", "")}-t${ti + d}-${act === "term-up" ? "up" : "down"}`);
      }
      case "term-del":
        if (!v) return;
        v.terms.splice(ti, 1);
        E.ui.focus = null;
        modelChanged({ rerender: true });
        return focusKey(`${ctx.replace(":", "")}-t${Math.max(0, ti - 1)}-del`);
      // --- entrées / sorties
      case "io-add":
      case "io-inline": {
        const list = el.dataset.io;
        const taken = [...m.inputs, ...m.outputs].map(ioName);
        if (act === "io-add") {
          const free = libVars().find((x) => !taken.includes(x.name));
          m[list].push({ ref: free ? free.name : (libVars()[0] || { name: "" }).name, extra: {} });
        } else {
          const nv = newVariable(taken);
          nv.name = uniqueName(list === "inputs" ? "entree_locale" : "sortie_locale", taken);
          m[list].push({ inline: nv });
        }
        modelChanged({ rerender: true });
        const p = `${list === "inputs" ? "in" : "out"}${m[list].length - 1}`;
        return focusKey(act === "io-add" ? `${p}-ref` : `${p}-name`);
      }
      case "io-up":
      case "io-down": {
        const { io: list, ii } = ioEl.dataset;
        const d = act === "io-up" ? -1 : 1;
        if (!move(m[list], +ii, d)) return;
        modelChanged({ rerender: true });
        return focusKey(`${list === "inputs" ? "in" : "out"}${+ii + d}-${act === "io-up" ? "up" : "down"}`);
      }
      case "io-del": {
        const { io: list, ii } = ioEl.dataset;
        const it = m[list][+ii];
        if (it.inline && !window.confirm(`Retirer la variable locale « ${it.inline.name} » et sa définition ?`)) return;
        m[list].splice(+ii, 1);
        return modelChanged({ rerender: true });
      }
      // --- règles
      case "rule-add": {
        const at = el.dataset.at != null ? +el.dataset.at : m.rules.length;
        const vars = stageVars();
        const inV = vars.inputs[0];
        const outV = vars.outputs[0];
        const text = inV && outV ? `SI ${inV.name} EST ${inV.terms[0] || "terme"} ALORS ${outV.name} EST ${outV.terms[0] || "terme"}` : "SI  ALORS ";
        m.rules.splice(at, 0, { id: nextRuleId(m.rules), idNum: false, text, weight: "", description: "", origDesc: undefined, extra: {} });
        E.ui.lastRule = at;
        modelChanged({ rerender: true });
        const ta = qs(`[data-fk="r${at}-text"]`);
        if (ta) {
          ta.focus();
          ta.select();
          ta.scrollIntoView({ block: "center" });
        }
        return;
      }
      case "rule-up":
      case "rule-down": {
        const d = act === "rule-up" ? -1 : 1;
        if (!move(m.rules, ri, d)) return;
        modelChanged({ rerender: true });
        return focusKey(`r${ri + d}-${act === "rule-up" ? "up" : "down"}`);
      }
      case "rule-dup": {
        const copy = clone(m.rules[ri]);
        copy.id = nextRuleId(m.rules);
        copy.idNum = false;
        m.rules.splice(ri + 1, 0, copy);
        E.ui.lastRule = ri + 1;
        modelChanged({ rerender: true });
        return focusKey(`r${ri + 1}-text`);
      }
      case "rule-del":
        m.rules.splice(ri, 1);
        E.ui.lastRule = null;
        modelChanged({ rerender: true });
        return focusKey(m.rules.length ? `r${Math.min(ri, m.rules.length - 1)}-del` : "");
      case "ins":
        return insertIntoRule(el.dataset.text);
      // --- catalogue
      case "pos-up":
      case "pos-down": {
        const d = act === "pos-up" ? -1 : 1;
        if (!move(m.positions, pi, d)) return;
        modelChanged({ rerender: true });
        return focusKey(`p${pi + d}-${act === "pos-up" ? "up" : "down"}`);
      }
      case "pos-del":
        return deletePoste(pi);
      case "st-add": {
        const p = m.positions[pi];
        const files = stageFiles();
        const free = files.find((c) => !p.stages.includes(c)) || files[0] || "";
        // une nouvelle étape s'insère avant l'agrégation finale
        const at = p.stages.length && p.stages[p.stages.length - 1].startsWith("aptitude/") ? p.stages.length - 1 : p.stages.length;
        p.stages.splice(at, 0, free);
        modelChanged({ rerender: true });
        return focusKey(`p${pi}-s${at}`);
      }
      case "st-up":
      case "st-down": {
        const d = act === "st-up" ? -1 : 1;
        if (!move(m.positions[pi].stages, si, d)) return;
        modelChanged({ rerender: true });
        return focusKey(`p${pi}-s${si + d}-${act === "st-up" ? "up" : "down"}`);
      }
      case "st-del":
        m.positions[pi].stages.splice(si, 1);
        return modelChanged({ rerender: true });
      case "np-open": {
        if (isDirty()) {
          E.check = { state: "error", title: "Catalogue modifié", message: "Enregistrez ou annulez d'abord les modifications du catalogue : l'ajout d'un poste recharge le fichier depuis le serveur." };
          return renderCheck();
        }
        const techniques = stageFiles().filter((c) => c.startsWith("technique/"));
        E.ui.np = {
          code: "",
          libelle: "",
          description: "",
          mode: "modele",
          modele: techniques.includes("technique/milieu_central.toml") ? "technique/milieu_central.toml" : techniques[0] || "",
          etapes: ["technique/milieu_central.toml", "physique/joueur_de_champ.toml", "profil/commun.toml", "aptitude/commun.toml"].filter((c) =>
            stageFiles().includes(c),
          ),
          error: "",
          busy: false,
        };
        renderBody();
        return focusKey("np-code");
      }
      case "np-cancel":
        E.ui.np = null;
        return renderBody();
      case "np-create":
        return createPoste();
      case "np-st-add":
        E.ui.np.etapes.splice(Math.max(0, E.ui.np.etapes.length - 1), 0, stageFiles()[0] || "");
        return renderBody();
      case "np-st-up":
      case "np-st-down": {
        const d = act === "np-st-up" ? -1 : 1;
        if (move(E.ui.np.etapes, si, d)) renderBody();
        return focusKey(`np-s${si + d}-${act === "np-st-up" ? "up" : "down"}`);
      }
      case "np-st-del":
        E.ui.np.etapes.splice(si, 1);
        return renderBody();
    }
  }

  function onInput(e) {
    const t = e.target;
    const f = t.dataset && t.dataset.f;
    if (!f || !E.root.contains(t)) return;
    const m = E.model;
    const ctxEl = t.closest("[data-vctx]");
    const ctx = ctxEl ? ctxEl.dataset.vctx : null;
    const v = ctx ? varAt(ctx) : null;
    const tiEl = t.closest("[data-ti]");
    const ti = tiEl ? +tiEl.dataset.ti : null;
    const riEl = t.closest("[data-ri]");
    const ri = riEl ? +riEl.dataset.ri : null;
    const posEl = t.closest("[data-posi]");
    const pi = posEl ? +posEl.dataset.posi : null;
    switch (f) {
      case "text":
        E.text = t.value;
        E.source = "text";
        E.synced = false;
        E.notice = "";
        E.ui.badLine = null;
        if (E.check && E.check.state !== "busy") {
          E.check = null;
          renderCheck();
        }
        syncGutter(false);
        return syncState();
      case "varq": {
        E.ui.varQ = t.value;
        const list = qs("#ed-vlist");
        if (list) list.innerHTML = varListItems(computeIssues());
        return;
      }
      case "probe": {
        E.ui.probe[ctx] = t.value;
        const chips = qs(`[data-probe="${CSS.escape(ctx)}"]`);
        if (chips && v) chips.innerHTML = probeChips(v, ctx);
        return;
      }
      case "vname":
      case "vunit":
      case "vdesc":
      case "umin":
      case "umax":
      case "tlabel":
      case "tparam": {
        if (!v) return;
        if (f === "vname") v.name = t.value;
        else if (f === "vunit") v.unit = t.value;
        else if (f === "vdesc") v.description = t.value;
        else if (f === "umin") v.universe[0] = t.value;
        else if (f === "umax") v.universe[1] = t.value;
        else if (f === "tlabel") v.terms[ti].label = t.value;
        else {
          const term = v.terms[ti];
          const n = (formes()[term.kind] || term.params).length;
          term.params = Array.from({ length: n }, (_, k) => term.params[k] ?? "");
          term.params[+t.dataset.pi] = t.value;
        }
        if (f === "vname" && ctxEl) {
          const title = ctxEl.querySelector("[data-vtitle]");
          if (title) title.textContent = v.name || "(sans nom)";
        }
        return modelChanged({ ctx });
      }
      case "sname":
      case "sdesc":
      case "sres":
        m.system[{ sname: "name", sdesc: "description", sres: "resolution" }[f]] = t.value;
        return modelChanged();
      case "rid":
      case "rweight":
      case "rdesc":
      case "rtext":
        m.rules[ri][{ rid: "id", rweight: "weight", rdesc: "description", rtext: "text" }[f]] = t.value;
        if (f === "rtext") autosize(t);
        return modelChanged();
      case "pcode":
      case "plabel":
      case "pdesc": {
        const p = m.positions[pi];
        p[{ pcode: "code", plabel: "label", pdesc: "description" }[f]] = t.value;
        const title = posEl.querySelector("[data-ptitle]");
        if (title) title.textContent = p.label || p.code || `n° ${pi + 1}`;
        return modelChanged();
      }
      case "np-code":
      case "np-libelle":
      case "np-description":
        E.ui.np[f.slice(3)] = t.value;
        if (f === "np-code") {
          const code = posEl ? null : qs(".ed-np code");
          if (code) code.textContent = `technique/${t.value || "<code>"}.toml`;
        }
        return;
      case "nf-name":
      case "nf-folderNew": {
        E.ui.nf[f.slice(3)] = t.value;
        E.ui.nf.error = "";
        const path = qs("#ed-nf-path");
        if (path) path.textContent = newFilePath() || "—";
        const errEl = qs("#ed-nf-err");
        if (errEl) errEl.hidden = true;
        return;
      }
    }
  }

  function onChange(e) {
    const t = e.target;
    const f = t.dataset && t.dataset.f;
    if (!f || !E.root.contains(t)) return;
    const m = E.model;
    const ctxEl = t.closest("[data-vctx]");
    const ctx = ctxEl ? ctxEl.dataset.vctx : null;
    const v = ctx ? varAt(ctx) : null;
    const tiEl = t.closest("[data-ti]");
    const ti = tiEl ? +tiEl.dataset.ti : null;
    switch (f) {
      case "tkind": {
        const term = v.terms[ti];
        term.params = convertParams(term.kind, term.params, t.value, parseNum(v.universe[0]), parseNum(v.universe[1]));
        term.kind = t.value;
        return modelChanged({ rerender: true });
      }
      case "ref": {
        const row = t.closest("[data-io][data-ii]");
        m[row.dataset.io][+row.dataset.ii].ref = t.value;
        return modelChanged({ rerender: true });
      }
      case "sopt":
        m.system[t.dataset.key] = t.value;
        return modelChanged();
      case "pstage": {
        const pi = +t.closest("[data-posi]").dataset.posi;
        const si = +t.closest("[data-si]").dataset.si;
        m.positions[pi].stages[si] = t.value;
        return modelChanged();
      }
      case "np-mode":
        E.ui.np.mode = t.value;
        return renderBody();
      case "np-modele":
        E.ui.np.modele = t.value;
        return;
      case "np-etape":
        E.ui.np.etapes[+t.closest("[data-si]").dataset.si] = t.value;
        return;
      case "nf-folder":
      case "nf-from":
      case "nf-src": {
        E.ui.nf[f.slice(3)] = t.value;
        E.ui.nf.error = "";
        if (f === "nf-src") E.ui.nf.from = "copie";
        const focus = focusState();
        renderMain();
        restoreFocus(focus);
        return;
      }
    }
  }

  function onFocusIn(e) {
    const t = e.target;
    if (t.matches && t.matches('textarea[data-f="rtext"]')) E.ui.lastRule = +t.dataset.ri;
    const row = t.closest && t.closest(".ed-term");
    const ctxEl = row && row.closest("[data-vctx]");
    const focus = row && ctxEl ? { ctx: ctxEl.dataset.vctx, ti: +row.dataset.ti } : null;
    const cur = E.ui.focus;
    if ((focus && (!cur || cur.ctx !== focus.ctx || cur.ti !== focus.ti)) || (!focus && cur)) {
      const old = cur && cur.ctx;
      E.ui.focus = focus;
      for (const c of new Set([old, focus && focus.ctx].filter(Boolean))) {
        const el = qs(`[data-chart="${CSS.escape(c)}"]`);
        if (el) drawChart(el);
      }
    }
  }

  function onKey(e) {
    const t = e.target;
    if (e.key === "Enter" && t.dataset) {
      if (t.dataset.f === "nf-name" || t.dataset.f === "nf-folderNew") {
        e.preventDefault();
        return createDraft();
      }
      if (t.dataset.f && t.dataset.f.startsWith("np-") && t.tagName === "INPUT" && t.type === "text") {
        e.preventDefault();
        return createPoste();
      }
      if (t.dataset.f === "varq") {
        const first = qs("#ed-vlist [data-vi]");
        if (first) {
          e.preventDefault();
          first.click();
        }
      }
    }
    if (e.key === "Escape") {
      if (E.ui.nf && t.closest(".ed-newfile")) {
        E.ui.nf = null;
        renderMain();
      } else if (E.ui.np && t.closest(".ed-np")) {
        E.ui.np = null;
        renderBody();
        focusKey("np-open");
      }
    }
  }

  function onPointer(e) {
    const svg = e.target.closest && e.target.closest("svg.ed-mf");
    if (svg) showHover(svg, e.clientX, e.clientY);
    else if (E.hover) hideHover();
  }

  // ---------------------------------------------------------------- fichiers : création, suppression

  async function createDraft() {
    const nf2 = E.ui.nf;
    if (!nf2 || nf2.busy) return;
    const folder = (nf2.folder === "__autre" ? nf2.folderNew : nf2.folder).trim();
    const name = nf2.name.trim().replace(/\.toml$/i, "");
    const path = newFilePath();
    const fail = (msg) => {
      nf2.error = msg;
      const el = qs("#ed-nf-err");
      if (el) {
        el.textContent = msg;
        el.hidden = false;
      }
    };
    if (!folder || !SEGMENT_RE.test(folder) || folder.includes(".")) return fail("Nom de dossier invalide : lettres, chiffres, _ ou - (sans espace).");
    if (!name || !SEGMENT_RE.test(name)) return fail("Nom de fichier invalide : lettres, chiffres, _ , - ou . (sans espace).");
    if (["variables", "positions"].includes(name) && !folder) return fail("Ce nom est réservé.");
    if (allFiles().some((f) => f.chemin === path)) return fail(`« ${path} » existe déjà.`);
    if (E.file && isDirty() && !window.confirm(`Les modifications non enregistrées de « ${E.path} » seront perdues. Continuer ?`)) return;
    const type = folder === "commande" ? "commande" : "etape";
    const sysName = `${folder}_${name}`.replace(/[^\p{L}\p{N}_]/gu, "_");
    let doc;
    let text;
    let source = "text";
    nf2.busy = true;
    try {
      if (nf2.from === "copie" && nf2.src) {
        const src = await api(fileUrl(nf2.src));
        doc = clone(src.document || {});
        if (isObj(doc.system)) doc.system.name = sysName;
        text = renameSystem(src.texte, sysName);
        if (text == null) {
          text = toToml(doc, leadingComments(src.texte));
          source = "model";
        }
      } else {
        doc = { system: { name: sysName, description: "" }, inputs: [], outputs: [], rules: [] };
        text =
          toToml({ system: doc.system }, `# Étape ${path} : entrées, sorties et règles à compléter.`) +
          `\n# Exemple :\n# [[inputs]]\n# ref = "age"\n#\n# [[outputs]]\n# ref = "profil"\n#\n# [[rules]]\n# id = "R1"\n# text = "SI age EST jeune ALORS profil EST bonne"\n`;
      }
    } catch (err) {
      nf2.busy = false;
      return fail(`Copie impossible : ${err.message}`);
    }
    await ensureLib();
    const helpOpen = E.ui.helpOpen;
    E.ui = freshUi();
    E.ui.helpOpen = helpOpen;
    E.path = path;
    E.file = { chemin: path, type, texte: text, document: doc, isNew: true, postes: [] };
    E.text = text;
    E.model = toModel(type, doc);
    E.pristine = canon(fromModel(type, E.model));
    E.source = source;
    E.synced = source === "text";
    E.mode = "form";
    E.check = null;
    E.notice = "";
    renderFiles();
    renderMain();
    toast(`Brouillon « ${path} » créé : enregistrez-le pour l'écrire sur le serveur.`);
    focusKey("s-name");
  }

  /** Renomme le système dans le texte copié (garde les commentaires) ; null si introuvable. */
  function renameSystem(text, name) {
    const m = /^\[system\][^\n]*\n([\s\S]*?)(?=^\s*\[|(?![\s\S]))/m.exec(text || "");
    if (!m) return null;
    const body = m[1];
    const re = /^(\s*name\s*=\s*)("[^"\n]*"|'[^'\n]*')/m;
    if (!re.test(body)) return null;
    const start = m.index + m[0].length - body.length;
    return text.slice(0, start) + body.replace(re, (_, a) => a + JSON.stringify(name)) + text.slice(start + body.length);
  }

  function filesMessage(html) {
    const box = qs("#ed-fmsg");
    if (box) box.innerHTML = html;
  }

  async function deleteFile(path) {
    if (ro()) return;
    if (!window.confirm(`Supprimer définitivement le fichier « ${path} » ?`)) return;
    try {
      await api(fileUrl(path), undefined, "DELETE");
    } catch (err) {
      return filesMessage(`<p class="error small">${esc(err.message)}</p>`);
    }
    toast(`« ${path} » supprimé`);
    filesMessage("");
    if (E.path === path) {
      E.path = null;
      E.file = null;
      E.model = null;
      E.check = null;
    }
    await refreshMeta();
    await reloadReference();
    renderMain();
  }

  // ---------------------------------------------------------------- postes : création, suppression

  async function createPoste() {
    const np = E.ui.np;
    if (!np || np.busy || ro()) return;
    const code = np.code.trim();
    const fail = (msg) => {
      np.error = msg;
      np.busy = false;
      renderBody();
    };
    if (!/^[a-z][a-z0-9_]*$/.test(code)) return fail("Code invalide : minuscules, chiffres et _ uniquement, en commençant par une lettre (ex. « lateral »).");
    if (E.model.positions.some((p) => p.code === code)) return fail(`Le poste « ${code} » existe déjà.`);
    if (!np.libelle.trim()) return fail("Le libellé est obligatoire.");
    if (np.mode === "etapes" && !np.etapes.length) return fail("Choisissez au moins une étape.");
    np.busy = true;
    np.error = "";
    renderBody();
    let res;
    try {
      res = await api("/editeur/postes", {
        code,
        libelle: np.libelle.trim(),
        description: np.description.trim(),
        modele: np.modele,
        etapes: np.mode === "etapes" ? [...np.etapes] : null,
      });
    } catch (err) {
      return fail(err.message);
    }
    E.ui.np = null;
    const created = (res && res.fichiers_crees) || [];
    toast(`Poste « ${np.libelle.trim()} » créé${created.length ? ` (${created.join(", ")})` : ""}`);
    await reloadReference();
    await refreshMeta();
    try {
      setFile(await api(fileUrl(E.file.chemin)));
    } catch (err) {
      E.check = { state: "error", title: "Rechargement impossible", message: err.message };
    }
    E.check = { state: "ok", message: `Poste « ${code} » ajouté au catalogue${created.length ? ` ; fichier créé : ${created.join(", ")}` : ""}.` };
    const idx = E.model ? E.model.positions.findIndex((p) => p.code === code) : -1;
    if (idx >= 0) {
      E.ui.hl = { list: "positions", index: idx };
      E.ui.scrollHl = true;
    }
    renderMain();
  }

  async function deletePoste(pi) {
    if (ro()) return;
    const p = E.model.positions[pi];
    const code = p.origCode;
    if (!code) {
      E.model.positions.splice(pi, 1);
      return modelChanged({ rerender: true });
    }
    const lost = isDirty() ? "\n\nVos autres modifications non enregistrées du catalogue seront perdues." : "";
    if (!window.confirm(`Supprimer le poste « ${p.label || code} » (${code}) du catalogue ?\nSes fichiers d'étapes sont conservés.${lost}`)) return;
    try {
      await api(`/editeur/postes/${encodeURIComponent(code)}`, undefined, "DELETE");
    } catch (err) {
      E.check = { state: "error", title: "Suppression refusée", message: err.message };
      return renderCheck();
    }
    toast(`Poste « ${p.label || code} » supprimé`);
    await reloadReference();
    await refreshMeta();
    try {
      setFile(await api(fileUrl(E.file.chemin)));
      E.check = { state: "ok", message: `Poste « ${code} » retiré du catalogue (ses fichiers d'étapes sont conservés).` };
    } catch (err) {
      E.check = { state: "error", title: "Rechargement impossible", message: err.message };
    }
    renderMain();
  }

  // ================================================================ montage et navigation

  function bind(root) {
    root.addEventListener("click", onClick);
    root.addEventListener("input", onInput);
    root.addEventListener("change", onChange);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", (e) => {
      // le focus quitte l'éditeur : plus de terme mis en avant sur la courbe
      if (E.ui.focus && (!e.relatedTarget || !E.root.contains(e.relatedTarget))) {
        const el = qs(`[data-chart="${CSS.escape(E.ui.focus.ctx)}"]`);
        E.ui.focus = null;
        if (el) drawChart(el);
      }
    });
    root.addEventListener("keydown", onKey);
    root.addEventListener("mousedown", (e) => {
      if (e.target.closest && e.target.closest('[data-ed="ins"]')) e.preventDefault(); // garde le curseur dans la règle
    });
    root.addEventListener("pointermove", onPointer);
    root.addEventListener("pointerdown", onPointer);
    root.addEventListener("pointerleave", hideHover);
    root.addEventListener("scroll", (e) => e.target.id === "ed-text" && syncGutter(false), true);
    root.addEventListener("toggle", (e) => e.target.classList && e.target.classList.contains("ed-help") && (E.ui.helpOpen = e.target.open), true);
  }

  async function render(view) {
    view.innerHTML = `<div class="ed" id="ed-root">
      <section class="page-head"><h1>Base de connaissances</h1>
        <p>Variables linguistiques, postes et règles floues, modifiables ici. Chaque enregistrement est d'abord validé sur toute la base : un fichier qui casserait un poste n'est jamais écrit.</p></section>
      <div id="ed-banner"></div>
      <div class="ed-layout">
        <aside class="panel ed-files" id="ed-files" aria-label="Fichiers"><p class="loading">Chargement…</p></aside>
        <section class="ed-main" id="ed-main" aria-label="Éditeur"><div class="panel"><p class="loading">Chargement de l'éditeur…</p></div></section>
      </div></div>`;
    const root = view.querySelector("#ed-root");
    E.root = root;
    bind(root);
    try {
      E.meta = await api("/editeur");
    } catch (err) {
      if (E.root !== root) return;
      root.querySelector(".ed-layout").innerHTML = `<div class="empty panel"><strong>L'éditeur n'est pas disponible.</strong><p>${esc(err.message)}</p></div>`;
      return;
    }
    if (E.root !== root || !mounted()) return;
    renderBanner();
    renderFiles();
    await ensureLib();
    if (E.root !== root) return;
    renderFiles();
    if (E.path && E.file) {
      if (isStage(E.file.type)) await ensureLib();
      if (E.file.type === "bibliotheque") await ensureUsage();
      if (E.root !== root) return;
      renderMain();
      return;
    }
    const last = E.path || store.get("fichier");
    if (last && E.meta.fichiers.some((f) => f.chemin === last)) return openFile(last, { force: true, scroll: false });
    renderMain();
  }

  // Quitter l'écran avec des modifications non enregistrées : on demande confirmation.
  const hashOf = (url) => {
    try {
      return new URL(url).hash.replace(/^#\/?/, "");
    } catch {
      return "";
    }
  };
  window.addEventListener(
    "hashchange",
    (e) => {
      if (hashOf(e.oldURL) !== "connaissances" || hashOf(e.newURL) === "connaissances" || !isDirty()) return;
      if (window.confirm(`Les modifications non enregistrées de « ${E.path} » seront perdues si vous quittez l'éditeur. Quitter quand même ?`)) {
        if (E.file && E.file.isNew) {
          E.path = null;
          E.file = null;
          E.model = null;
        } else if (E.file) setFile(E.file);
        E.check = null;
        return;
      }
      e.stopImmediatePropagation();
      if (mounted()) history.replaceState(null, "", e.oldURL);
      else location.hash = "#/connaissances"; // navigateur qui a déjà rendu l'autre écran
    },
    true,
  );
  window.addEventListener("beforeunload", (e) => {
    if (!isDirty()) return;
    e.preventDefault();
    e.returnValue = "";
  });
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "s" && mounted() && E.file) {
      e.preventDefault();
      save();
    }
  });
  let resizeT;
  window.addEventListener("resize", () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => mounted() && E.mode === "form" && drawCharts(), 120);
  });

  window.FS_EDITOR = { render };
})();
