# Smarthome (Node.js / Fastify + WebSocket + Prisma + PostgreSQL)

Backend für eine Smarthome-Lösung mit drei WebSocket-Endpunkten
(App, ESP32 und Browser für Live-Updates), einem serverseitig gerenderten
Web-UI (Dashboard + Benutzerverwaltung), PostgreSQL-Datenbank und
Docker-Setup.

Stack: **Fastify** + **`@fastify/websocket`** + **Prisma** (PostgreSQL)
+ **EJS**.


- **`/ws/app`** – für die Mobile App (oder jeden authentifizierten Client).
  Auth per JWT (via Bearer Token Header), das über `POST /api/token` erzeugt wird.
  - Empfängt: `{"type": "command", "device_id": 1, "value": "on"}`
  - Sendet: `{"type": "stateUpdate", "device_id": 1, "isEnabled": true}`
- **`/ws/esp32`** – für den ESP32. Auth per statischem Token
  (`ESP32_TOKEN`, `?token=...`).
  - Empfängt: `{"type": "stateUpdate", "device_id": 1, "isEnabled": true}`
  - Sendet: `{"type": "command", "device_id": 1, "value": "on"}`
- **REST**
  - `POST /api/token` – Login, liefert JWT
  - `GET /api/devices` – alle Geräte + Status
- **Web-UI**
  - `/login` – Login-Formular (setzt httpOnly-Cookie)
  - `/dashboard` – Geräte anzeigen und schalten
  - `/users` – Benutzerverwaltung (nur Admins): anlegen/löschen

Alle drei Wege (App-WebSocket, REST, Web-UI-Formular) laufen am Ende
über denselben `ConnectionManager` und dieselbe Datenbank, sodass
Zustände immer synchron bleiben.

## Lokal mit Docker starten

```bash
cp .env.example .env
# SECRET_KEY, ESP32_TOKEN und POSTGRES_PASSWORD in .env anpassen!
docker compose up -d --build
```

Das startet zwei Container: `db` (Postgres 16) und `smarthome`
(die App). Die App wartet, bis Postgres bereit ist (`healthcheck`),
führt dann `prisma db push` aus (legt Tabellen an, falls nicht
vorhanden) und startet den Server.

App läuft auf `http://localhost:8000`. Login mit den in `.env`
gesetzten `ADMIN_USERNAME` / `ADMIN_PASSWORD` (Standard: `admin` /
`admin` – **unbedingt ändern**).

Die Postgres-Daten liegen in einem benannten Docker-Volume
(`db_data`) und überleben damit `docker compose down` (aber nicht
`docker compose down -v`).

## Hinweise / nächste Schritte

- `SECRET_KEY`, `ESP32_TOKEN` und `POSTGRES_PASSWORD` vor
  Produktivbetrieb unbedingt auf lange Zufallswerte setzen.
- Für Produktivbetrieb TLS (z. B. über einen Reverse-Proxy wie Caddy
  oder Traefik vor dem Container) und `wss://` statt `ws://` verwenden.
- Passwörter werden mit bcryptjs gehasht, Tokens sind JWTs mit
  Ablaufzeit.