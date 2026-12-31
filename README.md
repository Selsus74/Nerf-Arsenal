# Nerf Arsenal (Node.js / Fastify + WebSocket + Prisma + PostgreSQL)

A Web-App to keep track of your Foamblaster Arsenal.
My Collection got so big, I can't keep track of all blasters I have. So i started to keep track of it in an excel list.
It's a pain to manage and keep synced tho. So I decided to make this after I found nothing fitting my needs.

Stack: **Fastify** + **`@fastify/websocket`** + **Prisma** (PostgreSQL) + **EJS**.



## Start locally with Docker

```bash
cp .env.example .env
# SECRET_KEY, ESP32_TOKEN und POSTGRES_PASSWORD in .env anpassen!
docker compose up -d
```

App listens on `http://localhost:8000` (Interface and Port can be specified via `.env`).
Login via in `ADMIN_USERNAME` / `ADMIN_PASSWORD` specified in  `.env` - (Standard: `admin` / `admin` – **Change this for your Installation!**).

## Important

### In .env:
- `SECRET_KEY` should be set to a long random string if used in prod (for example a 64char string).
- `POSTGRE_PASSWORD` should be set to a random password
### HTTPS and WSS
- If you plan to make this app accessable from external you should (actually you must) use TLS (e.g. add a Reverse-Proxy like Caddy
  or Traefik in front of Container) and don't forget to convert `ws://` to `wss://` via your Reverse-Proxy.
  (personally I use a rather big and complex nginx as a central reverse proxy for all my hostings - including encryption on websocket connections)
