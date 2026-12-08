"""Build the data files of the documentation website.

Walks the ``fuzzy-scouting`` project, extracts every file, every class, function, method,
nested function and module-level constant (with signature, docstring, decorators and line
range) thanks to :mod:`ast`, parses the TOML knowledge bases, and writes:

* ``website/assets/data/code.js``         -> ``window.FS_CODE``  (structure + full sources)
* ``website/assets/data/descriptions.js`` -> ``window.FS_DESC``  (FR / EN / AR descriptions,
  merged from ``website/content/descriptions/*.json``)

Usage (from the ``fuzzy-scouting`` folder)::

    python website/tools/build_data.py            # build both data files
    python website/tools/build_data.py --check    # also list missing / unknown descriptions
    python website/tools/build_data.py --skeleton OUT.json path1 path2 ...   # empty template

Only the standard library is used (Python >= 3.11).
"""

from __future__ import annotations

import argparse
import ast
import json
import re
import sys
import tomllib
from pathlib import Path

WEBSITE = Path(__file__).resolve().parents[1]
PROJECT = WEBSITE.parent
OUT_DIR = WEBSITE / "assets" / "data"
DESC_DIR = WEBSITE / "content" / "descriptions"
LANGS = ("fr", "en", "ar")

EXCLUDED_DIRS = {
    ".git", ".venv", "venv", ".mypy_cache", ".pytest_cache", ".ruff_cache", "__pycache__",
    "htmlcov", "dist", "build", "website", ".idea", ".vscode", "node_modules",
}
EXCLUDED_FILES = {".coverage", ".env"}

LANGUAGE_BY_EXT = {
    ".py": "python", ".toml": "toml", ".csv": "csv", ".js": "javascript", ".css": "css",
    ".html": "html", ".md": "markdown", ".yml": "yaml", ".yaml": "yaml", ".sh": "shell",
    ".cmd": "batch", ".ps1": "powershell", ".typed": "text", ".txt": "text",
}
LANGUAGE_BY_NAME = {
    "Dockerfile": "docker", "Makefile": "make", "LICENSE": "text", ".gitignore": "text",
    ".dockerignore": "text", ".env.example": "shell",
}


# --------------------------------------------------------------------------- files


def project_files() -> list[Path]:
    files: list[Path] = []
    for path in sorted(PROJECT.rglob("*")):
        rel = path.relative_to(PROJECT)
        if any(part in EXCLUDED_DIRS or part.endswith(".egg-info") for part in rel.parts):
            continue
        if path.is_file() and path.name not in EXCLUDED_FILES:
            files.append(path)
    return files


def language_of(path: Path) -> str:
    return LANGUAGE_BY_NAME.get(path.name) or LANGUAGE_BY_EXT.get(path.suffix, "text")


def rel(path: Path) -> str:
    return path.relative_to(PROJECT).as_posix()


# --------------------------------------------------------------------------- python


def _unparse(node: ast.AST | None) -> str:
    return "" if node is None else ast.unparse(node)


def _signature(node: ast.FunctionDef | ast.AsyncFunctionDef) -> str:
    prefix = "async def" if isinstance(node, ast.AsyncFunctionDef) else "def"
    returns = f" -> {_unparse(node.returns)}" if node.returns else ""
    return f"{prefix} {node.name}({_unparse(node.args)}){returns}"


def _decorators(node: ast.FunctionDef | ast.AsyncFunctionDef | ast.ClassDef) -> list[str]:
    return [_unparse(d) for d in node.decorator_list]


def _function_kind(node: ast.FunctionDef | ast.AsyncFunctionDef, parent_kind: str | None) -> str:
    decorators = {d.split("(")[0].split(".")[-1] for d in _decorators(node)}
    if parent_kind == "class":
        if "property" in decorators:
            return "property"
        if "staticmethod" in decorators:
            return "staticmethod"
        if "classmethod" in decorators:
            return "classmethod"
        return "method"
    if parent_kind == "function":
        if any(d in decorators for d in ("get", "post", "put", "delete", "exception_handler")):
            return "route" if "exception_handler" not in decorators else "handler"
        return "nested"
    return "function"


def _class_flags(node: ast.ClassDef) -> list[str]:
    flags = []
    decorators = " ".join(_decorators(node))
    bases = " ".join(_unparse(b) for b in node.bases)
    if "dataclass" in decorators:
        flags.append("frozen dataclass" if "frozen=True" in decorators else "dataclass")
    if "Protocol" in bases:
        flags.append("protocol")
    if re.search(r"\bABC\b", bases):
        flags.append("abstract")
    if re.search(r"\b(Enum|StrEnum)\b", bases):
        flags.append("enum")
    if re.search(r"\b(Exception|Error)\b", bases) or bases.endswith("Error"):
        flags.append("exception")
    if "BaseModel" in bases:
        flags.append("pydantic")
    return flags


def _symbols(body: list[ast.stmt], parent: str | None, parent_kind: str | None) -> list[dict]:
    out: list[dict] = []
    for node in body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            qual = f"{parent}.{node.name}" if parent else node.name
            decorators = _decorators(node)
            flags = []
            if any(d.endswith("abstractmethod") for d in decorators):
                flags.append("abstract")
            if isinstance(node, ast.AsyncFunctionDef):
                flags.append("async")
            out.append({
                "qual": qual, "name": node.name, "parent": parent,
                "kind": _function_kind(node, parent_kind), "flags": flags,
                "sig": _signature(node), "decorators": decorators,
                "doc": ast.get_docstring(node) or "", "line": node.lineno,
                "end": node.end_lineno or node.lineno,
            })
            out.extend(_symbols(node.body, qual, "function"))
        elif isinstance(node, ast.ClassDef):
            qual = f"{parent}.{node.name}" if parent else node.name
            bases = [_unparse(b) for b in node.bases] + [_unparse(k) for k in node.keywords]
            out.append({
                "qual": qual, "name": node.name, "parent": parent, "kind": "class",
                "flags": _class_flags(node),
                "sig": f"class {node.name}" + (f"({', '.join(bases)})" if bases else ""),
                "decorators": _decorators(node), "doc": ast.get_docstring(node) or "",
                "line": node.lineno, "end": node.end_lineno or node.lineno,
            })
            out.extend(_symbols(node.body, qual, "class"))
        elif parent is None and isinstance(node, (ast.Assign, ast.AnnAssign)):
            targets = node.targets if isinstance(node, ast.Assign) else [node.target]
            for target in targets:
                if isinstance(target, ast.Name):
                    value = _unparse(node.value) if node.value is not None else ""
                    annotation = _unparse(node.annotation) if isinstance(node, ast.AnnAssign) else ""
                    preview = value if len(value) <= 160 else value[:157] + "..."
                    out.append({
                        "qual": target.id, "name": target.id, "parent": None,
                        "kind": "constant", "flags": [],
                        "sig": f"{target.id}{': ' + annotation if annotation else ''}"
                        + (f" = {preview}" if preview else ""),
                        "decorators": [], "doc": "", "line": node.lineno,
                        "end": node.end_lineno or node.lineno,
                    })
        elif parent is None and isinstance(node, getattr(ast, "TypeAlias", ())):
            out.append({
                "qual": node.name.id, "name": node.name.id, "parent": None, "kind": "constant",
                "flags": ["type alias"], "sig": _unparse(node), "decorators": [], "doc": "",
                "line": node.lineno, "end": node.end_lineno or node.lineno,
            })
    return out


def _imports(tree: ast.Module) -> list[str]:
    modules: list[str] = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            modules.extend(alias.name for alias in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module and node.level == 0:
            modules.append(node.module)
            modules.extend(f"{node.module}.{alias.name}" for alias in node.names)
    return modules


def module_name(path: Path) -> str | None:
    relative = path.relative_to(PROJECT)
    if relative.parts[0] != "src" or path.suffix != ".py":
        return None
    parts = list(relative.with_suffix("").parts[1:])
    if parts[-1] == "__init__":
        parts.pop()
    return ".".join(parts)


def python_info(path: Path, text: str) -> dict:
    tree = ast.parse(text)
    return {
        "module": module_name(path),
        "doc": ast.get_docstring(tree) or "",
        "imports": sorted(set(_imports(tree))),
        "symbols": _symbols(tree.body, None, None),
    }


# --------------------------------------------------------------------------- javascript

JS_FUNCTION = re.compile(r"^(?:async\s+)?function\s+([\w$]+)\s*\(([^)]*)\)")
JS_ARROW = re.compile(r"^const\s+([\w$]+)\s*=\s*(?:async\s*)?(\([^)]*\)|[\w$]+)\s*=>")
JS_CONST = re.compile(r"^(?:const|let)\s+([\w$]+)\s*=")


def javascript_info(text: str) -> dict:
    symbols = []
    lines = text.splitlines()
    starts = []
    for number, line in enumerate(lines, start=1):
        if match := JS_FUNCTION.match(line):
            starts.append((number, match.group(1), "function", f"function {match.group(1)}({match.group(2)})"))
        elif match := JS_ARROW.match(line):
            params = match.group(2)
            params = params if params.startswith("(") else f"({params})"
            starts.append((number, match.group(1), "function", f"const {match.group(1)} = {params} =>"))
        elif match := JS_CONST.match(line):
            starts.append((number, match.group(1), "constant", line.strip()[:120]))
    for index, (number, name, kind, sig) in enumerate(starts):
        end = (starts[index + 1][0] - 1) if index + 1 < len(starts) else len(lines)
        while end > number and not lines[end - 1].strip():
            end -= 1
        symbols.append({
            "qual": name, "name": name, "parent": None, "kind": kind, "flags": [],
            "sig": sig, "decorators": [], "doc": "", "line": number, "end": end,
        })
    return {"symbols": symbols}


# --------------------------------------------------------------------------- toml


def toml_info(text: str) -> dict:
    try:
        data = tomllib.loads(text)
    except tomllib.TOMLDecodeError as error:  # pragma: no cover - reported, not fatal
        return {"error": str(error)}
    info: dict = {}
    if "system" in data:
        info["system"] = data["system"]
    for key in ("inputs", "outputs", "rules", "variables", "positions", "stages"):
        if key in data:
            info[key] = data[key]
    if "project" in data:
        project = data["project"]
        info["project"] = {
            k: project.get(k) for k in (
                "name", "version", "description", "requires-python", "dependencies",
                "optional-dependencies", "scripts",
            )
        }
    return json.loads(json.dumps(info, default=str))


# --------------------------------------------------------------------------- build


def build_code() -> dict:
    files = []
    modules: dict[str, str] = {}
    for path in project_files():
        try:
            text = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            text = path.read_text(encoding="cp1252")
        record: dict = {
            "path": rel(path), "name": path.name,
            "dir": rel(path.parent) if path.parent != PROJECT else "",
            "lang": language_of(path), "lines": len(text.splitlines()),
            "size": path.stat().st_size, "source": text,
        }
        if record["lang"] == "python":
            record["py"] = python_info(path, text)
            if record["py"]["module"]:
                modules[record["py"]["module"]] = record["path"]
        elif record["lang"] == "javascript":
            record["js"] = javascript_info(text)
        elif record["lang"] == "toml":
            record["toml"] = toml_info(text)
        files.append(record)

    # resolve internal imports -> file paths, and the reverse "imported by" relation
    imported_by: dict[str, set[str]] = {}
    for record in files:
        if "py" not in record:
            continue
        deps = set()
        for name in record["py"]["imports"]:
            if name in modules and modules[name] != record["path"]:
                deps.add(modules[name])
        record["py"]["deps"] = sorted(deps)
        for dep in deps:
            imported_by.setdefault(dep, set()).add(record["path"])
    for record in files:
        if "py" in record:
            record["py"]["usedBy"] = sorted(imported_by.get(record["path"], ()))

    directories = sorted({record["dir"] for record in files})
    all_dirs = set()
    for directory in directories:
        parts = directory.split("/") if directory else []
        for i in range(len(parts) + 1):
            all_dirs.add("/".join(parts[:i]))
    return {"project": PROJECT.name, "dirs": sorted(all_dirs), "files": files}


def describable_keys(record: dict) -> list[str]:
    symbols = record.get("py", record.get("js", {})).get("symbols", [])
    return [s["qual"] for s in symbols]


def load_descriptions() -> dict:
    merged: dict = {}
    if not DESC_DIR.exists():
        return merged
    for path in sorted(DESC_DIR.glob("*.json")):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as error:
            sys.exit(f"{path.name}: invalid JSON: {error}")
        for key, value in data.items():
            if key in merged:
                print(f"warning: {key} described twice (last one wins: {path.name})")
            merged[key] = value
    return merged


def check(code: dict, descriptions: dict) -> int:
    problems = 0
    known = {record["path"]: record for record in code["files"]}
    for record in code["files"]:
        desc = descriptions.get(record["path"])
        if desc is None:
            print(f"MISSING FILE  {record['path']}")
            problems += 1
            continue
        for field in ("summary", "details"):
            for lang in LANGS:
                if not desc.get(field, {}).get(lang):
                    print(f"MISSING {field}.{lang}  {record['path']}")
                    problems += 1
        symbols = desc.get("symbols", {})
        for key in describable_keys(record):
            entry = symbols.get(key)
            if not entry or any(not entry.get(lang) for lang in LANGS):
                print(f"MISSING SYMBOL  {record['path']} :: {key}")
                problems += 1
        for key in symbols:
            if key not in describable_keys(record):
                print(f"UNKNOWN SYMBOL  {record['path']} :: {key}")
                problems += 1
    for key in descriptions:
        if key not in known and not key.startswith("dir:"):
            print(f"UNKNOWN FILE  {key}")
            problems += 1
    for directory in code["dirs"]:
        entry = descriptions.get(f"dir:{directory}")
        if not entry or any(not entry.get("summary", {}).get(lang) for lang in LANGS):
            print(f"MISSING DIR  {directory or '(root)'}")
            problems += 1
    print(f"{problems} problem(s)")
    return problems


def skeleton(code: dict, paths: list[str]) -> dict:
    by_path = {record["path"]: record for record in code["files"]}
    empty = {lang: "" for lang in LANGS}
    out = {}
    for path in paths:
        record = by_path[path]
        out[path] = {
            "summary": dict(empty), "details": dict(empty),
            "symbols": {key: dict(empty) for key in describable_keys(record)},
        }
    return out


def write_js(path: Path, variable: str, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    path.write_text(f"window.{variable}={payload};\n", encoding="utf-8")
    print(f"wrote {path.relative_to(PROJECT)} ({path.stat().st_size // 1024} KiB)")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--check", action="store_true", help="report missing descriptions")
    parser.add_argument("--skeleton", nargs="+", metavar=("OUT", "PATH"),
                        help="write an empty description template for the given files")
    args = parser.parse_args()

    code = build_code()
    if args.skeleton:
        out, *paths = args.skeleton
        Path(out).write_text(json.dumps(skeleton(code, paths), ensure_ascii=False, indent=2),
                             encoding="utf-8")
        print(f"skeleton written to {out}")
        return
    descriptions = load_descriptions()
    write_js(OUT_DIR / "code.js", "FS_CODE", code)
    write_js(OUT_DIR / "descriptions.js", "FS_DESC", descriptions)
    if args.check:
        sys.exit(1 if check(code, descriptions) else 0)


if __name__ == "__main__":
    main()
