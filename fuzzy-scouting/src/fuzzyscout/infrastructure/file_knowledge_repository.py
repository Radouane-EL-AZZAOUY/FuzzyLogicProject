"""Knowledge bases stored as TOML files in a directory — the adapter behind the editor.

A change set is never written blindly:

1. :meth:`FileKnowledgeRepository.check` copies the whole knowledge directory to a
   temporary *sandbox*, applies the changes there and loads everything exactly like the
   application does (position catalogue, variable library, every position pipeline, the
   « commande Scout » pipeline, plus every changed stage file on its own). Any error is
   reported with paths relative to the knowledge directory, and nothing is written.
2. :meth:`FileKnowledgeRepository.apply` then writes each file atomically (temporary
   file + ``os.replace``) after copying the previous version to ``.backups/``.
"""

from __future__ import annotations

import os
import re
import shutil
import tempfile
import tomllib
from collections.abc import Mapping, Sequence
from datetime import datetime
from pathlib import Path, PurePosixPath
from typing import Any

from fuzzyengine import FuzzyEngineError, load_system
from fuzzyscout.domain.errors import (
    DataSourceError,
    InvalidKnowledgePathError,
    KnowledgeEditError,
    KnowledgeFileNotFoundError,
)
from fuzzyscout.domain.ports import KnowledgeFile
from fuzzyscout.infrastructure.toml_pipeline_provider import (
    COMMAND_DIR,
    COMMAND_STAGES,
    LIBRARY_FILE,
    TomlPipelineProvider,
)
from fuzzyscout.infrastructure.toml_position_catalog import TomlPositionCatalog
from fuzzyscout.infrastructure.toml_writer import dumps, leading_comments

CATALOG_FILE = "positions.toml"
BACKUP_DIR = ".backups"
KEEP_BACKUPS = 20
"""Previous versions kept per file in ``.backups/``."""
_SEGMENT = re.compile(r"^[A-Za-z0-9_][A-Za-z0-9_.-]*$")


class FileKnowledgeRepository:
    def __init__(self, knowledge_dir: str | Path, keep_backups: int = KEEP_BACKUPS) -> None:
        self._dir = Path(knowledge_dir)
        self._keep = keep_backups

    @property
    def knowledge_dir(self) -> Path:
        return self._dir

    # ------------------------------------------------------------------ paths

    @staticmethod
    def normalise(path: str) -> str:
        """Validate a relative path (``technique/x.toml``) and return its canonical form."""
        raw = path.replace("\\", "/").strip()
        parts = PurePosixPath(raw).parts
        if (
            not raw
            or raw.startswith("/")
            or not raw.endswith(".toml")
            or any(part in {"", ".", ".."} or not _SEGMENT.match(part) for part in parts)
        ):
            raise InvalidKnowledgePathError(
                f"Chemin invalide : '{path}'. Attendu un fichier .toml du répertoire des "
                "connaissances, par exemple « technique/attaquant.toml »."
            )
        return "/".join(parts)

    def _absolute(self, path: str, root: Path | None = None) -> Path:
        return (root or self._dir).joinpath(*self.normalise(path).split("/"))

    def kind(self, path: str) -> str:
        rel = self.normalise(path)
        if rel == LIBRARY_FILE:
            return "bibliotheque"
        if rel == CATALOG_FILE:
            return "catalogue"
        if rel.startswith(COMMAND_DIR + "/"):
            return "commande"
        return "etape"

    # ------------------------------------------------------------------ queries

    def files(self) -> Sequence[KnowledgeFile]:
        found: list[KnowledgeFile] = []
        for file in sorted(self._dir.rglob("*.toml")):
            rel = file.relative_to(self._dir).as_posix()
            if any(part.startswith(".") for part in rel.split("/")):
                continue
            found.append(KnowledgeFile(rel, self.kind(rel), file.stat().st_size))
        return found

    def read(self, path: str) -> str:
        file = self._absolute(path)
        try:
            return file.read_text(encoding="utf-8")
        except FileNotFoundError as exc:
            raise KnowledgeFileNotFoundError(
                f"Fichier de connaissances inconnu : '{path}'."
            ) from exc
        except (OSError, UnicodeDecodeError) as exc:
            raise DataSourceError(f"Impossible de lire {path} : {exc}") from exc

    def parse(self, text: str, path: str) -> dict[str, Any]:
        try:
            return tomllib.loads(text)
        except tomllib.TOMLDecodeError as exc:
            raise KnowledgeEditError(f"[{self.normalise(path)}] TOML invalide : {exc}") from exc

    def render(self, document: Mapping[str, Any], path: str) -> str:
        file = self._absolute(path)
        header = leading_comments(file.read_text(encoding="utf-8")) if file.exists() else ""
        try:
            return header + dumps(document)
        except (TypeError, ValueError) as exc:
            raise KnowledgeEditError(f"[{self.normalise(path)}] document invalide : {exc}") from exc

    # ------------------------------------------------------------------ check / apply

    def check(self, changes: Mapping[str, str | None]) -> None:
        normalised = {self.normalise(p): text for p, text in changes.items()}
        with tempfile.TemporaryDirectory(prefix="fuzzyscout-kb-") as tmp:
            sandbox = Path(tmp) / "kb"
            shutil.copytree(self._dir, sandbox, ignore=shutil.ignore_patterns(".*", "__pycache__"))
            for rel, text in normalised.items():
                target = self._absolute(rel, sandbox)
                if text is None:
                    target.unlink(missing_ok=True)
                else:
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_text(text, encoding="utf-8")
            try:
                self._validate(
                    sandbox, [rel for rel, text in normalised.items() if text is not None]
                )
            except (FuzzyEngineError, DataSourceError, OSError, tomllib.TOMLDecodeError) as exc:
                raise KnowledgeEditError(self._relative_message(str(exc), sandbox)) from exc

    def _validate(self, root: Path, changed: list[str]) -> None:
        for file in root.rglob("*.toml"):  # syntax of every file, used or not
            try:
                tomllib.loads(file.read_text(encoding="utf-8"))
            except tomllib.TOMLDecodeError as exc:
                raise KnowledgeEditError(
                    f"[{file.relative_to(root).as_posix()}] TOML invalide : {exc}"
                ) from exc
        catalog = TomlPositionCatalog(root / CATALOG_FILE)
        provider = TomlPipelineProvider(root)
        for position in catalog.all():
            try:
                provider.pipeline_for(position)
            except FuzzyEngineError as exc:
                raise self._located(exc, position.stages, root, provider) from exc
        if provider.has_command:
            try:
                provider.command_pipeline()
            except FuzzyEngineError as exc:
                stages = [f"{COMMAND_DIR}/{stage}" for stage in COMMAND_STAGES]
                raise self._located(exc, stages, root, provider) from exc
        for rel in changed:  # a changed stage must be valid even if no position uses it yet
            if self.kind(rel) in {"etape", "commande"}:
                try:
                    load_system(self._absolute(rel, root), library=provider.library())
                except FuzzyEngineError as exc:
                    raise self._located(exc, [rel], root, provider) from exc

    def _located(
        self,
        exc: FuzzyEngineError,
        stages: Sequence[str],
        root: Path,
        provider: TomlPipelineProvider,
    ) -> KnowledgeEditError:
        """Prefix an unlocated engine error with the stage file that causes it (errors
        raised while building a system, e.g. an unknown term, carry no file name)."""
        message = self._relative_message(str(exc), root)
        if ".toml" not in message:
            for rel in stages:
                try:
                    load_system(root.joinpath(*rel.split("/")), library=provider.library())
                except (FuzzyEngineError, OSError):
                    message = f"[{rel}] {message}"
                    break
        return KnowledgeEditError(message)

    @staticmethod
    def _relative_message(message: str, sandbox: Path) -> str:
        for prefix in (str(sandbox) + os.sep, str(sandbox) + "/", sandbox.as_posix() + "/"):
            message = message.replace(prefix, "")
        message = message.replace(str(sandbox), ".")
        # Windows separators inside the relative paths: technique\x.toml -> technique/x.toml
        return re.sub(r"\\(?=[\w.\\-]*\.toml)", "/", message)

    def apply(self, changes: Mapping[str, str | None]) -> None:
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        for path, text in changes.items():
            rel = self.normalise(path)
            target = self._absolute(rel)
            try:
                if target.exists():
                    self._backup(rel, target, stamp)
                if text is None:
                    target.unlink(missing_ok=True)
                    continue
                # keep the file's line endings (a CRLF checkout must not show as modified)
                newline = "\r\n" if target.exists() and b"\r\n" in target.read_bytes() else "\n"
                target.parent.mkdir(parents=True, exist_ok=True)
                temporary = target.with_name(target.name + ".tmp")
                temporary.write_text(text.replace("\r\n", "\n"), encoding="utf-8", newline=newline)
                os.replace(temporary, target)
            except OSError as exc:
                raise DataSourceError(
                    f"Impossible d'écrire {rel} : {exc}. Vérifiez les droits sur le répertoire "
                    "des connaissances (ou pointez FUZZYSCOUT_KNOWLEDGE_DIR vers un dossier "
                    "modifiable)."
                ) from exc

    def _backup(self, rel: str, target: Path, stamp: str) -> None:
        backup = self._dir / BACKUP_DIR / f"{rel}.{stamp}.bak"
        backup.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(target, backup)
        older = sorted(backup.parent.glob(f"{target.name}.*.bak"))
        for old in older[: max(0, len(older) - self._keep)]:
            old.unlink(missing_ok=True)
