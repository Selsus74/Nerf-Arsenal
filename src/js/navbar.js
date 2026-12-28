
const NAV_STORAGE_KEY = 'navCollapsed';

function initNav() {
    const navbar = document.getElementById('navbar');
    const toggleNavbar = document.getElementById('nav-toggle');

    const isCollapsed = localStorage.getItem(NAV_STORAGE_KEY) === 'true';
    setCollapsed(navbar, isCollapsed);

    toggleNavbar.addEventListener('click', () => {
        const collapsed = !navbar.classList.contains('collapsed');
        setCollapsed(navbar, collapsed);
        localStorage.setItem(NAV_STORAGE_KEY, collapsed);
    });
}

function setCollapsed(navbar, collapsed) {
    navbar.classList.toggle('collapsed', collapsed);
    document.body.classList.toggle('nav-collapsed', collapsed);
    if (!collapsed) {
        document.documentElement.classList.remove('nav-collapsed-init');
    }
}

document.addEventListener('DOMContentLoaded', initNav);