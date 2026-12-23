# L'image du site : un serveur Next.js (Payload compris), construite par Coolify (build pack « Dockerfile »).
#
# - Pourquoi un Dockerfile et pas Railpack : le build lit et migre la base (`bun run build` = migrate.ts puis
#   `next build`). Coolify ajoute les bases de son réseau aux hôtes de `docker build`, mais son mode Railpack ignore
#   ces hôtes. Ici, DATABASE_URI peut être l'adresse interne de la base.
# - Node 26, comme la CI. Les images sont figées par version ET par empreinte : Renovate propose les suivantes.
# - Les variables ci-dessous ne servent qu'au build. Elles ne sont pas copiées dans l'image finale : Coolify donne les
#   siennes au démarrage du conteneur.

# 1. Dépendances, depuis le seul fichier de verrouillage.
FROM oven/bun:1.5.0@sha256:01967713f1169462f5d7a800801b3371a1061262bb44b9425a9049cee5d8eed8 AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# 2. Build, avec la version de Node qui fera tourner le serveur.
FROM node:26.15.1-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214 AS build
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
FROM node:26.15.1-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214 AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app ./
# Jamais root : `node` est l'utilisateur sans privilèges de l'image de base.
USER node
EXPOSE 3000
# Contrôle de santé : Coolify attend que le nouveau conteneur soit « healthy » avant de lui donner le trafic, et garde
# l'ancien sinon. L'image slim n'a ni curl ni wget : la requête part de Node. /api/health ne touche pas la base.
# Les durées sont reprises par Coolify : au pire, un conteneur qui ne répond pas est écarté après environ une minute.
HEALTHCHECK --interval=10s --timeout=5s --start-period=30s --retries=3 \
	CMD ["node", "-e", "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node_modules/.bin/next", "start"]
