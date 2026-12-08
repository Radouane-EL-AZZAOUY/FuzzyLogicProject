"""Use case: edit the knowledge bases (variables, positions, stage rule bases) safely.

Every write goes through the same three steps, under a lock:

1. turn the request into a *change set* (path → new text, ``None`` = delete), the text
   coming either from raw TOML or from a structured document rendered by the repository;
2. let the repository validate the whole knowledge base as it would be after the change
   (:meth:`KnowledgeRepository.check`) — on error nothing is written;
3. apply the change set and call ``on_change`` so that cached pipelines and catalogues
   are rebuilt: rankings and evaluations use the new knowledge immediately.
"""

from __future__ import annotations

import re
import threading
from collections.abc import Callable, Mapping, Sequence
from dataclasses import dataclass
from typing import Any

from fuzzyscout.domain.errors import (
    KnowledgeEditError,
    PositionNotFoundError,
    ReadOnlyKnowledgeError,
)
from fuzzyscout.domain.ports import KnowledgeFile, KnowledgeRepository, PositionCatalog

LIBRARY = "variables.toml"
CATALOG = "positions.toml"
DEFAULT_TEMPLATE = "technique/milieu_central.toml"
SHARED_STAGES = ("physique/joueur_de_champ.toml", "profil/commun.toml", "aptitude/commun.toml")
"""Stages appended to a new position's technique stage when none are given."""
_CODE = re.compile(r"^[a-z][a-z0-9_]*$")


@dataclass(frozen=True, slots=True)
class KnowledgeDocument:
    path: str
    kind: str
    text: str
    document: dict[str, Any]


@dataclass(frozen=True, slots=True)
class EditableFile:
    file: KnowledgeFile
    positions: tuple[str, ...]
    """Codes of the positions whose pipeline uses this file."""


class EditKnowledge:
    def __init__(
        self,
        repository: KnowledgeRepository,
        positions: PositionCatalog,
        on_change: Callable[[], None] = lambda: None,
        read_only: bool = False,
        location: str = "",
    ) -> None:
        self._repo = repository
        self.location = location
        """Where the knowledge bases live (shown to the user)."""
        self._positions = positions
        self._on_change = on_change
        self.read_only = read_only
        self._lock = threading.Lock()

    # ------------------------------------------------------------------ queries

    def files(self) -> list[EditableFile]:
        usage: dict[str, list[str]] = {}
        for position in self._positions.all():
            for stage in position.stages:
                usage.setdefault(stage, []).append(position.code)
        return [EditableFile(f, tuple(usage.get(f.path, ()))) for f in self._repo.files()]

    def read(self, path: str) -> KnowledgeDocument:
        path = self._repo.normalise(path)
        text = self._repo.read(path)
        return KnowledgeDocument(path, self._repo.kind(path), text, self._repo.parse(text, path))

    def preview(
        self, path: str, text: str | None = None, document: Mapping[str, Any] | None = None
    ) -> KnowledgeDocument:
        """Validate a candidate version of ``path`` against the whole knowledge base
        without writing it; returns the text that :meth:`save` would write."""
        candidate = self.candidate(path, text, document)
        self._repo.check({candidate.path: candidate.text})
        return candidate

    # ------------------------------------------------------------------ commands

    def save(
        self, path: str, text: str | None = None, document: Mapping[str, Any] | None = None
    ) -> KnowledgeDocument:
        self._require_writable()
        path = self._repo.normalise(path)
        with self._lock:
            candidate = self.candidate(path, text, document)
            self._commit({path: candidate.text})
        return self.read(path)

    def delete(self, path: str) -> None:
        self._require_writable()
        path = self._repo.normalise(path)
        kind = self._repo.kind(path)
        if kind in {"bibliotheque", "catalogue"}:
            raise KnowledgeEditError(f"'{path}' est indispensable et ne peut pas être supprimé.")
        users = next((f.positions for f in self.files() if f.file.path == path), ())
        if users:
            raise KnowledgeEditError(
                f"'{path}' est utilisé par : {', '.join(users)}. Retirez-le de ces postes d'abord."
            )
        with self._lock:
            self._repo.read(path)  # unknown path -> error
            self._commit({path: None})

    def add_position(
        self,
        code: str,
        label: str,
        description: str = "",
        stages: Sequence[str] | None = None,
        template: str = DEFAULT_TEMPLATE,
    ) -> tuple[dict[str, Any], list[str]]:
        """Add a position; without ``stages``, its technique stage is created from
        ``template`` and followed by the shared physical / profile / aptitude stages."""
        self._require_writable()
        code, label = code.strip(), label.strip()
        if not _CODE.match(code):
            raise KnowledgeEditError(
                f"Code de poste invalide : '{code}' (minuscules, chiffres et _, ex. « lateral »)."
            )
        if not label:
            raise KnowledgeEditError("Le libellé du poste est obligatoire.")
        with self._lock:
            catalog = self._repo.parse(self._repo.read(CATALOG), CATALOG)
            entries: list[dict[str, Any]] = list(catalog.get("positions", []))
            if any(entry.get("code") == code for entry in entries):
                raise KnowledgeEditError(f"Le poste '{code}' existe déjà.")
            changes: dict[str, str | None] = {}
            created: list[str] = []
            if stages is None:
                technique = f"technique/{code}.toml"
                if technique in {f.path for f in self._repo.files()}:
                    raise KnowledgeEditError(f"Le fichier '{technique}' existe déjà.")
                base = self._repo.parse(self._repo.read(template), template)
                system = dict(base.get("system", {}))
                system["name"] = f"technique_{code}"
                system["description"] = f"Score technique — {label}"
                base["system"] = system
                header = (
                    f"# Technique — {label}.\n# Créé dans l'éditeur à partir de {template} : "
                    "adaptez les entrées et les règles au poste.\n\n"
                )
                changes[technique] = header + self._repo.render(base, technique)
                created.append(technique)
                stages = [technique, *SHARED_STAGES]
            entry = {
                "code": code,
                "label": label,
                "description": description,
                "stages": list(stages),
            }
            catalog["positions"] = [*entries, entry]
            changes[CATALOG] = self._repo.render(catalog, CATALOG)
            self._commit(changes)
        return entry, created

    def remove_position(self, code: str) -> None:
        self._require_writable()
        with self._lock:
            catalog = self._repo.parse(self._repo.read(CATALOG), CATALOG)
            entries = list(catalog.get("positions", []))
            kept = [entry for entry in entries if entry.get("code") != code]
            if len(kept) == len(entries):
                known = tuple(str(entry.get("code", "")) for entry in entries)
                raise PositionNotFoundError(code, known)
            if not kept:
                raise KnowledgeEditError("Le catalogue doit garder au moins un poste.")
            catalog["positions"] = kept
            self._commit({CATALOG: self._repo.render(catalog, CATALOG)})

    # ------------------------------------------------------------------ internals

    def _require_writable(self) -> None:
        if self.read_only:
            raise ReadOnlyKnowledgeError

    def candidate(
        self, path: str, text: str | None = None, document: Mapping[str, Any] | None = None
    ) -> KnowledgeDocument:
        """The file as it would be written (rendered and parsed), without any validation of
        the knowledge it contains — used to keep both views in sync when it is invalid."""
        path = self._repo.normalise(path)
        if (text is None) == (document is None):
            raise KnowledgeEditError("Fournissez soit « texte » (TOML brut), soit « document ».")
        if document is not None:
            text = self._repo.render(document, path)
        assert text is not None
        return KnowledgeDocument(path, self._repo.kind(path), text, self._repo.parse(text, path))

    def _commit(self, changes: Mapping[str, str | None]) -> None:
        self._repo.check(changes)
        self._repo.apply(changes)
        self._on_change()
