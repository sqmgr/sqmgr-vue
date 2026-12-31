FROM node:22 AS build
WORKDIR /app
COPY package*.json /app/
RUN npm install
COPY . /app/
ARG api_url
ARG version
RUN if [ -n "$api_url" ]; then export VITE_API_URL=$api_url; fi; \
    APP_VERSION=$version npm run build

FROM node:22 AS prerender
RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium && rm -rf /var/lib/apt/lists/*
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
WORKDIR /app
COPY --from=build /app /app
RUN npm run prerender && npm run check:html

FROM nginx:latest
COPY --from=prerender /app/dist /app
COPY nginx.conf /etc/nginx/nginx.conf
COPY nginx-api.conf.template /etc/nginx/templates/api.conf.template
ENV NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
# Kubernetes replaces these with the address of the sqmgr-api service. Outside of
# a cluster nothing answers here, and nginx uses the public API instead.
ENV SQMGR_API_SERVICE_HOST=127.0.0.1 SQMGR_API_SERVICE_PORT=8000
