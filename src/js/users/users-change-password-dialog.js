/** @type {HTMLDialogElement} */
const changePwDialog = document.getElementById("password-dialog");
const changePwForm = document.getElementById("password-form");
const changePwUsernameLabel = document.getElementById("dialog-username");
const changePwInput = document.getElementById("new-password");
const changePwRepeatInput = document.getElementById("new-password-repeat");
const changePwDialogCancelBtn = document.getElementById("close-pw-dialog-btn");
let userIdToChange = null;


function openPasswordDialog(userId, username) {
    changePwUsernameLabel.textContent = username;
    changePwInput.value = '';
    changePwRepeatInput.value = '';
    userIdToChange = userId
    changePwDialog.showModal();
    changePwInput.focus();
}

function closePasswordDialog() {
    changePwDialog.close();
    changePwInput.value = '';
    changePwRepeatInput.value = '';
    changePwRepeatInput.setCustomValidity('');
}

document.querySelectorAll(".change-password-btn").forEach(button => {
    button.addEventListener("click", () => {
        openPasswordDialog(
            button.dataset.userId,
            button.dataset.username
        );
    });
});

changePwInput.addEventListener('input', newPasswordsMatch);
changePwRepeatInput.addEventListener('input', newPasswordsMatch);

changePwForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!newPasswordsMatch()) { return }
    const body = {
        id: userIdToChange,
        newPassword: changePwInput.value
    };
    const res = await fetch('/users/password/change', {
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
        alert('Speichern fehlgeschlagen.');
        location.reload();
    }
});

changePwDialogCancelBtn.addEventListener("click", closePasswordDialog);

//---click out of form bounds closes it---
changePwDialog.addEventListener('click', (e) => {
    if (e.target === changePwDialog) closePasswordDialog();
});
//---esc closes also---
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePasswordDialog();
});

function newPasswordsMatch() {
    if (changePwInput.value !== changePwRepeatInput.value) {
        changePwRepeatInput.setCustomValidity('Passwörter stimmen nicht überein');
        return false;
    } else {
        changePwRepeatInput.setCustomValidity('');
        return true;
    }
}