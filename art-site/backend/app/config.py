from pydantic import PostgresDsn
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    # Pydantic automatically maps DATABASE_URL from your .env to database_url
    database_url: PostgresDsn
    jwt_secret: str
    admin_password_hash: str = ""
    cloudinary_cloud_name: str
    cloudinary_api_key: str
    cloudinary_api_secret: str

    # Instruct Pydantic to read from the '.env' file
    model_config = SettingsConfigDict(
        env_file=".env", 
        env_file_encoding="utf-8",
        extra="ignore"  # Ignores other variables in the .env file
    )

# Instantiate the settings (it loads and validates immediately)
settings = Settings()