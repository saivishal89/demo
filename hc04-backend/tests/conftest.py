from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.api.dependencies import db_session
from app.database.database import Base
from app.database.seed import seed_database
from app.main import app


@pytest.fixture()
def db(tmp_path: Path) -> Generator[Session, None, None]:
    """Provide an isolated seeded SQLite session per test."""
    db_file = tmp_path / "test_hc04.db"
    test_engine = create_engine(
        f"sqlite:///{db_file.as_posix()}",
        connect_args={"check_same_thread": False},
        future=True,
    )
    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=test_engine,
        future=True,
    )
    Base.metadata.create_all(bind=test_engine)

    session = TestingSessionLocal()
    try:
        seed_database(session)
        yield session
    finally:
        session.close()
        test_engine.dispose()


@pytest.fixture()
def client(db: Session) -> Generator[TestClient, None, None]:
    """Provide a FastAPI TestClient wired to the isolated test DB."""

    def _override_db() -> Generator[Session, None, None]:
        yield db

    app.dependency_overrides[db_session] = _override_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
