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
		const blasters = await database.orm.public.Blaster.all();
		return reply.view('dashboard.ejs', { blasters, user: request.user });
	});

	//---dashboard add blaster endpoint---
	fastify.post('/dashboard/blasters/add', { preHandler: getCurrentUser }, async (request, reply) => {
		const excludeId = request.headers['x-client-id'] || null;

  		const { manufacturer, name, series, subseries, colorway, isModded, comment, owner } = request.body;

  		//---validate input---
  		if (!manufacturer || !name) {
    		return reply.status(400).send({ error: 'Name and Manufacturer of the Blaster are mandatory fields.' });
  		}

  		//---finally add blaster---
  		await database.orm.public.Blaster.create({
    		name: name,
    		manufacturer: manufacturer,
    		series: series || undefined,
			subseries: subseries || undefined,
			colorway: colorway || undefined,
			isModded: isModded,
			comment: comment || undefined,
			owner: owner || null
		});

		//---broadcast to all open dashboards---
		manager.broadcastToDashboard({ "type": "updateDashboard" }, excludeId);

  		//---after adding device redirect to---
  		reply.redirect('/dashboard');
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
		const { username, password, isAdmin } = request.body ?? {};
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
    		isAdmin: isAdmin === true,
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
