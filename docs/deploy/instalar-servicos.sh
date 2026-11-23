#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
BASE=/home/univates/medicalfield
PACOTE="$(cd -- "$(dirname -- "$0")/../.." && pwd)"
STAMP="$(date -u +%Y%m%d-%H%M%S)"
RELEASE="/opt/medicalfield/releases/$STAMP"
BACKUP="$BASE/backup-integracao-$STAMP"
mkdir -p -- "$BACKUP"
cp -p -- "$BASE/medicalfield-api.jar" "$BACKUP/medicalfield-api.jar"
sudo cp -p -- /etc/medicalfield/Caddyfile "$BACKUP/Caddyfile"
sudo install -d -m 700 -o postgres -g postgres /var/backups/medicalfield
sudo -u postgres pg_dump -Fc -f "/var/backups/medicalfield/antes-integracao-$STAMP.dump" medicalfield
sudo install -d -m 755 /opt/medicalfield /opt/medicalfield/releases "$RELEASE" /etc/medicalfield
if ! python3 -c 'import ensurepip' >/dev/null 2>&1; then
  sudo apt-get update
  sudo env DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=l apt-get install -y python3-venv
fi
sudo cp -a -- "$PACOTE/servicos" "$RELEASE/servicos"
sudo chmod -R a+rX "$RELEASE"

if [ ! -x /opt/medicalfield/node-v24.22.3/bin/node ]; then
  NODE_TAR="$BASE/node-v24.22.3-linux-x64.tar.xz"
  curl --fail --silent --show-error --location --proto '=https' --tlsv1.2 \
    https://nodejs.org/dist/v24.22.3/node-v24.22.3-linux-x64.tar.xz -o "$NODE_TAR"
  printf '%s  %s\n' 4f2b175a6d53a5c617a80dba2676238a0688cef28c6da4eba35c7d844e66fcfb "$NODE_TAR" | sha256sum -c -
  sudo tar -xJf "$NODE_TAR" -C /opt/medicalfield
  sudo mv -- /opt/medicalfield/node-v24.22.3-linux-x64 /opt/medicalfield/node-v24.22.3
fi
NODE=/opt/medicalfield/node-v24.22.3/bin/node
NPM=/opt/medicalfield/node-v24.22.3/lib/node_modules/npm/bin/npm-cli.js
sudo python3 -m venv "$RELEASE/servicos/pdf-api/.venv"
sudo "$RELEASE/servicos/pdf-api/.venv/bin/python" -m pip install --disable-pip-version-check -r "$RELEASE/servicos/pdf-api/requirements.txt" >"$BACKUP/pip.log" 2>&1
sudo "$NODE" "$NPM" ci --omit=dev --ignore-scripts --prefix "$RELEASE/servicos/email-api" >"$BACKUP/npm.log" 2>&1
sudo chmod -R a+rX "$RELEASE"
sudo install -m 644 /home/univates/.medicalfield/keys/public.pem /etc/medicalfield/public.pem
sudo python3 "$PACOTE/docs/deploy/configurar-servicos.py" "$BASE/medicalfield.env" "$BASE/smtp-instalacao.env"
sudo -u postgres psql -v ON_ERROR_STOP=1 -d medicalfield -c 'SET ROLE medicalfield_user;' -f - < "$PACOTE/docs/deploy/002-servicos.sql"

sudo /usr/local/lib/medicalfield/caddy validate --config "$PACOTE/docs/deploy/Caddyfile" --adapter caddyfile
sudo ln -sfn -- "$RELEASE/servicos" /opt/medicalfield/servicos
sudo install -m 644 "$PACOTE/docs/deploy/medicalfield-pdf.service" /etc/systemd/system/medicalfield-pdf.service
sudo install -m 644 "$PACOTE/docs/deploy/medicalfield-email.service" /etc/systemd/system/medicalfield-email.service
sudo systemctl daemon-reload
sudo systemctl enable --now medicalfield-pdf medicalfield-email
sudo systemctl restart medicalfield-pdf medicalfield-email

cp -p -- "$PACOTE/medicalfield-api.jar" "$BASE/medicalfield-api-instalacao.jar"
mv -- "$BASE/medicalfield-api-instalacao.jar" "$BASE/medicalfield-api.jar"
sudo systemctl restart medicalfield
for tentativa in $(seq 1 30); do
  if curl --silent --fail http://127.0.0.1:8080/cliente/index.html >/dev/null; then break; fi
  sleep 1
done
for porta in 8001 3001; do
  codigo="$(curl --silent --output /dev/null --write-out '%{http_code}' "http://127.0.0.1:$porta/saude")"
  [ "$codigo" = 401 ] || { printf 'Falha ao validar serviço na porta %s: HTTP %s\n' "$porta" "$codigo"; exit 1; }
done
sudo install -m 644 "$PACOTE/docs/deploy/Caddyfile" /etc/medicalfield/Caddyfile
sudo systemctl restart medicalfield-https
chmod 600 "$BASE/smtp-instalacao.env"
rm -- "$BASE/smtp-instalacao.env"
systemctl is-active medicalfield medicalfield-pdf medicalfield-email medicalfield-https
printf 'INSTALACAO_CONCLUIDA backup=%s release=%s\n' "$BACKUP" "$RELEASE"
