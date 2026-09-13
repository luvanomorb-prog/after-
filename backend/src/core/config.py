# backend/src/core/config.py
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List, Optional

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", case_sensitive=False, extra="ignore")

    database_url: str = ""
    redis_url: str = "redis://localhost:6379/0"
    api_version: str = "v1"
    debug: bool = True
    environment: str = "development"
    openai_api_key: Optional[str] = None
    anthropic_api_key: Optional[str] = None
    supported_languages: List[str] = ["ar", "en", "fr"]
    secret_key: Optional[str] = None
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    @field_validator("debug", mode="before")
    @classmethod
    def parse_debug(cls, value: object) -> bool:
        if isinstance(value, bool):
            return value
        if isinstance(value, str):
            normalized = value.strip().lower()
            if normalized in {"1", "true", "yes", "on", "development", "dev"}:
                return True
            if normalized in {"0", "false", "no", "off", "release", "production", "prod"}:
                return False
        raise ValueError("DEBUG must be a boolean or a recognized environment label")

settings = Settings()
