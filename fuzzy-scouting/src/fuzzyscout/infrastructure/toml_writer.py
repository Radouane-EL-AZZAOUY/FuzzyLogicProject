"""A small TOML writer for knowledge-base documents (``tomllib`` can only read).

It covers what the knowledge bases use — strings, integers, floats, booleans, arrays,
tables, arrays of tables and inline tables — and lays documents out the way they are
written by hand::

    [system]                         # root-level tables
    name = "technique_attaquant"

    [[rules]]                        # arrays of tables
    id = "T1"
    text = "SI ... ALORS ..."

    [[variables]]
    name = "age"
    universe = [16, 40]
    [variables.terms]                # nested table whose values are tables...
    jeune = { kind = "ramp_down", params = [22, 25] }   # ...written inline

``None`` values are skipped (TOML has no null): a client can clear an optional key by
sending ``null``. Non-finite floats are rejected — they are never valid in a base.
"""

from __future__ import annotations

import math
import re
from collections.abc import Mapping
from typing import Any

_BARE_KEY = re.compile(r"^[A-Za-z0-9_-]+$")
_ESCAPES = {
    '"': '\\"',
    "\\": "\\\\",
    "\b": "\\b",
    "\t": "\\t",
    "\n": "\\n",
    "\f": "\\f",
    "\r": "\\r",
}
_MULTILINE_ARRAY = 60
"""Arrays of scalars longer than this (once written) get one item per line."""


def dumps(document: Mapping[str, Any]) -> str:
    """Serialise ``document`` (a mapping, as returned by ``tomllib.loads``) to TOML text."""
    lines: list[str] = []
    _write_table(lines, document, path=(), root=True)
    return "\n".join(lines).strip("\n") + "\n"


def leading_comments(text: str) -> str:
    """The comment block at the top of ``text`` (comment and blank lines before the first
    statement), so that rewriting a document keeps the file's explanatory header."""
    kept: list[str] = []
    for line in text.splitlines():
        stripped = line.strip()
        if stripped and not stripped.startswith("#"):
            break
        kept.append(line.rstrip())
    while kept and not kept[-1].strip():
        kept.pop()
    return "\n".join(kept) + "\n\n" if kept else ""


# ----------------------------------------------------------------------------- tables


def _is_table_array(value: Any) -> bool:
    return isinstance(value, list) and bool(value) and all(isinstance(v, Mapping) for v in value)


def _is_simple(value: Any) -> bool:
    """A value that can be written on one ``key = value`` line."""
    if isinstance(value, Mapping):
        return all(
            _is_simple(v) and not isinstance(v, Mapping) for v in value.values() if v is not None
        )
    if isinstance(value, list):
        return not _is_table_array(value) and all(_is_simple(v) for v in value)
    return True


def _write_table(
    lines: list[str], table: Mapping[str, Any], path: tuple[str, ...], root: bool
) -> None:
    inline: list[tuple[str, Any]] = []
    tables: list[tuple[str, Mapping[str, Any]]] = []
    arrays: list[tuple[str, list[Mapping[str, Any]]]] = []
    for key, value in table.items():
        if value is None:
            continue
        if not isinstance(key, str):
            raise TypeError(f"Clé TOML non textuelle : {key!r}.")
        if _is_table_array(value):
            arrays.append((key, value))
        elif isinstance(value, Mapping) and (root or not _is_simple(value)):
            tables.append((key, value))
        else:
            inline.append((key, value))
    for key, value in inline:
        lines.append(f"{_key(key)} = {_value(value)}")
    for key, sub in tables:
        if root:
            lines.append("")
        lines.append(f"[{_dotted((*path, key))}]")
        _write_table(lines, sub, (*path, key), root=False)
    for key, items in arrays:
        for item in items:
            lines.append("")
            lines.append(f"[[{_dotted((*path, key))}]]")
            _write_table(lines, item, (*path, key), root=False)


# ----------------------------------------------------------------------------- values


def _key(key: str) -> str:
    return key if _BARE_KEY.match(key) else _string(key)


def _dotted(path: tuple[str, ...]) -> str:
    return ".".join(_key(part) for part in path)


def _string(text: str) -> str:
    out = []
    for ch in text:
        if ch in _ESCAPES:
            out.append(_ESCAPES[ch])
        elif ord(ch) < 0x20 or ord(ch) == 0x7F:
            out.append(f"\\u{ord(ch):04X}")
        else:
            out.append(ch)
    return '"' + "".join(out) + '"'


def _value(value: Any) -> str:
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, int):
        return str(value)
    if isinstance(value, float):
        if not math.isfinite(value):
            raise ValueError(f"Valeur non finie interdite dans une base : {value!r}.")
        return repr(value)
    if isinstance(value, str):
        return _string(value)
    if isinstance(value, Mapping):
        items = [f"{_key(k)} = {_value(v)}" for k, v in value.items() if v is not None]
        return "{ " + ", ".join(items) + " }" if items else "{}"
    if isinstance(value, list | tuple):
        items = [_value(v) for v in value]
        one_line = "[" + ", ".join(items) + "]"
        if len(one_line) <= _MULTILINE_ARRAY or any("\n" in i for i in items):
            return one_line
        return "[\n" + "".join(f"  {item},\n" for item in items) + "]"
    raise TypeError(f"Type de valeur non pris en charge en TOML : {type(value).__name__}.")
