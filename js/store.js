// App-level storage for metadata, likes, views, votes, requests (localStorage)
const Store = (function(){
  const LS = {
    items: 'items', // [{id, type, title, series, topic, uploader, createdAt, likes, views, votes, speaker, cover, status, externalUrl}]
    user: 'user',
    requests: 'requests', // [{title, category, createdAt}]
    speakers: 'speakers', // [string]
    settings: 'settings', // { moderation_mode: boolean }
  };

  function read(key, fallback){
    try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
    catch { return fallback; }
  }
  function write(key, value){ localStorage.setItem(key, JSON.stringify(value)); }

  function getUser(){ return read(LS.user, null); }
  function setUser(user){ write(LS.user, user); }

  function addItem(meta){
    const all = read(LS.items, []);
    const defaults = { likes: 0, views: 0, votes: { Quran: 0, Nasheed: 0, Talks: 0 } };
    all.unshift({ ...defaults, ...meta });
    write(LS.items, all);
    return meta.id;
  }
  function listItems(){ return read(LS.items, []); }
  function updateItem(id, updater){
    const all = read(LS.items, []);
    const idx = all.findIndex(i => i.id === id);
    if (idx >= 0) { all[idx] = { ...all[idx], ...updater(all[idx]) }; write(LS.items, all); }
  }
  function incLike(id){ updateItem(id, (i)=>({ likes: i.likes + 1 })); }
  function incView(id){ updateItem(id, (i)=>({ views: i.views + 1 })); }
  function vote(id, category){ updateItem(id, (i)=>({ votes: { ...i.votes, [category]: (i.votes?.[category]||0) + 1 } })); }

  function addRequest(title, category){
    const reqs = read(LS.requests, []);
    reqs.unshift({ title, category, createdAt: Date.now() });
    write(LS.requests, reqs);
  }
  function listRequests(){ return read(LS.requests, []); }

  // Speakers list management
  function getSpeakers(){
    const defaults = [
      'Shaikh Suleman Moola',
      'Mufti Taqi Usmani',
      'Mufti Shabbir Ahmad',
      'Shaykh Yusuf Motala',
      'Shaikh Salim Dhorat',
      'Shaikh Hasan Ali',
      'Mufti Menk'
    ];
    const list = read(LS.speakers, defaults);
    // Ensure array of unique strings
    return Array.from(new Set((list||[]).filter(s => typeof s === 'string' && s.trim())));
  }
  function setSpeakers(list){ write(LS.speakers, Array.from(new Set((list||[]).filter(s => typeof s === 'string' && s.trim())))); }
  function addSpeaker(name){ const list = getSpeakers(); list.push(name); setSpeakers(list); }
  function removeSpeaker(name){ const list = getSpeakers().filter(s => s !== name); setSpeakers(list); }

  // Settings: moderation mode
  function getSettings(){ return read(LS.settings, { moderation_mode: false }); }
  function setSettings(settings){ write(LS.settings, { ...getSettings(), ...(settings||{}) }); }
  function getModerationMode(){ return !!getSettings().moderation_mode; }
  function setModerationMode(on){ setSettings({ moderation_mode: !!on }); }

  return { getUser, setUser, addItem, listItems, updateItem, incLike, incView, vote, addRequest, listRequests, getSpeakers, setSpeakers, addSpeaker, removeSpeaker, getSettings, setSettings, getModerationMode, setModerationMode };
})();

function notifyEmail(meta){
  const subject = encodeURIComponent('New Recording Submitted');
  const body = encodeURIComponent(`Title: ${meta.title}\nType: ${meta.type}\nTopic: ${meta.topic}\nSeries: ${meta.series||''}\nUploader: ${meta.uploader?.displayName||''} (${meta.uploader?.email||''})\nID: ${meta.id}`);
  const mailto = `mailto:imediac786@gmail.com?subject=${subject}&body=${body}`;
  // Open user's email client to send; for production, replace with server-side email
  try { window.open(mailto, '_blank'); } catch {}
}
