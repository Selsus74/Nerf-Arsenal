/* src/js/dashboard-blaster-edit.js */
/** @type {HTMLDialogElement} */
const editBlasterDialog = document.getElementById('edit-blaster-dialog');
const editBlasterForm = document.getElementById('edit-blaster-form');
const editBlasterCancelBtn = document.getElementById('edit-blaster-cancel-btn');
const editBlasterDeleteBtn = document.getElementById('edit-blaster-delete-btn');
let activeBlasterId = null;

document.getElementById('blaster-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-edit-blaster');
    if (!btn) return;
    const card = btn.closest('.blaster-card');
    openEditDialog(card);
});

function openEditDialog(card) {
    activeBlasterId = card.dataset.id;
    editBlasterForm.name.value = card.dataset.name;
    editBlasterForm.room.value = card.dataset.room;
    editBlasterForm.type.value = card.dataset.type;
    editBlasterDialog.showModal();
}

function closeEditDialog() {
    editBlasterDialog.close();
    activeBlasterId = null;
}

editBlasterCancelBtn.addEventListener('click', closeEditDialog);
editBlasterDialog.addEventListener('click', (e) => {
    if (e.target === editBlasterDialog) closeEditDialog(); // Klick außerhalb schließt
});

editBlasterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        name: editBlasterForm.name.value,
        room: editBlasterForm.room.value,
        type: editBlasterForm.type.value,
    };
    const res = await fetch(`/dashboard/blasters/${activeBlasterId}`, {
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

editBlasterDeleteBtn.addEventListener('click', async () => {
    if (!confirm('Gerät wirklich löschen?')) return;
    const res = await fetch(`/dashboard/blasters/${activeBlasterId}`, {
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