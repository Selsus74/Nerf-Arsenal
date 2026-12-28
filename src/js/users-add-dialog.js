/** @type {HTMLDialogElement} */
const addUserDialog = document.getElementById('add-user-dialog');
const addUserBtn = document.getElementById('add-user-btn');
const addUserCancelBtn = document.getElementById('add-user-cancel-btn');
const addUserForm = document.getElementById('add-user-form');
const inputUsername = document.getElementById('new-username');
const inputPassword = document.getElementById('new-user-password');
const inputPasswordRepeat = document.getElementById('new-user-password-repeat');
const newUserIsAdmin = document.getElementById('new-user-is-admin');

addUserBtn.addEventListener('click', openAddUserDialog);
addUserCancelBtn.addEventListener('click', closeAddUserDialog);
inputPassword.addEventListener('input', passwordsMatch);
inputPasswordRepeat.addEventListener('input', passwordsMatch);
//---click out of form bounds closes it---
addUserDialog.addEventListener('click', (e) => {
    if (e.target === addUserDialog) closeAddUserDialog();
});
//---esc closes also---
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAddUserDialog();
});

addUserForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!passwordsMatch()) { return }
    const body = {
        username: inputUsername.value,
        password: inputPassword.value,
        is_admin: newUserIsAdmin.checked
    };
    const res = await fetch('/users/add', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            "X-Client-Id": window.__usersClientId?.() ?? ""
        },
        body: JSON.stringify(body),
    });
    if (res.ok) {
        location.reload();
    } else {
        alert('Anlegen fehlgeschlagen.');
        location.reload();
    }
});

function openAddUserDialog() {
    inputUsername.value = '';
    inputPassword.value = '';
    inputPasswordRepeat.value = '';
    addUserDialog.showModal();
}
function closeAddUserDialog() {
    addUserDialog.close();
    inputUsername.value = '';
    inputPassword.value = '';
    inputPasswordRepeat.value = '';
    inputPasswordRepeat.setCustomValidity('');
}
function passwordsMatch() {
    if (inputPassword.value !== inputPasswordRepeat.value) {
        inputPasswordRepeat.setCustomValidity('Passwörter stimmen nicht überein');
        return false;
    } else {
        inputPasswordRepeat.setCustomValidity('');
        return true;
    }
}
