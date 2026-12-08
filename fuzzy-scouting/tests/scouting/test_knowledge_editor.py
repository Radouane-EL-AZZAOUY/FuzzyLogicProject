"""Knowledge-base editor: TOML writer, file repository, use case and HTTP endpoints."""

from __future__ import annotations

import math
import shutil
import tomllib
from pathlib import Path

import pytest

from fuzzyscout.bootstrap import build_service
from fuzzyscout.config import Settings
from fuzzyscout.domain.errors import (
    InvalidKnowledgePathError,
    KnowledgeEditError,
    ReadOnlyKnowledgeError,
)
from fuzzyscout.infrastructure.file_knowledge_repository import FileKnowledgeRepository
from fuzzyscout.infrastructure.resources import default_knowledge_dir
from fuzzyscout.infrastructure.toml_writer import dumps, leading_comments

PACKAGED = default_knowledge_dir()


@pytest.fixture
def kb(tmp_path: Path) -> Path:
    """A private, writable copy of the packaged knowledge bases."""
    target = tmp_path / "knowledge"
    shutil.copytree(PACKAGED, target, ignore=shutil.ignore_patterns(".*", "__pycache__"))
    return target


# ----------------------------------------------------------------------------- writer


@pytest.mark.parametrize(
    "path", sorted(PACKAGED.rglob("*.toml")), ids=lambda p: p.relative_to(PACKAGED).as_posix()
)
def test_writer_round_trips_every_packaged_base(path: Path) -> None:
    document = tomllib.loads(path.read_text(encoding="utf-8"))
    assert tomllib.loads(dumps(document)) == document


def test_writer_layout_quoting_and_rejections() -> None:
    text = dumps(
        {
            "system": {"name": 'a "b" \\ c', "resolution": 501},
            "variables": [
                {
                    "name": "v",
                    "universe": [0, 1.5],
                    "terms": {"bas": {"kind": "ramp_down", "params": [0.2, 0.4]}},
                }
            ],
            "rules": [{"id": "R1", "text": "SI v EST bas ALORS v EST bas", "weight": None}],
        }
    )
    assert "[system]" in text and "[[variables]]" in text and "[variables.terms]" in text
    assert 'bas = { kind = "ramp_down", params = [0.2, 0.4] }' in text
    assert "weight" not in text  # None = key omitted
    assert tomllib.loads(text)["system"]["name"] == 'a "b" \\ c'
    with pytest.raises(ValueError, match="non finie"):
        dumps({"x": math.inf})
    with pytest.raises(TypeError):
        dumps({"x": object()})
    assert leading_comments("# a\n# b\n\n[system]\n# c\n") == "# a\n# b\n\n"


# ----------------------------------------------------------------------------- repository


@pytest.mark.parametrize(
    "bad", ["../x.toml", "/etc/x.toml", ".backups/x.toml", "x.txt", "", "a/../b.toml"]
)
def test_repository_rejects_paths_outside_the_knowledge_dir(kb: Path, bad: str) -> None:
    with pytest.raises(InvalidKnowledgePathError):
        FileKnowledgeRepository(kb).normalise(bad)


def test_check_reports_located_errors_and_writes_nothing(kb: Path) -> None:
    repo = FileKnowledgeRepository(kb)
    original = repo.read("technique/attaquant.toml")
    broken = original.replace(
        "tirs_cadres_pct EST bonne ALORS", "tirs_cadres_pct EST superbe ALORS", 1
    )
    with pytest.raises(KnowledgeEditError) as info:
        repo.check({"technique/attaquant.toml": broken})
    message = str(info.value)
    assert "superbe" in message and "fuzzyscout-kb-" not in message
    with pytest.raises(KnowledgeEditError, match="TOML invalide"):
        repo.check({"technique/attaquant.toml": "[system\nname ="})
    assert repo.read("technique/attaquant.toml") == original


# ----------------------------------------------------------------------------- use case


def test_saving_a_document_keeps_the_header_backs_up_and_refreshes(kb: Path) -> None:
    service = build_service(Settings(knowledge_dir=kb))
    editor = service.editor
    assert editor is not None
    before = {v.name: v for v in service.variables()}["age"].term("jeune").membership.parameters()
    doc = editor.read("variables.toml")
    age = next(v for v in doc.document["variables"] if v["name"] == "age")
    age["terms"]["jeune"]["params"] = [21, 24]
    saved = editor.save("variables.toml", document=doc.document)
    assert saved.text.startswith("# Biblioth")  # leading comment block kept
    after = {v.name: v for v in service.variables()}["age"].term("jeune").membership.parameters()
    assert before == (22.0, 25.0) and after == (21.0, 24.0)  # caches were refreshed
    assert list((kb / ".backups").glob("variables.toml.*.bak"))


def test_invalid_change_is_refused_and_disk_untouched(kb: Path) -> None:
    editor = build_service(Settings(knowledge_dir=kb)).editor
    assert editor is not None
    doc = editor.read("positions.toml").document
    doc["positions"][0]["stages"] = ["technique/inexistant.toml"]
    with pytest.raises(KnowledgeEditError):
        editor.save("positions.toml", document=doc)
    with pytest.raises(KnowledgeEditError, match="soit"):
        editor.save("positions.toml")
    assert "inexistant" not in (kb / "positions.toml").read_text(encoding="utf-8")


def test_add_and_remove_a_position(kb: Path) -> None:
    service = build_service(Settings(knowledge_dir=kb))
    editor = service.editor
    assert editor is not None
    entry, created = editor.add_position("libero", "Libéro", "Défenseur libre")
    assert created == ["technique/libero.toml"] and (kb / "technique/libero.toml").exists()
    assert entry["stages"][0] == "technique/libero.toml"
    assert "libero" in {p.code for p in service.positions()}
    position, pipeline = service.pipeline("libero")
    assert pipeline.stages[0].name == "technique_libero" and position.label == "Libéro"
    with pytest.raises(KnowledgeEditError, match="existe déjà"):
        editor.add_position("libero", "Encore")
    with pytest.raises(KnowledgeEditError, match="invalide"):
        editor.add_position("Libéro!", "x")
    editor.remove_position("libero")
    assert "libero" not in {p.code for p in service.positions()}
    assert (kb / "technique/libero.toml").exists()  # stage files are kept


def test_delete_protects_used_and_essential_files(kb: Path) -> None:
    editor = build_service(Settings(knowledge_dir=kb)).editor
    assert editor is not None
    with pytest.raises(KnowledgeEditError, match="indispensable"):
        editor.delete("variables.toml")
    with pytest.raises(KnowledgeEditError, match="utilisé par"):
        editor.delete("profil/commun.toml")
    editor.save(
        "technique/brouillon.toml",
        text=(kb / "technique/attaquant.toml").read_text(encoding="utf-8"),
    )
    assert any(f.file.path == "technique/brouillon.toml" for f in editor.files())
    editor.delete("technique/brouillon.toml")
    assert not (kb / "technique/brouillon.toml").exists()


def test_read_only_mode_forbids_every_write(kb: Path) -> None:
    editor = build_service(Settings(knowledge_dir=kb, read_only=True)).editor
    assert editor is not None and editor.read_only
    text = editor.read("variables.toml").text
    with pytest.raises(ReadOnlyKnowledgeError):
        editor.save("variables.toml", text=text)
    with pytest.raises(ReadOnlyKnowledgeError):
        editor.add_position("x", "X")
    assert Settings.from_env({"FUZZYSCOUT_READ_ONLY": "oui"}).read_only


# ----------------------------------------------------------------------------- HTTP API


@pytest.fixture
def client(kb: Path):  # type: ignore[no-untyped-def]
    pytest.importorskip("fastapi")
    from fastapi.testclient import TestClient

    from fuzzyscout.interfaces.api.app import create_app

    return TestClient(create_app(settings=Settings(knowledge_dir=kb)))


def test_api_editor_endpoints(client, kb: Path) -> None:  # type: ignore[no-untyped-def]
    info = client.get("/editeur").json()
    kinds = {f["chemin"]: f["type"] for f in info["fichiers"]}
    assert kinds["variables.toml"] == "bibliotheque" and kinds["positions.toml"] == "catalogue"
    assert (
        kinds["commande/niveau.toml"] == "commande" and kinds["technique/attaquant.toml"] == "etape"
    )
    assert (
        info["formes"]["triangle"] == ["a", "b", "c"]
        and "centroid" in info["options"]["defuzzifier"]
    )
    used = {f["chemin"]: f["postes"] for f in info["fichiers"]}
    assert "attaquant" in used["profil/commun.toml"]

    doc = client.get("/editeur/fichiers/technique/attaquant.toml").json()
    assert doc["document"]["system"]["name"] == "technique_attaquant"
    rules = doc["document"]["rules"]
    rules[0]["weight"] = 0.9
    check = client.post(
        "/editeur/valider", json={"chemin": "technique/attaquant.toml", "document": doc["document"]}
    )
    assert check.status_code == 200 and "weight = 0.9" in check.json()["texte"]

    rules[0]["text"] = "SI buts_p90 EST inconnu ALORS technique EST excellente"
    bad = client.put(
        "/editeur/fichiers/technique/attaquant.toml", json={"document": doc["document"]}
    )
    assert bad.status_code == 422 and "inconnu" in bad.json()["detail"]
    assert client.get("/editeur/fichiers/../pyproject.toml").status_code in {400, 404}

    created = client.post("/editeur/postes", json={"code": "libero", "libelle": "Libéro"})
    assert created.status_code == 200 and created.json()["fichiers_crees"] == [
        "technique/libero.toml"
    ]
    assert "libero" in {p["code"] for p in client.get("/positions").json()}
    assert client.delete("/editeur/postes/libero").json() == {"supprime": "libero"}
    assert client.delete("/editeur/fichiers/technique/libero.toml").status_code == 200


def test_api_read_only_answers_403(kb: Path) -> None:
    pytest.importorskip("fastapi")
    from fastapi.testclient import TestClient

    from fuzzyscout.interfaces.api.app import create_app

    client = TestClient(create_app(settings=Settings(knowledge_dir=kb, read_only=True)))
    assert client.get("/editeur").json()["lecture_seule"] is True
    text = client.get("/editeur/fichiers/variables.toml").json()["texte"]
    assert client.put("/editeur/fichiers/variables.toml", json={"texte": text}).status_code == 403


def test_evaluation_trace_explains_how_each_score_is_computed(client) -> None:  # type: ignore[no-untyped-def]
    ev = client.post(
        "/evaluations", json={"position": "attaquant", "player_id": "P036", "trace": True}
    ).json()
    last = ev["etapes"][-1]
    explanation = last["explications_sorties"]["aptitude"]
    assert explanation["methode"] == "centroid"
    assert explanation["valeur"] == pytest.approx(ev["aptitude"], abs=1e-3)
    calcul = explanation["calcul"]  # the defuzzifier's own numbers reproduce the score
    assert calcul["points"] == 501
    ratio = calcul["somme_x_mu"] / calcul["somme_mu"]
    assert ratio == pytest.approx(explanation["valeur"], abs=1e-3)
    points = explanation["points"]
    assert explanation["univers"] == [0, 100] and all(0 <= m <= 1 for _, m in points)
    assert max(m for _, m in points) > 0
    xs = [x for x, _ in points]
    assert xs == sorted(xs) and 25 in xs and 45 in xs  # term corners are sampled exactly
    assert all("poids" in r for r in last["regles_declenchees"])


# ----------------------------------------------------------------------------- fixes


def test_errors_are_located_with_forward_slashes(kb: Path) -> None:
    repo = FileKnowledgeRepository(kb)
    text = repo.read("technique/attaquant.toml").replace(
        "EST eleve ET tirs", "EST elevé ET tirs", 1
    )
    with pytest.raises(KnowledgeEditError) as info:
        repo.check({"technique/attaquant.toml": text})
    message = str(info.value)
    assert "technique/attaquant.toml" in message and "\\" not in message


def test_line_endings_are_kept_and_deletions_backed_up(kb: Path) -> None:
    editor = build_service(Settings(knowledge_dir=kb)).editor
    assert editor is not None
    target = kb / "profil" / "commun.toml"
    target.write_bytes(target.read_bytes().replace(b"\r\n", b"\n").replace(b"\n", b"\r\n"))
    editor.save("profil/commun.toml", text=editor.read("profil/commun.toml").text)
    assert b"\r\n" in target.read_bytes() and b"\r\r" not in target.read_bytes()
    draft = (kb / "technique/attaquant.toml").read_text(encoding="utf-8")
    editor.save("technique/brouillon.toml", text=draft)
    editor.delete("technique/brouillon.toml")
    assert list((kb / ".backups" / "technique").glob("brouillon.toml.*.bak"))


def test_api_missing_file_is_404_and_rejections_keep_the_candidate(client) -> None:  # type: ignore[no-untyped-def]
    assert client.get("/editeur/fichiers/technique/absent.toml").status_code == 404
    doc = client.get("/editeur/fichiers/technique/attaquant.toml").json()["document"]
    doc["rules"][0]["text"] = "SI buts_p90 EST inconnu ALORS technique EST excellente"
    res = client.post(
        "/editeur/valider", json={"chemin": "technique/attaquant.toml", "document": doc}
    )
    body = res.json()
    assert res.status_code == 422 and "inconnu" in body["detail"]
    assert (
        "EST inconnu" in body["texte"]
        and body["document"]["rules"][0]["id"] == doc["rules"][0]["id"]
    )
    broken = client.post(
        "/editeur/valider", json={"chemin": "technique/attaquant.toml", "texte": "[x"}
    )
    assert broken.status_code == 422 and "texte" not in broken.json()


def test_api_position_edge_cases(client) -> None:  # type: ignore[no-untyped-def]
    assert client.delete("/editeur/postes/inexistant").status_code == 404
    created = client.post(
        "/editeur/postes", json={"code": "libero", "libelle": "Libéro", "etapes": []}
    )
    assert created.status_code == 200 and created.json()["fichiers_crees"] == [
        "technique/libero.toml"
    ]
