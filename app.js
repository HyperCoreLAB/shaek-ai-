// ====== CONFIG: paste your Cloudflare Worker URL here ======
const WORKER_URL = 'https://shaek-ai.islamdhormo407.workers.dev';
// ===========================================================
const PARENT_ORIGIN = 'https://www.free4talk.com';
const standalone = window.parent === window;
const $ = (id) => document.getElementById(id);

let me = null, participants = [], history = [], busy = false, recognition = null;
const seenParticipants = new Set();

// greeting
const h = new Date().getHours();
$('greeting').textContent = 'Good ' + (h < 12 ? 'Morning' : h < 18 ? 'Afternoon' : 'Evening');

function render() {
  $('hero').hidden = history.length > 0;
  $('messages').hidden = history.length === 0;
  const box = $('messages');
  box.innerHTML = '';
  for (const m of history) {
    const d = document.createElement('div');
    d.className = 'msg ' + (m.role === 'user' ? 'q' : m.err ? 'a err' : 'a');
    d.textContent = m.text;
    box.appendChild(d);
  }
  box.scrollTop = box.scrollHeight;
}

function profileUrl(type, id) {
  return `${PARENT_ORIGIN}/external-app-client.html?type=${type}&id=${encodeURIComponent(id)}&fontSize=12px`;
}
function renderPeople() {
  $('count').textContent = participants.length || 1;
  const box = $('people');
  box.innerHTML = '';
  participants.filter((p) => !me || p.id !== me.id).forEach((p) => {
    const f = document.createElement('iframe');
    f.src = profileUrl('avatar', p.id);
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    f.style.background = 'transparent';
    box.appendChild(f);
  });
  if (me) {
    const el = $('me');
    el.textContent = '';
    const f = document.createElement('iframe');
    f.src = profileUrl('avatar', me.id);
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    el.appendChild(f);
  }
}

function broadcast(data, onlyTo) {
  if (standalone || !me) return;
  const ids = onlyTo || participants.map((p) => p.id).filter((id) => id !== me.id);
  if (!ids.length) return;
  window.parent.postMessage({ cmd: 'MESSAGE', protocol: 'TCP', to: ids.join('|'), data }, PARENT_ORIGIN);
}

window.addEventListener('message', (e) => {
  if (e.source !== window.parent || e.origin !== PARENT_ORIGIN) return;
  const m = e.data;
  if (!m || typeof m !== 'object') return;
  switch (m.cmd) {
    case 'ME': me = m.data; renderPeople(); break;
    case 'PARTICIPANT_LIST': {
      participants = Array.isArray(m.data) ? m.data : [];
      const fresh = participants.filter((p) => me && p.id !== me.id && !seenParticipants.has(p.id));
      participants.forEach((p) => seenParticipants.add(p.id));
      if (fresh.length && me && me.role === 'OWNER' && history.length)
        broadcast({ type: 'SYNC_STATE', history }, fresh.map((p) => p.id));
      renderPeople();
      break;
    }
    case 'DISPLAY_MODE':
      document.body.classList.toggle('min', m.data === 'MINIMIZED');
      if (m.data === 'MINIMIZED') stopAudio();
      break;
    case 'READY': break;
    case 'MESSAGE': {
      const d = m.data || {};
      if (d.type === 'QUESTION' && typeof d.text === 'string') history.push({ role: 'user', text: d.text.slice(0, 4000) });
      else if (d.type === 'ANSWER' && typeof d.text === 'string') history.push({ role: 'assistant', text: d.text.slice(0, 8000), err: !!d.err });
      else if (d.type === 'CLEAR') history = [];
      else if (d.type === 'SYNC_STATE' && Array.isArray(d.history) && !history.length)
        history = d.history.slice(-50).map((x) => ({ role: x.role === 'user' ? 'user' : 'assistant', text: String(x.text).slice(0, 8000), err: !!x.err }));
      render();
      break;
    }
  }
});

function stopAudio() {
  try { if (recognition) recognition.stop(); } catch {}
  if (window.speechSynthesis) speechSynthesis.cancel();
}

async function ask() {
  const text = $('input').value.trim();
  if (!text || busy) return;
  busy = true; $('send').disabled = true;
  $('input').value = '';
  history.push({ role: 'user', text });
  broadcast({ type: 'QUESTION', text });
  render();
  try {
    if (WORKER_URL.includes('YOUR-WORKER')) throw new Error('Set WORKER_URL in app.js to your Cloudflare Worker URL.');
    const messages = history.filter((x) => !x.err).slice(-10).map((x) => ({ role: x.role, content: x.text }));
    const r = await fetch(WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, model: $('model').value, madhab: $('madhab').value }),
    });
    const j = await r.json();
    if (!r.ok || j.error) throw new Error(j.error || 'Request failed');
    history.push({ role: 'assistant', text: j.reply });
    broadcast({ type: 'ANSWER', text: j.reply });
  } catch (err) {
    history.push({ role: 'assistant', text: 'Error: ' + err.message, err: true });
  }
  busy = false; $('send').disabled = false;
  render();
}

function clearAll() {
  history = [];
  broadcast({ type: 'CLEAR' });
  render();
}

$('send').onclick = ask;
$('input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); }
});
$('input').addEventListener('input', (e) => {
  e.target.style.height = 'auto';
  e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px';
});
$('newChat').onclick = clearAll;
$('plus').onclick = clearAll;
$('mic').onclick = () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return alert('Voice input not supported in this browser.');
  recognition = new SR();
  recognition.onresult = (ev) => { $('input').value = ev.results[0][0].transcript; };
  recognition.start();
};

render();
renderPeople();
if (!standalone) window.parent.postMessage({ cmd: 'READY' }, PARENT_ORIGIN);
