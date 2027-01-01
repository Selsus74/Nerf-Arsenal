/* src/js/dashboard-device-edit.js */
/** @type {HTMLDialogElement} */
const editDeviceDialog = document.getElementById('edit-device-dialog');
const editDeviceForm = document.getElementById('edit-device-form');
const editDeviceCancelBtn = document.getElementById('edit-device-cancel-btn');
const editDeviceDeleteBtn = document.getElementById('edit-device-delete-btn');
let activeDeviceId = null;

document.getElementById('device-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-edit-device');
    if (!btn) return;
    const card = btn.closest('.device-card');
    openEditDialog(card);
});

function openEditDialog(card) {
    activeDeviceId = card.dataset.id;
    editDeviceForm.name.value = card.dataset.name;
    editDeviceForm.room.value = card.dataset.room;
    editDeviceForm.type.value = card.dataset.type;
    editDeviceDialog.showModal();
}

function closeEditDialog() {
    editDeviceDialog.close();
    activeDeviceId = null;
}

editDeviceCancelBtn.addEventListener('click', closeEditDialog);
editDeviceDialog.addEventListener('click', (e) => {
    if (e.target === editDeviceDialog) closeEditDialog(); // Klick außerhalb schließt
});

editDeviceForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        name: editDeviceForm.name.value,
        room: editDeviceForm.room.value,
        type: editDeviceForm.type.value,
    };
    const res = await fetch(`/dashboard/devices/${activeDeviceId}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            "X-Client-Id": window.__dashboardClientId?.() ?? ""
        },
        body: JSON.stringify(body),
    });
    if (res.ok) {
        location.reload();
    } else {
        alert('Speichern fehlgeschlagen.');
        location.reload();
    }
});

editDeviceDeleteBtn.addEventListener('click', async () => {
    if (!confirm('Gerät wirklich löschen?')) return;
    const res = await fetch(`/dashboard/devices/${activeDeviceId}`, {
        method: 'DELETE',
        headers: {
            "X-Client-Id": window.__dashboardClientId?.() ?? ""
        }
    });
    if (res.ok) {
        location.reload();
    } else {
        alert('Löschen fehlgeschlagen.');
        location.reload();
    }
});