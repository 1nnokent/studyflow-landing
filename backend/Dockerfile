FROM node:24.22.3-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build:api

FROM node:24.22.3-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3001 DATABASE_PATH=/data/studyflow.sqlite
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/backend/dist ./backend/dist
COPY backend/migrations ./backend/migrations
EXPOSE 3001
VOLUME ["/data"]
CMD ["node", "backend/dist/server.mjs"]
