function renderTopVoted(){
  const container = document.getElementById('topVoted');
  container.innerHTML = '';
  const items = Store.listItems();
  // Compute a score per category; show top items across Quran, Nasheed, Talks
  const scored = items.map(i => ({
    item: i,
    score: (i.votes?.Quran||0) + (i.votes?.Nasheed||0) + (i.votes?.Talks||0) + (i.likes||0)
  })).sort((a,b)=>b.score-a.score).slice(0, 10);

  if (scored.length === 0){
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'No votes yet. Vote items in the Library or submit a request below.';
    container.appendChild(empty);
    return;
  }

  for (const s of scored){
    const card = document.createElement('div');
    card.className = 'stream-card';
    const title = document.createElement('div'); title.className = 'stream-title'; title.textContent = s.item.title;
    const info = document.createElement('div'); info.className = 'stream-url'; info.textContent = `${s.item.topic} • Likes ${s.item.likes||0} • Total Votes ${s.score - (s.item.likes||0)}`;
    const media = document.createElement(s.item.type === 'video' ? 'video' : 'audio'); media.controls=true; media.preload='none';
    MediaDB.getMedia(s.item.id).then(rec => { if (rec && rec.blob) media.src = URL.createObjectURL(rec.blob); });
    card.appendChild(title); card.appendChild(info); card.appendChild(media);
    container.appendChild(card);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
  renderTopVoted();
  const submitBtn = document.getElementById('submitRequest');
  if (submitBtn){
    submitBtn.addEventListener('click', ()=>{
      const categoryEl = document.getElementById('voteCategory');
      const titleEl = document.getElementById('requestTitle');
      const category = categoryEl ? categoryEl.value : 'General';
      const title = titleEl ? titleEl.value.trim() : '';
      if (!title) return alert('Enter a request title');
      Store.addRequest(title, category);
      alert('Request submitted');
    });
  }
});
