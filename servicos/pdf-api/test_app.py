import copy
import json
import time
from io import BytesIO
from pathlib import Path
from types import SimpleNamespace
import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives import serialization
from fastapi.testclient import TestClient
from pypdf import PdfReader
from app import criar_app
from autenticacao import Autenticacao
from documento import gerar_pdf
from modelos import Ficha

EXEMPLO = Path(__file__).resolve().parents[2] / 'docs/exemplos/ficha-ficticia.json'


@pytest.fixture
def cenario(tmp_path):
    privada = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    publica = tmp_path / 'public.pem'
    publica.write_bytes(privada.public_key().public_bytes(serialization.Encoding.PEM, serialization.PublicFormat.SubjectPublicKeyInfo))
    config = SimpleNamespace(chave_publica=str(publica), issuer='medicalfield', audience='medicalfield', java_url='http://127.0.0.1:1')
    perfil = {'id': '33333333-3333-4333-8333-333333333333', 'ativo': True, 'administrador': True, 'credencial': 'SOCORRISTA-TESTE'}
    auditoria = SimpleNamespace(registros=[])
    auditoria.registrar = lambda r: auditoria.registros.append(r)
    auditoria.listar = lambda: auditoria.registros.copy()
    auth = Autenticacao(config, lambda token: perfil)
    cliente = TestClient(criar_app(config, auth, auditoria))

    def token(**alteracoes):
        claims = {'sub': perfil['id'], 'credencial': perfil['credencial'], 'iss': 'medicalfield', 'aud': 'medicalfield', 'iat': int(time.time()), 'exp': int(time.time()) + 600}
        claims.update(alteracoes)
        return jwt.encode(claims, privada, algorithm='RS256')
    return SimpleNamespace(cliente=cliente, auth=auth, token=token, perfil=perfil, auditoria=auditoria, dados=json.loads(EXEMPLO.read_text(encoding='utf-8')))


def cabecalho(c):
    return {'Authorization': 'Bearer ' + c.token()}


def test_autenticacao_obrigatoria_e_auditoria(cenario):
    c = cenario
    assert c.cliente.get('/saude').status_code == 401
    log = c.auditoria.registros[-1]
    assert log['statusCode'] == 401 and log['metodo'] == 'GET' and log['rota'] == '/saude'
    assert log['profissionalId'] is None
    assert all(k in log for k in ['dataHora', 'ipCliente', 'duracaoMs'])


@pytest.mark.parametrize('alteracao', [{'exp': 1}, {'aud': 'outro'}, {'iss': 'outro'}, {'sub': 'invalido'}])
def test_token_invalido(cenario, alteracao):
    assert cenario.cliente.get('/saude', headers={'Authorization': 'Bearer ' + cenario.token(**alteracao)}).status_code == 401


def test_assinatura_adulterada(cenario):
    partes = cenario.token().split('.')
    partes[2] = ('B' if partes[2][0] == 'A' else 'A') + partes[2][1:]
    assert cenario.cliente.get('/saude', headers={'Authorization': 'Bearer ' + '.'.join(partes)}).status_code == 401


def test_profissional_desativado(cenario):
    cenario.perfil['ativo'] = False
    assert cenario.cliente.get('/saude', headers=cabecalho(cenario)).status_code == 401


def test_pdf_real_preserva_acentos_dose_e_profissional(cenario):
    resposta = cenario.cliente.post('/documentos/ficha', headers=cabecalho(cenario), json=cenario.dados)
    assert resposta.status_code == 200 and resposta.content.startswith(b'%PDF-')
    assert resposta.headers['cache-control'] == 'no-store'
    conteudo = '\n'.join(p.extract_text() for p in PdfReader(BytesIO(resposta.content)).pages)
    for trecho in ['Pessoa fictícia', 'Não informadas', '0.125000', 'SOCORRISTA-DEMONSTRACAO', 'START', 'VERDE']:
        assert trecho in conteudo
    assert cenario.auditoria.registros[-1]['profissionalId'] == cenario.perfil['id']


def test_mesma_ficha_gera_bytes_identicos_para_reenvio_idempotente(cenario):
    a = cenario.cliente.post('/documentos/ficha', headers=cabecalho(cenario), json=cenario.dados)
    b = cenario.cliente.post('/documentos/ficha', headers=cabecalho(cenario), json=cenario.dados)
    assert a.content == b.content


def test_limite_decimal_nao_e_arredondado(cenario):
    dados = copy.deepcopy(cenario.dados)
    dados['atendimento']['medicamentos'][0]['dose'] = '999999999999.999999'
    resposta = cenario.cliente.post('/documentos/ficha', headers=cabecalho(cenario), json=dados)
    assert resposta.status_code == 200
    assert '999999999999.999999' in '\n'.join(p.extract_text() for p in PdfReader(BytesIO(resposta.content)).pages)


def test_validacao_json_e_limite_corpo(cenario):
    c = cenario
    assert c.cliente.post('/documentos/ficha', headers=cabecalho(c), content='{').status_code == 400
    assert c.cliente.post('/documentos/ficha', headers=cabecalho(c), json={}).status_code == 422
    assert c.cliente.post('/documentos/ficha', headers=cabecalho(c), content=b'x' * (2 * 1024 * 1024 + 1)).status_code == 413


def test_auditoria_apenas_administrador(cenario):
    assert cenario.cliente.get('/auditoria', headers=cabecalho(cenario)).status_code == 200
    cenario.perfil['administrador'] = False
    assert cenario.cliente.get('/auditoria', headers=cabecalho(cenario)).status_code == 403


def test_texto_longo_e_medicamentos_em_varias_paginas(cenario):
    dados = copy.deepcopy(cenario.dados)
    dados['prontuario']['historico'] = ('Histórico fictício com observações. ' * 300) + ' FINAL_HISTORICO'
    dados['atendimento']['medicamentos'] *= 30
    conteudo = gerar_pdf(Ficha.model_validate(dados))
    leitor = PdfReader(BytesIO(conteudo))
    assert len(leitor.pages) > 1
    assert 'FINAL_HISTORICO' in '\n'.join(p.extract_text() for p in leitor.pages)
    pasta = Path(__file__).resolve().parents[2] / '.local'
    pasta.mkdir(exist_ok=True)
    (pasta / 'ficha-multipaginas-teste.pdf').write_bytes(conteudo)
