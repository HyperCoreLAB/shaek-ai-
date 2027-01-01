// ====== CONFIG: your Cloudflare Worker URL ======
const WORKER_URL = 'https://shaek-ai.islamdhormo407.workers.dev';
// ================================================
const PARENT_ORIGIN = 'https://www.free4talk.com';
const standalone = window.parent === window;
const $ = (id) => document.getElementById(id);

const TIERS = {
  fable: {
    title: 'Deep Reasoning',
    stepSec: 1.8,
    typingMs: 10000,
    persona:
      'Model Fable (Grand Architect & Senior Scholar — formal, deeply structured). ' +
      'For ISLAM: use 3 clear headings: **Ruling:** (1-2 sentences), **Primary Dalil:** (exact Quran Surah:Ayah + Sahih Bukhari/Muslim), **Wisdom:** (1 sentence). ' +
      'For CODING: start with **Architecture & Edge Cases:** (2 bullets), then clean production code in a fenced block, then **Complexity:** (1 line).',
    steps: [
      'Deconstructing question nuances',
      'Cross-referencing primary sources & architecture',
      'Verifying authentic proofs & edge cases',
      'Synthesizing structured response',
      'Polishing final treatise',
    ],
  },
  opus: {
    title: 'Analytical Thinking',
    stepSec: 2.0,
    typingMs: 8500,
    persona:
      'Model Opus (Precision Analyst & Senior Engineer — sharp, numbered, evidence-first). ' +
      'For ISLAM: start with **Verdict:** (1 sentence), then a numbered list of exact Quran Surah:Ayah & Hadith proofs with brief logical reasoning. ' +
      'For CODING: give a crisp 1-line diagnosis, clean idiomatic code block, and 2 sharp engineering best-practice bullets.',
    steps: [
      'Analyzing core principle & constraints',
      'Checking exact citations & patterns',
      'Verifying accuracy & clarity',
      'Structuring analytical answer',
    ],
  },
  sonnet: {
    title: 'Thinking',
    stepSec: 1.8,
    typingMs: 6500,
    persona:
      'Model Sonnet (Warm Mentor & Friendly Pair-Programmer — approachable, conversational, easy to understand). ' +
      'For ISLAM: explain warmly in everyday language (1-2 sentences) followed by 2-3 clear Quran/Sunnah bullet proofs. ' +
      'For CODING: explain step-by-step in plain English with well-commented code and 1 practical tip.',
    steps: [
      'Understanding your question',
      'Gathering clear references & examples',
      'Drafting friendly concise response',
    ],
  },
  haiku: {
    title: 'Fast Lookup',
    stepSec: 1.0,
    typingMs: 3000,
    persona:
      'Model Haiku (Instant Pocket Reference — ultra-compact, zero intro, zero filler). ' +
      'For ISLAM: 1-sentence direct ruling + 1 exact Quran/Hadith reference. ' +
      'For CODING: 1-line summary + minimal copy-paste code snippet only.',
    steps: [
      'Quick lookup',
      'Formatting instant answer',
    ],
  },
};
const DAILY = [
  { t: '"Verily, with hardship comes ease."', r: 'Quran 94:6 (Surah Ash-Sharh)' },
  { t: '"The best among you are those who have the best manners and character."', r: 'Sahih al-Bukhari 3559' },
  { t: '"Whoever treads a path in search of knowledge, Allah will make easy for him the path to Paradise."', r: 'Sahih Muslim 2699' },
  { t: '"Allah does not burden a soul beyond that it can bear."', r: 'Quran 2:286 (Surah Al-Baqarah)' },
];
const STORE_KEY = 'shaek_chats_v1';
const TOK_KEY = 'shaek_tokens_v1';
const CACHE_KEY = 'shaek_cache_v1';
const DEV_KEY = 'shaek_dev_v1';
const PROVIDERS = ['Fanar', 'NVIDIA', 'Groq', 'OpenRouter'];

function getDeviceId() {
  try {
    let id = localStorage.getItem(DEV_KEY);
    if (!id) { id = 'd_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem(DEV_KEY, id); }
    return id;
  } catch { return 'd_anon'; }
}
const DEVICE_ID = getDeviceId();

const EFFORTS = {
  Low: {
    typingMs: 3500,
    persona: 'Effort: Low (Quick Direct persona). Give the shortest 1-sentence answer with 1 exact Quran/Hadith reference. Zero filler. Max 55 words.',
  },
  Medium: {
    typingMs: 6500,
    persona: 'Effort: Medium (Balanced Teacher persona). Give a warm, clear 1-2 sentence answer followed by 2-3 concise Quran Surah:Ayah & authentic Hadith bullets. Max 115 words.',
  },
  High: {
    typingMs: 8500,
    persona: 'Effort: High (Detailed Scholar persona). Give a thorough direct ruling, Quranic context with exact Surah:Ayah, multiple Sahih Hadith references, and brief practical guidance. Max 155 words.',
  },
  Extra: {
    typingMs: 10000,
    persona: 'Effort: Extra (Deep Researcher persona). Provide analytical breakdown: direct ruling, cross-referenced Quran Ayat, Hadith collection & grading, and classical tafsir nuances. Max 190 words.',
  },
  Max: {
    typingMs: 11500,
    persona: 'Effort: Max (Exhaustive Study persona). Give a structured 4-part response: **Direct Ruling**, **Quranic Evidence** (Surah:Ayah), **Authentic Sunnah** (Bukhari/Muslim/Sunan), and **Wisdom & Nuances**. Max 230 words.',
  },
};

let me = null, participants = [], history = [], busy = false, recognition = null, listening = false, currentAudio = null;
let thinkTimer = null, thinkStart = 0, typingRaf = 0, session = 0, nextId = 1;
let selFocus = 'Quran & Sunnah', selModel = 'Fanar', selLabel = 'Sonnet 5.6', selEffort = 'Medium', dalilPlus = true, ttsOn = false, dailyIdx = 0;
let currentChatId = 'c_' + Date.now();
const seenParticipants = new Set();

function getTierKey(label = selLabel) {
  const l = String(label).toLowerCase();
  if (l.includes('fable')) return 'fable';
  if (l.includes('opus')) return 'opus';
  if (l.includes('haiku')) return 'haiku';
  return 'sonnet';
}
function getTier(label = selLabel) { return TIERS[getTierKey(label)]; }

function loadCache() {
  try { return new Map(JSON.parse(localStorage.getItem(CACHE_KEY) || '[]')); } catch { return new Map(); }
}
const cache = loadCache();
function persistCache() {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify([...cache.entries()].slice(-40))); } catch {}
}

function todayKey() { return new Date().toISOString().slice(0, 10); }
function defaultTok() {
  return { day: todayKey(), dayTotal: 0, inTok: 0, outTok: 0, total: 0, saved: 0, lastProv: 'Fanar', byProv: { Fanar: 0, NVIDIA: 0, Groq: 0, OpenRouter: 0 }, log: [] };
}
function loadTok() {
  try {
    const t = Object.assign(defaultTok(), JSON.parse(localStorage.getItem(TOK_KEY) || '{}'));
    if (t.day !== todayKey()) { t.day = todayKey(); t.dayTotal = 0; }
    t.byProv = Object.assign({ Fanar: 0, NVIDIA: 0, Groq: 0, OpenRouter: 0 }, t.byProv || {});
    if (!Array.isArray(t.log)) t.log = [];
    return t;
  } catch { return defaultTok(); }
}
let tokStats = loadTok();
function saveTok() { try { localStorage.setItem(TOK_KEY, JSON.stringify(tokStats)); } catch {} }
function fmtTok(n) { return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n || 0); }

function recordTokens({ q, provider, model, usage, cached }) {
  if (tokStats.day !== todayKey()) { tokStats.day = todayKey(); tokStats.dayTotal = 0; }
  if (cached) {
    tokStats.saved += 1;
    tokStats.log.unshift({ q: q.slice(0, 36), p: 'Cache', t: 0, ts: Date.now() });
  } else {
    const pin = Number(usage?.prompt_tokens) || 0;
    const pout = Number(usage?.completion_tokens) || 0;
    const tot = Number(usage?.total_tokens) || (pin + pout);
    const p = PROVIDERS.includes(provider) ? provider : 'Fanar';
    tokStats.inTok += pin;
    tokStats.outTok += pout;
    tokStats.total += tot;
    tokStats.dayTotal += tot;
    tokStats.lastProv = p;
    tokStats.byProv[p] = (tokStats.byProv[p] || 0) + tot;
    tokStats.log.unshift({ q: q.slice(0, 36), p, m: (model || '').split('/').pop(), t: tot, ts: Date.now() });
  }
  tokStats.log = tokStats.log.slice(0, 12);
  saveTok();
  renderTokensUI();
}

function fmtReset(ts) {
  const ms = Math.max(0, (ts || 0) - Date.now());
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `Resets in ${d}d ${h}h`;
  if (h > 0) return `Resets in ${h}h ${m}m`;
  return `Resets in ${Math.max(1, m)}m`;
}

function defaultLimits() {
  const now = Date.now();
  return {
    session5h: { used: 0, limit: 15000, leftPct: 100, resetAt: now + 5 * 3600 * 1000 },
    weekly: { used: 0, limit: 80000, leftPct: 100, resetAt: now + 7 * 86400 * 1000 },
  };
}
let serverLimits = defaultLimits();

async function syncServerLimits() {
  try {
    const r = await fetch(`${WORKER_URL}/limits?deviceId=${encodeURIComponent(DEVICE_ID)}`);
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.limits) { serverLimits = j.limits; renderTokensUI(); }
  } catch {}
}

function fmtResetClock(ts) {
  const d = new Date(ts || Date.now());
  const now = new Date();
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const dayDiff = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  if (dayDiff <= 0) return `today at ${time}`;
  if (dayDiff === 1) return `tomorrow at ${time}`;
  const wk = d.toLocaleDateString([], { weekday: 'short' });
  return `${wk} at ${time}`;
}

function isLimitLocked() {
  const s5 = serverLimits.session5h || defaultLimits().session5h;
  const sw = serverLimits.weekly || defaultLimits().weekly;
  if (s5.leftPct <= 0 && Date.now() < s5.resetAt) return s5.resetAt;
  if (sw.leftPct <= 0 && Date.now() < sw.resetAt) return sw.resetAt;
  return 0;
}

function renderTokensUI() {
  const s5 = serverLimits.session5h || defaultLimits().session5h;
  const sw = serverLimits.weekly || defaultLimits().weekly;
  const pct5 = Math.max(0, Math.min(100, Number(s5.leftPct ?? 100)));
  const pctW = Math.max(0, Math.min(100, Number(sw.leftPct ?? 100)));
  const lockedUntil = isLimitLocked();
  const banner = $('limitBanner');
  const comp = document.querySelector('.composer');
  if (banner) {
    if (lockedUntil) {
      banner.innerHTML = `You are out of free <u>messages</u> until ${esc(fmtResetClock(lockedUntil))}`;
      banner.hidden = false;
    } else {
      banner.hidden = true;
    }
  }
  if (comp) comp.classList.toggle('locked', !!lockedUntil);
  $('input').disabled = !!lockedUntil;
  $('send').disabled = !!lockedUntil || busy;
  const cp = $('chatTokPct'); if (cp) cp.textContent = pct5 + '%';
  const ring = $('tokRing'); if (ring) ring.style.setProperty('--pct', pct5 + '%');
  const ap = $('tokActiveProv'); if (ap) ap.textContent = 'Claude';
  const t5 = $('tok5h'); if (t5) t5.textContent = `${pct5}% left (${fmtTok(s5.used)} / ${fmtTok(s5.limit)})`;
  const b5 = $('tok5hBar'); if (b5) b5.style.width = pct5 + '%';
  const r5 = $('tok5hReset'); if (r5) r5.textContent = fmtReset(s5.resetAt);
  const tw = $('tokWeek'); if (tw) tw.textContent = `${pctW}% left (${fmtTok(sw.used)} / ${fmtTok(sw.limit)})`;
  const bw = $('tokWeekBar'); if (bw) bw.style.width = pctW + '%';
  const rw = $('tokWeekReset'); if (rw) rw.textContent = fmtReset(sw.resetAt);
  const ti = $('tokIn'); if (ti) ti.textContent = fmtTok(tokStats.inTok);
  const to = $('tokOut'); if (to) to.textContent = fmtTok(tokStats.outTok);
  const ts = $('tokSaved'); if (ts) ts.textContent = `${tokStats.saved}×`;
  const ta = $('tokTotalAll'); if (ta) ta.textContent = `All-time: ${tokStats.total.toLocaleString()} tokens`;
  const provBox = $('tokProvs');
  if (provBox) {
    provBox.innerHTML = `<div class="tok-prov on"><span><i class="pdot"></i>Claude</span><b>${fmtTok(tokStats.total)}</b></div>`;
  }
  const listBox = $('tokList');
  if (listBox) {
    listBox.innerHTML = tokStats.log.length
      ? tokStats.log.map((x) => `<div class="tok-entry"><span class="tq">${esc(x.q)}</span><span class="tm">${x.t ? 'Claude · ' + fmtTok(x.t) : '0 (cached)'}</span></div>`).join('')
      : '<div class="hist-empty">No token usage yet.</div>';
  }
}

function loadChats() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch { return []; }
}
function saveChats(list) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(list.slice(0, 15))); } catch {}
}
function saveCurrentChat() {
  const clean = serializeHistory();
  if (!clean.length) return;
  const firstQ = clean.find((m) => m.role === 'user');
  const title = (firstQ ? firstQ.text : 'Shaek Chat').slice(0, 48);
  const list = loadChats().filter((c) => c.id !== currentChatId);
  list.unshift({ id: currentChatId, title, count: clean.length, ts: Date.now(), messages: clean });
  saveChats(list);
}
function renderHistoryMenu() {
  const box = $('histList');
  const list = loadChats();
  if (!list.length) { box.innerHTML = '<div class="hist-empty">No past chats yet.<br>Ask Shaek a question!</div>'; return; }
  box.innerHTML = list.map((c) => {
    const active = c.id === currentChatId && history.length ? ' active' : '';
    const d = new Date(c.ts);
    const t = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `<div class="hist-item${active}" data-cid="${esc(c.id)}"><div class="hist-meta"><b>${esc(c.title)}</b><small>${c.count} msgs · ${t}</small></div><button class="hist-del" data-del="${esc(c.id)}" title="Delete">×</button></div>`;
  }).join('');
}
function openChat(cid) {
  const found = loadChats().find((c) => c.id === cid);
  if (!found) return;
  session++; stopThinking(); cancelAnimationFrame(typingRaf);
  busy = false; $('send').disabled = false;
  currentChatId = found.id;
  history = (found.messages || []).map((x) => ({
    id: nextId++, role: x.role === 'user' ? 'user' : 'assistant',
    text: String(x.text), err: !!x.err, secs: Number(x.secs) || 0, from: x.from,
  }));
  closeAllPops();
  render();
}

const hr = new Date().getHours();
$('greeting').textContent = hr < 12 ? 'Peace & Blessings' : hr < 18 ? 'Blessed Afternoon' : 'Peaceful Evening';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function inline(s) {
  return s
    .replace(/`([^`\n]+)`/g, '<code class="ic">$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
}
function renderMarkdown(text) {
  const out = []; let list = false, inCode = false, codeBuf = [];
  for (const raw of esc(text).split('\n')) {
    if (raw.trim().startsWith('```')) {
      if (list) { out.push('</ul>'); list = false; }
      if (!inCode) { inCode = true; codeBuf = []; }
      else { out.push('<pre class="code-blk"><code>' + codeBuf.join('\n') + '</code></pre>'); inCode = false; }
      continue;
    }
    if (inCode) { codeBuf.push(raw); continue; }
    const line = raw.trim();
    const li = line.match(/^[-*•]\s+(.*)/) || line.match(/^\d+[.)]\s+(.*)/);
    if (li) { if (!list) { out.push('<ul>'); list = true; } out.push('<li>' + inline(li[1]) + '</li>'); continue; }
    if (list) { out.push('</ul>'); list = false; }
    if (!line) continue;
    if (line.startsWith('&gt;')) out.push('<blockquote>' + inline(line.replace(/^&gt;\s?/, '')) + '</blockquote>');
    else out.push('<p>' + inline(line) + '</p>');
  }
  if (inCode) out.push('<pre class="code-blk"><code>' + codeBuf.join('\n') + '</code></pre>');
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

function thoughtHead(m) {
  if (!m.secs || m.err) return '';
  const tier = TIERS[m.tier] || TIERS.sonnet;
  const ef = m.effort && m.effort !== 'Medium' ? ` (${m.effort})` : '';
  const items = tier.steps.map((s) => `<div>✓ ${esc(s)}</div>`).join('');
  return `<details class="thought"><summary>${esc(tier.title)}${esc(ef)} · ${m.secs}s ▾</summary><div>${items}</div></details>`;
}

const SVG_COPY = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const SVG_SPEAK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';
const SVG_UP = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>';
const SVG_DOWN = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10zM17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>';
const SVG_REGEN = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>';

function answerActions(m) {
  if (m.typing) return '';
  if (m.err && m.retryQ) return `<div class="actions"><button class="act-btn" data-retry="${m.id}">↻ Retry</button></div>`;
  if (m.err) return '';
  return `<div class="actions claude-acts">` +
    `<button class="ico-act" data-copy="${m.id}" title="Copy">${SVG_COPY}</button>` +
    `<button class="ico-act speak-btn" data-speak="${m.id}" title="Read aloud">${SVG_SPEAK}</button>` +
    `<button class="ico-act${m.vote === 1 ? ' active' : ''}" data-vote="1" data-mid="${m.id}" title="Good response">${SVG_UP}</button>` +
    `<button class="ico-act${m.vote === -1 ? ' active' : ''}" data-vote="-1" data-mid="${m.id}" title="Bad response">${SVG_DOWN}</button>` +
    `<button class="ico-act" data-regen="${m.id}" title="Regenerate">${SVG_REGEN}</button>` +
    `</div>`;
}

function render() {
  const hasChat = history.length > 0 || busy;
  $('hero').hidden = hasChat;
  $('messages').hidden = !hasChat;
  const box = $('messages');
  box.innerHTML = '';

  for (const m of history) {
    const row = document.createElement('div');
    if (m.role === 'user') {
      row.className = 'row q';
      if (!standalone && m.from) row.appendChild(mkFrame(profileUrl('name', m.from, '&fontSize=11px&color=%236d6b65&fontWeight=600'), 'who'));
      const b = document.createElement('div'); b.className = 'bubble'; b.textContent = m.text;
      row.appendChild(b);
    } else {
      row.className = 'row a' + (m.err ? ' err' : '');
      const img = document.createElement('img'); img.src = 'logo.png'; img.alt = 'Shaek'; row.appendChild(img);
      const body = document.createElement('div'); body.className = 'body'; body.dataset.mid = String(m.id);
      const content = m.typing ? renderMarkdown(m.shown || '') + '<span class="stream-orb"></span>' : renderMarkdown(m.text);
      body.innerHTML = thoughtHead(m) + content + answerActions(m);
      row.appendChild(body);
    }
    box.appendChild(row);
  }

  if (busy) {
    const tier = getTier();
    const row = document.createElement('div'); row.className = 'row a';
    const lis = tier.steps.map((s, idx) => `<li data-step="${idx}"><span>•</span><span>${esc(s)}</span></li>`).join('');
    row.innerHTML = `<img src="logo.png" alt="Shaek"><div class="body"><div class="think-card"><div class="think-head"><span class="think-title"><span class="orb"></span><span class="shimmer">${esc(tier.title)}</span></span><span class="think-sec" id="thinkSec">0.0s</span></div><ul class="think-steps" id="thinkSteps">${lis}</ul></div></div>`;
    box.appendChild(row);
    updateThinkingUI();
  }
  box.scrollTop = box.scrollHeight;
}

function updateThinkingUI() {
  const tier = getTier();
  const elapsed = (Date.now() - thinkStart) / 1000;
  const secEl = $('thinkSec'); if (secEl) secEl.textContent = elapsed.toFixed(1) + 's';
  const activeIdx = Math.min(tier.steps.length - 1, Math.floor(elapsed / tier.stepSec));
  const ul = $('thinkSteps');
  if (ul) {
    ul.querySelectorAll('li').forEach((li, idx) => {
      li.className = idx < activeIdx ? 'done' : idx === activeIdx ? 'active' : '';
      li.firstChild.textContent = idx < activeIdx ? '✓' : idx === activeIdx ? '◉' : '•';
    });
  }
}

function startThinking() {
  thinkStart = Date.now();
  clearInterval(thinkTimer);
  thinkTimer = setInterval(updateThinkingUI, 120);
}
function stopThinking() {
  clearInterval(thinkTimer);
  return Math.max(0.5, Number(((Date.now() - thinkStart) / 1000).toFixed(1)));
}

function renderMarkdownStream(fullText, wordCount) {
  const words = fullText.match(/\S+\s*/g) || [fullText];
  const shown = words.slice(0, wordCount);
  const stable = shown.slice(0, Math.max(0, shown.length - 4)).join('');
  const fresh = shown.slice(Math.max(0, shown.length - 4));
  const combined = stable + fresh.map((w) => `§§W§§${w}§§/W§§`).join('');
  return renderMarkdown(combined)
    .replace(/§§W§§/g, '<span class="tok-w">')
    .replace(/§§\/W§§/g, '</span>');
}

function animateAnswer(msg) {
  cancelAnimationFrame(typingRaf);
  msg.typing = true; msg.shown = '';
  const words = msg.text.match(/\S+\s*/g) || [msg.text];
  const maxMs = (EFFORTS[msg.effort] || EFFORTS.Medium).typingMs;
  const duration = Math.min(maxMs, Math.max(650, words.length * 58));
  const t0 = performance.now();
  let lastCount = 0;
  const step = (now) => {
    const p = Math.min(1, (now - t0) / duration);
    const count = p < 1 ? Math.max(1, Math.floor(words.length * p)) : words.length;
    if (count !== lastCount || p >= 1) {
      lastCount = count;
      msg.shown = words.slice(0, count).join('');
      const el = document.querySelector(`[data-mid="${msg.id}"]`);
      const box = $('messages');
      if (el) {
        const near = box.scrollHeight - box.scrollTop - box.clientHeight < 90;
        const bodyHtml = p < 1
          ? renderMarkdownStream(msg.text, count) + '<span class="stream-orb"></span>'
          : renderMarkdown(msg.text) + answerActions({ ...msg, typing: false });
        el.innerHTML = thoughtHead(msg) + bodyHtml;
        if (near) box.scrollTop = box.scrollHeight;
      }
    }
    if (p < 1) typingRaf = requestAnimationFrame(step);
    else { msg.typing = false; msg.shown = msg.text; }
  };
  typingRaf = requestAnimationFrame(step);
}

function renderPeople() {
  $('topCount').textContent = participants.length || 1;
  const host = getHost();
  if (host) {
    const hn = $('hostName');
    hn.src = profileUrl('name', host.id, '&fontSize=21px&fontWeight=600&color=%2316a34a&fontFamily=Georgia,serif&whiteSpace=nowrap');
    hn.hidden = false;
    $('comma').hidden = false;
  } else {
    $('hostName').hidden = true;
    $('comma').hidden = true;
  }
}

function serializeHistory() {
  return history.slice(-30).map(({ role, text, err, secs, from }) => ({ role, text, err: !!err, secs: secs || 0, from }));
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
        broadcast({ type: 'SYNC_STATE', history: serializeHistory() }, fresh.map((p) => p.id));
      renderPeople();
      break;
    }
    case 'DISPLAY_MODE':
      document.body.classList.toggle('min', m.data === 'MINIMIZED');
      if (m.data === 'MINIMIZED') stopAudio();
      break;
    case 'MESSAGE': {
      const d = m.data || {};
      if (d.type === 'QUESTION' && typeof d.text === 'string') {
        history.push({ id: nextId++, role: 'user', text: d.text.slice(0, 4000), from: m.from });
        render();
      } else if (d.type === 'ANSWER' && typeof d.text === 'string') {
        const a = { id: nextId++, role: 'assistant', text: d.text.slice(0, 8000), err: !!d.err, secs: Number(d.secs) || 0, typing: !d.err, shown: '' };
        history.push(a); render();
        if (!a.err) animateAnswer(a);
      } else if (d.type === 'CLEAR') {
        cancelAnimationFrame(typingRaf); history = []; render();
      } else if (d.type === 'SYNC_STATE' && Array.isArray(d.history) && !history.length) {
        history = d.history.slice(-30).map((x) => ({
          id: nextId++, role: x.role === 'user' ? 'user' : 'assistant',
          text: String(x.text).slice(0, 8000), err: !!x.err, secs: Number(x.secs) || 0,
          from: typeof x.from === 'string' ? x.from : undefined,
        }));
        render();
      }
      break;
    }
  }
});

function stopAudio() {
  listening = false;
  $('mic').classList.remove('listening');
  try { if (recognition) recognition.stop(); } catch {}
  try { if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; currentAudio = null; } } catch {}
  if (window.speechSynthesis) speechSynthesis.cancel();
  document.querySelectorAll('.speak-btn.speaking').forEach((b) => b.classList.remove('speaking'));
}

function pickMaleVoice() {
  if (!window.speechSynthesis) return null;
  const voices = speechSynthesis.getVoices() || [];
  const preferred = [
    /andrew.*natural/i, /brian.*natural/i, /guy.*natural/i, /christopher.*natural/i,
    /ryan.*natural/i, /google uk english male/i, /daniel/i, /alex/i, /aaron/i,
    /microsoft david/i, /microsoft mark/i, /microsoft george/i, /\bmale\b/i,
  ];
  for (const rx of preferred) {
    const v = voices.find((x) => rx.test(x.name));
    if (v) return v;
  }
  return voices.find((x) => /en/i.test(x.lang) && !/female|zira|samantha|victoria|aria|jenny|sonia|libby|google us english$/i.test(x.name)) || null;
}

async function speakMale(text, btn) {
  const clean = text.replace(/```[\s\S]*?```/g, ' ').replace(/[*#>`_\[\]]/g, '').replace(/\s+/g, ' ').trim().slice(0, 700);
  if (!clean || document.body.classList.contains('min')) return;
  btn.classList.add('speaking');
  // 1. Try real neural male voice from Cloudflare Worker (/tts)
  try {
    const r = await fetch(`${WORKER_URL}/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: clean }),
    });
    if (r.ok && (r.headers.get('Content-Type') || '').startsWith('audio/')) {
      const blob = await r.blob();
      if (!btn.classList.contains('speaking')) return;
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      currentAudio = audio;
      audio.onended = audio.onerror = () => {
        URL.revokeObjectURL(url);
        if (currentAudio === audio) currentAudio = null;
        btn.classList.remove('speaking');
      };
      await audio.play();
      return;
    }
  } catch {}
  // 2. Fallback: natural male browser voice (never female)
  if (!window.speechSynthesis || !btn.classList.contains('speaking')) { btn.classList.remove('speaking'); return; }
  const u = new SpeechSynthesisUtterance(clean);
  const mv = pickMaleVoice();
  if (mv) u.voice = mv;
  u.rate = 0.96;
  u.pitch = 0.92;
  u.onend = u.onerror = () => btn.classList.remove('speaking');
  speechSynthesis.speak(u);
}

async function fetchWithRetry(payload) {
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch(WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const j = await r.json().catch(() => ({}));
      if (j.limits) { serverLimits = j.limits; renderTokensUI(); }
      if (!r.ok || j.error) throw new Error(j.error || `HTTP ${r.status}`);
      return j;
    } catch (e) {
      lastErr = e;
      if (attempt === 0) await new Promise((res) => setTimeout(res, 500));
    }
  }
  throw lastErr;
}

async function ask(overrideText) {
  if (isLimitLocked()) { renderTokensUI(); return; }
  const text = (typeof overrideText === 'string' ? overrideText : $('input').value).trim();
  if (!text || busy) return;
  const sid = ++session;
  busy = true; $('send').disabled = true;
  $('input').value = ''; $('input').style.height = 'auto';
  history.push({ id: nextId++, role: 'user', text, from: me ? me.id : undefined });
  broadcast({ type: 'QUESTION', text });
  startThinking(); render();

  try {
    if (WORKER_URL.includes('YOUR-WORKER')) throw new Error('Set WORKER_URL in app.js.');
    const model = selModel, focus = selFocus, tierKey = getTierKey(), tier = TIERS[tierKey], ef = EFFORTS[selEffort] || EFFORTS.Medium;
    const low = text.toLowerCase().replace(/[!.,?]+$/g, '').trim();
    const isCasualHi = /^(hi+|he+y+|hello+|hlo|yo|good\s*(morning|afternoon|evening))$/.test(low);
    const isSalam = /^(salam|salaam|assalam|as-salam|assalamu\s*alaikum|as-salamu\s*alaykum|salam\s*alaikum|aoa|slm)/.test(low);
    const style = `${tier.persona} ${ef.persona} Focus: ${focus} (unified Islam, no sect labels). Never say "Wa alaikum assalam" unless user said Salam.`;
    const key = `${selLabel}|${selEffort}|${model}|${focus}|${low}`;
    let reply = isCasualHi
      ? 'Hello! How can I help you today?'
      : isSalam && low.length <= 28
        ? 'Wa alaikum assalam! How can I help you today?'
        : cache.get(key);
    if (reply) {
      recordTokens({ q: text, cached: true });
    } else {
      const messages = history.filter((x) => !x.err).slice(-4).map((x) => ({ role: x.role, content: x.text.slice(0, 500) }));
      messages[messages.length - 1].content += '\n[' + style + ']';
      const res = await fetchWithRetry({ messages, model, focus, tier: tierKey, deviceId: DEVICE_ID, madhab: 'General' });
      reply = res.reply;
      if (res.limits) serverLimits = res.limits;
      cache.set(key, reply);
      persistCache();
      recordTokens({ q: text, provider: res.provider || 'Fanar', model: res.model || model, usage: res.usage, cached: false });
    }
    if (sid !== session) return;
    const secs = stopThinking();
    const ans = { id: nextId++, role: 'assistant', text: reply, secs, tier: tierKey, effort: selEffort, typing: true, shown: '' };
    history.push(ans);
    saveCurrentChat();
    broadcast({ type: 'ANSWER', text: reply, secs });
    busy = false; $('send').disabled = false;
    render(); animateAnswer(ans);
    return;
  } catch (err) {
    if (sid !== session) return;
    stopThinking();
    history.push({ id: nextId++, role: 'assistant', text: 'Could not reach Shaek AI (' + err.message + ').', err: true, retryQ: text });
  }
  busy = false; $('send').disabled = false;
  render();
}

function clearAll() {
  saveCurrentChat();
  session++;
  stopThinking();
  cancelAnimationFrame(typingRaf);
  busy = false; $('send').disabled = false;
  currentChatId = 'c_' + Date.now();
  const tb = document.querySelector('.topbar');
  if (tb) tb.classList.remove('scrolled');
  history = [];
  closeAllPops();
  broadcast({ type: 'CLEAR' });
  render();
}

// Event bindings
$('send').onclick = () => ask();
$('input').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); } });
$('input').addEventListener('input', (e) => { e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 110) + 'px'; });
function setPopOpen(ownerSelector) {
  document.body.classList.add('pop-open');
  if (ownerSelector) {
    const el = document.querySelector(ownerSelector);
    if (el) el.classList.add('pop-active');
  }
}

function toggleHistPop(e) {
  e.stopPropagation();
  const pop = $('histPop');
  const opening = pop.hidden;
  closeAllPops();
  if (opening) { saveCurrentChat(); renderHistoryMenu(); pop.hidden = false; setPopOpen('.rail'); }
}
$('newChat').onclick = toggleHistPop;
if ($('mobNewChat')) $('mobNewChat').onclick = toggleHistPop;
$('histNew').onclick = clearAll;

$('histList').onclick = (e) => {
  const del = e.target.closest('[data-del]');
  if (del) {
    e.stopPropagation();
    const id = del.dataset.del;
    saveChats(loadChats().filter((c) => c.id !== id));
    if (id === currentChatId) { history = []; currentChatId = 'c_' + Date.now(); render(); }
    renderHistoryMenu();
    return;
  }
  const item = e.target.closest('[data-cid]');
  if (item) openChat(item.dataset.cid);
};

// HyperOS 4 custom popups (Madhab, Model, Daily Ayah, History, Tokens)
function closeAllPops() {
  document.body.classList.remove('pop-open');
  document.querySelectorAll('.pop-active').forEach((el) => el.classList.remove('pop-active'));
  document.querySelectorAll('.dd.open').forEach((d) => d.classList.remove('open'));
  ['madhabMenu', 'modelMenu', 'effortPop', 'dailyPop', 'histPop', 'tokPop', 'settingsModal'].forEach((id) => { const el = $(id); if (el) el.hidden = true; });
  if ($('modelMenu')) $('modelMenu').classList.remove('dimmed');
}
function bindDropdown(btnId, menuId, onPick) {
  const btn = $(btnId), menu = $(menuId), wrap = btn.closest('.dd');
  btn.onclick = (e) => {
    e.stopPropagation();
    const opening = menu.hidden;
    closeAllPops();
    if (opening) { menu.hidden = false; wrap.classList.add('open'); setPopOpen('.dock'); }
  };
  menu.onclick = (e) => {
    const item = e.target.closest('.pop-item:not(.effort-opt)');
    if (!item) return;
    menu.querySelectorAll('.pop-item:not(.effort-opt)').forEach((b) => b.classList.remove('active'));
    item.classList.add('active');
    onPick(item.dataset.val, item.dataset.label || item.dataset.val);
    closeAllPops();
  };
}
bindDropdown('madhabBtn', 'madhabMenu', (val) => {
  selFocus = val;
  $('madhabBtn').firstElementChild.textContent = val;
});
bindDropdown('modelBtn', 'modelMenu', (val, label) => {
  selModel = val;
  selLabel = label;
  $('modelBtn').children[1].textContent = label;
});

$('effortOpenBtn').onclick = (e) => {
  e.stopPropagation();
  const pop = $('effortPop');
  const opening = pop.hidden;
  pop.hidden = !opening;
  $('modelMenu').classList.toggle('dimmed', opening);
};
$('effortPop').onclick = (e) => {
  const opt = e.target.closest('.effort-opt');
  if (!opt) return;
  e.stopPropagation();
  selEffort = opt.dataset.effort;
  $('effortVal').textContent = selEffort;
  $('btnEffort').textContent = selEffort;
  $('effortPop').querySelectorAll('.effort-opt').forEach((b) => b.classList.remove('active'));
  opt.classList.add('active');
  closeAllPops();
};

function toggleTokPop(e) {
  e.stopPropagation();
  const open = $('tokPop').hidden;
  closeAllPops();
  if (open) { renderTokensUI(); $('tokPop').hidden = false; setPopOpen('.dock'); }
}
$('chatTokBtn').onclick = toggleTokPop;
$('tokClearOne').onclick = (e) => {
  e.stopPropagation();
  if (!history.length) return;
  cancelAnimationFrame(typingRaf);
  const last = history.pop();
  if (last && last.role === 'assistant' && history.length && history[history.length - 1].role === 'user') {
    history.pop();
  }
  if (history.length) saveCurrentChat();
  else saveChats(loadChats().filter((c) => c.id !== currentChatId));
  render();
};
document.addEventListener('click', (e) => { if (!e.target.closest('.dd') && !e.target.closest('#dailyPop') && !e.target.closest('#histPop') && !e.target.closest('#tokPop') && !e.target.closest('.set-win')) closeAllPops(); });

$('messages').addEventListener('click', (e) => {
  const copyBtn = e.target.closest('[data-copy]');
  if (copyBtn) {
    const m = history.find((x) => String(x.id) === copyBtn.dataset.copy);
    if (m && navigator.clipboard) {
      navigator.clipboard.writeText(m.text).then(() => {
        copyBtn.classList.add('active');
        setTimeout(() => copyBtn.classList.remove('active'), 1200);
      }).catch(() => {});
    }
    return;
  }
  const speakBtn = e.target.closest('[data-speak]');
  if (speakBtn) {
    if (document.body.classList.contains('min')) return;
    const wasSpeaking = speakBtn.classList.contains('speaking');
    stopAudio();
    if (wasSpeaking) return;
    const m = history.find((x) => String(x.id) === speakBtn.dataset.speak);
    if (m) speakMale(m.text, speakBtn);
    return;
  }
  const voteBtn = e.target.closest('[data-vote]');
  if (voteBtn) {
    const m = history.find((x) => String(x.id) === voteBtn.dataset.mid);
    if (m) {
      const v = Number(voteBtn.dataset.vote);
      m.vote = m.vote === v ? 0 : v;
      render();
    }
    return;
  }
  const regenBtn = e.target.closest('[data-regen]');
  if (regenBtn) {
    const idx = history.findIndex((x) => String(x.id) === regenBtn.dataset.regen);
    if (idx > 0 && history[idx - 1].role === 'user') {
      const q = history[idx - 1].text;
      history.splice(idx - 1, 2);
      cache.delete(`${selLabel}|${selEffort}|${selModel}|${selFocus}|${q.toLowerCase().replace(/[!.,?]+$/g, '').trim()}`);
      ask(q);
    }
    return;
  }
  const retryBtn = e.target.closest('[data-retry]');
  if (retryBtn) {
    const m = history.find((x) => String(x.id) === retryBtn.dataset.retry);
    if (m && m.retryQ) {
      history = history.filter((x) => x.id !== m.id);
      ask(m.retryQ);
    }
  }
});

$('mic').onclick = () => {
  if (listening) { stopAudio(); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return alert('Voice input not supported in this browser.');
  recognition = new SR();
  listening = true; $('mic').classList.add('listening');
  recognition.onresult = (ev) => { $('input').value = ev.results[0][0].transcript; };
  recognition.onend = () => { listening = false; $('mic').classList.remove('listening'); };
  recognition.onerror = () => { listening = false; $('mic').classList.remove('listening'); };
  recognition.start();
};

$('messages').addEventListener('scroll', () => {
  const tb = document.querySelector('.topbar');
  if (tb) tb.classList.toggle('scrolled', $('messages').scrollTop > 20);
}, { passive: true });

$('comma').hidden = true;
render();
renderPeople();
renderTokensUI();
syncServerLimits();
if (!standalone) window.parent.postMessage({ cmd: 'READY' }, PARENT_ORIGIN);
