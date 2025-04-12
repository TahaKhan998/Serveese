FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./ 
RUN npm ci --frozen-lockfile

COPY . .
RUN npm run build

FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app . 

RUN adduser -S nextjs
USER nextjs

EXPOSE 3000
CMD ["npm", "start"]
