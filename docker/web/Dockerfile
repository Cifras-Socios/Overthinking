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
COPY packages/canvas/package.json packages/canvas/tsconfig.json ./packages/canvas/
COPY packages/audio/package.json packages/audio/tsconfig.json ./packages/audio/
COPY apps/web/package.json ./apps/web/

RUN pnpm install --frozen-lockfile

# Copy source
COPY packages/ packages/
COPY apps/web/ apps/web/
COPY tsconfig.base.json ./

# Build shared packages → Angular app
RUN pnpm --filter @overthinking/schemas build
RUN pnpm --filter @overthinking/domain build
RUN pnpm --filter @overthinking/canvas build
RUN pnpm --filter @overthinking/audio build
RUN pnpm --filter @overthinking/web build

# ── Runner (nginx) ────────────────────────────────────────────────────────────
FROM nginx:alpine AS runner

COPY --from=builder /workspace/apps/web/dist/web/browser /usr/share/nginx/html
COPY docker/web/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
