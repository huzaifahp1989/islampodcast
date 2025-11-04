async function render(){
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
  const list = Store.listItems();
  const typeFilter = (window.MEDIA_FILTER_TYPE || '').trim();
  const speakerFilter = (window.MEDIA_SPEAKER_FILTER || '').trim();
  // Only display published items unless moderation mode is off
  const moderation = Store.getModerationMode();
  // Optional filter by media type is set via window.MEDIA_FILTER_TYPE
  const search = document.getElementById('search').value.trim().toLowerCase();
  const topicFilter = document.getElementById('filterTopic').value;
  const container = document.getElementById('library');
  container.innerHTML = '';

  const filtered = list
    .filter(item => !typeFilter || item.type === typeFilter)
    .filter(item => !speakerFilter || (item.speaker||'') === speakerFilter)
    .filter(item => !moderation || (item.status || 'published') === 'published')
    .filter(item => {
    const matchesSearch = !search || [item.title, item.series, item.topic, item.uploader?.displayName].some(v => (v||'').toLowerCase().includes(search));
    const matchesTopic = !topicFilter || item.topic === topicFilter;
    return matchesSearch && matchesTopic;
  });

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'No episodes yet. Record or upload to populate the library.';
    container.appendChild(empty);
    return;
  }

  for (const item of filtered){
    const card = document.createElement('div');
    card.className = 'stream-card';

    // Cover image
    if (item.cover){
      const img = document.createElement('img');
      img.src = item.cover; img.alt = 'Cover';
      img.style.width = '120px'; img.style.height = '120px'; img.style.objectFit = 'cover'; img.style.borderRadius = '8px';
      card.appendChild(img);
    }

    const title = document.createElement('div');
    title.className = 'stream-title';
    title.textContent = item.title;

    const info = document.createElement('div');
    info.className = 'stream-url';
    info.textContent = `${item.type.toUpperCase()} • ${item.topic} • ${item.series||'Standalone'} • by ${item.uploader?.displayName||'Unknown'}`;

    let media;
    if (item.type === 'video' && item.externalUrl){
      media = document.createElement('iframe');
      media.width = '560'; media.height = '315'; media.style.maxWidth = '100%';
      const vid = (item.embedId || '').trim();
      media.src = vid ? `https://www.youtube.com/embed/${vid}` : item.externalUrl;
      media.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      media.allowFullscreen = true;
      // Count a view when the card is clicked
      card.addEventListener('click', ()=>Store.incView(item.id));
    } else {
      media = document.createElement(item.type === 'video' ? 'video' : 'audio');
      media.controls = true; media.preload = 'none';
      // Load blob from IndexedDB
      MediaDB.getMedia(item.id).then(rec => { if (rec && rec.blob) media.src = URL.createObjectURL(rec.blob); });
      media.onplay = () => Store.incView(item.id);
    }

    const actions = document.createElement('div');
    actions.className = 'controls';

    const likeBtn = document.createElement('button');
    likeBtn.className = 'btn'; likeBtn.textContent = `Like (${item.likes})`;
    likeBtn.onclick = () => { Store.incLike(item.id); render(); };

    const voteQuran = document.createElement('button');
    voteQuran.className = 'btn btn-secondary'; voteQuran.textContent = `Vote Quran (${item.votes?.Quran||0})`;
    voteQuran.onclick = () => { Store.vote(item.id, 'Quran'); render(); };

    const voteNasheed = document.createElement('button');
    voteNasheed.className = 'btn btn-secondary'; voteNasheed.textContent = `Vote Nasheed (${item.votes?.Nasheed||0})`;
    voteNasheed.onclick = () => { Store.vote(item.id, 'Nasheed'); render(); };

    const voteTalks = document.createElement('button');
    voteTalks.className = 'btn btn-secondary'; voteTalks.textContent = `Vote Talks (${item.votes?.Talks||0})`;
    voteTalks.onclick = () => { Store.vote(item.id, 'Talks'); render(); };

    actions.appendChild(likeBtn);
    actions.appendChild(voteQuran);
    actions.appendChild(voteNasheed);
    actions.appendChild(voteTalks);

    const stats = document.createElement('div');
    stats.className = 'stream-url';
    const dateStr = new Date(item.createdAt||Date.now()).toLocaleDateString();
    stats.textContent = `Views: ${item.views || 0} • Likes: ${item.likes || 0} • Date: ${dateStr}`;

    const chips = document.createElement('div');
    chips.className = 'stream-url';
    chips.textContent = `Speaker: ${item.speaker||'Unknown'} • Series: ${item.series||'None'} • Type: ${item.type.toUpperCase()}`;

    card.appendChild(title);
    card.appendChild(info);
    card.appendChild(media);
    card.appendChild(actions);
    card.appendChild(chips);
    card.appendChild(stats);

    container.appendChild(card);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  render();
  document.getElementById('search').addEventListener('input', render);
  document.getElementById('filterTopic').addEventListener('change', render);
});
