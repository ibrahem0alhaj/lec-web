FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node server.mjs ./
COPY --chown=node:node public ./public
RUN install -d -m 0700 -o node -g node /var/lib/lec-web
USER node
CMD ["node", "server.mjs"]
