# ── Etapa 1: instalar dependencias ────────────────────────────────────────────
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm install

# ── Etapa 2: compilar Next.js ──────────────────────────────────────────────────
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Las rewrites de next.config.js se evalúan en BUILD TIME, no en runtime.
# Por eso necesitamos que BACKEND_URL esté disponible durante `npm run build`.
# En Docker Compose el backend siempre se llama "backend" (nombre del servicio).
ENV BACKEND_URL=http://backend:3001
RUN npm run build

# ── Etapa 3: imagen de producción (standalone) ─────────────────────────────────
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
