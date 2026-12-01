import csv
from pathlib import Path

from sqlalchemy.orm import Session

from app.config import settings
from app.database.models import Ingredient, Interaction, Medicine, MedicineIngredient


def _split_pipe(value: object) -> list[str]:
    if value is None:
        return []
    return [part.strip() for part in str(value).split("|") if part.strip()]


def _read_csv_rows(path: Path) -> list[dict[str, str]]:
    with path.open(mode="r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        return [
            {k: (v or "").strip() for k, v in row.items() if k is not None}
            for row in reader
        ]


def seed_database(db: Session, data_dir: Path | None = None) -> dict[str, int]:
    """Idempotently seed or top-up reference ingredients, medicines, and interactions from CSV."""
    resolved_dir = data_dir or settings.data_dir
    ref_rows = _read_csv_rows(resolved_dir / "drug_reference.csv")
    med_rows = _read_csv_rows(resolved_dir / "medicines.csv")
    int_rows = _read_csv_rows(resolved_dir / "interactions.csv")

    existing_ingredients = {ing.name: ing for ing in db.query(Ingredient).all()}
    ingredients_by_name: dict[str, Ingredient] = dict(existing_ingredients)

    for row in ref_rows:
        canonical_name = row.get("name", "").lower()
        if not canonical_name or canonical_name in ingredients_by_name:
            continue
        ingredient = Ingredient(
            id=row["ingredient_id"],
            name=canonical_name,
            display_name=row["display_name"],
            drug_class=row.get("drug_class", ""),
            notes=row.get("notes", ""),
        )
        db.add(ingredient)
        ingredients_by_name[canonical_name] = ingredient

    db.flush()

    existing_med_ids = {row[0] for row in db.query(Medicine.id).all()}
    existing_links = {
        (row[0], row[1])
        for row in db.query(
            MedicineIngredient.medicine_id,
            MedicineIngredient.ingredient_id,
        ).all()
    }

    for row in med_rows:
        med_id = row["medicine_id"]
        if med_id not in existing_med_ids:
            medicine = Medicine(
                id=med_id,
                generic_name=row["generic_name"],
                brand_names=row.get("brand_names", ""),
                strengths=row.get("strengths", ""),
                dosage_forms=row.get("dosage_forms", ""),
            )
            db.add(medicine)
            db.flush()
            existing_med_ids.add(med_id)

        for ing_name in _split_pipe(row.get("active_ingredients", "")):
            ing_obj = ingredients_by_name.get(ing_name.lower())
            if ing_obj is not None and (med_id, ing_obj.id) not in existing_links:
                db.add(
                    MedicineIngredient(
                        medicine_id=med_id,
                        ingredient_id=ing_obj.id,
                    )
                )
                existing_links.add((med_id, ing_obj.id))

    existing_int_ids = {row[0] for row in db.query(Interaction.id).all()}
    for row in int_rows:
        int_id = row["interaction_id"]
        if int_id in existing_int_ids:
            continue
        ing_a = ingredients_by_name.get(row.get("ingredient_a", "").lower())
        ing_b = ingredients_by_name.get(row.get("ingredient_b", "").lower())
        if ing_a is None or ing_b is None:
            continue
        db.add(
            Interaction(
                id=int_id,
                ingredient_a=ing_a.id,
                ingredient_b=ing_b.id,
                severity=row.get("severity", "unknown").lower(),
                description=row.get("description", ""),
                recommendation=row.get("recommendation", ""),
                source=row.get("source", ""),
            )
        )
        existing_int_ids.add(int_id)

    db.commit()
    return {
        "ingredients": db.query(Ingredient).count(),
        "medicines": db.query(Medicine).count(),
        "interactions": db.query(Interaction).count(),
    }
