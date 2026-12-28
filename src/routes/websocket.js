//---imports---
import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { manager } from '../wsManager.js';
import { getUserByToken } from '../auth.js';
import { config } from '../config.js';
import { database } from '../db.js';

/**
 * Registered via @fastify/websocket. Handler signature is
 * (socket, request) in @fastify/websocket v8+.
 */
export default async function websocketRoutes(fastify) {
	// Endpoint for the mobile app / any authenticated frontend client.
	// Auth: JWT access token obtained from POST /api/token, passed as ?token=...
	// Incoming:  {"type": "command", "device_id": 1, "value": "on"}
	// Outgoing:  {"type": "stateUpdate", "device_id": 1, "state": "on"}
	fastify.get('/ws/app', { websocket: true }, async (socket, req) => {
		let token = null;
		const authHeader = req.headers['authorization'];
		if (authHeader && authHeader.startsWith('Bearer ')) {
			token = authHeader.slice(7);
		}
		const user = token ? await getUserByToken(token) : null;
		if (!user) {
			socket.close(4001, 'Unauthorized');
			return;
		}

		manager.addApp(socket);

		socket.on('message', async (raw) => {
			let data;
			try {
				data = JSON.parse(raw.toString());
			} catch {
				return;
			}

			if (data.type === 'command') {
				const deviceId = Number(data.device_id);
				const device = await database.device.findUnique({ where: { id: deviceId } });
				if (device) {
					// forward to esp32; DB/state broadcast happens once esp32 confirms
					manager.broadcastToEsp32({ type: 'command', device_id: deviceId, value: data.value });
				}
			}
		});

		socket.on('close', () => manager.removeApp(socket));
	});

	// Endpoint for the ESP32 device(s).
	// Auth: shared static token (config.esp32Token), passed as ?token=...
	// Incoming:  {"type": "stateUpdate", "device_id": 1, "isEnabled": true}
	// Outgoing:  {"type": "command", "device_id": 1, "value": "on"}
	fastify.get('/ws/esp32', { websocket: true }, async (socket, req) => {
		const token = req.query?.token;
		if (token !== config.esp32Token) {
			socket.close(4001, 'Unauthorized');
			return;
		}

		manager.addEsp32(socket);

		socket.on('message', async (raw) => {
			let data;
			try {
				data = JSON.parse(raw.toString());
			} catch {
				return;
			}

			if (data.type === 'stateUpdate') {
				const deviceId = Number(data.device_id);
				const device = await database.device.findUnique({ where: { id: deviceId } });
				if (device && data.isEnabled !== undefined) {
					const updated = await database.device.update({
						where: { id: deviceId },
						data: { isEnabled: Boolean(data.isEnabled) },
					});
					manager.broadcastToApp({ type: 'stateUpdate', device_id: deviceId, isEnabled: updated.isEnabled });
				}
			}
		});

		socket.on('close', () => manager.removeEsp32(socket));
	});

	// Endpoint for Browser Live Updates
	// Auth: JWT access token from cookie obtained by login from
	// Outgoing:  {"type": updateDashboard} {"type": updateUsers} {"type": init}
	fastify.get('/ws/browser', { websocket: true }, async (socket, req) => {
		const cookies = req.cookies;
    	const token = cookies?.access_token;
		const user = token ? await getUserByToken(token) : null;
		if (!user) {
			socket.close(4001, 'Unauthorized');
			return;
		}

		manager.addBrowser(socket);

		//---give client uuid to exclude the requester from live updates---
		socket.clientId = randomUUID();
		socket.send(JSON.stringify({ type: 'init', clientId: socket.clientId }));

		manager.addBrowser(socket)

		socket.on('close', () => manager.removeBrowser(socket));
	});
}