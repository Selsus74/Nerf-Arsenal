FROM node:26.15.1

WORKDIR /code

RUN apt-get update -y && apt-get install -y openssl

#---1: entrypoint---
COPY docker/entrypoint.sh /entrypoint.sh
RUN sed -i 's/\r$//' /entrypoint.sh && chmod +x /entrypoint.sh

#---2: dependencies---
COPY package.json package-lock.json ./
RUN npm ci

#---3: Prisma-Scheme---
COPY prisma.config.ts ./
COPY prisma ./prisma
RUN npm run contract:emit

#---4: src-code---
COPY src ./src
RUN npm run build

EXPOSE 8000

#---5: write scheme to db and start server---
ENTRYPOINT ["/entrypoint.sh"]