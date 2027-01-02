const list = document.getElementById('blaster-grid');
const rows = [...list.querySelectorAll('.blaster-card')];
const empty = list.querySelector('.blaster-empty');
const search = document.getElementById('blaster-search');
const searchField = document.getElementById('blaster-search-field');
const filters = [...document.querySelectorAll('[data-filter]')];
const sortButtons = [...list.querySelectorAll('[data-sort]')];

const fields = ['manufacturer', 'series', 'subseries', 'name', 'colorway', 'owner', 'comment'];
const compare = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }).compare;

// Fill the dropdowns with the values that exist in the list
filters.filter((select) => select.dataset.filter !== 'isModded').forEach((select) => {
    const values = new Set(rows.map((row) => row.dataset[select.dataset.filter]).filter(Boolean));
    [...values].sort(compare).forEach((value) => select.add(new Option(value, value)));
});

function applyFilters() {
    const term = search.value.trim().toLowerCase();
    const searched = searchField.value ? [searchField.value] : fields;
    let visible = 0;

    rows.forEach((row) => {
        const matchesSearch = searched.some((key) => row.dataset[key].toLowerCase().includes(term));
        const matchesFilters = filters.every(
            (select) => !select.value || row.dataset[select.dataset.filter] === select.value
        );
        row.hidden = !(matchesSearch && matchesFilters);
        if (!row.hidden) visible++;
    });

    empty.hidden = visible > 0;
}

let sortKey = null;
let direction = 1;

function sortBy(key) {
    direction = key === sortKey ? -direction : 1;
    sortKey = key;

    rows.sort((a, b) => direction * compare(a.dataset[key], b.dataset[key]));
    rows.forEach((row) => list.insertBefore(row, empty));

    sortButtons.forEach((button) => {
        if (button.dataset.sort === key) {
            button.dataset.direction = direction === 1 ? 'asc' : 'desc';
        } else {
            delete button.dataset.direction;
        }
    });
}

search.addEventListener('input', applyFilters);
[searchField, ...filters].forEach((select) => select.addEventListener('change', applyFilters));
sortButtons.forEach((button) => button.addEventListener('click', () => sortBy(button.dataset.sort)));
applyFilters();