"""Configuração por ambiente; senhas e chaves privadas ficam fora do projeto."""
import os
from dataclasses import dataclass
from urllib.parse import urlparse


@dataclass(frozen=True)
class Configuracao:
    chave_publica: str
    java_url: str
    issuer: str
    audience: str
    banco: dict

    @classmethod
    def do_ambiente(cls):
        url = urlparse(os.getenv("DB_URL", "jdbc:postgresql://127.0.0.1:5432/medicalfield").removeprefix("jdbc:"))
        return cls(
            chave_publica=os.environ["JWT_PUBLIC_KEY_FILE"],
            java_url=os.getenv("JAVA_API_URL", "http://127.0.0.1:8080").rstrip("/"),
            issuer=os.getenv("JWT_ISSUER", "medicalfield"),
            audience=os.getenv("JWT_AUDIENCE", "medicalfield"),
            banco={"host": url.hostname, "port": url.port or 5432, "dbname": url.path.lstrip("/"),
                   "user": os.getenv("DB_USERNAME", "medicalfield_user"), "password": os.environ["DB_PASSWORD"], "connect_timeout": 3},
        )
