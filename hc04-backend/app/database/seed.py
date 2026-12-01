from pathlib import Path

import pandas as pd
from sqlalchemy.orm import Session

from app.config import settings
from app.database.models import Ingredient, Interaction, Medicine, MedicineIngredient


def _split_pipe(value: object) -> list[str]:
    if value is None or (isinstance(value, float) and pd.isna(value)):
        return []
    return [part.strip() for part in str(value).split("|") if part.strip()]


def seed_database(db: Session, data_dir: Path | None = None) -> dict[str, int]:
    """Idempotently seed or top-up reference ingredients, medicines, and interactions from CSV."""
    resolved_dir = data_dir or settings.data_dir
    ref_df = pd.read_csv(resolved_dir / "drug_reference.csv").fillna("")
    med_df = pd.read_csv(resolved_dir / "medicines.csv").fillna("")
    int_df = pd.read_csv(resolved_dir / "interactions.csv").fillna("")

    existing_ingredients = {ing.name: ing for ing in db.query(Ingredient).all()}
    ingredients_by_name: dict[str, Ingredient] = dict(existing_ingredients)

    for _, row in ref_df.iterrows():
        canonical_name = str(row["name"]).strip().lower()
        if canonical_name in ingredients_by_name:
            continue
        ingredient = Ingredient(
            id=str(row["ingredient_id"]).strip(),
            name=canonical_name,
            display_name=str(row["display_name"]).strip(),
            drug_class=str(row.get("drug_class", "")).strip(),
            notes=str(row.get("notes", "")).strip(),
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

    for _, row in med_df.iterrows():
        med_id = str(row["medicine_id"]).strip()
        if med_id not in existing_med_ids:
            medicine = Medicine(
                id=med_id,
                generic_name=str(row["generic_name"]).strip(),
                brand_names=str(row["brand_names"]).strip(),
                strengths=str(row["strengths"]).strip(),
                dosage_forms=str(row["dosage_forms"]).strip(),
            )
            db.add(medicine)
            db.flush()
            existing_med_ids.add(med_id)

        for ing_name in _split_pipe(row["active_ingredients"]):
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
    for _, row in int_df.iterrows():
        int_id = str(row["interaction_id"]).strip()
        if int_id in existing_int_ids:
            continue
        ing_a = ingredients_by_name.get(str(row["ingredient_a"]).strip().lower())
        ing_b = ingredients_by_name.get(str(row["ingredient_b"]).strip().lower())
        if ing_a is None or ing_b is None:
            continue
        db.add(
            Interaction(
                id=int_id,
                ingredient_a=ing_a.id,
                ingredient_b=ing_b.id,
                severity=str(row["severity"]).strip().lower(),
                description=str(row["description"]).strip(),
                recommendation=str(row["recommendation"]).strip(),
                source=str(row["source"]).strip(),
            )
        )
        existing_int_ids.add(int_id)

    db.commit()
    return {
        "ingredients": db.query(Ingredient).count(),
        "medicines": db.query(Medicine).count(),
        "interactions": db.query(Interaction).count(),
    }
