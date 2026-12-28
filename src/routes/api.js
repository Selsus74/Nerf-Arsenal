import { database } from '../db.js';
import { authenticateUser, createAccessToken, getCurrentUser } from '../auth.js';
import { manager } from '../wsManager.js';

export default async function apiRoutes(fastify) {
	// Login endpoint used by the mobile app to obtain a JWT
	// (also used as the /ws/app websocket token).
	fastify.post('/api/login', async (request, reply) => {
		const { username, password } = request.body ?? {};
		const user = await authenticateUser(username, password);
		if (!user) {
			reply.code(400);
			return { detail: 'Incorrect username or password' };
		}
		return { access_token: createAccessToken(user.username), token_type: 'bearer' };
	});

	// REST endpoint #1: list all devices and their current state.
	fastify.get('/api/devices', { preHandler: getCurrentUser }, async () => {
		return database.device.findMany();
	});
}