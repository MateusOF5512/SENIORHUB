from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    """Configuração do MVP. Não lê o .env do projeto, para não puxar segredos de outro sistema."""

    model_config = SettingsConfigDict(extra="ignore")

    project_name: str = "SeniorHub API"
    api_v1_prefix: str = "/api/v1"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    data_file: str = "basededados.json"
    supabase_url: str | None = None
    supabase_anon_key: str | None = None

    @property
    def data_path(self) -> Path:
        path = Path(self.data_file)
        if not path.is_absolute():
            path = ROOT / path
        return path

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
