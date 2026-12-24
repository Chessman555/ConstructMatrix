FROM node:24-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY server.js store.js ./
COPY public ./public
ENV NODE_ENV=production MODE=cloud HOST=0.0.0.0 PORT=8080
USER node
CMD ["node","server.js"]
