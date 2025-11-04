function setSpeakerFilterFromParam(){
  const params = new URLSearchParams(location.search);
  const s = params.get('s') || '';
  window.MEDIA_SPEAKER_FILTER = s;
  const header = document.getElementById('speakerHeader');
  if (header){ header.textContent = s ? `Episodes by ${s}` : 'All Episodes'; }
}

function renderSpeakers(){
  const container = document.getElementById('speakersList');
  if (!container) return;
  const items = Store.listItems();
  const counts = {};
  for (const it of items){
    const sp = (it.speaker||'').trim();
    if (!sp) continue;
    counts[sp] = (counts[sp]||0) + 1;
  }
  const list = Object.keys(counts).sort((a,b)=>a.localeCompare(b));
  if (list.length === 0){
    container.innerHTML = '<div class="empty"><div class="empty-title">No speakers yet</div><p class="empty-text">Record or upload content with a speaker name to populate this list.</p></div>';
    return;
  }
  container.innerHTML = '';
  list.forEach(name => {
    const card = document.createElement('div');
    card.className = 'stream-card';
    const title = document.createElement('div'); title.className = 'stream-title'; title.textContent = name;
    const url = document.createElement('div'); url.className = 'stream-url'; url.textContent = `${counts[name]} episode(s)`;
    const actions = document.createElement('div'); actions.className = 'controls';
    const btn = document.createElement('a'); btn.className = 'btn'; btn.textContent = 'View Episodes'; btn.href = `./speakers.html?s=${encodeURIComponent(name)}`;
    actions.appendChild(btn);
    card.appendChild(title); card.appendChild(url); card.appendChild(actions);
    container.appendChild(card);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
  setSpeakerFilterFromParam();
  renderSpeakers();
});
