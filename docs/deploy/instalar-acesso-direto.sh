#!/usr/bin/env bash
# MedicalField: instalacao na VM; nao altera o banco nem a aplicacao da porta 80.
set -euo pipefail
[[ $(id -u) -eq 0 ]] || { echo 'Execute este instalador com sudo.' >&2; exit 1; }
[[ $(uname -m) == x86_64 ]] || { echo 'Este pacote foi preparado para a VM x86_64.' >&2; exit 1; }
origem=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
aplicacao=/home/univates/medicalfield
ip=177.44.248.45
versao_caddy=2.11.9
checksum_caddy=0e85544340290a16ce4bfb76fe7d65e9de1bf3a6e67f5ccfff30b30d27ea4c73e078077b7bf3e58ae60b6b12e44327705287059c775bca5782e8ee85ea7edd75
[[ -f "$aplicacao/medicalfield.env" && -f "$aplicacao/medicalfield-api.jar" ]] || {
    echo 'A instalacao Java existente nao foi encontrada. Nada foi substituido.' >&2; exit 1;
}
for arquivo in medicalfield-api-novo.jar medicalfield-api-novo.jar.sha256 Caddyfile medicalfield-https.service; do
    [[ -f "$origem/$arquivo" ]] || { echo "Arquivo ausente no pacote: $arquivo" >&2; exit 1; }
done
(cd "$origem" && sha256sum --check medicalfield-api-novo.jar.sha256)
for existente in /etc/medicalfield/Caddyfile /etc/systemd/system/medicalfield-https.service /etc/systemd/system/medicalfield.service.d/acesso-direto.conf; do
    if [[ -f "$existente" ]] && ! grep -q 'MedicalField' "$existente"; then
        echo "Configuracao de outro projeto encontrada em $existente. Instalacao interrompida." >&2; exit 1;
    fi
done
if ss -ltnH 'sport = :443' | grep -q . && ! systemctl is-active --quiet medicalfield-https; then
    echo 'A porta 443 ja esta sendo utilizada por outro servico. Nenhum servico foi interrompido.' >&2; exit 1;
fi

echo 'Obtendo o servidor HTTPS oficial e verificando sua integridade...'
temporario=$(mktemp -d /tmp/medicalfield-https.XXXXXXXX)
curl --fail --location --silent --show-error --proto '=https' --tlsv1.2 \
    "https://github.com/caddyserver/caddy/releases/download/v${versao_caddy}/caddy_${versao_caddy}_linux_amd64.tar.gz" \
    --output "$temporario/caddy.tar.gz"
printf '%s  %s\n' "$checksum_caddy" "$temporario/caddy.tar.gz" | sha512sum --check --status
tar -xzf "$temporario/caddy.tar.gz" -C "$temporario" caddy
"$temporario/caddy" adapt --config "$origem/Caddyfile" --adapter caddyfile >/dev/null
install -d -m 0755 /usr/local/lib/medicalfield /etc/medicalfield
install -m 0755 "$temporario/caddy" /usr/local/lib/medicalfield/caddy.novo
mv /usr/local/lib/medicalfield/caddy.novo /usr/local/lib/medicalfield/caddy
install -m 0644 "$origem/Caddyfile" /etc/medicalfield/Caddyfile
install -m 0644 "$origem/medicalfield-https.service" /etc/systemd/system/medicalfield-https.service

echo 'Atualizando a Java e preservando uma copia da versao anterior...'
backup="$aplicacao/medicalfield-api-backup-$(date +%Y%m%d-%H%M%S).jar"
cp -p "$aplicacao/medicalfield-api.jar" "$backup"
install -o univates -g univates -m 0644 "$origem/medicalfield-api-novo.jar" "$aplicacao/medicalfield-api.jar.novo"
mv "$aplicacao/medicalfield-api.jar.novo" "$aplicacao/medicalfield-api.jar"
systemctl restart medicalfield
pronto=false
for tentativa in $(seq 1 30); do
    if curl --fail --silent --max-time 3 http://127.0.0.1:8080/cliente/reconexao.js >/dev/null; then pronto=true; break; fi
    sleep 2
done
if [[ "$pronto" != true ]]; then
    echo 'A nova Java nao iniciou. Restaurando o JAR anterior.' >&2
    cp -p "$backup" "$aplicacao/medicalfield-api.jar"
    systemctl restart medicalfield
    exit 1
fi

if command -v ufw >/dev/null && ufw status | grep -q '^Status: active'; then
    ufw allow 443/tcp comment 'MedicalField HTTPS'
fi
systemctl daemon-reload
systemctl enable --now medicalfield-https
systemctl restart medicalfield-https
echo 'Aguardando o certificado publico e o acesso HTTPS...'
https_pronto=false
for tentativa in $(seq 1 24); do
    if curl --fail --silent --connect-timeout 3 --max-time 5 "https://$ip/cliente/reconexao.js" >/dev/null; then
        https_pronto=true; break
    fi
    sleep 5
done
if [[ "$https_pronto" != true ]]; then
    echo 'A Java foi atualizada, mas o HTTPS ainda nao pode ser confirmado.' >&2
    echo 'Confira: sudo journalctl -u medicalfield-https -n 40 --no-pager' >&2
    echo 'A porta TCP 443 precisa estar liberada tambem no firewall da Univates.' >&2
    echo 'O acesso anterior por SSH continua disponivel.' >&2
    exit 2
fi

# O proxy envia os cabecalhos; Tomcat usa o IP real nos logs de acesso.
install -d -m 0755 /etc/systemd/system/medicalfield.service.d
cat > /etc/systemd/system/medicalfield.service.d/acesso-direto.conf <<'CONF'
# MedicalField: cabecalhos do proxy HTTPS
[Service]
Environment=SERVER_FORWARD_HEADERS_STRATEGY=native
Environment=SERVER_SERVLET_SESSION_COOKIE_SECURE=true
CONF
systemctl daemon-reload
systemctl restart medicalfield
for tentativa in $(seq 1 30); do
    if curl --fail --silent --max-time 4 "https://$ip/cliente/index.html" >/dev/null; then break; fi
    sleep 2
done
curl --fail --silent --max-time 10 "https://$ip/cliente/index.html" >/dev/null
status=$(curl --silent --output /dev/null --write-out '%{http_code}' --max-time 10 "https://$ip/pessoa")
[[ "$status" == 401 ]] || { echo "Verifique a autenticacao: resposta HTTP $status." >&2; exit 1; }
echo 'Instalacao concluida. As rotas clinicas continuam autenticadas.'
echo "Aplicativo: https://$ip/cliente/index.html"
echo "Portal: https://$ip/login"
echo "Copia anterior: $backup"
echo 'O acesso diario e a sincronizacao deixam de depender do terminal SSH.'
