# --- Dépendances de production ---
FROM node:24-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund

# --- Tests : lancés par ci/test-backend.sh, avec un vrai MySQL ---
FROM dependencies AS test
COPY src ./src
COPY db ./db
COPY test ./test
RUN mkdir coverage && chown node:node coverage
USER node
CMD ["npm", "run", "test:coverage"]

# --- Image finale ---
FROM node:24-alpine AS production
ENV NODE_ENV=production
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
COPY db ./db
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=40s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "src/server.js"]
