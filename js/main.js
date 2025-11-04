// Simple client-side state helpers
const storage = {
  getStations() {
    try { return JSON.parse(localStorage.getItem('stations') || '[]'); }
    catch { return []; }
  },
  setStations(stations) {
    localStorage.setItem('stations', JSON.stringify(stations));
  },
};

function renderYear() {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
}

function renderStreams() {
  const streamsEl = document.getElementById('streams');
  const emptyEl = document.getElementById('empty-state');
  const banner = document.getElementById('live-status');
  if (!streamsEl || !emptyEl || !banner) return; // Home no longer shows Live Radio list

  const stations = storage.getStations();
  const defaultUrl = 'https://a4.asurahosting.com:7820/radio.mp3';
  const hasDefault = stations.some(s => s.url === defaultUrl);
  const defaultStation = { name: 'IslamMediaHub Radio', url: defaultUrl, isLive: true };
  const active = [ ...(hasDefault ? [] : [defaultStation]) , ...stations.filter(s => !!s.isLive) ];

  // Status banner
  if (active.length > 0) {
    banner.classList.remove('hidden');
    banner.textContent = `${active.length} active stream${active.length > 1 ? 's' : ''} right now`;
  } else {
    banner.classList.add('hidden');
  }

  // Render
  streamsEl.innerHTML = '';

  if (active.length === 0) {
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  active.forEach((station, idx) => {
    const card = document.createElement('div');
    card.className = 'stream-card';

    const title = document.createElement('div');
    title.className = 'stream-title';
    title.textContent = station.name || `Station ${idx + 1}`;

    const url = document.createElement('div');
    url.className = 'stream-url';
    url.textContent = station.url;

    const controls = document.createElement('div');
    controls.className = 'controls';

    const audio = document.createElement('audio');
    audio.controls = true;
    audio.preload = 'none';
    audio.src = station.url;

    const stopBtn = document.createElement('button');
    stopBtn.className = 'btn btn-secondary';
    stopBtn.textContent = 'Stop';
    stopBtn.onclick = () => { audio.pause(); audio.currentTime = 0; };

    controls.appendChild(audio);
    controls.appendChild(stopBtn);

    card.appendChild(title);
    card.appendChild(url);
    card.appendChild(controls);

    streamsEl.appendChild(card);
  });
}

function initTopPlayer() {
  const titleEl = document.getElementById('top-station');
  const audioEl = document.getElementById('topAudio');
  const playBtn = document.getElementById('topPlay');
  const stopBtn = document.getElementById('topStop');
  const inner = document.querySelector('.top-player-inner');
  if (!titleEl || !audioEl || !playBtn || !stopBtn) return;

  const defaultUrl = 'https://a4.asurahosting.com:7820/radio.mp3';
  const current = { name: 'IslamMediaHub Radio', url: defaultUrl };

  titleEl.textContent = current?.name || 'Live Station';
  audioEl.src = current?.url || defaultUrl;

  playBtn.addEventListener('click', () => { audioEl.play(); });
  stopBtn.addEventListener('click', () => { audioEl.pause(); audioEl.currentTime = 0; });

  audioEl.addEventListener('play', () => { inner && inner.classList.add('playing'); });
  audioEl.addEventListener('pause', () => { inner && inner.classList.remove('playing'); });
  audioEl.addEventListener('ended', () => { inner && inner.classList.remove('playing'); });
}

async function renderLatest(){
  const container = document.getElementById('latest');
  if (!container) return;
  container.innerHTML = '';
  const items = Store.listItems().slice(0, 6);
  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'No podcast uploads yet. Upload or record to see latest here.';
    container.appendChild(empty);
    return;
  }
  for (const item of items){
    const card = document.createElement('div');
    card.className = 'stream-card';
    const title = document.createElement('div');
    title.className = 'stream-title';
    title.textContent = item.title;
    const info = document.createElement('div');
    info.className = 'stream-url';
    info.textContent = `${item.type.toUpperCase()} • ${item.topic} • ${item.series||'Standalone'} • by ${item.uploader?.displayName||'Unknown'}`;
    const media = document.createElement(item.type === 'video' ? 'video' : 'audio');
    media.controls = true; media.preload = 'none';
    MediaDB.getMedia(item.id).then(rec => { if (rec && rec.blob) media.src = URL.createObjectURL(rec.blob); });
    card.appendChild(title);
    card.appendChild(info);
    card.appendChild(media);
    container.appendChild(card);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderYear();
  initTopPlayer();
  renderStreams();
  renderLatest();
  initHomeTabs();
});

function initHomeTabs(){
  const btns = document.querySelectorAll('.home-tab-btn');
  const panels = document.querySelectorAll('.home-panel');
  if (btns.length === 0 || panels.length === 0) return;
  const setActive = (tab) => {
    btns.forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    panels.forEach(p => p.classList.toggle('active', p.dataset.tab === tab));
    if (tab === 'requests' && typeof renderTopVoted === 'function') {
      try { renderTopVoted(); } catch {}
    }
  };
  btns.forEach(b => b.addEventListener('click', () => setActive(b.dataset.tab)));
  // Initialize default active state
  const activeBtn = document.querySelector('.home-tab-btn.active');
  setActive(activeBtn ? activeBtn.dataset.tab : 'features');
}
