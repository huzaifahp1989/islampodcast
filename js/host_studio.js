const storage = {
  getStations() { try { return JSON.parse(localStorage.getItem('stations') || '[]'); } catch { return []; } },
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
    td.textContent = 'No stations yet. Add some on External Streams page.';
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
    const toggle = document.createElement('button');
    toggle.className = 'btn';
    toggle.textContent = s.isLive ? 'Set Not Live' : 'Go Live';
    toggle.onclick = () => {
      const all = storage.getStations();
      all[idx].isLive = !all[idx].isLive;
      storage.setStations(all);
      renderTable();
    };

    actions.appendChild(toggle);
    tr.appendChild(name);
    tr.appendChild(url);
    tr.appendChild(live);
    tr.appendChild(actions);
    rows.appendChild(tr);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderYear();
  renderTable();
});

