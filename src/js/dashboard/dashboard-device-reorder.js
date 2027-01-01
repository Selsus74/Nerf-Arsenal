/* src/js/dashboard-device-reorder.js */

//---imports---
import Sortable from 'sortablejs';

const grid = document.getElementById('device-grid');
let previousOrder = [];

const sortable = new Sortable(grid, {
    delay: 300,               //drag starts after x milliseconds
    delayOnTouchOnly: true,   //delay only on touch (cursor on pc is unaffected)
    touchStartThreshold: 10,
    animation: 150,
    onStart: () => {
        //---safe previous order as failsafe---
        previousOrder = [...grid.children];
    },
    onEnd: async () => {
        const order = [...grid.children].map(el => el.dataset.id);

        try {
            const res = await fetch('/dashboard/devices/reorder', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    "X-Client-Id": window.__dashboardClientId?.() ?? ""
                },
                body: JSON.stringify({ order })
            });

            if (!res.ok) throw new Error('Request fehlgeschlagen');
            //location.reload();
        } catch (err) {
            console.error('Reorder fehlgeschlagen, setze zurück:', err);
            //---load old order---
            previousOrder.forEach(el => grid.appendChild(el));
            showToast('Reihenfolge konnte nicht gespeichert werden.');
        }
    }
});

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-error';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}