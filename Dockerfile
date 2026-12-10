FROM node:22-alpine3.25 AS deps
WORKDIR /app
RUN apk add --no-cache build-base python3 pkgconf vips-dev vips-heif libheif-aom
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY scripts/build-sharp.mjs scripts/smoke-dependencies.mjs ./scripts/
RUN node scripts/build-sharp.mjs && node scripts/smoke-dependencies.mjs

FROM node:22-alpine3.25 AS builder
WORKDIR /app
RUN apk add --no-cache vips-cpp vips-heif libheif-aom
RUN corepack enable
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ARG API_URL
ARG NEXT_PUBLIC_API_URL
ARG ROOT_ID
ARG NEXT_PUBLIC_ROOT_ID
ARG NEXT_PUBLIC_SITE_URL
ENV API_URL=${API_URL}
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV ROOT_ID=${ROOT_ID}
ENV NEXT_PUBLIC_ROOT_ID=${NEXT_PUBLIC_ROOT_ID}
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN test -n "$API_URL" && test -n "$NEXT_PUBLIC_API_URL" && test -n "$ROOT_ID" && test -n "$NEXT_PUBLIC_ROOT_ID" && pnpm build

FROM node:22-alpine3.25 AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN apk add --no-cache vips-cpp vips-heif libheif-aom && addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
ENV PORT=3000
CMD ["node", "server.js"]
