/* this is the main script used to start the server */

//---imports---
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import Fastify from 'fastify';
import fastifyWebsocket from '@fastify/websocket';
import fastifyView from '@fastify/view';
import fastifyCookie from '@fastify/cookie';
import fastifyFormbody from '@fastify/formbody';
import fastifyStatic from '@fastify/static';
import ejs from 'ejs';

import { config } from './config.js';
import { database } from './db.js';
import { hashPassword } from './auth.js';
import websocketRoutes from './routes/websocket.js';
import apiRoutes from './routes/api.js';
import webRoutes from './routes/web.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const fastify = Fastify({ logger: true });

//---registry of routes/endpoints etc.---
await fastify.register(fastifyWebsocket);
await fastify.register(fastifyCookie);
await fastify.register(fastifyFormbody);
await fastify.register(fastifyView, {
    engine: { ejs },
    root: path.join(__dirname, 'views'),
});
await fastify.register(fastifyStatic, {
    root: path.join(__dirname, 'public'),
    prefix: '/static/',
});

await fastify.register(websocketRoutes);
await fastify.register(apiRoutes);
await fastify.register(webRoutes);

//---health check (e.g. needed for docker healthcheck)
fastify.get('/health', async () => ({ status: 'ok' }));

/*
this function creates the admin specified in .env if not found
this only triggers once and only again if the admin account gets deleted
-> for furture maybe only check if atleast 1 admin is present by query database for isAdmin field
*/
async function seedData() {
    const existingAdmin = await database.orm.public.User
        .where({ username: config.adminUsername })
        .first();
    if (!existingAdmin) {
        await database.orm.public.User.create({
            username: config.adminUsername,
            hashedPassword: await hashPassword(config.adminPassword),
            isAdmin: true,
        });
    }
}

/*
this function is used to start the server
the initial data is registered (the admin)
the server listening address is registered
*/
async function start() {
    try {
        await seedData();
        await fastify.listen({ port: config.port, host: '0.0.0.0' });
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
}

//---start server---
start();