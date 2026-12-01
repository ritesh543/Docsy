from dataclasses import dataclass
import os
from pathlib import Path

SERVER = Path(__file__).resolve().parents[1]


@dataclass(frozen=True)
class Settings:
    database: Path = Path("data/docsy.sqlite3")
    client_origins: tuple[str, ...] = ("https://docsy.local", "http://localhost:8742", "http://127.0.0.1:8742")
    response_key: str = ""
    xasri_endpoint: str = ""
    xasri_key: str = ""
    xasri_model: str = ""

    @classmethod
    def environment(cls) -> "Settings":
        defaults = cls()
        origins = ",".join(defaults.client_origins)
        return cls(
            database=Path(os.getenv("DOCSY_DATABASE", str(defaults.database))),
            client_origins=tuple(value.strip() for value in os.getenv("DOCSY_CLIENT_ORIGINS", origins).split(",") if value.strip()),
            response_key=os.getenv("DOCSY_RESPONSE_KEY", ""),
            xasri_endpoint=os.getenv("XASRI_AI_ENDPOINT", ""),
            xasri_key=os.getenv("XASRI_AI_API_KEY", ""),
            xasri_model=os.getenv("XASRI_AI_MODEL", ""),
        )
