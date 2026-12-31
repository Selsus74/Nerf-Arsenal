//---imports---
import { database } from '../db.js';
import {
	authenticateUser,
	createAccessToken,
	hashPassword,
	getCurrentUser,
	requireAdmin,
} from '../auth.js';
import { manager } from '../wsManager.js';

//---webroutes init---
export default async function webRoutes(fastify) {
	//---unknown paths hard block against scanner bots etc---
	fastify.setNotFoundHandler((request, reply) => {
  		request.raw.destroy();
	});

	//---root redirect to dashboard---
	fastify.get('/', async (request, reply) => reply.redirect('/dashboard'));

	//---login site---
	fastify.get('/login', async (request, reply) => {
		return reply.view('login.ejs', { error: null });
	});

	//---login post (create jwt for cookie)---
	fastify.post('/login', async (request, reply) => {
		const { username, password } = request.body ?? {};
		const user = await authenticateUser(username, password);
		if (!user) {
			reply.code(400);
			return reply.view('login.ejs', { error: 'Ungültige Zugangsdaten' });
		}
		const token = createAccessToken(user.username);
		reply.setCookie('access_token', token, { httpOnly: true, sameSite: 'lax', path: '/' });
		return reply.redirect('/dashboard');
	});

	//---logout get for deleting jwt cookie and redirect to login form---
	fastify.get('/logout', async (request, reply) => {
		reply.clearCookie('access_token', { path: '/' });
		return reply.redirect('/login');
	});

	//---dashboard get for dashboard view (prehandler redirects to /login on failure)---
	fastify.get('/dashboard', { preHandler: getCurrentUser }, async (request, reply) => {
		//const devices = await database.device.findMany({orderBy: { position: 'asc' }});
		return reply.view('dashboard.ejs', { user: request.user });
	});

	//---dashboard add device endpoint---
	fastify.post('/dashboard/devices/add', { preHandler: getCurrentUser }, async (request, reply) => {
		const excludeId = request.headers['x-client-id'] || null;

  		const { name, room, type } = request.body;

  		//---validate input---
  		if (!name || !room || !type) {
    		return reply.status(400).send({ error: 'Name, Raum und Typ sind erforderlich' });
  		}

  		//---get highest sorting position to add new device after---
  		const lastDevice = await database.device.findFirst({
    		orderBy: { position: 'desc' },
    		select: { position: true }
  		});

  		const nextPosition = (lastDevice?.position ?? -1) + 1;

  		//---finally add device---
  		await database.device.create({
    		data: {
      			name: name.trim(),
      			room: room.trim(),
      			type: type.trim(),
      			isEnabled: false,
      			position: nextPosition
    		}
  		});

		//---broadcast to all open dashboards---
		manager.broadcastToDashboard({ "type": "updateDashboard" }, excludeId);

  		//---after adding device redirect to---
  		reply.redirect('/dashboard');
	});

	//---device reorder post endpoint (from dashboard)---
	fastify.post('/dashboard/devices/reorder', { preHandler: getCurrentUser }, async (request, reply) => {
		const excludeId = request.headers['x-client-id'] || null;

  		const { order } = request.body;

  		//---validating input---
  		if (!Array.isArray(order) || order.length === 0) {
    		return reply.status(400).send({ error: 'Ungültige Reihenfolge' });
  		}

  		const ids = order.map(id => Number(id));
  		if (ids.some(id => !Number.isInteger(id))) {
    		return reply.status(400).send({ error: 'Ungültige Device-IDs' });
  		}

  		//---validate ids---
  		const existingDevices = await database.device.findMany({
    		where: { id: { in: ids } },
    		select: { id: true }
  		});

  		if (existingDevices.length !== ids.length) {
    		return reply.status(400).send({ error: 'Ein oder mehrere Geräte existieren nicht' });
  		}

  		//---safe order---
  		await database.$transaction(
    		ids.map((id, index) =>
      			database.device.update({
        			where: { id },
        			data: { position: index }
      			})
    		)
  		);

		//---broadcast to all open dashboards---
		manager.broadcastToDashboard({ "type": "updateDashboard" }, excludeId);

  		reply.send({ success: true });
	});

	//---device toggle post method endpoint---
	fastify.post('/dashboard/devices/:id/toggle', { preHandler: getCurrentUser }, async (request, reply) => {
		const excludeId = request.headers['x-client-id'] || null;

		const id = Number(request.params.id);
		const device = await database.device.findUnique({ where: { id } });
		if (!device) {
			reply.code(404);
			return { detail: 'Device not found' };
		}
		const newState = !device.isEnabled;
		await database.device.update({ where: { id }, data: { isEnabled: newState } });

		manager.broadcastToEsp32({ type: 'command', device_id: id, value: newState });
		manager.broadcastToApp({ type: 'state', device_id: id, isEnabled: newState });

		//---broadcast to all open dashboards---
		manager.broadcastToDashboard({ "type": "updateDashboard" }, excludeId);

		//return reply.redirect('/dashboard');
		return reply.code(204).send();
	});

	//---device update endpoint---
	fastify.patch('/dashboard/devices/:id', { preHandler: getCurrentUser }, async (request, reply) => {
		const excludeId = request.headers['x-client-id'] || null;
    	const { id } = request.params;
    	const { name, room, type } = request.body;
    	await database.device.update({
        	where: { id: Number(id) },
        	data: { name, room, type },
    	});

		//---broadcast to all open dashboards---
		manager.broadcastToDashboard({ "type": "updateDashboard" }, excludeId);

    	return reply.send({ success: true });
	});

	//---remove/delete device endpoint---
	fastify.delete('/dashboard/devices/:id', { preHandler: getCurrentUser }, async (request, reply) => {
		const excludeId = request.headers['x-client-id'] || null;
    	const { id } = request.params;
    	await database.device.delete({
        	where: { id: Number(id) },
    	});

		//---broadcast to all open dashboards---
		manager.broadcastToDashboard({ "type": "updateDashboard" }, excludeId);
		
    	return reply.send({ success: true });
	});

	//---user administration load view requires user with admin flag---
	fastify.get('/users', { preHandler: requireAdmin }, async (request, reply) => {
		const users = await database.orm.public.User
    		.select("id", "username", "isAdmin")
    		.all();
		return reply.view('users.ejs', { users, user: request.user, error: null });
	});

	//---user creation endpoint---
	fastify.post('/users/add', { preHandler: requireAdmin }, async (request, reply) => {
		const excludeId = request.headers['x-client-id'] || null;
		const { username, password, is_admin } = request.body ?? {};
		const existing = await database.orm.public.User.where({ username }).first();
		if (existing) {
			const users = await database.orm.public.User
    			.select("id", "username", "isAdmin")
    			.all();
			reply.code(400);
			return reply.view('users.ejs', {
				users,
				user: request.user,
				error: 'Benutzer existiert bereits',
			});
		}
		await database.orm.public.User.create({
    		username,
    		hashedPassword: await hashPassword(password),
    		isAdmin: is_admin === true,
		});

		//---broadcast to users admin panel---
		manager.broadcastToUsers({ "type": "updateUsers" }, excludeId);

		return reply.redirect('/users');
	});

	//---user change password endpoint---
	fastify.post('/users/password/change', { preHandler: requireAdmin }, async (request, reply) => {
		const hashedPassword = await hashPassword(request.body.newPassword);

		await database.orm.public.User
    		.where({ id: Number(request.body.id) })
    		.updateFirst({ hashedPassword });

		return reply.redirect('/users');
	});

	//---user delete endpoint---
	fastify.post('/users/delete', { preHandler: requireAdmin }, async (request, reply) => {
		const excludeId = request.headers['x-client-id'] || null;
		const id = Number(request.body.id);
		if (id === request.user.id) {
			reply.code(400);
			return { detail: 'You can\'t delete the active user!' };
		}

		await database.orm.public.User.where({ id }).deleteFirst();

		//---broadcast to users admin panel---
		manager.broadcastToUsers({ "type": "updateUsers" }, excludeId);
		
		return reply.redirect('/users');
	});
}
