"""Génère le jeu de données SYNTHÉTIQUE de démonstration ``joueurs_exemple.csv``.

Quarante arrières gauches fictifs (noms et clubs inventés). Les statistiques sont tirées
de distributions plausibles conditionnées par trois qualités cachées, entre 0 (faible)
et 1 (excellent) : défense, apport offensif et physique. Elles sont tirées séparément,
ce qui produit des profils variés (latéral défensif, latéral offensif, piston complet) et
permet de vérifier que le système les distingue. Exécution reproductible (graine fixe) :

    python scripts/generate_sample_players.py [chemin_de_sortie.csv]
"""

from __future__ import annotations

import csv
import random
import sys
from pathlib import Path

SEED = 2024
DEFAULT_OUTPUT = (
    Path(__file__).resolve().parents[1] / "src" / "fuzzyscout" / "data" / "joueurs_exemple.csv"
)

FIRST_NAMES = [
    "Yassine",
    "Amine",
    "Omar",
    "Ilias",
    "Rayan",
    "Mehdi",
    "Anas",
    "Hamza",
    "Zakaria",
    "Ayoub",
    "Walid",
    "Nabil",
    "Karim",
    "Sofiane",
    "Bilal",
    "Idris",
    "Noah",
    "Lucas",
    "Mateo",
    "Diego",
    "Tiago",
    "Moussa",
    "Ismaël",
    "Elias",
    "Jonas",
    "Adam",
    "Samir",
    "Reda",
    "Tarik",
    "Younes",
    "Kenzo",
    "Malik",
    "Nassim",
    "Ilyes",
    "Ayman",
    "Oussama",
    "Rachid",
    "Driss",
    "Soufiane",
    "Hicham",
]
LAST_NAMES = [
    "Bennani",
    "El Amrani",
    "Tazi",
    "Chraibi",
    "Lahlou",
    "Berrada",
    "Fassi",
    "Kabbaj",
    "Sefrioui",
    "Alaoui",
    "Benjelloun",
    "Ouazzani",
    "Haddad",
    "Mansouri",
    "Zerouali",
    "Daoudi",
    "Rami",
    "Saidi",
    "Ferreira",
    "Moreno",
    "Dubois",
    "Lambert",
    "Diallo",
    "Ndiaye",
    "Kone",
    "Traoré",
    "Rossi",
    "Costa",
    "Hernández",
    "Martins",
    "Bakkali",
    "Lamrani",
    "Ziani",
    "Belkadi",
    "Cherkaoui",
    "Hajji",
    "Kettani",
    "Nejjar",
    "Raji",
    "Slaoui",
]
CLUBS = [
    "FC Atlas",
    "Olympique du Détroit",
    "Racing Sahara",
    "AS Rif",
    "Union Chaouia",
    "Sporting Souss",
    "Étoile de l'Oriental",
    "Dynamo Zerhoun",
    "Stade Tensift",
    "Athletic Bouregreg",
]
NATIONALITIES = ["MA", "MA", "MA", "FR", "ES", "SN", "CI", "DZ", "TN", "PT", "EG", "NG"]

POSITION = "arriere_gauche"
PLAYERS = 40

# Paramètres (lo, hi, écart-type) : moyenne = lo + q * (hi - lo), où q est la qualité
# cachée dont dépend la statistique.
DEFENCE: dict[str, tuple[float, float, float]] = {
    "tacles_p90": (1.0, 3.8, 0.35),
    "interceptions_p90": (0.7, 2.8, 0.3),
    "duels_defensifs_pct": (50, 76, 3.5),
}
ATTACK: dict[str, tuple[float, float, float]] = {
    "centres_p90": (0.8, 5.6, 0.5),
    "centres_reussis_pct": (16, 40, 3.0),
    "passes_progressives_p90": (2.5, 8.5, 0.7),
}
PHYSIQUE: dict[str, tuple[float, float, float]] = {
    "vitesse_max_kmh": (30.5, 35.8, 0.6),
    "distance_km_p90": (9.6, 12.0, 0.3),
    "sprints_p90": (9, 27, 2.5),
}

COLUMNS = [
    "id",
    "nom",
    "club",
    "nationalite",
    "poste",
    "age",
    "taille_cm",
    "minutes_jouees",
    "blessures_jours",
    "contrat_mois_restants",
    "valeur_marche_meur",
    *DEFENCE,
    *ATTACK,
    "pied_gauche_pct",
    *PHYSIQUE,
]

# Joueurs dont certaines statistiques n'ont pas été relevées (cellules vides) : ils
# illustrent l'exclusion motivée d'un classement.
UNMEASURED: dict[int, tuple[str, ...]] = {
    17: ("centres_p90", "centres_reussis_pct"),
    31: ("duels_defensifs_pct", "pied_gauche_pct"),
}


def _draw(rng: random.Random, spec: tuple[float, float, float], q: float) -> float:
    lo, hi, sd = spec
    return rng.gauss(lo + q * (hi - lo), sd)


def _market_value(rng: random.Random, q: float, age: int) -> float:
    age_factor = 1.25 if age <= 23 else 1.0 if age <= 29 else 0.6 if age <= 32 else 0.35
    return round(max(0.2, (0.5 + 40 * q * q) * age_factor * rng.uniform(0.8, 1.2)), 1)


def _left_foot_share(rng: random.Random) -> float:
    """Most left backs are left-footed; about one in four is a right-footer playing inverted."""
    if rng.random() < 0.25:
        return min(55.0, max(12.0, rng.gauss(32, 9)))
    return min(97.0, max(55.0, rng.gauss(82, 8)))


def _player_row(rng: random.Random, index: int, name: str) -> dict[str, object]:
    overall = rng.uniform(0.25, 0.95)

    def quality() -> float:
        return min(1.0, max(0.0, rng.gauss(overall, 0.22)))

    q_defence, q_attack, q_physique = quality(), quality(), quality()
    q = (q_defence + q_attack + q_physique) / 3
    age = rng.randint(18, 34)
    row: dict[str, object] = {
        "id": f"P{index:03d}",
        "nom": name,
        "club": rng.choice(CLUBS),
        "nationalite": rng.choice(NATIONALITIES),
        "poste": POSITION,
        "age": age,
        "taille_cm": rng.randint(168, 186),
        "minutes_jouees": int(min(3600, max(300, rng.gauss(1400 + 1600 * q, 500)))),
        "blessures_jours": int(max(0, rng.gauss(30 + 25 * (1 - q), 30))),
        "contrat_mois_restants": rng.randint(3, 48),
        "valeur_marche_meur": _market_value(rng, q, age),
        "pied_gauche_pct": round(_left_foot_share(rng)),
    }
    for specs, quality_value in ((DEFENCE, q_defence), (ATTACK, q_attack), (PHYSIQUE, q_physique)):
        for column, spec in specs.items():
            value = max(0.0, _draw(rng, spec, quality_value))
            if column.endswith("_pct"):
                row[column] = round(min(max(value, 5.0), 95.0), 1)
            elif column == "sprints_p90":
                row[column] = round(value)
            else:
                row[column] = round(value, 2 if value < 10 else 1)
    for column in UNMEASURED.get(index, ()):
        row[column] = ""
    return row


def generate(output: Path, seed: int = SEED) -> int:
    rng = random.Random(seed)
    names = [f"{f} {n}" for f in FIRST_NAMES for n in LAST_NAMES]
    rng.shuffle(names)
    rows = [_player_row(rng, index, names.pop()) for index in range(1, PLAYERS + 1)]
    output.parent.mkdir(parents=True, exist_ok=True)
    with output.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=COLUMNS)
        writer.writeheader()
        writer.writerows(rows)
    return len(rows)


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_OUTPUT
    written = generate(target)
    print(f"{written} arrières gauches synthétiques écrits dans {target}")
