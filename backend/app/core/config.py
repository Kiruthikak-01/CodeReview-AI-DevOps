import os
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "CodeReview AI"
    API_V1_STR: str = "/api"
    # Accept DATABASE_URL from env; fall back to SQLite for local/CI testing
    DATABASE_URL: str = Field(
        default="sqlite:///./sql_app.db",
        validation_alias="DATABASE_URL",
    )
    # Accept both JWT_SECRET_KEY and JWT_SECRET (CI sets JWT_SECRET)
    JWT_SECRET_KEY: str = Field(
        default="your-super-secret-key-for-development",
        alias="JWT_SECRET_KEY",
    )
    JWT_SECRET: str = Field(
        default="your-super-secret-key-for-development",
        alias="JWT_SECRET",
    )
    JWT_ALGORITHM: str = Field(default="HS256", alias="JWT_ALGORITHM")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=60, alias="ACCESS_TOKEN_EXPIRE_MINUTES")
    FRONTEND_ORIGIN: str = Field(default="http://localhost:3000", alias="FRONTEND_ORIGIN")

    @property
    def CORS_ORIGINS(self) -> list[str]:
        origins = {self.FRONTEND_ORIGIN, "http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173", "http://127.0.0.1:5173"}
        return list(origins)

    @property
    def effective_jwt_secret(self) -> str:
        """Return whichever JWT secret env var is set."""
        # Prefer JWT_SECRET_KEY; fall back to JWT_SECRET
        key = os.getenv("JWT_SECRET_KEY") or os.getenv("JWT_SECRET")
        if key:
            return key
        return self.JWT_SECRET_KEY or self.JWT_SECRET

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",          # ignore unexpected env vars
        case_sensitive=True,
        populate_by_name=True,
    )


settings = Settings()

if __name__ == "__main__":
    print("=" * 60)
    print(" CodeReview AI — Backend Configuration Verification")
    print("=" * 60)
    print(f"  Project Name:     {settings.PROJECT_NAME}")
    print(f"  API Prefix:       {settings.API_V1_STR}")
    print(f"  Database Target:  {settings.DATABASE_URL}")
    print(f"  JWT Algorithm:    {settings.JWT_ALGORITHM}")
    print(f"  Token Expiration: {settings.ACCESS_TOKEN_EXPIRE_MINUTES} minutes")
    print(f"  CORS Allowed:     {settings.CORS_ORIGINS}")
    print(f"  JWT Secret Key:   {settings.effective_jwt_secret[:4]}*** (valid)")
    print("=" * 60)
    print("[SUCCESS] All environment variables and settings loaded cleanly.")
