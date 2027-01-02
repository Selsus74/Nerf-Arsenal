/* src/js/dashboard/dashboard-blaster-add.js */

//---script open and close add blaster modal---
/** @type {HTMLDialogElement} */
const addBlasterDialog = document.getElementById('add-blaster-dialog');
const addBlasterDialogForm = document.getElementById('add-blaster-form');
const addBlasterBtn = document.getElementById('add-blaster-btn');
const addBlasterCancelBtn = document.getElementById('add-blaster-cancel-btn');

function openBlasterAddDialog() {
    addBlasterDialog.showModal();
}

function closeBlasterAddDialog() {
    addBlasterDialog.close();
    addBlasterDialogForm.manufacturer.value = '';
    addBlasterDialogForm.name.value = '';
    addBlasterDialogForm.series.value = '';
    addBlasterDialogForm.subseries.value = '';
    addBlasterDialogForm.colorway.value = '';
    addBlasterDialogForm.is_modded.checked = false;
    addBlasterDialogForm.comment.value = '';
}

addBlasterBtn.addEventListener('click', openBlasterAddDialog);


addBlasterDialog.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        manufacturer: addBlasterDialogForm.manufacturer.value,
        name: addBlasterDialogForm.name.value,
        series: addBlasterDialogForm.series.value,
        subseries: addBlasterDialogForm.subseries.value,
        colorway: addBlasterDialogForm.colorway.value,
        isModded: addBlasterDialogForm.is_modded.checked,
        comment: addBlasterDialogForm.comment.value,
        owner: addBlasterDialogForm.owner.value,
    };
    const res = await fetch(`/dashboard/blasters/add`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            "X-Client-Id": window.__dashboardClientId?.() ?? ""
        },
        body: JSON.stringify(body),
    });
    if (res.ok) {
        closeBlasterAddDialog()
        location.reload();
    } else {
        alert('Could not create new blaster - Please check Docker logs.');
        //location.reload();
    }
});

addBlasterCancelBtn.addEventListener('click', closeBlasterAddDialog);

//---click out of form bounds closes it---
addBlasterDialog.addEventListener('click', (e) => {
    if (e.target === addBlasterDialog) closeBlasterAddDialog();
});

//---esc closes also---
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeBlasterAddDialog();
});