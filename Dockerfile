# Use the official Node.js image as base
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
# Install build dependencies for native modules (canvas, sharp, etc.)
RUN apk add --no-cache \
    libc6-compat \
    bash \
    netcat-openbsd \
    python3 \
    make \
    g++ \
    pkgconf \
    cairo \
    cairo-dev \
    pango \
    pango-dev \
    libpng \
    libpng-dev \
    jpeg \
    libjpeg-turbo-dev \
    giflib \
    giflib-dev \
    librsvg
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json package-lock.json* tsconfig.json ./
# Skip browser binary downloads in Docker (not needed for production build)
RUN CYPRESS_INSTALL_BINARY=0 PUPPETEER_SKIP_DOWNLOAD=true npm ci --legacy-peer-deps

# Rebuild the source code only when needed
FROM base AS builder
# Install runtime libraries for canvas (needed during build)
RUN apk add --no-cache \
    libc6-compat \
    cairo \
    pango \
    libpng \
    jpeg \
    libjpeg-turbo \
    giflib \
    librsvg
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
# Copy config files first to ensure they're available
COPY next.config.mjs ./
COPY tsconfig.json ./
# Copy the rest of the source code
COPY . .

# Set environment variables for build
ENV NODE_ENV=production
ENV DATABASE_URL=postgresql://nwa_user:nwa_password@postgres:5432/nwa_website
ENV REDIS_URL=redis://redis:6379
ENV NEXTAUTH_SECRET="R9XGRfPj+SznkIfou62LRpnVtjR/rWsjX+jGwpLdiH8="
ENV NEXTAUTH_URL="http://localhost:3001"

# Generate Prisma client
RUN npx prisma generate

# Build the application
ENV NEXT_TELEMETRY_DISABLED=1
# Note: Uses build:docker which skips self-signed cert generation (Traefik handles SSL in production)
RUN npm run build:docker

# Remove devDependencies to reduce image size (keeps only production deps)
RUN npm prune --production

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

# Install runtime dependencies for entrypoint script
RUN apk add --no-cache \
    bash \
    netcat-openbsd

ENV NODE_ENV=production
# Uncomment the following line in case you want to disable telemetry during runtime.
# ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy Docker entrypoint script for migrations
COPY scripts/docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh
RUN chown nextjs:nodejs /app/docker-entrypoint.sh

# Create log directory and set ownership
RUN mkdir -p /app/logs
RUN chown -R nextjs:nodejs /app/logs

USER nextjs

EXPOSE 3000

ENV PORT=3000
# set hostname to localhost
ENV HOSTNAME="0.0.0.0"

# Copy all node_modules - Prisma CLI has many runtime dependencies
# This increases image size but ensures all dependencies are available
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./package.json

# server.js is created by next build from the standalone output
# https://nextjs.org/docs/pages/api-reference/next-config-js/output
ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["node", "server.js"]
