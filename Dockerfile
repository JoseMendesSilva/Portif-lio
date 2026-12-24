FROM node:22-alpine AS builder
WORKDIR /site
COPY . .
RUN node scripts/build.mjs && node scripts/verify.mjs

FROM nginx:1.27-alpine
RUN apk add --no-cache python3 supervisor && mkdir -p /data /run/supervisor
COPY deploy/nginx.integrated.conf /etc/nginx/conf.d/default.conf
COPY deploy/supervisord.conf /etc/supervisord.conf
COPY deploy/start.sh /usr/local/bin/start-portfolio
COPY analytics/server.py /opt/portfolio/analytics/server.py
COPY --from=builder /site/ /usr/share/nginx/html/
RUN chmod +x /usr/local/bin/start-portfolio
ENV ANALYTICS_DB=/data/analytics.sqlite3 ANALYTICS_PORT=8080 SITE_ORIGIN=https://josemendes.dev.br
EXPOSE 80
VOLUME /data
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s CMD python3 -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8080/health',timeout=2); urllib.request.urlopen('http://127.0.0.1/build-info.json',timeout=2)"
CMD ["/usr/local/bin/start-portfolio"]
