FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_PVP_WS_URL=ws://localhost:8080
ENV NEXT_PUBLIC_PVP_WS_URL=$NEXT_PUBLIC_PVP_WS_URL
ARG NEXT_PUBLIC_APP_LANGUAGE=en
ENV NEXT_PUBLIC_APP_LANGUAGE=$NEXT_PUBLIC_APP_LANGUAGE
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV TZ=Asia/Ho_Chi_Minh

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
