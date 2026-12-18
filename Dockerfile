FROM node:24-bookworm-slim AS ui
WORKDIR /app/frontend
COPY frontend .
RUN npm install && npm run build
FROM node:24-bookworm-slim
WORKDIR /app/backend
COPY backend .
RUN npm install --omit=dev
COPY --from=ui /app/frontend/dist /app/frontend/dist
ENV FULL=1 HOST=0.0.0.0
CMD ["node","server.js"]