# Fuzzy Scouting — documentation website

A static, trilingual (FR / EN / AR) website that explains the whole `fuzzy-scouting` project:
fuzzy-logic theory with interactive animations, architecture diagrams, a zoomable code explorer
(system → package → folder → file → class / function → code), the knowledge bases, the three
applications, setup, usage, quality and the documentation / ADRs.

No build step, no server, no framework: open `index.html` in a browser (double-click works,
`file://` is supported). Fonts are loaded from Google Fonts when online and fall back to system
fonts offline.

```bash
# optional: serve it over HTTP
python -m http.server 8080 --directory website      # then http://localhost:8080
```

## How it is built

| Path | Content |
|---|---|
| `index.html` | page shell (header, navigation, script loading) |
| `assets/css/site.css` | design tokens, light/dark themes, RTL, components, animations |
| `assets/js/core.js` | language & theme, syntax highlighter, mini Markdown, block renderer, router |
| `assets/js/fuzzy.js` | JavaScript port of `fuzzyengine` (Mamdani) used by the animations — checked against the Python engine |
| `assets/js/widgets.js` | interactive widgets (membership shapes, operators, Mamdani step by step, pipelines, apps…) |
| `assets/js/diagrams.js` | architecture diagrams (context, modules, classes, sequences, hexagon, dependency graph) |
| `assets/js/scores.js` | "Scores explained" widgets: step-by-step anatomy of any score (with the math), exact centre-of-gravity geometry, floors/ceilings, defuzzifier comparison, closed-form floor formula, Takagi–Sugeno (orders 0 and 1) |
| `assets/css/scores.css`, `assets/css/math.css` | styles of those widgets and of the mathematical notation |
| `assets/js/explorer.js` | the code explorer (treemap zoom, file anatomy, symbol pages) and the global search |
| `assets/js/pages.js` | data-driven pages: home, knowledge bases, docs & ADR |
| `assets/js/i18n.js` | interface strings and texts of the custom pages |
| `assets/pages/*.js` | narrative pages (theory, architecture, apps, scores, setup, usage, quality, glossary) in a block format |
| `assets/data/code.js` | **generated** — every file, its source, and every class / function / method / constant |
| `assets/data/descriptions.js` | **generated** — merged from `content/descriptions/*.json` |
| `content/descriptions/*.json` | FR / EN / AR description of every file, folder and symbol |
| `tools/build_data.py` | generator and consistency checker (standard library only) |

## Updating after a code change

```bash
cd fuzzy-scouting
python website/tools/build_data.py --check
```

This re-extracts the code (with `ast`) and the TOML knowledge bases, rewrites the two data files,
and lists every file, folder or symbol that has no description yet (`MISSING …`) or whose
description no longer matches the code (`UNKNOWN …`). To describe new files, generate a
template and fill it in:

```bash
python website/tools/build_data.py --skeleton new.json src/fuzzyscout/new_module.py
# fill new.json (fr / en / ar), then move it to website/content/descriptions/
```

Sources, rules, variables, positions, statistics and dependency graphs are always read from the
code, so they never go stale; only the hand-written descriptions need a review.
