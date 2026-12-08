"""Ports: the interfaces the domain needs the outside world to implement.

Concrete adapters live in :mod:`fuzzyscout.infrastructure`; the application layer only
ever depends on these protocols (dependency-inversion principle).
"""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from typing import Any, Protocol

from fuzzyengine import FuzzyPipeline, Observation
from fuzzyscout.domain.player import Player
from fuzzyscout.domain.position import Position


class PlayerRepository(Protocol):
    def all(self) -> Sequence[Player]: ...

    def get(self, identifier: str) -> Player:
        """Return the player or raise :class:`PlayerNotFoundError`."""
        ...


class PositionCatalog(Protocol):
    def all(self) -> Sequence[Position]: ...

    def get(self, code: str) -> Position:
        """Return the position or raise :class:`PositionNotFoundError`."""
        ...


class PipelineProvider(Protocol):
    def pipeline_for(self, position: Position) -> FuzzyPipeline:
        """Build (or fetch from cache) the inference pipeline of ``position``."""
        ...


class ObservationRepository(Protocol):
    def for_player(self, identifier: str) -> Mapping[str, Observation]:
        """Observations recorded for a player (precise or not); empty when there are none."""
        ...


@dataclass(frozen=True, slots=True)
class KnowledgeFile:
    """One editable knowledge-base file, addressed by its path relative to the knowledge
    directory (POSIX separators, e.g. ``technique/attaquant.toml``)."""

    path: str
    kind: str
    """``bibliotheque`` (variables), ``catalogue`` (positions), ``etape`` or ``commande``."""
    size: int


class KnowledgeRepository(Protocol):
    """Where the knowledge bases live and how a change set is checked then applied.

    A *change set* maps relative paths to their new text (``None`` deletes the file).
    """

    def files(self) -> Sequence[KnowledgeFile]: ...

    def normalise(self, path: str) -> str:
        """Canonical relative path; raises :class:`KnowledgeEditError` if it is not a
        knowledge file inside the knowledge directory."""
        ...

    def kind(self, path: str) -> str:
        """Kind of the file at ``path`` (see :attr:`KnowledgeFile.kind`)."""
        ...

    def read(self, path: str) -> str:
        """Raw text of a file; raises :class:`KnowledgeEditError` for an unknown path."""
        ...

    def parse(self, text: str, path: str) -> dict[str, Any]:
        """Parse ``text`` into a document; raises :class:`KnowledgeEditError` if invalid."""
        ...

    def render(self, document: Mapping[str, Any], path: str) -> str:
        """Serialise a document (the current file's leading comments are kept)."""
        ...

    def check(self, changes: Mapping[str, str | None]) -> None:
        """Validate the WHOLE knowledge base as it would be after ``changes``, without
        writing anything; raises :class:`KnowledgeEditError` with a located message."""
        ...

    def apply(self, changes: Mapping[str, str | None]) -> None:
        """Write the change set (previous versions are backed up)."""
        ...
