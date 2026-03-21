# Use Node 18 — react-scripts 5 and Vite both work reliably on Node 18
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files first (better Docker layer caching)
COPY package.json ./

# Install all dependencies
RUN npm install

# Copy source files
COPY . .

# Build — no env var needed since API calls use relative /api/ path
RUN npm run build

# ── Production image: Nginx serves the built files ──────────────────────
FROM nginx:alpine

COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
