/* A faithful, minimal JavaScript port of `fuzzyengine` (Mamdani inference) used by the
 * website's animations. It runs the project's REAL TOML knowledge bases (parsed by
 * tools/build_data.py into window.FS_CODE) so that every number shown on the site is the
 * one the Python engine computes. Mirrors: membership.py, modifiers.py, operators.py,
 * dsl/lexer.py + dsl/parser.py, fuzzification.py (incl. intervals / categories / degrees),
 * inference.py, defuzzification.py, system.py and pipeline.py. */
(function () {
  "use strict";

  // ------------------------------------------------------------------ membership.py
  const SHAPES = {
    triangle: ([a, b, c]) => (x) => {
      if (x < a || x > c) return 0;
      if (x === b) return 1;
      return x < b ? (x - a) / (b - a) : (c - x) / (c - b);
    },
    trapezoid: ([a, b, c, d]) => (x) => {
      if (x < a || x > d) return 0;
      if (b <= x && x <= c) return 1;
      return x < b ? (x - a) / (b - a) : (d - x) / (d - c);
    },
    ramp_up: ([a, b]) => (x) => (x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a)),
    ramp_down: ([a, b]) => (x) => (x <= a ? 1 : x >= b ? 0 : (b - x) / (b - a)),
    gaussian: ([m, s]) => (x) => Math.exp(-0.5 * ((x - m) / s) ** 2),
    singleton: ([v]) => (x) => (x === v ? 1 : 0),
  };
  const mf = (kind, params) => {
    const make = SHAPES[String(kind).toLowerCase()];
    if (!make) throw new Error("unknown shape " + kind);
    return make(params.map(Number));
  };

  // ------------------------------------------------------------------ modifiers.py
  const MODIFIERS = {
    very: (d) => d * d,
    somewhat: (d) => Math.sqrt(d),
    extremely: (d) => d * d * d,
  };
  const MODIFIER_ALIASES = {
    very: "very", "très": "very", tres: "very",
    somewhat: "somewhat", assez: "somewhat", "plutôt": "somewhat", plutot: "somewhat",
    extremely: "extremely", "extrêmement": "extremely", extremement: "extremely",
  };

  // ------------------------------------------------------------------ operators.py
  const FAMILIES = {
    zadeh: { and: Math.min, or: Math.max, not: (a) => 1 - a },
    probabilistic: { and: (a, b) => a * b, or: (a, b) => a + b - a * b, not: (a) => 1 - a },
    lukasiewicz: {
      and: (a, b) => Math.max(0, a + b - 1),
      or: (a, b) => Math.min(1, a + b),
      not: (a) => 1 - a,
    },
  };
  const IMPLICATIONS = { min: Math.min, product: (a, b) => a * b };
  const AGGREGATIONS = {
    max: Math.max,
    probabilistic_sum: (a, b) => a + b - a * b,
    bounded_sum: (a, b) => Math.min(1, a + b),
  };

  // ------------------------------------------------------------------ dsl (lexer + parser)
  const KEYWORDS = {
    rule: "RULE", regle: "RULE", "règle": "RULE",
    if: "IF", si: "IF", then: "THEN", alors: "THEN",
    and: "AND", et: "AND", or: "OR", ou: "OR", not: "NOT", non: "NOT",
    is: "IS", est: "IS", "n'est": "ISNT", "n’est": "ISNT", pas: "PAS",
  };
  function tokenize(text) {
    const out = [];
    for (const m of text.matchAll(/[():]|[\p{L}\p{N}_'’-]+/gu)) {
      const raw = m[0];
      if (raw === "(" || raw === ")" || raw === ":") out.push({ t: raw, v: raw });
      else {
        const kw = KEYWORDS[raw.toLowerCase()];
        out.push(kw ? { t: kw, v: raw } : { t: "NAME", v: raw });
      }
    }
    return out;
  }
  function parseRule(text) {
    const toks = tokenize(text);
    let i = 0;
    const peek = () => toks[i] || { t: "EOF" };
    const eat = (t) => {
      const tok = peek();
      if (tok.t !== t) throw new Error(`expected ${t} got ${tok.t} in: ${text}`);
      i++;
      return tok;
    };
    if (peek().t === "RULE") { i++; eat("NAME"); eat(":"); }
    eat("IF");
    const formula = () => {
      let left = conj();
      while (peek().t === "OR") { i++; left = { type: "or", a: left, b: conj() }; }
      return left;
    };
    const conj = () => {
      let left = neg();
      while (peek().t === "AND") { i++; left = { type: "and", a: left, b: neg() }; }
      return left;
    };
    const neg = () => {
      if (peek().t === "NOT") { i++; return { type: "not", a: neg() }; }
      if (peek().t === "(") { i++; const f = formula(); eat(")"); return f; }
      return atom();
    };
    const atom = () => {
      const variable = eat("NAME").v;
      let negated = false;
      if (peek().t === "ISNT") { i++; eat("PAS"); negated = true; }
      else { eat("IS"); if (peek().t === "NOT") { i++; negated = true; } }
      let modifier = null;
      let term = eat("NAME").v;
      const alias = MODIFIER_ALIASES[term.toLowerCase()];
      if (alias && peek().t === "NAME") { modifier = alias; term = eat("NAME").v; }
      const node = { type: "atom", variable, term, modifier };
      return negated ? { type: "not", a: node } : node;
    };
    const antecedent = formula();
    eat("THEN");
    const consequents = [];
    do {
      const variable = eat("NAME").v; eat("IS"); consequents.push({ variable, term: eat("NAME").v });
    } while (peek().t === "AND" && i++ >= 0);
    return { antecedent, consequents };
  }
  function atomsOf(node, acc = []) {
    if (node.type === "atom") acc.push(node);
    else { atomsOf(node.a, acc); if (node.b) atomsOf(node.b, acc); }
    return acc;
  }
  function truth(node, degrees, ops) {
    switch (node.type) {
      case "atom": {
        const d = (degrees[node.variable] || {})[node.term] ?? 0;
        return node.modifier ? MODIFIERS[node.modifier](d) : d;
      }
      case "not": return ops.not(truth(node.a, degrees, ops));
      case "and": return ops.and(truth(node.a, degrees, ops), truth(node.b, degrees, ops));
      default: return ops.or(truth(node.a, degrees, ops), truth(node.b, degrees, ops));
    }
  }

  // ------------------------------------------------------------------ variables.py
  function variable(spec) {
    const [lo, hi] = spec.universe.map(Number);
    const terms = Object.entries(spec.terms).map(([label, t]) => ({
      label, kind: t.kind, params: t.params.map(Number), mu: mf(t.kind, t.params),
    }));
    return {
      name: spec.name, description: spec.description || "", unit: spec.unit || "",
      universe: [lo, hi], terms,
      clamp: (x) => Math.min(hi, Math.max(lo, x)),
      fuzzify(x) {
        const v = this.clamp(x); const out = {};
        for (const t of terms) out[t.label] = t.mu(v);
        return out;
      },
      term(label) { return terms.find((t) => t.label === label); },
    };
  }
  function library(specs) {
    const lib = {};
    for (const s of specs || []) lib[s.name] = variable(s);
    return lib;
  }

  // ------------------------------------------------------------------ fuzzification.py
  const INTERVAL_SAMPLES = 101;
  function possibility(term, lo, hi) {
    const pts = new Set([lo, hi]);
    for (const p of term.params) if (lo <= p && p <= hi) pts.add(p);
    if (hi > lo) {
      const step = (hi - lo) / (INTERVAL_SAMPLES - 1);
      for (let k = 1; k < INTERVAL_SAMPLES - 1; k++) pts.add(lo + k * step);
    }
    let best = 0;
    for (const x of pts) best = Math.max(best, term.mu(x));
    return best;
  }
  /** Observation -> degrees per term. obs: number | {interval:[a,b]} | {category} | {degrees} */
  function fuzzifyObservation(v, obs, warnings) {
    if (typeof obs === "number") {
      const kept = v.clamp(obs);
      if (kept !== obs) warnings.push(`'${v.name}' = ${obs} → ${kept}`);
      return v.fuzzify(obs);
    }
    if (obs.interval) {
      const [a, b] = obs.interval.map((x) => v.clamp(x));
      const out = {};
      for (const t of v.terms) out[t.label] = possibility(t, a, b);
      return out;
    }
    if (obs.category) {
      const out = {};
      for (const t of v.terms) out[t.label] = t.label === obs.category ? 1 : 0;
      return out;
    }
    const out = {};
    for (const t of v.terms) out[t.label] = obs.degrees[t.label] || 0;
    return out;
  }

  // ------------------------------------------------------------------ system.py
  function system(info, lib) {
    const resolve = (entry) => (entry.ref ? lib[entry.ref] : variable(entry));
    const sys = info.system || {};
    const inputs = (info.inputs || []).map(resolve);
    const outputs = (info.outputs || []).map(resolve);
    const rules = (info.rules || []).map((r, k) => {
      const parsed = parseRule(r.text);
      return {
        id: r.id || `R${k + 1}`, text: r.text, description: r.description || "",
        weight: r.weight ?? 1, ...parsed, atoms: atomsOf(parsed.antecedent),
      };
    });
    return {
      name: sys.name, description: sys.description || "", inputs, outputs, rules,
      ops: FAMILIES[sys.operators || "zadeh"],
      implication: IMPLICATIONS[sys.implication || "min"],
      aggregation: AGGREGATIONS[sys.aggregation || "max"],
      defuzzifier: sys.defuzzifier || "centroid",
      resolution: sys.resolution || 501,
      evaluate(values) { return evaluate(this, values); },
    };
  }

  function grid(lo, hi, n) {
    const xs = new Array(n);
    for (let k = 0; k < n; k++) xs[k] = lo + ((hi - lo) * k) / (n - 1);
    return xs;
  }
  // defuzzification.py
  const DEFUZZ = {
    centroid(xs, mus) {
      let s = 0, w = 0;
      for (let k = 0; k < xs.length; k++) { s += xs[k] * mus[k]; w += mus[k]; }
      return w <= 0 ? null : s / w;
    },
    bisector(xs, mus) {
      const total = mus.reduce((a, b) => a + b, 0);
      if (total <= 0) return null;
      let acc = 0;
      for (let k = 0; k < xs.length; k++) { acc += mus[k]; if (acc >= total / 2) return xs[k]; }
      return xs[xs.length - 1];
    },
    mom(xs, mus) {
      const peak = Math.max(...mus);
      if (peak <= 0) return null;
      const at = xs.filter((_, k) => Math.abs(mus[k] - peak) <= 1e-9);
      return at.reduce((a, b) => a + b, 0) / at.length;
    },
  };

  function evaluate(sys, values) {
    const warnings = [];
    const degrees = {}, inputs = {};
    for (const v of sys.inputs) {
      const obs = values[v.name];
      if (obs === undefined || obs === null || (typeof obs === "number" && !isFinite(obs))) {
        throw new Error(`missing input ${v.name}`);
      }
      inputs[v.name] = obs;
      degrees[v.name] = fuzzifyObservation(v, obs, warnings);
    }
    const activations = sys.rules.map((rule) => {
      const t = truth(rule.antecedent, degrees, sys.ops);
      return {
        rule, truth: t, strength: rule.weight * t,
        atoms: rule.atoms.map((a) => ({ ...a, degree: truth(a, degrees, sys.ops) })),
      };
    });
    const outputs = {}, conclusions = {}, outDegrees = {}, labels = {}, distributions = {};
    for (const v of sys.outputs) {
      const contribs = [];
      for (const act of activations) {
        for (const c of act.rule.consequents) {
          if (c.variable === v.name) contribs.push({ term: v.term(c.term), strength: act.strength, act });
        }
      }
      const xs = grid(v.universe[0], v.universe[1], sys.resolution);
      const mus = xs.map((x) => {
        let m = 0;
        for (const c of contribs) m = sys.aggregation(m, sys.implication(c.strength, c.term.mu(x)));
        return m;
      });
      const strengths = {};
      for (const t of v.terms) strengths[t.label] = 0;
      for (const c of contribs) strengths[c.term.label] = sys.aggregation(strengths[c.term.label], c.strength);
      let value = DEFUZZ[sys.defuzzifier](xs, mus);
      if (value === null) {
        warnings.push(`no rule concluded on '${v.name}'`);
        value = (v.universe[0] + v.universe[1]) / 2;
      }
      outputs[v.name] = value;
      conclusions[v.name] = strengths;
      outDegrees[v.name] = v.fuzzify(value);
      let best = null;
      for (const t of v.terms) if (best === null || outDegrees[v.name][t.label] > outDegrees[v.name][best]) best = t.label;
      labels[v.name] = best;
      distributions[v.name] = { xs, mus, contribs };
    }
    return { system: sys, inputs, degrees, activations, outputs, conclusions, outDegrees, labels, distributions, warnings };
  }

  // ------------------------------------------------------------------ pipeline.py
  function pipeline(stages, chaining = "crisp") {
    return {
      stages, chaining,
      evaluate(values) {
        const context = { ...values };
        const results = [], outputs = {}, labels = {};
        for (const stage of stages) {
          const r = stage.evaluate(context);
          results.push(r);
          for (const [name, value] of Object.entries(r.outputs)) {
            const concl = r.conclusions[name];
            context[name] = chaining === "fuzzy" && Object.values(concl).some((d) => d > 0)
              ? { degrees: concl } : value;
            outputs[name] = value;
            labels[name] = r.labels[name];
          }
        }
        return { results, outputs, labels };
      },
      requiredInputs() {
        const produced = new Set(), need = [];
        for (const s of stages) {
          for (const v of s.inputs) if (!produced.has(v.name) && !need.includes(v.name)) need.push(v.name);
          for (const v of s.outputs) produced.add(v.name);
        }
        return need;
      },
    };
  }

  // ------------------------------------------------------------------ helpers on FS_CODE
  const byPath = {};
  function file(path) {
    if (!Object.keys(byPath).length && window.FS_CODE) for (const f of window.FS_CODE.files) byPath[f.path] = f;
    return byPath[path];
  }
  let LIB = null;
  function scoutLibrary() {
    if (!LIB) LIB = library(file("src/fuzzyscout/knowledge/variables.toml").toml.variables);
    return LIB;
  }
  const KB = "src/fuzzyscout/knowledge/";
  function scoutSystem(stagePath) { return system(file(KB + stagePath).toml, scoutLibrary()); }
  function positions() { return (file(KB + "positions.toml").toml.positions || []); }
  function positionPipeline(code) {
    const pos = positions().find((p) => p.code === code);
    return pipeline(pos.stages.map(scoutSystem), "crisp");
  }
  function commandPipeline() {
    return pipeline(["vitesse", "acceleration", "tacle", "niveau"].map((s) => scoutSystem(`commande/${s}.toml`)), "fuzzy");
  }
  function irrigationSystem() {
    const info = file("src/fuzzyirrigation/knowledge/irrigation.toml").toml;
    return system(info, {});
  }
  function parseCsv(text) {
    const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
    const sep = (lines[0].match(/;/g) || []).length > (lines[0].match(/,/g) || []).length ? ";" : ",";
    const head = lines[0].split(sep);
    return lines.slice(1).map((l) => {
      const cells = l.split(sep); const row = {};
      head.forEach((h, k) => (row[h] = cells[k] ?? ""));
      return row;
    });
  }
  function players() {
    const f = file("src/fuzzyscout/data/joueurs_exemple.csv");
    return f ? parseCsv(f.source) : [];
  }
  /** "4.1" -> 4.1, "4.0..4.3" -> interval, "court" -> category, "" -> undefined */
  function parseObservation(text) {
    const s = String(text).trim();
    if (!s) return undefined;
    const m = s.match(/^(-?\d+(?:\.\d+)?)\s*\.\.\s*(-?\d+(?:\.\d+)?)$/);
    if (m) return { interval: [Number(m[1]), Number(m[2])] };
    if (!isNaN(Number(s))) return Number(s);
    return { category: s };
  }
  function observations() {
    const f = file("src/fuzzyscout/data/observations_commande.csv");
    return f ? parseCsv(f.source) : [];
  }

  window.FZ = {
    SHAPES, mf, MODIFIERS, FAMILIES, IMPLICATIONS, AGGREGATIONS, DEFUZZ, tokenize, parseRule,
    atomsOf, truth, variable, library, possibility, fuzzifyObservation, system, evaluate,
    pipeline, grid, file, scoutLibrary, scoutSystem, positions, positionPipeline,
    commandPipeline, irrigationSystem, parseCsv, players, parseObservation, observations,
  };
})();
