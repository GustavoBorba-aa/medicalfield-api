"""Executado pelo instalador na VM. Não imprime valores dos arquivos privados."""
import json
import os
import shlex
import sys
from pathlib import Path


def ler(caminho):
    valores = {}
    for linha in Path(caminho).read_text(encoding='utf-8-sig').splitlines():
        linha = linha.strip()
        if not linha or linha.startswith('#') or '=' not in linha:
            continue
        nome, valor = linha.split('=', 1)
        partes = shlex.split(valor, comments=False)
        valores[nome.strip()] = ' '.join(partes)
    return valores


def escrever(caminho, dados):
    texto = '\n'.join(k + '=' + json.dumps(str(v), ensure_ascii=False) for k, v in dados.items()) + '\n'
    Path(caminho).write_text(texto, encoding='utf-8')
    os.chmod(caminho, 0o600)


if __name__ == '__main__':
    java = ler(sys.argv[1])
    smtp = ler(sys.argv[2])
    comuns = {k: java[k] for k in ['DB_URL', 'DB_USERNAME', 'DB_PASSWORD']}
    comuns.update(JWT_PUBLIC_KEY_FILE='/etc/medicalfield/public.pem', JAVA_API_URL='http://127.0.0.1:8080', JWT_ISSUER='medicalfield', JWT_AUDIENCE='medicalfield')
    escrever('/etc/medicalfield/pdf.env', comuns)
    email = {**comuns, **{k: smtp[k] for k in ['SMTP_HOST', 'SMTP_PORT', 'SMTP_SECURE', 'SMTP_USER', 'SMTP_PASSWORD', 'SMTP_FROM']}, 'PORT': '3001'}
    email['SMTP_PASSWORD'] = email['SMTP_PASSWORD'].replace(' ', '')
    if len(email['SMTP_PASSWORD']) != 16:
        raise SystemExit('Confira a senha de aplicativo no arquivo SMTP privado')
    escrever('/etc/medicalfield/email.env', email)
    print('Configurações privadas dos serviços preparadas.')
