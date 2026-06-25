FROM node:24-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

# ── Builder ───────────────────────────────────────────────────────────────────
FROM base AS builder
WORKDIR /workspace

# Copy manifests first (better layer caching)
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json ./
COPY packages/schemas/package.json packages/schemas/tsconfig.json ./packages/schemas/
COPY packages/domain/package.json packages/domain/tsconfig.json ./packages/domain/
COPY packages/sync/package.json packages/sync/tsconfig.json ./packages/sync/
COPY packages/audio/package.json packages/audio/tsconfig.json ./packages/audio/
COPY packages/utils/package.json packages/utils/tsconfig.json ./packages/utils/
COPY apps/api/package.json ./apps/api/

RUN pnpm install --frozen-lockfile

# Copy source
COPY packages/ packages/
COPY apps/api/ apps/api/
COPY tsconfig.base.json ./

# Build shared packages → API
RUN pnpm --filter @overthinking/schemas build
RUN pnpm --filter @overthinking/domain build
RUN pnpm --filter @overthinking/sync build
RUN pnpm --filter @overthinking/audio build
RUN pnpm --filter @overthinking/utils build
RUN cd apps/api && pnpm exec prisma generate
RUN pnpm --filter @overthinking/api build

# Self-contained deploy folder (resolves pnpm symlinks for production)
RUN pnpm --filter @overthinking/api deploy --prod /deploy/api

# Generate Prisma client inside the deployed node_modules
RUN cp -r /workspace/apps/api/prisma /deploy/api/prisma && \
    cd /deploy/api && node_modules/.bin/prisma generate

# ── Runner ────────────────────────────────────────────────────────────────────
FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /deploy/api/node_modules ./node_modules
COPY --from=builder /workspace/apps/api/dist ./dist
COPY --from=builder /deploy/api/prisma ./prisma
COPY --from=builder /deploy/api/package.json ./

EXPOSE 3000

CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy && node dist/main"]
