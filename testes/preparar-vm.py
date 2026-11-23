"""Prepara dados fictícios e acesso temporário para validar o roteiro da VM.

Executar na VM com o Python do serviço PDF. Não imprime senhas ou tokens.
"""
import json
import os
import secrets
import shlex
import sys
import time
import urllib.request
import urllib.parse
import http.cookiejar
from html.parser import HTMLParser
from pathlib import Path
from uuid import UUID
import psycopg

BASE = Path('/home/univates/medicalfield')
URL = 'https://177.44.248.45'


def ambiente(caminho=None):
    dados = {}
    for linha in Path(caminho or BASE / 'medicalfield.env').read_text().splitlines():
        if '=' in linha and not linha.lstrip().startswith('#'):
            nome, valor = linha.split('=', 1)
            dados[nome.strip()] = ' '.join(shlex.split(valor, comments=False))
    return dados


def api(rota, dados=None, token=None):
    headers = {'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    corpo = json.dumps(dados).encode() if dados is not None else None
    pedido = urllib.request.Request(URL + rota, data=corpo, headers=headers)
    with urllib.request.urlopen(pedido, timeout=30) as resposta:
        return json.load(resposta)


class Inputs(HTMLParser):
    def __init__(self):
        super().__init__(); self.valores = {}
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'input' and a.get('name'):
            self.valores[a['name']] = a.get('value', '')


def preparar():
    env = ambiente()
    privado = BASE / 'validacao-admin.env'
    acesso = ambiente(privado) if privado.exists() else {}
    credencial = acesso.get('CREDENCIAL') or env.get('BOOTSTRAP_CREDENCIAL', '')
    senha = acesso.get('SENHA') or env.get('BOOTSTRAP_SENHA', '')
    if not credencial or not senha:
        raise RuntimeError('Acesso administrativo ausente no arquivo privado da VM')
    admin = api('/auth/login', {'credencial': credencial, 'senha': senha})
    jar = http.cookiejar.CookieJar()
    navegador = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
    with navegador.open(URL + '/login', timeout=20) as resposta:
        inputs = Inputs(); inputs.feed(resposta.read().decode())
    corpo = urllib.parse.urlencode({'username': credencial, 'password': senha, '_csrf': inputs.valores['_csrf']}).encode()
    with navegador.open(urllib.request.Request(URL + '/login', data=corpo), timeout=20) as resposta:
        if 'Painel de atendimentos' not in resposta.read().decode():
            raise RuntimeError('Não foi possível autenticar o portal administrativo')
    sufixo = time.strftime('%Y%m%d%H%M%S', time.gmtime())
    cliente = {'nome': 'Profissional fictício do roteiro', 'tipoCredencial': 'SOCORRISTA',
               'credencial': 'SOCORRISTA-ROTEIRO-' + sufixo, 'senha': secrets.token_urlsafe(24), 'administrador': False}
    perfil = api('/profissional', cliente, admin['token'])
    saida = {'baseUrl': URL, 'tag': sufixo, 'adminToken': admin['token'], 'adminId': admin['profissional']['id'],
             'adminCookies': [{'name': c.name, 'value': c.value, 'domain': '177.44.248.45', 'path': c.path,
                               'secure': True, 'httpOnly': c.name == 'JSESSIONID', 'sameSite': 'Lax'} for c in jar],
             'cliente': {'credencial': cliente['credencial'], 'senha': cliente['senha'], 'id': perfil['id']}}
    arquivo = BASE / 'validacao-acesso.json'
    arquivo.write_text(json.dumps(saida), encoding='utf-8'); os.chmod(arquivo, 0o600)
    print('ACESSO_TEMPORARIO_PREPARADO tag=' + sufixo)


def inserir_medicamento(id_texto, sufixo):
    ident = str(UUID(id_texto))
    env = ambiente(); url = urllib.parse.urlparse(env['DB_URL'].removeprefix('jdbc:'))
    with psycopg.connect(host=url.hostname, port=url.port or 5432, dbname=url.path.lstrip('/'),
                         user=env['DB_USERNAME'], password=env['DB_PASSWORD']) as conexao:
        conexao.execute('INSERT INTO medicamento(id,nome,apresentacao,unidade,ativo) VALUES(%s,%s,%s,%s,true)',
                        (ident, 'Medicamento fictício do roteiro ' + sufixo, 'Demonstração acadêmica', 'unidade'))
    print('MEDICAMENTO_INSERIDO_DIRETAMENTE_NO_BANCO id=' + ident)


def encerrar(id_texto):
    ident = str(UUID(id_texto))
    env = ambiente(); url = urllib.parse.urlparse(env['DB_URL'].removeprefix('jdbc:'))
    with psycopg.connect(host=url.hostname, port=url.port or 5432, dbname=url.path.lstrip('/'),
                         user=env['DB_USERNAME'], password=env['DB_PASSWORD']) as conexao:
        conexao.execute("UPDATE profissional SET ativo=false WHERE id=%s AND credencial LIKE 'SOCORRISTA-ROTEIRO-%%'", (ident,))
    arquivo = BASE / 'validacao-acesso.json'
    if arquivo.exists(): arquivo.unlink()
    print('CONTA_TEMPORARIA_DESATIVADA; registros fictícios e auditoria preservados.')


if __name__ == '__main__':
    try:
        if len(sys.argv) > 1 and sys.argv[1] == 'medicamento': inserir_medicamento(sys.argv[2], sys.argv[3])
        elif len(sys.argv) > 1 and sys.argv[1] == 'encerrar': encerrar(sys.argv[2])
        else: preparar()
    except Exception as erro:
        print('VALIDACAO_NAO_CONCLUIDA: ' + type(erro).__name__)
        sys.exit(1)
