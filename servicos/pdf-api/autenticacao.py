"""Confere o token assinado pela Java e o estado atual do profissional."""
import json
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
from uuid import UUID
import jwt
from fastapi import HTTPException


class Autenticacao:
    def __init__(self, config, consultar=None):
        self.config = config
        self.chave = Path(config.chave_publica).read_text(encoding="utf-8")
        self.consultar = consultar or self.consultar_java

    def consultar_java(self, token):
        pedido = Request(self.config.java_url + "/auth/me", headers={"Authorization": "Bearer " + token})
        try:
            with urlopen(pedido, timeout=3) as resposta:
                return json.loads(resposta.read(65536))
        except HTTPError as erro:
            if erro.code in (401, 403):
                raise HTTPException(401, "Acesso inválido ou profissional desativado") from erro
            raise HTTPException(503, "Serviço de autenticação indisponível") from erro
        except (URLError, TimeoutError, ValueError) as erro:
            raise HTTPException(503, "Serviço de autenticação indisponível") from erro

    def autenticar(self, authorization):
        if not authorization or not authorization.startswith("Bearer "):
            raise HTTPException(401, "Informe o Bearer Token obtido na API Java")
        token = authorization[7:]
        try:
            claims = jwt.decode(token, self.chave, algorithms=["RS256"], issuer=self.config.issuer,
                                audience=self.config.audience, options={"require": ["exp", "iat", "iss", "aud", "sub", "credencial"]})
            UUID(claims["sub"])
            if not isinstance(claims["credencial"], str) or not claims["credencial"].strip():
                raise ValueError("Credencial ausente")
        except (jwt.InvalidTokenError, ValueError, TypeError) as erro:
            raise HTTPException(401, "Token inválido ou expirado") from erro
        profissional = self.consultar(token)
        if profissional.get("id") != claims["sub"] or not profissional.get("ativo", False):
            raise HTTPException(401, "Profissional não autorizado")
        return profissional
