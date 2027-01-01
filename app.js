// ====== CONFIG: your Cloudflare Worker URL ======
const WORKER_URL = 'https://shaek-ai.islamdhormo407.workers.dev';
// ================================================
const PARENT_ORIGIN = 'https://www.free4talk.com';
const standalone = window.parent === window;
const $ = (id) => document.getElementById(id);

const STYLE_RULE = 'Same language. 1-2 sentence answer + short Evidence bullets (Quran Surah:Ayah, Hadith ref). Under 130 words.';
const STEPS = ['Thinking...', 'Checking Quran & authentic Hadith...', 'Reviewing scholarly evidence...', 'Preparing a concise answer...'];
const cache = new Map();

let me = null, participants = [], history = [], busy = false, recognition = null;
let thinkTimer = null, thinkStart = 0, typingRaf = 0;
const TYPING_MS = 15000;
const seenParticipants = new Set();

const hr = new Date().getHours();
$('greeting').textContent = 'Good ' + (hr < 12 ? 'Morning' : hr < 18 ? 'Afternoon' : 'Evening');

function esc(s) { return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function inline(s) { return s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>'); }
function renderMarkdown(text) {
  const out = []; let list = false;
  for (const raw of esc(text).split('\n')) {
    const line = raw.trim();
    const li = line.match(/^[-*•]\s+(.*)/) || line.match(/^\d+[.)]\s+(.*)/);
    if (li) { if (!list) { out.push('<ul>'); list = true; } out.push('<li>' + inline(li[1]) + '</li>'); continue; }
    if (list) { out.push('</ul>'); list = false; }
    if (!line) continue;
    if (line.startsWith('&gt;')) out.push('<blockquote>' + inline(line.replace(/^&gt;\s?/, '')) + '</blockquote>');
    else out.push('<p>' + inline(line) + '</p>');
  }
  if (list) out.push('</ul>');
  return out.join('');
}

function profileUrl(type, id, extra = '') {
  return `${PARENT_ORIGIN}/external-app-client.html?type=${type}&id=${encodeURIComponent(id)}${extra}`;
}
function mkFrame(src, cls) {
  const f = document.createElement('iframe');
  f.src = src; f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
  if (cls) f.className = cls;
  return f;
}
function getHost() { return participants.find((p) => p.role === 'OWNER') || me; }

function render() {
  $('hero').hidden = history.length > 0 || busy;
  $('messages').hidden = history.length === 0 && !busy;
  const box = $('messages');
  box.innerHTML = '';
  for (const m of history) {
    const row = document.createElement('div');
    if (m.role === 'user') {
      row.className = 'row q';
      if (!standalone && m.from) row.appendChild(mkFrame(profileUrl('name', m.from, '&fontSize=12px&color=%236b6a65&fontWeight=600'), 'who'));
      const b = document.createElement('div'); b.className = 'bubble'; b.textContent = m.text;
      row.appendChild(b);
    } else {
      row.className = 'row a' + (m.err ? ' err' : '');
      const img = document.createElement('img'); img.src = 'logo.png'; row.appendChild(img);
      const body = document.createElement('div'); body.className = 'body';
      const head = m.secs && !m.err
        ? `<details class="thought"><summary>Thought for ${m.secs}s</summary><div>Checked Quran, Hadith and scholarly sources, then wrote the shortest answer with evidence.</div></details>`
        : '';
      m.head = head;
      if (m.typing) { body.innerHTML = head + renderMarkdown(m.shown || '') + '<span class="cursor"></span>'; m.bodyEl = body; }
      else body.innerHTML = head + renderMarkdown(m.text);
      row.appendChild(body);
    }
    box.appendChild(row);
  }
  if (busy) {
    const row = document.createElement('div'); row.className = 'row a';
    row.innerHTML = '<img src="logo.png"><div class="body"><div class="thinking"><span class="dot"></span><span class="shimmer" id="thinkTxt">Thinking...</span></div></div>';
    box.appendChild(row);
  }
  box.scrollTop = box.scrollHeight;
}

function startThinking() {
  thinkStart = Date.now(); let i = 0;
  clearInterval(thinkTimer);
  thinkTimer = setInterval(() => {
    i = (i + 1) % STEPS.length;
    const t = $('thinkTxt'); if (t) t.textContent = STEPS[i];
  }, 1800);
}
function stopThinking() { clearInterval(thinkTimer); return Math.max(1, Math.round((Date.now() - thinkStart) / 1000)); }

function animateAnswer(msg) {
  cancelAnimationFrame(typingRaf);
  msg.typing = true; msg.shown = '';
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / TYPING_MS);
    msg.shown = msg.text.slice(0, Math.floor(msg.text.length * p));
    const el = msg.bodyEl, box = $('messages');
    if (el && el.isConnected) {
      const near = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
      el.innerHTML = msg.head + renderMarkdown(msg.shown) + (p < 1 ? '<span class="cursor"></span>' : '');
      if (near) box.scrollTop = box.scrollHeight;
    }
    if (p < 1) typingRaf = requestAnimationFrame(step);
    else { msg.typing = false; msg.shown = msg.text; }
  };
  typingRaf = requestAnimationFrame(step);
}

function renderPeople() {
  $('count').textContent = participants.length || 1;
  const box = $('people'); box.innerHTML = '';
  const host = getHost();
  participants.filter((p) => !host || p.id !== host.id).forEach((p) => box.appendChild(mkFrame(profileUrl('avatar', p.id))));
  if (host) {
    const el = $('me'); el.textContent = '';
    el.appendChild(mkFrame(profileUrl('avatar', host.id)));
    const hn = $('hostName');
    hn.src = profileUrl('name', host.id, '&fontSize=20px&fontWeight=600&color=%2316a34a&fontFamily=Georgia,serif&whiteSpace=nowrap');
    hn.hidden = false;
    $('comma').hidden = false;
  } else { $('hostName').hidden = true; $('comma').hidden = true; }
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
    case 'ME': me = m.data; renderPeople(); render(); break;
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
    case 'MESSAGE': {
      const d = m.data || {};
      if (d.type === 'QUESTION' && typeof d.text === 'string') history.push({ role: 'user', text: d.text.slice(0, 4000), from: m.from });
      else if (d.type === 'ANSWER' && typeof d.text === 'string') {
        const a = { role: 'assistant', text: d.text.slice(0, 8000), err: !!d.err, secs: Number(d.secs) || 0 };
        history.push(a); render();
        if (!a.err) animateAnswer(a);
        break;
      }
      else if (d.type === 'CLEAR') history = [];
      else if (d.type === 'SYNC_STATE' && Array.isArray(d.history) && !history.length)
        history = d.history.slice(-50).map((x) => ({ role: x.role === 'user' ? 'user' : 'assistant', text: String(x.text).slice(0, 8000), err: !!x.err, secs: Number(x.secs) || 0, from: typeof x.from === 'string' ? x.from : undefined }));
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
  $('input').value = ''; $('input').style.height = 'auto';
  history.push({ role: 'user', text, from: me ? me.id : undefined });
  broadcast({ type: 'QUESTION', text });
  startThinking(); render();
  let secs = 1;
  try {
    if (WORKER_URL.includes('YOUR-WORKER')) throw new Error('Set WORKER_URL in app.js.');
    const model = $('model').value, madhab = $('madhab').value;
    const key = `${model}|${madhab}|${text.toLowerCase()}`;
    let reply = cache.get(key);
    if (!reply) {
      const messages = history.filter((x) => !x.err).slice(-4).map((x) => ({ role: x.role, content: x.text.slice(0, 500) }));
      const last = messages[messages.length - 1];
      last.content = last.content + '\n[' + STYLE_RULE + ']';
      const r = await fetch(WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, model, madhab }),
      });
      const j = await r.json();
      if (!r.ok || j.error) throw new Error(j.error || 'Request failed');
      reply = j.reply;
      cache.set(key, reply);
    }
    secs = stopThinking();
    const ans = { role: 'assistant', text: reply, secs };
    history.push(ans);
    broadcast({ type: 'ANSWER', text: reply, secs });
    busy = false; $('send').disabled = false;
    render(); animateAnswer(ans);
    return;
  } catch (err) {
    stopThinking();
    history.push({ role: 'assistant', text: 'Error: ' + err.message, err: true });
  }
  busy = false; $('send').disabled = false;
  render();
}

function clearAll() { cancelAnimationFrame(typingRaf); history = []; broadcast({ type: 'CLEAR' }); render(); }

$('send').onclick = ask;
$('input').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); } });
$('input').addEventListener('input', (e) => { e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px'; });
$('newChat').onclick = clearAll;
$('plus').onclick = clearAll;
$('mic').onclick = () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return alert('Voice input not supported in this browser.');
  recognition = new SR();
  recognition.onresult = (ev) => { $('input').value = ev.results[0][0].transcript; };
  recognition.start();
};

$('comma').hidden = true;
render();
renderPeople();
if (!standalone) window.parent.postMessage({ cmd: 'READY' }, PARENT_ORIGIN);
