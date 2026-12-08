"""The packaged knowledge bases must load, validate and cover their input space."""

from __future__ import annotations

import random
from itertools import pairwise

import pytest

from fuzzyengine import Category
from fuzzyscout.domain.errors import PositionNotFoundError
from fuzzyscout.infrastructure.toml_pipeline_provider import TomlPipelineProvider
from fuzzyscout.infrastructure.toml_position_catalog import TomlPositionCatalog

EXPECTED_POSITIONS = {"arriere_gauche"}
SCORES = {"defense", "apport_offensif", "technique", "physique", "profil", "aptitude"}


def test_catalog_lists_expected_positions(positions: TomlPositionCatalog) -> None:
    assert {p.code for p in positions.all()} == EXPECTED_POSITIONS
    assert positions.get("arriere_gauche").label == "Arrière gauche"
    with pytest.raises(PositionNotFoundError, match="Postes connus"):
        positions.get("libero")


def test_every_position_pipeline_loads_and_ends_with_aptitude(
    positions: TomlPositionCatalog, pipelines: TomlPipelineProvider
) -> None:
    for position in positions.all():
        pipeline = pipelines.pipeline_for(position)
        assert pipeline.final_outputs == ("aptitude",)
        assert set(pipeline.produced_outputs) == SCORES
        assert all(len(stage.rule_base) >= 8 for stage in pipeline.stages)
        assert pipelines.pipeline_for(position) is pipeline  # cached


def test_rule_bases_cover_the_whole_input_space(
    positions: TomlPositionCatalog, pipelines: TomlPipelineProvider
) -> None:
    """For random inputs inside the universes, every stage must fire at least one rule."""
    rng = random.Random(7)
    for position in positions.all():
        pipeline = pipelines.pipeline_for(position)
        variables = {name: var for stage in pipeline.stages for name, var in stage.inputs.items()}
        for _ in range(300):
            values = {
                name: rng.uniform(var.universe.lower, var.universe.upper)
                for name, var in variables.items()
                if name in pipeline.required_inputs
            }
            result = pipeline.evaluate(values)
            uncovered = [w for w in result.warnings if "Aucune règle" in w]
            assert not uncovered, f"{position.code} {values}: {uncovered}"


def test_scores_are_monotonic_in_the_key_statistic(
    pipelines: TomlPipelineProvider, positions: TomlPositionCatalog
) -> None:
    pipeline = pipelines.pipeline_for(positions.get("arriere_gauche"))
    base = {
        "tacles_p90": 2.4,
        "interceptions_p90": 1.8,
        "centres_p90": 3.0,
        "centres_reussis_pct": 30,
        "passes_progressives_p90": 5.5,
        "pied_gauche_pct": 80,
        "vitesse_max_kmh": 34,
        "distance_km_p90": 11.0,
        "sprints_p90": 18,
        "age": 25,
        "minutes_jouees": 2500,
        "blessures_jours": 10,
    }
    scores = [
        pipeline.evaluate({**base, "duels_defensifs_pct": duels}).outputs["aptitude"]
        for duels in (48, 56, 64, 72, 80)
    ]
    # Mamdani + centroïde : monotone à une tolérance numérique près (plateaux des termes)
    assert all(later >= earlier - 1.0 for earlier, later in pairwise(scores))
    assert scores[-1] - scores[0] > 20


def test_technique_weighs_defence_more_than_attack(
    pipelines: TomlPipelineProvider, positions: TomlPositionCatalog
) -> None:
    """A left back is a defender first: the 16 combinations are covered, and swapping a
    strong defence for an equally strong attacking contribution never scores higher."""
    technique = pipelines.pipeline_for(positions.get("arriere_gauche")).stages[2]
    assert technique.name == "technique_arriere_gauche" and len(technique.rule_base) == 16
    order = ("faible", "moyenne", "bonne", "excellente")
    for strong, weak in ((b, a) for i, a in enumerate(order) for b in order[i + 1 :]):
        defender = technique.evaluate(
            {"defense": Category(strong), "apport_offensif": Category(weak)}
        )
        attacker = technique.evaluate(
            {"defense": Category(weak), "apport_offensif": Category(strong)}
        )
        assert len(defender.fired_rules()) == len(attacker.fired_rules()) == 1
        assert defender.outputs["technique"] >= attacker.outputs["technique"] - 1e-6


def test_left_footedness_helps_a_good_crosser(
    pipelines: TomlPipelineProvider, positions: TomlPositionCatalog
) -> None:
    offence = pipelines.pipeline_for(positions.get("arriere_gauche")).stages[1]
    crosser = {"centres_p90": 3.2, "centres_reussis_pct": 39, "passes_progressives_p90": 5.0}
    left = offence.evaluate({**crosser, "pied_gauche_pct": 90}).outputs["apport_offensif"]
    right = offence.evaluate({**crosser, "pied_gauche_pct": 25}).outputs["apport_offensif"]
    assert left > right + 5
