from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables or .env."""

    groq_api_key: str = ""
    gemini_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"
    gemini_model: str = "gemini-3.5-flash"
    request_timeout_seconds: float = 15.0
    max_chat_length: int = 200
    max_upload_mb: int = 5
    max_image_dim: int = 1024
    weather_cache_seconds: int = 600
    rate_limit_requests: int = 30
    rate_limit_window_seconds: int = 60
    default_lat: float = 16.5062
    default_lon: float = 80.6480

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings."""
    return Settings()
