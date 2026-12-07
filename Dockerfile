# Static preview of the Bewild site, served by nginx behind a passcode.
# Coolify: build pack "Dockerfile", port 80, health check path /healthz,
# and set SITE_PASSCODE (and optionally SITE_USER) as environment variables.
FROM nginx:1.27-alpine

RUN apk add --no-cache openssl

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/10-passcode.sh /docker-entrypoint.d/10-passcode.sh
RUN chmod +x /docker-entrypoint.d/10-passcode.sh

COPY *.html /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/

EXPOSE 80
