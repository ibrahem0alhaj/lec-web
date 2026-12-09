FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --chown=node:node server.mjs daily-artwork.mjs site-metrics.mjs ./
COPY --chown=node:node public ./public
COPY --chown=node:node views ./views
RUN install -d -m 0700 -o node -g node /var/lib/lec-web
USER node
CMD ["node", "server.mjs"]
