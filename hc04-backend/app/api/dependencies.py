from collections.abc import Generator

from sqlalchemy.orm import Session

from app.database.database import get_db


def db_session() -> Generator[Session, None, None]:
    """Dependency alias for injecting SQLAlchemy database sessions."""
    yield from get_db()
