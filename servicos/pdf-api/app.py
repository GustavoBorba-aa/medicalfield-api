"""API autônoma de documentos, executada com Uvicorn na porta 8001."""
import json
import logging
from datetime import datetime, timezone
from decimal import Decimal
from time import perf_counter
from fastapi import FastAPI, HTTPException, Request
from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse, Response
from pydantic import ValidationError
from starlette.concurrency import run_in_threadpool
from autenticacao import Autenticacao
from auditoria import Auditoria
from configuracao import Configuracao
from documento import gerar_pdf
from modelos import Ficha


def criar_app(config=None, autenticacao=None, auditoria=None):
    config = config or Configuracao.do_ambiente()
    autenticacao = autenticacao or Autenticacao(config)
    auditoria = auditoria or Auditoria(config)
    api = FastAPI(title="MedicalField PDF", docs_url=None, redoc_url=None, openapi_url=None)

    @api.middleware("http")
    async def acesso(request, call_next):
        inicio = perf_counter()
        registro = {"dataHora": datetime.now(timezone.utc).isoformat(), "ipCliente": request.client.host if request.client else "desconhecido",
                    "profissionalId": None, "metodo": request.method, "rota": request.url.path[:512], "statusCode": 500, "duracaoMs": 0}
        try:
            request.state.profissional = await run_in_threadpool(autenticacao.autenticar, request.headers.get("authorization"))
            registro["profissionalId"] = request.state.profissional["id"]
            resposta = await call_next(request)
        except HTTPException as erro:
            resposta = JSONResponse({"erro": erro.detail}, status_code=erro.status_code)
        except Exception:
            logging.getLogger("medicalfield.pdf").exception("Falha interna na API PDF")
            resposta = JSONResponse({"erro": "Não foi possível gerar o documento"}, status_code=500)
        resposta.headers["Cache-Control"] = "no-store"
        resposta.headers["X-Content-Type-Options"] = "nosniff"
        registro["statusCode"] = resposta.status_code
        registro["duracaoMs"] = round((perf_counter() - inicio) * 1000)
        await run_in_threadpool(auditoria.registrar, registro)
        return resposta

    @api.exception_handler(HTTPException)
    async def erro_http(request, erro):
        return JSONResponse({"erro": erro.detail}, status_code=erro.status_code)

    @api.get("/saude")
    def saude():
        return {"servico": "pdf-api", "linguagem": "Python", "status": "ok"}

    @api.get("/auditoria")
    def listar_auditoria(request: Request):
        if not request.state.profissional.get("administrador"):
            raise HTTPException(403, "Consulta de auditoria permitida somente ao administrador")
        return auditoria.listar()

    @api.post("/documentos/ficha")
    async def ficha(request: Request):
        tamanho = 0
        partes = []
        async for parte in request.stream():
            tamanho += len(parte)
            if tamanho > 2 * 1024 * 1024:
                raise HTTPException(413, "A ficha excedeu o limite de 2 MB")
            partes.append(parte)
        try:
            # Decimal preserva a dose enviada pela Java, inclusive no limite de precisão.
            dados = json.loads(b"".join(partes), parse_float=Decimal)
            modelo = Ficha.model_validate(dados)
        except (json.JSONDecodeError, UnicodeDecodeError):
            raise HTTPException(400, "Envie um objeto JSON válido")
        except ValidationError as erro:
            campos = [{"campo": ".".join(map(str, e["loc"])), "erro": e["msg"]} for e in erro.errors()]
            return JSONResponse({"erro": "Ficha inválida", "campos": jsonable_encoder(campos)}, status_code=422)
        pdf = await run_in_threadpool(gerar_pdf, modelo)
        return Response(pdf, media_type="application/pdf", headers={"Content-Disposition": f'attachment; filename="atendimento-{modelo.atendimento.id}.pdf"'})

    return api


def factory():
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    return criar_app()
