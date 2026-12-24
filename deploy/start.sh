#!/bin/sh
set -eu
password="${ANALYTICS_PASSWORD:-}"
if [ "${#password}" -lt 16 ]; then
  echo "ERRO: configure ANALYTICS_PASSWORD (minimo 16 caracteres) nas variaveis do Dokploy." >&2
  exit 1
fi
exec /usr/bin/supervisord -c /etc/supervisord.conf
