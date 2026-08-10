from collections.abc import Generator
from sqlmodel import Session, SQLModel, create_engine
from pydantic import PostgresDsn
from app.config import settings


DATABASE_URL = settings.database_url  # Use the validated database URL from settings

engine = create_engine(str(settings.database_url), echo=True)

def init_db() -> None:
    """Creates all database tables defined by SQLModel classes."""
    SQLModel.metadata.create_all(engine)

def get_session() -> Generator[Session, None, None]:
    """Dependency provider for database sessions in FastAPI routes."""
    with Session(engine) as session:
        yield session