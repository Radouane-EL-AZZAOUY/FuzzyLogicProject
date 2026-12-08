from __future__ import annotations

import pytest

from fuzzyscout.application.rank_players import RankingRequest
from fuzzyscout.application.scouting_service import ScoutingService
from fuzzyscout.domain.errors import (
    MissingAttributesError,
    PlayerNotFoundError,
    PositionNotFoundError,
)
from fuzzyscout.domain.filters import RankingFilters


def test_evaluate_by_identifier_explains_itself(memory_service: ScoutingService) -> None:
    evaluation = memory_service.evaluate("arriere_gauche", "S1")
    assert evaluation.aptitude > 70 and evaluation.aptitude_label in {"bonne", "excellente"}
    assert set(evaluation.scores) == {
        "defense",
        "apport_offensif",
        "technique",
        "physique",
        "profil",
        "aptitude",
    }
    strongest = evaluation.strongest_rules(limit=2)
    assert set(strongest) == {
        "defense_arriere_gauche",
        "offensive_arriere_gauche",
        "technique_arriere_gauche",
        "physique_arriere_gauche",
        "profil_commun",
        "aptitude_commune",
    }
    assert strongest["defense_arriere_gauche"][0].rule.identifier in {"D1", "D2"}
    assert strongest["technique_arriere_gauche"][0].rule.identifier == "L1"
    assert evaluation.warnings == ()


def test_weak_candidate_scores_low(memory_service: ScoutingService) -> None:
    weak = memory_service.evaluate("arriere_gauche", "S2")
    strong = memory_service.evaluate("arriere_gauche", "S1")
    assert weak.aptitude < 40 < strong.aptitude
    assert weak.aptitude_label == "faible"


def test_evaluate_errors(memory_service: ScoutingService) -> None:
    with pytest.raises(PlayerNotFoundError):
        memory_service.evaluate("arriere_gauche", "nobody")
    with pytest.raises(PositionNotFoundError):
        memory_service.evaluate("libero", "S1")
    with pytest.raises(MissingAttributesError) as info:
        memory_service.evaluate("arriere_gauche", "S3")
    assert "tacles_p90" in info.value.missing


def test_ad_hoc_evaluation(memory_service: ScoutingService, strong_left_back) -> None:  # type: ignore[no-untyped-def]
    evaluation = memory_service.evaluate_attributes(
        "arriere_gauche", strong_left_back.attributes, "Essai"
    )
    assert evaluation.player.name == "Essai"
    assert evaluation.aptitude == pytest.approx(
        memory_service.evaluate("arriere_gauche", "S1").aptitude
    )


def test_ranking_orders_filters_and_skips(memory_service: ScoutingService) -> None:
    report = memory_service.rank(RankingRequest("arriere_gauche"))
    assert report.candidates == 3 and report.ranked == 2
    assert [e.evaluation.player.identifier for e in report.entries] == ["S1", "S2"]
    assert [e.rank for e in report.entries] == [1, 2]
    assert len(report.skipped) == 1 and "statistiques manquantes" in report.skipped[0].reason

    limited = memory_service.rank(RankingRequest("arriere_gauche", limit=1))
    assert limited.ranked == 1

    filtered = memory_service.rank(
        RankingRequest("arriere_gauche", RankingFilters(max_age=30, nationality="MA"))
    )
    assert [e.evaluation.player.identifier for e in filtered.entries] == ["S1"]
    reasons = {s.player.identifier: s.reason for s in filtered.skipped}
    assert "nationalité" in reasons["S2"]

    with pytest.raises(ValueError):
        RankingRequest("arriere_gauche", limit=0)


def test_validate_knowledge_summarises_every_position(memory_service: ScoutingService) -> None:
    summaries = memory_service.validate_knowledge()
    assert [s.position.code for s in summaries] == ["arriere_gauche"]
    assert [stage.rules for stage in summaries[0].stages] == [15, 12, 16, 12, 12, 16]
    assert all("age" in s.required_inputs for s in summaries)


def test_sample_dataset_ranking_is_consistent(sample_service: ScoutingService) -> None:
    """On the synthetic dataset: every left back is ranked or excluded for a stated reason."""
    report = sample_service.rank(RankingRequest("arriere_gauche"))
    assert report.candidates == 40 and report.ranked == 38
    assert {e.evaluation.player.position for e in report.entries} == {"arriere_gauche"}
    assert {s.player.identifier for s in report.skipped} == {"P017", "P031"}
    assert all("statistiques manquantes" in s.reason for s in report.skipped)
    aptitudes = [e.evaluation.aptitude for e in report.entries]
    assert aptitudes == sorted(aptitudes, reverse=True) and aptitudes[0] - aptitudes[-1] > 50
    labels = {e.evaluation.aptitude_label for e in report.entries}
    assert labels == {"faible", "moyenne", "bonne", "excellente"}
    natural = sample_service.rank(
        RankingRequest("arriere_gauche", RankingFilters(natural_position_only=True))
    )
    assert natural.ranked == report.ranked
