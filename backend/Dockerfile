# --- Construcción ---
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src
RUN npm run build

# --- Ejecución ---
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
# Crear la BD si no existe → migraciones → datos demo solo si la base está vacía → API
CMD ["sh", "-c", "node dist/database/crear-bd.js && npx typeorm migration:run -d dist/database/data-source.js && node dist/database/seed.js --si-vacio && node dist/main.js"]
