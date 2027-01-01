/* src/js/dashboard-device-toggle.js */

const isEnabledIndicator = document.getElementById('is-enabled');

let activeDeviceId = null;
let activeDeviceState = null;


document.getElementById('device-grid').addEventListener('click', (e) => {
    const toggleDeviceBtn = e.target.closest('.toggle-device-btn');
    if (!toggleDeviceBtn) return;
    const card = toggleDeviceBtn.closest('.device-card');
    activeDeviceId = card.dataset.id;
    activeDeviceState = card.dataset.state;
    toggleDevice(activeDeviceId)
});


async function toggleDevice(id) {
    try {
        const res = await fetch(`/dashboard/devices/${id}/toggle`, {
            method: 'POST',
            headers: {
                "X-Client-Id": window.__dashboardClientId?.() ?? ""
            }
        });

        if (!res.ok) throw new Error('Request fehlgeschlagen');

        location.reload();
    } catch (err) {
        console.error('Device Toggle Failed:', err);
    }
};