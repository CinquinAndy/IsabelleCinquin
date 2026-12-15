# L'image du site : un serveur Next.js (Payload compris), construite par Coolify (build pack « Dockerfile »).
#
# - Pourquoi un Dockerfile et pas Railpack : le build lit et migre la base (`bun run build` = migrate.ts puis
#   `next build`). Coolify ajoute les bases de son réseau aux hôtes de `docker build`, mais son mode Railpack ignore
#   ces hôtes. Ici, DATABASE_URI peut être l'adresse interne de la base.
# - Node 22, comme la CI. Les images sont figées par version ET par empreinte : Renovate propose les suivantes.
# - Les variables ci-dessous ne servent qu'au build. Elles ne sont pas copiées dans l'image finale : Coolify donne les
#   siennes au démarrage du conteneur.

# 1. Dépendances, depuis le seul fichier de verrouillage.
FROM oven/bun:1.4.5@sha256:3aa040e5445efa09d75bb428a64ba50db13e2b3ac9b6b0c7f145615f62b2ee18 AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# 2. Build, avec la version de Node qui fera tourner le serveur.
FROM node:22.23.5-bookworm-slim@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb AS build
WORKDIR /app
COPY --from=deps /usr/local/bin/bun /usr/local/bin/bun
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG DATABASE_URI
ARG PAYLOAD_SECRET
ARG S3_BUCKET
ARG S3_ENDPOINT
ARG S3_ACCESS_KEY_ID
ARG S3_SECRET_ACCESS_KEY
ARG S3_REGION
ARG NEXT_PUBLIC_SERVER_URL
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run build

# 3. Ce qui tourne. L'application est copiée entière : `next start` a besoin de .next, de node_modules et des sources
#    que next.config.mjs et la config Payload importent.
FROM node:22.23.5-bookworm-slim@sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app ./
# Jamais root : `node` est l'utilisateur sans privilèges de l'image de base.
USER node
EXPOSE 3000
CMD ["node_modules/.bin/next", "start"]
