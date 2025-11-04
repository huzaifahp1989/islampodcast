document.addEventListener('DOMContentLoaded', () => {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  const user = Store.getUser();
  if (!user) { window.location.href = './login.html'; return; }

  const submit = document.getElementById('submitUploads');
  submit.addEventListener('click', async () => {
    const user = Store.getUser();
    if (!user) return alert('Please sign up to upload.');
    const files = document.getElementById('files').files;
    const titleBase = document.getElementById('title').value.trim();
    const series = document.getElementById('series').value.trim();
    const topic = document.getElementById('topic').value;
    if (!files || files.length === 0) return alert('Select audio/video files');
    let count = 0;
    for (const f of files) {
      const arrayBuf = await f.arrayBuffer();
      const blob = new Blob([arrayBuf], { type: f.type || 'application/octet-stream' });
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      await MediaDB.saveMedia({ id, type: f.type.startsWith('video') ? 'video' : 'audio', blob, meta: { title: `${titleBase} ${files.length>1?`#${++count}`:''}`, series, topic, uploader: user, createdAt: Date.now() } });
      Store.addItem({ id, type: f.type.startsWith('video') ? 'video' : 'audio', title: `${titleBase} ${files.length>1?`#${count}`:''}`, series, topic, uploader: user, createdAt: Date.now() });
      notifyEmail({ id, type: f.type.startsWith('video') ? 'video' : 'audio', title: `${titleBase} ${files.length>1?`#${count}`:''}`, series, topic, uploader: user });
    }
    alert('Uploads completed and published to Library');
    window.location.href = './library.html';
  });
});
