from __future__ import annotations

import pytest

from fuzzyscout.application.scouting_service import ScoutingService
from fuzzyscout.bootstrap import build_service
from fuzzyscout.config import Settings
from fuzzyscout.domain.player import Player
from fuzzyscout.infrastructure.memory import InMemoryPlayerRepository
from fuzzyscout.infrastructure.resources import default_knowledge_dir, default_players_csv
from fuzzyscout.infrastructure.toml_pipeline_provider import TomlPipelineProvider
from fuzzyscout.infrastructure.toml_position_catalog import TomlPositionCatalog

LEFT_BACK_STATS = {
    "tacles_p90": 3.6,
    "interceptions_p90": 2.6,
    "duels_defensifs_pct": 74,
    "centres_p90": 5.0,
    "centres_reussis_pct": 38,
    "passes_progressives_p90": 7.5,
    "pied_gauche_pct": 88,
    "vitesse_max_kmh": 35.0,
    "distance_km_p90": 11.6,
    "sprints_p90": 26,
    "age": 24,
    "minutes_jouees": 2900,
    "blessures_jours": 5,
    "valeur_marche_meur": 12.0,
}

WEAK_LEFT_BACK_STATS = {
    **LEFT_BACK_STATS,
    "tacles_p90": 1.0,
    "interceptions_p90": 0.7,
    "duels_defensifs_pct": 50,
    "centres_p90": 1.2,
    "centres_reussis_pct": 17,
    "passes_progressives_p90": 2.5,
    "pied_gauche_pct": 30,
    "vitesse_max_kmh": 30.5,
    "distance_km_p90": 9.6,
    "sprints_p90": 9,
    "age": 33,
    "minutes_jouees": 900,
    "blessures_jours": 95,
    "valeur_marche_meur": 1.5,
}


@pytest.fixture(scope="session")
def pipelines() -> TomlPipelineProvider:
    return TomlPipelineProvider(default_knowledge_dir())


@pytest.fixture(scope="session")
def positions() -> TomlPositionCatalog:
    return TomlPositionCatalog(default_knowledge_dir() / "positions.toml")


@pytest.fixture
def strong_left_back() -> Player:
    return Player(
        "S1",
        "Latéral Fort",
        club="FC Test",
        nationality="MA",
        position="arriere_gauche",
        attributes=LEFT_BACK_STATS,
    )


@pytest.fixture
def weak_left_back() -> Player:
    return Player(
        "S2",
        "Latéral Faible",
        club="FC Test",
        nationality="FR",
        position="arriere_gauche",
        attributes=WEAK_LEFT_BACK_STATS,
    )


@pytest.fixture
def incomplete_player() -> Player:
    return Player("S3", "Sans Stats", position="arriere_gauche", attributes={"age": 20})


@pytest.fixture
def memory_service(
    strong_left_back: Player,
    weak_left_back: Player,
    incomplete_player: Player,
    positions: TomlPositionCatalog,
    pipelines: TomlPipelineProvider,
) -> ScoutingService:
    repository = InMemoryPlayerRepository([strong_left_back, weak_left_back, incomplete_player])
    return ScoutingService(repository, positions, pipelines)


@pytest.fixture(scope="session")
def sample_service() -> ScoutingService:
    return build_service(Settings(default_knowledge_dir(), default_players_csv()))
