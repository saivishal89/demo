from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.database import Base


class Medicine(Base):
    """Reference medicine entry with generic name, brand aliases, strengths, and dosage forms."""

    __tablename__ = "medicines"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    generic_name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    brand_names: Mapped[str] = mapped_column(Text, nullable=False, default="")
    strengths: Mapped[str] = mapped_column(Text, nullable=False, default="")
    dosage_forms: Mapped[str] = mapped_column(Text, nullable=False, default="")

    ingredient_links: Mapped[list["MedicineIngredient"]] = relationship(
        back_populates="medicine",
        cascade="all, delete-orphan",
    )


class Ingredient(Base):
    """Canonical active ingredient entity."""

    __tablename__ = "ingredients"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    display_name: Mapped[str] = mapped_column(String(200), nullable=False)
    drug_class: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    notes: Mapped[str] = mapped_column(Text, nullable=False, default="")

    medicine_links: Mapped[list["MedicineIngredient"]] = relationship(
        back_populates="ingredient",
        cascade="all, delete-orphan",
    )


class MedicineIngredient(Base):
    """Association table linking medicines to their active ingredients."""

    __tablename__ = "medicine_ingredients"

    medicine_id: Mapped[str] = mapped_column(
        String(32),
        ForeignKey("medicines.id", ondelete="CASCADE"),
        primary_key=True,
    )
    ingredient_id: Mapped[str] = mapped_column(
        String(32),
        ForeignKey("ingredients.id", ondelete="CASCADE"),
        primary_key=True,
    )

    medicine: Mapped["Medicine"] = relationship(back_populates="ingredient_links")
    ingredient: Mapped["Ingredient"] = relationship(back_populates="medicine_links")


class Interaction(Base):
    """Reference drug-drug interaction rule keyed by canonical ingredient IDs."""

    __tablename__ = "interactions"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    ingredient_a: Mapped[str] = mapped_column(
        String(32),
        ForeignKey("ingredients.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    ingredient_b: Mapped[str] = mapped_column(
        String(32),
        ForeignKey("ingredients.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    severity: Mapped[str] = mapped_column(String(32), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    recommendation: Mapped[str] = mapped_column(Text, nullable=False)
    source: Mapped[str] = mapped_column(String(200), nullable=False)


class Analysis(Base):
    """Persisted medication safety analysis record."""

    __tablename__ = "analyses"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="completed")
    patient_context_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    result_json: Mapped[str] = mapped_column(Text, nullable=False)

    medicines: Mapped[list["AnalysisMedicine"]] = relationship(
        back_populates="analysis",
        cascade="all, delete-orphan",
    )
    alerts: Mapped[list["SafetyAlert"]] = relationship(
        back_populates="analysis",
        cascade="all, delete-orphan",
    )


class AnalysisMedicine(Base):
    """Individual medicine entry evaluated within an analysis."""

    __tablename__ = "analysis_medicines"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    analysis_id: Mapped[str] = mapped_column(
        String(64),
        ForeignKey("analyses.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    input_name: Mapped[str] = mapped_column(String(200), nullable=False)
    normalized_name: Mapped[str | None] = mapped_column(String(200), nullable=True)
    generic_name: Mapped[str | None] = mapped_column(String(200), nullable=True)
    match_status: Mapped[str] = mapped_column(String(32), nullable=False)
    confidence: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    active_ingredients_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")

    analysis: Mapped["Analysis"] = relationship(back_populates="medicines")


class SafetyAlert(Base):
    """Alert generated for an analysis (drug interaction or duplicate ingredient)."""

    __tablename__ = "safety_alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    analysis_id: Mapped[str] = mapped_column(
        String(64),
        ForeignKey("analyses.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    alert_id: Mapped[str] = mapped_column(String(32), nullable=False)
    alert_type: Mapped[str] = mapped_column(String(64), nullable=False)
    severity: Mapped[str] = mapped_column(String(32), nullable=False)
    medications_involved_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    recommendation: Mapped[str] = mapped_column(Text, nullable=False)
    source_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")

    analysis: Mapped["Analysis"] = relationship(back_populates="alerts")
