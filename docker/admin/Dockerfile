FROM node:24-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

# ── Builder ───────────────────────────────────────────────────────────────────
FROM base AS builder
WORKDIR /workspace

# Copy manifests first (better layer caching)
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json ./
COPY packages/domain/package.json packages/domain/tsconfig.json ./packages/domain/
COPY apps/admin/package.json ./apps/admin/

RUN pnpm install --frozen-lockfile

# Copy source
COPY tsconfig.base.json ./
COPY packages/domain/ packages/domain/
COPY apps/admin/ apps/admin/

# Build domain package → Angular admin app
RUN pnpm --filter @overthinking/domain build
RUN pnpm --filter @overthinking/admin build

# ── Runner (nginx) ────────────────────────────────────────────────────────────
FROM nginx:alpine AS runner

COPY --from=builder /workspace/apps/admin/dist/admin/browser /usr/share/nginx/html
COPY docker/admin/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
