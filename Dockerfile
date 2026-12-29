FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
RUN npm install -g pnpm@10.18.3
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod
COPY . .
USER node
EXPOSE 8080
CMD ["node", "src/index.js"]
