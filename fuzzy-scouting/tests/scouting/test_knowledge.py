"""The packaged knowledge bases must load, validate and cover their input space."""

from __future__ import annotations

import random
from itertools import pairwise

import pytest

from fuzzyscout.domain.errors import PositionNotFoundError
from fuzzyscout.infrastructure.toml_pipeline_provider import TomlPipelineProvider
from fuzzyscout.infrastructure.toml_position_catalog import TomlPositionCatalog

EXPECTED_POSITIONS = (
    "gardien",
    "defenseur_central",
    "lateral",
    "milieu_defensif",
    "milieu_central",
    "milieu_offensif",
    "ailier",
    "attaquant",
)
"""Catalogue order: from the goal to the attack (a 4-3-3 or 4-2-3-1 squad)."""

FIELD_PLAYER_CONTEXT = {
    "vitesse_max_kmh": 33.5,
    "distance_km_p90": 11.0,
    "duels_aeriens_pct": 55,
    "taille_cm": 180,
    "age": 25,
    "minutes_jouees": 2500,
    "blessures_jours": 10,
}


def test_catalog_lists_expected_positions(positions: TomlPositionCatalog) -> None:
    assert tuple(p.code for p in positions.all()) == EXPECTED_POSITIONS
    assert positions.get("attaquant").label.startswith("Attaquant")
    assert positions.get("lateral").label.startswith("Latéral")
    assert positions.get("milieu_defensif").label.startswith("Milieu défensif")
    assert positions.get("milieu_offensif").label.startswith("Milieu offensif")
    with pytest.raises(PositionNotFoundError, match="Postes connus"):
        positions.get("libero")


def test_every_position_pipeline_loads_and_ends_with_aptitude(
    positions: TomlPositionCatalog, pipelines: TomlPipelineProvider
) -> None:
    for position in positions.all():
        pipeline = pipelines.pipeline_for(position)
        assert pipeline.final_outputs == ("aptitude",)
        assert set(pipeline.produced_outputs) == {"technique", "physique", "profil", "aptitude"}
        assert all(len(stage.rule_base) >= 8 for stage in pipeline.stages)
        assert pipelines.pipeline_for(position) is pipeline  # cached


@pytest.mark.parametrize(
    ("code", "technique", "physique"),
    [
        ("lateral", "technique_lateral", "physique_couloir"),
        ("milieu_defensif", "technique_milieu_defensif", "physique_joueur_de_champ"),
        ("milieu_offensif", "technique_milieu_offensif", "physique_joueur_de_champ"),
    ],
)
def test_added_positions_chain_their_own_technique_then_the_shared_stages(
    positions: TomlPositionCatalog,
    pipelines: TomlPipelineProvider,
    code: str,
    technique: str,
    physique: str,
) -> None:
    pipeline = pipelines.pipeline_for(positions.get(code))
    assert [stage.name for stage in pipeline.stages] == [
        technique,
        physique,
        "profil_commun",
        "aptitude_commune",
    ]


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
    pipeline = pipelines.pipeline_for(positions.get("attaquant"))
    base = {
        "xg_p90": 0.5,
        "tirs_cadres_pct": 48,
        "passes_cles_p90": 1.5,
        "vitesse_max_kmh": 34,
        "distance_km_p90": 10.8,
        "duels_aeriens_pct": 55,
        "taille_cm": 184,
        "age": 25,
        "minutes_jouees": 2500,
        "blessures_jours": 10,
    }
    scores = [
        pipeline.evaluate({**base, "buts_p90": goals}).outputs["aptitude"]
        for goals in (0.1, 0.3, 0.5, 0.7, 0.9)
    ]
    # Mamdani + centroïde : monotone à une tolérance numérique près (plateaux des termes)
    assert all(later >= earlier - 1.0 for earlier, later in pairwise(scores))
    assert scores[-1] - scores[0] > 20


@pytest.mark.parametrize(
    ("code", "statistic", "values", "others"),
    [
        (
            "lateral",
            "tacles_p90",
            (0.5, 1.5, 2.5, 3.5, 4.5),
            {"interceptions_p90": 1.6, "passes_progressives_p90": 5.5, "passes_decisives_p90": 0.2},
        ),
        (
            "lateral",
            "passes_progressives_p90",
            (2.0, 4.0, 6.0, 8.0, 10.0),
            {"tacles_p90": 2.4, "interceptions_p90": 1.6, "passes_decisives_p90": 0.2},
        ),
        (
            "lateral",
            "vitesse_max_kmh",
            (30.0, 31.5, 33.0, 34.5, 36.0),
            {
                "tacles_p90": 2.4,
                "interceptions_p90": 1.6,
                "passes_progressives_p90": 5.5,
                "passes_decisives_p90": 0.2,
            },
        ),
        (
            "milieu_defensif",
            "interceptions_p90",
            (0.5, 1.2, 1.9, 2.6, 3.3),
            {"tacles_p90": 2.4, "precision_passes_pct": 84, "passes_progressives_p90": 5.5},
        ),
        (
            "milieu_defensif",
            "tacles_p90",
            (0.5, 1.5, 2.5, 3.5, 4.5),
            {"interceptions_p90": 1.8, "precision_passes_pct": 84, "passes_progressives_p90": 5.5},
        ),
        (
            "milieu_offensif",
            "passes_cles_p90",
            (0.5, 1.3, 2.1, 2.9, 3.7),
            {
                "passes_decisives_p90": 0.25,
                "dribbles_p90": 3.0,
                "dribbles_reussis_pct": 55,
                "xg_p90": 0.3,
            },
        ),
    ],
)
def test_added_positions_are_monotonic_in_their_key_statistics(
    pipelines: TomlPipelineProvider,
    positions: TomlPositionCatalog,
    code: str,
    statistic: str,
    values: tuple[float, ...],
    others: dict[str, float],
) -> None:
    pipeline = pipelines.pipeline_for(positions.get(code))
    base = {
        name: value
        for name, value in {**FIELD_PLAYER_CONTEXT, **others}.items()
        if name in pipeline.required_inputs
    }
    assert set(base) | {statistic} == set(pipeline.required_inputs)
    scores = [pipeline.evaluate({**base, statistic: value}).outputs["aptitude"] for value in values]
    assert all(later >= earlier - 1.0 for earlier, later in pairwise(scores))
    assert scores[-1] - scores[0] > 20
