"""Domain layer: pure business objects, free of any I/O."""

from fuzzyscout.domain.command import CommandEvaluation, CommandRanking
from fuzzyscout.domain.errors import (
    DataSourceError,
    KnowledgeEditError,
    MissingAttributesError,
    PlayerNotFoundError,
    PositionNotFoundError,
    ReadOnlyKnowledgeError,
    ScoutingError,
)
from fuzzyscout.domain.evaluation import (
    PlayerEvaluation,
    RankingEntry,
    RankingReport,
    SkippedPlayer,
)
from fuzzyscout.domain.evaluator import evaluate_player
from fuzzyscout.domain.filters import RankingFilters
from fuzzyscout.domain.player import Player
from fuzzyscout.domain.ports import (
    KnowledgeFile,
    KnowledgeRepository,
    ObservationRepository,
    PipelineProvider,
    PlayerRepository,
    PositionCatalog,
)
from fuzzyscout.domain.position import Position

__all__ = [
    "CommandEvaluation",
    "CommandRanking",
    "DataSourceError",
    "KnowledgeEditError",
    "KnowledgeFile",
    "KnowledgeRepository",
    "MissingAttributesError",
    "ObservationRepository",
    "PipelineProvider",
    "Player",
    "PlayerEvaluation",
    "PlayerNotFoundError",
    "PlayerRepository",
    "Position",
    "PositionCatalog",
    "PositionNotFoundError",
    "RankingEntry",
    "RankingFilters",
    "RankingReport",
    "ReadOnlyKnowledgeError",
    "ScoutingError",
    "SkippedPlayer",
    "evaluate_player",
]
