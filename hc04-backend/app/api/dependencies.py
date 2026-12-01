import threading
from collections.abc import Generator

from sqlalchemy.orm import Session

from app.database.database import Base, SessionLocal, engine, get_db
from app.database.seed import seed_database

_init_lock = threading.Lock()
_initialized = False


def _ensure_database_seeded() -> None:
    """Guarantee tables and CSV reference data exist in serverless environments."""
    global _initialized
    if _initialized:
        return
    with _init_lock:
        if _initialized:
            return
        Base.metadata.create_all(bind=engine)
        with SessionLocal() as seed_session:
            seed_database(seed_session)
        _initialized = True


def db_session() -> Generator[Session, None, None]:
    """Dependency alias for injecting SQLAlchemy database sessions."""
    _ensure_database_seeded()
    yield from get_db()
