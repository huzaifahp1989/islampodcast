const storage = {
  getStations() {
    try { return JSON.parse(localStorage.getItem('stations') || '[]'); }
    catch { return []; }
  },
  setStations(stations) { localStorage.setItem('stations', JSON.stringify(stations)); },
};

function renderYear() {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
}

function renderTable() {
  const rows = document.getElementById('rows');
  const stations = storage.getStations();
  rows.innerHTML = '';

  if (stations.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 4;
    td.textContent = 'No stations added yet. Use the form above to add one.';
    td.style.color = '#9aa7b4';
    tr.appendChild(td);
    rows.appendChild(tr);
    return;
  }

  stations.forEach((s, idx) => {
    const tr = document.createElement('tr');

    const name = document.createElement('td');
    name.textContent = s.name || `Station ${idx+1}`;

    const url = document.createElement('td');
    url.textContent = s.url;

    const live = document.createElement('td');
    live.textContent = s.isLive ? 'Yes' : 'No';

    const actions = document.createElement('td');
    const del = document.createElement('button');
    del.className = 'btn btn-secondary';
    del.textContent = 'Delete';
    del.onclick = () => {
      const next = storage.getStations().filter((_, i) => i !== idx);
      storage.setStations(next);
      renderTable();
    };

    const toggle = document.createElement('button');
    toggle.className = 'btn';
    toggle.textContent = s.isLive ? 'Set Not Live' : 'Set Live';
    toggle.onclick = () => {
      const all = storage.getStations();
      all[idx].isLive = !all[idx].isLive;
      storage.setStations(all);
      renderTable();
    };

    actions.appendChild(toggle);
    actions.appendChild(del);

    tr.appendChild(name);
    tr.appendChild(url);
    tr.appendChild(live);
    tr.appendChild(actions);

    rows.appendChild(tr);
  });
}

function handleSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('name');
  const url = document.getElementById('url');
  if (!name.value || !url.value) return;

  const stations = storage.getStations();
  stations.push({ name: name.value.trim(), url: url.value.trim(), isLive: false });
  storage.setStations(stations);

  name.value = '';
  url.value = '';
  renderTable();
}

document.addEventListener('DOMContentLoaded', () => {
  renderYear();
  renderTable();
  document.getElementById('form').addEventListener('submit', handleSubmit);
});

