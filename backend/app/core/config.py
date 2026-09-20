import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "CodeReview AI"
    API_V1_STR: str = "/api"
    # Provide a default for local SQLite testing if Postgres is not set up
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./sql_app.db")
    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "your-super-secret-key-for-development")
    JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    CORS_ORIGINS: list[str] = [os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")]

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
