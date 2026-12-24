FROM node:22-alpine AS builder
WORKDIR /site
COPY . .
RUN node scripts/build.mjs && node scripts/verify.mjs

FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /site/ /usr/share/nginx/html/
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD wget -q -O /dev/null http://127.0.0.1/build-info.json || exit 1
