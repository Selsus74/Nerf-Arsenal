document.getElementsByName('delete-user-btn').forEach(button => {
    button.addEventListener("click", () => {
        deleteUser(button.dataset.dltuserid);
    });
});

async function deleteUser(userId) {
    if (!confirm('Benutzer wirklich löschen?')) return;
    const body = {
        id: userId
    };
    const res = await fetch('/users/delete', {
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
};