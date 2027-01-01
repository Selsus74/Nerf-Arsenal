/* src/js/dashboard-device-add.js */

//---script open and close add device modal---
/** @type {HTMLDialogElement} */
const addDeviceDialog = document.getElementById('add-device-dialog');
const addDeviceDialogForm = document.getElementById('add-device-form');
const addDeviceBtn = document.getElementById('add-device-btn');
const addDeviceCancelBtn = document.getElementById('add-device-cancel-btn');

function openDeviceAddDialog() {
    addDeviceDialog.showModal();
}

function closeDeviceAddDialog() {
    addDeviceDialog.close();
    addDeviceDialogForm.name.value = '';
    addDeviceDialogForm.room.value = '';
    addDeviceDialogForm.type.value = '';
}

addDeviceBtn.addEventListener('click', openDeviceAddDialog);


addDeviceDialog.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        name: addDeviceDialogForm.name.value,
        room: addDeviceDialogForm.room.value,
        type: addDeviceDialogForm.type.value,
    };
    const res = await fetch(`/dashboard/devices/add`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            "X-Client-Id": window.__dashboardClientId?.() ?? ""
        },
        body: JSON.stringify(body),
    });
    if (res.ok) {
        closeDeviceAddDialog()
        location.reload();
    } else {
        alert('Speichern fehlgeschlagen.');
        //location.reload();
    }
});

addDeviceCancelBtn.addEventListener('click', closeDeviceAddDialog);

//---click out of form bounds closes it---
addDeviceDialog.addEventListener('click', (e) => {
    if (e.target === addDeviceDialog) closeDeviceAddDialog();
});

//---esc closes also---
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDeviceAddDialog();
});