//---imports--
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

import { config } from './config.js';
import { database } from './db.js';

//---password hashing function---
export async function hashPassword(password) {
	return bcrypt.hash(password, 10);
}
//---password verify function---
export async function verifyPassword(password, hash) {
	return bcrypt.compare(password, hash);
}

//---create access token function---
export function createAccessToken(username) {
	return jwt.sign({ sub: username }, config.secretKey, {
		expiresIn: config.accessTokenExpiresIn,
	});
}

//---decodes tokens---
export function decodeToken(token) {
	try {
		const payload = jwt.verify(token, config.secretKey);
		return payload.sub;
	} catch {
		return null;
	}
}

//---return user from database for given token---
export async function getUserByToken(token) {
	const username = decodeToken(token);
	if (!username) return null;
	return database.orm.public.User.where({ username: username }).first();
}

//---user auth---
export async function authenticateUser(username, password) {
	if (!username || !password) return null;
	const user = await database.orm.public.User.where({ username: username }).first();
	if (!user) return null;
	const ok = await verifyPassword(password, user.hashedPassword);
	return ok ? user : null;
}

//---Fastify preHandler: accepts a Bearer token (mobile app / REST clients)---
//---or the 'access_token' cookie set after web-UI login---
export async function getCurrentUser(request, reply) {
	let token = null;
	const authHeader = request.headers['authorization'];
	if (authHeader && authHeader.startsWith('Bearer ')) {
		token = authHeader.slice(7);
	}
	if (!token) token = request.cookies?.access_token;

	if (!token) {
		if (request.url.startsWith('/api')) {
			reply.code(401);
			throw new Error('Not authenticated');
		}
		return reply.redirect('/login');
	}
	const user = await getUserByToken(token);
	if (!user) {
		if (request.url.startsWith('/api')) {
			reply.code(401);
			throw new Error('Invalid or expired token');
		}
		return reply.redirect('/login');
	}
	request.user = user;
}

//---test for admin---
export async function requireAdmin(request, reply) {
	await getCurrentUser(request, reply);
	if (!request.user.isAdmin) {
		reply.code(403);
		throw new Error('Admin only');
	}
}