let mediaStream = null;
let recorder = null;
let chunks = [];
let mode = 'audio'; // or 'video'
let paused = false;

function ui(){
  return {
    submitterName: document.getElementById('submitterName'),
    series: document.getElementById('series'),
    topic: document.getElementById('topic'),
    date: document.getElementById('date'),
    speaker: document.getElementById('speaker'),
    grant: document.getElementById('grant'),
    toggleType: document.getElementById('toggleType'),
    start: document.getElementById('start'),
    pause: document.getElementById('pause'),
    stop: document.getElementById('stop'),
    previewArea: document.getElementById('previewArea')
  };
}

async function grantAccess(){
  const constraints = mode === 'video'
    ? { audio: true, video: { width: { ideal: 1280 }, height: { ideal: 720 } } }
    : { audio: true };
  mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
  const area = ui().previewArea;
  area.innerHTML = '';
  if (mode === 'video') {
    const video = document.createElement('video');
    video.srcObject = mediaStream;
    video.muted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.style.maxWidth = '100%';
    area.appendChild(video);
  } else {
    const msg = document.createElement('div');
    msg.textContent = 'Microphone access granted. Ready to record audio.';
    area.appendChild(msg);
  }
}

function toggleMode(){
  mode = mode === 'audio' ? 'video' : 'audio';
  ui().toggleType.textContent = `Mode: ${mode === 'audio' ? 'Audio' : 'Video'}`;
}

function startRecording(){
  if (!mediaStream) return alert('Please grant access first');
  chunks = [];
  // Prefer mp3 if supported, else webm
  let audioType = 'audio/webm';
  if (mode === 'audio' && typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/mpeg')) {
    audioType = 'audio/mpeg';
  }
  recorder = new MediaRecorder(mediaStream, { mimeType: mode === 'audio' ? audioType : 'video/webm' });
  recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
  recorder.onstop = saveRecording;
  recorder.start();
  ui().stop.disabled = false;
  ui().pause.disabled = false;
  paused = false;
}

function pauseRecording(){
  if (!recorder) return;
  if (!paused){
    try { recorder.pause(); paused = true; ui().pause.textContent = 'Resume'; } catch {}
  } else {
    try { recorder.resume(); paused = false; ui().pause.textContent = 'Pause'; } catch {}
  }
}

function stopRecording(){
  // Stop the recorder (triggers saveRecording)
  if (recorder && recorder.state !== 'inactive') {
    try { recorder.stop(); } catch {}
  }
  // Stop live preview video and camera tracks when in video mode
  const area = ui().previewArea;
  const vid = area ? area.querySelector('video') : null;
  if (vid) {
    try { vid.pause(); } catch {}
    try { vid.srcObject = null; } catch {}
  }
  if (mediaStream) {
    try { mediaStream.getTracks().forEach(t => t.stop()); } catch {}
    mediaStream = null;
  }
  ui().stop.disabled = true;
  ui().pause.disabled = true; ui().pause.textContent = 'Pause'; paused = false;
}

async function saveRecording(){
  const mime = mode === 'audio' && chunks[0] && chunks[0].type ? chunks[0].type : (mode === 'audio' ? 'audio/webm' : 'video/webm');
  const blob = new Blob(chunks, { type: mime });
  const submitterName = ui().submitterName.value.trim(); if (!submitterName) return alert('Your Name is required');
  const series = ui().series.value.trim();
  const topic = ui().topic.value;
  if (!topic) return alert('Select a topic');
  const speaker = ui().speaker.value;
  if (!speaker) return alert('Select a speaker/reciter');
  const dateStr = ui().date.value || new Date().toISOString().slice(0,10);
  const createdAt = new Date(dateStr).getTime();
  const user = Store.getUser();
  if (!user) return alert('Please login first');

  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const title = `${topic} — ${speaker}`;
  const record = { id, type: mode, blob, meta: { title, series, topic, speaker, uploader: user, createdAt } };
  await MediaDB.saveMedia(record);
  const status = Store.getModerationMode() ? 'pending' : 'published';
  const cover = mode === 'audio' ? 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="100%" height="100%" fill="%230b2239"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23fff" font-size="20">AUDIO</text></svg>' : '';
  Store.addItem({ id, type: mode, title, series, topic, speaker, uploader: user, createdAt, cover, status });

  notifyEmail({ id, type: mode, title, series, topic, uploader: user });

  // Show preview of saved media
  const area = ui().previewArea;
  area.innerHTML = '';
  if (mode === 'video') {
    const video = document.createElement('video');
    video.controls = true; video.style.maxWidth = '100%';
    video.src = URL.createObjectURL(blob);
    area.appendChild(video);
  } else {
    const audio = document.createElement('audio');
    audio.controls = true; audio.src = URL.createObjectURL(blob);
    area.appendChild(audio);
  }
  ui().stop.disabled = true;
  alert('Recording saved and published to Library');
}

document.addEventListener('DOMContentLoaded', () => {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
  const authed = requireAuthBanner();
  if (!authed) {
    window.location.href = './login.html';
    return;
  }
  // Default date today
  if (ui().date) ui().date.value = new Date().toISOString().slice(0,10);
  // Populate speakers dropdown
  const speakers = Store.getSpeakers();
  const sel = ui().speaker;
  if (sel){ sel.innerHTML = '<option value="">Select Speaker/Reciter *</option>' + speakers.map(s=>`<option value="${s}">${s}</option>`).join(''); }
  ui().grant.addEventListener('click', grantAccess);
  ui().toggleType.addEventListener('click', ()=>{ toggleMode(); });
  ui().start.addEventListener('click', startRecording);
  ui().pause.addEventListener('click', pauseRecording);
  ui().stop.addEventListener('click', stopRecording);
});
