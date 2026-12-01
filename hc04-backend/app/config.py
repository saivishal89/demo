import os
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent


def _default_database_url() -> str:
    if os.getenv("VERCEL"):
        return "sqlite:////tmp/hc04_medguard.db"
    return f"sqlite:///{(BASE_DIR.parent / 'hc04_medguard.db').as_posix()}"


class Settings(BaseSettings):
    """Application settings loaded from environment variables or .env file."""

    app_name: str = "HC-04 MedGuard AI Backend"
    app_version: str = "1.0.0"
    environment: str = "development"
    api_v1_prefix: str = "/api/v1"

    database_url: str = _default_database_url()
    allowed_origins: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173"

    match_confidence_threshold: float = 0.78
    max_medications_per_check: int = 30
    max_upload_file_bytes: int = 5 * 1024 * 1024  # 5 MB

    llm_provider: str = "none"
    llm_api_key: str = ""
    llm_model: str = "gemini-2.5-flash"
    ocr_enabled: bool = True

    data_dir: Path = BASE_DIR / "data"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> List[str]:
        """Parse comma-separated CORS origins into a clean list."""
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]


settings = Settings()
