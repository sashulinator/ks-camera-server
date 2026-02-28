# --- Stage 1: Build the application ---
FROM node:22.2.0-bookworm-slim AS builder
WORKDIR /app

COPY  . .

RUN yarn install --frozen-lockfile

# --- Stage 2: Create the production image ---
FROM node:22.2.0-bookworm-slim AS production
WORKDIR /app

COPY --from=builder /app/src/ /app/src/
COPY --from=builder /app/node_modules/ /app/node_modules/
COPY --from=builder /app/scripts/ /app/scripts/
COPY --from=builder /app/package.json /app/package.json
COPY --from=builder /app/migration/ /app/migration/
COPY --from=builder /app/tsconfig.json /app/tsconfig.json
COPY --from=builder /app/docker-entrypoint.sh /app/docker-entrypoint.sh

ENTRYPOINT ["./docker-entrypoint.sh"]
EXPOSE 3000
