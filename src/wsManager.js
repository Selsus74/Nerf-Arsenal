/**
 * Keeps track of independent groups of websocket clients:
 * - appClients: mobile-app / frontend clients
 * - esp32Clients: one or more ESP32 devices
 * - browserClients: Dashboard updates
 */
class ConnectionManager {
	constructor() {
		this.appClients = new Set();
		this.esp32Clients = new Set();
		this.browserClients = new Set();
	}

	addApp(socket) {
		this.appClients.add(socket);
	}

	addEsp32(socket) {
		this.esp32Clients.add(socket);
	}

	addBrowser(socket) {
		this.browserClients.add(socket);
	}

	removeApp(socket) {
		this.appClients.delete(socket);
	}

	removeEsp32(socket) {
		this.esp32Clients.delete(socket);
	}

	removeBrowser(socket) {
		this.browserClients.delete(socket);
	}

	broadcastToApp(message, exclude = null) {
		const data = JSON.stringify(message);
		for (const client of this.appClients) {
			if (client === exclude) continue;
			if (client.readyState === client.OPEN) {
				client.send(data);
			}
		}
	}

	broadcastToEsp32(message) {
		const data = JSON.stringify(message);
		for (const client of this.esp32Clients) {
			if (client.readyState === client.OPEN) {
				client.send(data);
			}
		}
	}

	broadcastToDashboard(message, excludeClientId = null) {
    	const data = JSON.stringify(message);
    	for (const client of this.browserClients) {
        	if (excludeClientId && client.clientId === excludeClientId) continue;
        	if (client.readyState === client.OPEN) {
            	client.send(data);
        	}
    	}
	}

	broadcastToUsers(message, excludeClientId = null) {
		const data = JSON.stringify(message);
    	for (const client of this.browserClients) {
        	if (excludeClientId && client.clientId === excludeClientId) continue;
        	if (client.readyState === client.OPEN) {
            	client.send(data);
        	}
    	}
	}
}

export const manager = new ConnectionManager();