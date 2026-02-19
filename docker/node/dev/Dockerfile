FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app
COPY package.json pnpm-lock.yaml ./

FROM base AS deps
RUN pnpm install --frozen-lockfile --prod
RUN pnpm install --frozen-lockfile

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Переменные для build-времени (dev)
ENV NEXT_PUBLIC_API_BASE_URL=https://dev-api.azvmotors.kz/
ENV NEXT_PUBLIC_MINIO_API=https://msmain.azvmotors.kz/
ENV NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyBNeEwUBTX8t5DkNXZ4nfWgQkoJsagnsUU
ENV NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.eyJ1IjoiYXp2bW90b3JzcyIsImEiOiJjbWxzaDhuZjAwNmkwM2RyMmhxaDR3Y2ZiIn0.gv8luNnLIF6vue1Bm8gbZw
ENV NEXT_TELEMETRY_DISABLED=1

RUN pnpm run build

FROM node:20-alpine AS runner
WORKDIR /app

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

ENV NEXT_PUBLIC_API_BASE_URL=https://dev-api.azvmotors.kz/
ENV NEXT_PUBLIC_MINIO_API=https://msmain.azvmotors.kz/
ENV NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyBNeEwUBTX8t5DkNXZ4nfWgQkoJsagnsUU
ENV NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.eyJ1IjoiYXp2bW90b3JzcyIsImEiOiJjbWxzaDhuZjAwNmkwM2RyMmhxaDR3Y2ZiIn0.gv8luNnLIF6vue1Bm8gbZw
ENV PORT=3000
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
