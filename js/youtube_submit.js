function getVideoId(url){
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1);
    if (u.hostname.includes('youtube.com')){
      const v = u.searchParams.get('v');
      if (v) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      const idx = parts.indexOf('embed');
      if (idx !== -1 && parts[idx+1]) return parts[idx+1];
    }
  } catch(e){}
  return '';
}

function bestThumb(vid){
  // Prefer maxresdefault, fallback to hqdefault
  return `https://img.youtube.com/vi/${vid}/maxresdefault.jpg`;
}

async function fetchOEmbed(url){
  const endpoint = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`;
  const res = await fetch(endpoint);
  if (!res.ok) throw new Error('Failed to fetch oEmbed');
  return await res.json(); // {title, thumbnail_url, html}
}

function populateSpeakers(){
  const select = document.getElementById('speaker');
  const speakers = Store.getSpeakers();
  select.innerHTML = '<option value="">Select Speaker/Reciter *</option>';
  for (const s of speakers){
    const opt = document.createElement('option'); opt.value = s; opt.textContent = s; select.appendChild(opt);
  }
}

function requireAuth(){
  const user = Store.getUser();
  const banner = document.getElementById('auth-warning');
  if (!user){
    if (banner) banner.classList.remove('hidden');
  } else {
    if (banner) banner.classList.add('hidden');
  }
  return !!user;
}

document.addEventListener('DOMContentLoaded', () => {
  const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
  const date = document.getElementById('date'); if (date) date.valueAsDate = new Date();
  populateSpeakers();
  requireAuth();

  const form = document.getElementById('yt-form');
  const urlInput = document.getElementById('ytUrl');
  const overrideTitle = document.getElementById('overrideTitle');
  const submitterName = document.getElementById('submitterName');
  const topic = document.getElementById('topic');
  const series = document.getElementById('series');
  const speaker = document.getElementById('speaker');
  const preview = document.getElementById('preview');
  const previewArea = document.getElementById('previewArea');

  async function updatePreview(){
    const url = urlInput.value.trim();
    const vid = getVideoId(url);
    if (!vid){ preview.style.display='none'; return; }
    preview.style.display='block';
    previewArea.innerHTML = `<iframe width="560" height="315" style="max-width:100%" src="https://www.youtube.com/embed/${vid}" title="YouTube video" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  }

  urlInput.addEventListener('input', updatePreview);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!requireAuth()){ window.location.href = './login.html'; return; }

    const url = urlInput.value.trim();
    const vid = getVideoId(url);
    if (!vid){ alert('Please enter a valid YouTube URL'); return; }

    let data;
    try {
      data = await fetchOEmbed(url);
    } catch(err){
      console.warn('oEmbed failed', err);
    }

    const title = (overrideTitle.value.trim() || data?.title || 'YouTube Video');
    const thumb = bestThumb(vid);
    const user = Store.getUser();
    const moderationOn = Store.getModerationMode();
    const newItem = {
      id: `yt_${vid}_${Date.now()}`,
      type: 'video',
      title,
      series: series.value.trim() || '',
      topic: topic.value,
      speaker: speaker.value,
      uploader: user,
      createdAt: Date.now(),
      status: moderationOn ? 'pending' : 'published',
      cover: thumb,
      externalUrl: url,
      embedId: vid
    };

    Store.addItem(newItem);
    Store.notifyEmail({
      to: 'imediac786@gmail.com',
      subject: `New YouTube submission: ${newItem.title}`,
      body: `Topic: ${newItem.topic}\nSpeaker: ${newItem.speaker}\nURL: ${url}`
    });

    alert(moderationOn ? 'Submitted for review' : 'Published');
    window.location.href = './video.html';
  });
});
