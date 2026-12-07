#!/bin/sh
# Builds the basic-auth file from env vars at container start.
# Fails closed: refuses to start if no passcode is set.
set -eu

if [ -z "${SITE_PASSCODE:-}" ]; then
  echo "SITE_PASSCODE is not set; refusing to serve the site without a passcode." >&2
  exit 1
fi

user="${SITE_USER:-guest}"
printf '%s:%s\n' "$user" "$(openssl passwd -apr1 "$SITE_PASSCODE")" > /etc/nginx/.htpasswd
chmod 644 /etc/nginx/.htpasswd
