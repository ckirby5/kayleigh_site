from collections.abc import Generator
from sqlmodel import Session, SQLModel, create_engine
from pydantic import PostgresDsn
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    # Pydantic automatically maps DATABASE_URL from your .env to database_url
    database_url: PostgresDsn

    # Instruct Pydantic to read from the '.env' file
    model_config = SettingsConfigDict(
        env_file=".env", 
        env_file_encoding="utf-8",
        extra="ignore"  # Ignores other variables in the .env file
    )

# Instantiate the settings (it loads and validates immediately)
settings = Settings()

DATABASE_URL = settings.database_url  # Use the validated database URL from settings

engine = create_engine(str(settings.database_url), echo=True)

def init_db() -> None:
    """Creates all database tables defined by SQLModel classes."""
    SQLModel.metadata.create_all(engine)

def get_session() -> Generator[Session, None, None]:
    """Dependency provider for database sessions in FastAPI routes."""
    with Session(engine) as session:
        yield session