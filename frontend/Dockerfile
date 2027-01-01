# --- Dépendances ---
FROM node:24-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund

# --- Tests ---
FROM dependencies AS test
COPY vite.config.js ./
COPY src ./src
COPY test ./test
RUN mkdir coverage && chown node:node . coverage node_modules
USER node
CMD ["npm", "run", "test:coverage"]

# --- Compilation ---
FROM dependencies AS build
COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src
RUN npm run build

# --- Image finale : nginx sans droits root ---
FROM nginxinc/nginx-unprivileged:alpine AS production
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO /dev/null http://127.0.0.1:8080/ || exit 1
