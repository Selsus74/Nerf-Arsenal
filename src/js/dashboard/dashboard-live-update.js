/* src/js/dashboard-live-update.js */

const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
const url = `${protocol}//${location.host}/ws/browser`;

let myClientId = null;

function connect() {
    const socket = new WebSocket(url);

    socket.addEventListener('message', (event) => {
        try {
            const data = JSON.parse(event.data);
            if (data.type === "init") {
                myClientId = data.clientId;
                return;
            }
            if (data.type === 'updateDashboard') {
                location.reload();
            }
        } catch (err) {
            console.error('Ungültige Update-Nachricht:', err);
        }
    });
    socket.addEventListener('close', () => setTimeout(connect, 2000));
    socket.addEventListener('error', () => socket.close());
}

connect();

//---helper for the other dashboard frontendscripts to get the clientId---
window.__dashboardClientId = () => myClientId;