// Shaek AI - macOS 27 Liquid Glass Settings + 50 iOS 27 Themes
const PREFS_KEY = 'shaek_prefs_v1';

// 50 curated iOS 27 themes: [id, name, bg, ink, muted, accent, bubble, dark]
const THEMES = [
  ['gemini-white', 'Gemini Pure', '#ffffff', '#1f1f1f', '#5f6368', '#16a34a', '#f0f4f9', 0],
  ['claude-warm', 'Claude Alabaster', '#faf9f5', '#1f1e1d', '#6d6b65', '#d97757', '#efede5', 0],
  ['madinah-green', 'Madinah Emerald', '#f3fbf6', '#0f2419', '#4b6b59', '#15803d', '#e3f5ea', 0],
  ['makkah-gold', 'Makkah Pearl', '#fcfaf4', '#261f12', '#786b52', '#b45309', '#f5eedc', 0],
  ['ios-sky', 'iOS 27 Sky', '#f4f8ff', '#101c2e', '#566882', '#2563eb', '#e6f0ff', 0],
  ['tahoe-mist', 'Tahoe Mist', '#f5f7fa', '#18202c', '#606d80', '#0284c7', '#e8eef5', 0],
  ['mint-glass', 'Mint Frost', '#f2fcf9', '#0e241f', '#4c6e66', '#0d9488', '#e0f7f1', 0],
  ['rose-quartz', 'Rose Quartz', '#fff6f8', '#29151c', '#7a5864', '#e11d48', '#fce7ed', 0],
  ['lavender-haze', 'Lavender Haze', '#f8f6ff', '#1e1633', '#675c85', '#7c3aed', '#ede9fe', 0],
  ['peach-cream', 'Peach Cream', '#fff8f3', '#2b1b12', '#7d6252', '#ea580c', '#ffedd5', 0],
  ['sand-dune', 'Desert Sand', '#f9f5ee', '#262018', '#736858', '#a16207', '#efe7da', 0],
  ['sage-leaf', 'Sage Leaf', '#f4f7f4', '#1a241b', '#5b6b5c', '#4d7c0f', '#e7efe6', 0],
  ['arctic-ice', 'Arctic Ice', '#f4fbff', '#0f212e', '#547082', '#0891b2', '#e0f4ff', 0],
  ['sakura-blush', 'Sakura Blush', '#fff5f9', '#2b1420', '#7d566a', '#db2777', '#fce7f3', 0],
  ['amber-glow', 'Amber Glow', '#fffbeb', '#29200b', '#7a683f', '#d97706', '#fef3c7', 0],
  ['lilac-cloud', 'Lilac Cloud', '#faf5ff', '#221433', '#6d5885', '#9333ea', '#f3e8ff', 0],
  ['aqua-breeze', 'Aqua Breeze', '#f0fdfa', '#0d2624', '#49706c', '#0f766e', '#ccfbf1', 0],
  ['coral-soft', 'Coral Soft', '#fff6f5', '#2b1715', '#7d5c58', '#dc2626', '#fee2e2', 0],
  ['ivory-paper', 'Ivory Paper', '#fdfcf7', '#21201c', '#6e6c62', '#16a34a', '#f2f0e6', 0],
  ['slate-light', 'Cool Slate', '#f6f8fa', '#161c24', '#5c6675', '#334155', '#e9eef3', 0],
  ['indigo-day', 'Indigo Day', '#f5f6ff', '#161936', '#5a608a', '#4f46e5', '#e8ebff', 0],
  ['olive-grove', 'Olive Grove', '#f7f8f2', '#202414', '#646b4e', '#65a30d', '#ecf0df', 0],
  ['berry-milk', 'Berry Milk', '#fdf4ff', '#29122e', '#785280', '#c026d3', '#fae8ff', 0],
  ['azure-silk', 'Azure Silk', '#f2f7ff', '#101d33', '#52678a', '#1d4ed8', '#e3edff', 0],
  ['honey-linen', 'Honey Linen', '#fefce8', '#29250c', '#756e43', '#ca8a04', '#fef9c3', 0],
  // 25 Dark iOS 27 / macOS 27 Themes
  ['macos-dark', 'macOS 27 Dark', '#141517', '#f3f4f6', '#9ca3af', '#22c55e', '#1f2126', 1],
  ['claude-dark', 'Claude Night', '#1a1917', '#f0eee6', '#a39f96', '#d97757', '#262522', 1],
  ['oled-black', 'OLED Pure Black', '#000000', '#f5f5f7', '#8e8e93', '#30d158', '#161618', 1],
  ['emerald-night', 'Emerald Night', '#0b1712', '#ecfdf5', '#86b59f', '#34d399', '#13261e', 1],
  ['midnight-blue', 'Midnight Blue', '#0c1322', '#eff6ff', '#8ea4c8', '#60a5fa', '#162036', 1],
  ['obsidian-gold', 'Obsidian Gold', '#14120e', '#fef9c3', '#a89f82', '#f59e0b', '#221e17', 1],
  ['deep-plum', 'Deep Plum', '#170f1f', '#f5f3ff', '#a898bd', '#a78bfa', '#241830', 1],
  ['nord-frost', 'Nord Frost', '#1b2029', '#eceff4', '#9aa5b5', '#88c0d0', '#252c38', 1],
  ['crimson-dusk', 'Crimson Dusk', '#1a0f12', '#fff1f2', '#b89399', '#fb7185', '#29171c', 1],
  ['ocean-abyss', 'Ocean Abyss', '#08181f', '#ecfeff', '#82aebd', '#22d3ee', '#102630', 1],
  ['forest-pine', 'Forest Pine', '#0e1a14', '#f0fdf4', '#8fb39c', '#4ade80', '#172920', 1],
  ['graphite-pro', 'Graphite Pro', '#18181b', '#fafafa', '#a1a1aa', '#10b981', '#27272a', 1],
  ['amethyst-dark', 'Amethyst Dark', '#140e24', '#f3e8ff', '#a694c4', '#c084fc', '#211838', 1],
  ['espresso-roast', 'Espresso Roast', '#1a1410', '#fef3c7', '#b09d8b', '#fb923c', '#29201a', 1],
  ['teal-velvet', 'Teal Velvet', '#0a1c1b', '#f0fdfa', '#84b3ae', '#2dd4bf', '#132b2a', 1],
  ['indigo-space', 'Indigo Space', '#0f1126', '#eef2ff', '#949bc4', '#818cf8', '#1a1d3d', 1],
  ['rose-noir', 'Rose Noir', '#1c1017', '#fdf2f8', '#b893a8', '#f472b6', '#2b1923', 1],
  ['charcoal-mint', 'Charcoal Mint', '#121716', '#ecfdf5', '#91a8a3', '#34d399', '#1d2423', 1],
  ['copper-dark', 'Copper Night', '#1a1310', '#ffedd5', '#b59a8c', '#f97316', '#291e19', 1],
  ['sapphire-deep', 'Sapphire Deep', '#0a1529', '#eff6ff', '#8aa3cc', '#38bdf8', '#132340', 1],
  ['jade-shadow', 'Jade Shadow', '#0d1915', '#ecfdf5', '#87b0a1', '#10b981', '#162923', 1],
  ['violet-dusk', 'Violet Dusk', '#161021', '#f5f3ff', '#a395bd', '#a855f7', '#231a33', 1],
  ['slate-night', 'Slate Night', '#0f172a', '#f8fafc', '#94a3b8', '#38bdf8', '#1e293b', 1],
  ['amber-noir', 'Amber Noir', '#17140c', '#fffbeb', '#b0a27d', '#fbbf24', '#262115', 1],
  ['moss-dark', 'Moss Dark', '#131a12', '#f7fee7', '#95ad91', '#84cc16', '#1e291c', 1],
];

const DEFAULT_PREFS = {
  theme: 'gemini-white',
  uiFont: 'sans',
  resFont: 'serif',
  width: 'standard',
  autoScroll: true,
  reducedMotion: false,
};

function loadPrefs() {
  try { return Object.assign({}, DEFAULT_PREFS, JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')); }
  catch { return { ...DEFAULT_PREFS }; }
}
let prefs = loadPrefs();
function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {} }

function applyPrefs() {
  const t = THEMES.find((x) => x[0] === prefs.theme) || THEMES[0];
  const [, , bg, ink, muted, accent, bubble, dark] = t;
  const r = document.documentElement.style;
  r.setProperty('--bg', bg);
  r.setProperty('--ink', ink);
  r.setProperty('--muted', muted);
  r.setProperty('--accent', accent);
  r.setProperty('--accent-soft', dark ? `${accent}26` : `${accent}1e`);
  r.setProperty('--bubble-bg', bubble);
  r.setProperty('--glass', dark
    ? `linear-gradient(145deg,rgba(36,38,44,.86),rgba(24,25,30,.78))`
    : `linear-gradient(145deg,rgba(255,255,255,.92),${bubble}cc)`);
  r.setProperty('--rim', dark ? 'rgba(255,255,255,.14)' : 'rgba(226,232,240,.92)');
  r.setProperty('--line', dark ? 'rgba(255,255,255,.1)' : 'rgba(31,31,31,.08)');
  document.body.classList.toggle('dark', !!dark);

  const fontMap = {
    sans: "-apple-system,BlinkMacSystemFont,'SF Pro Display','SF Pro Text',Inter,system-ui,sans-serif",
    serif: "Georgia,'Iowan Old Style','Times New Roman',serif",
    mono: "'SF Mono',ui-monospace,Menlo,Consolas,monospace",
  };
  r.setProperty('--sans', fontMap[prefs.uiFont] || fontMap.sans);
  r.setProperty('--serif', fontMap[prefs.resFont] || fontMap.serif);

  const wMap = { narrow: '580px', standard: '700px', wide: '880px' };
  r.setProperty('--chat-w', wMap[prefs.width] || '700px');
  document.body.classList.toggle('reduce-motion', !!prefs.reducedMotion);
}

function renderThemeGrid(filter = '') {
  const grid = document.getElementById('themeGrid');
  if (!grid) return;
  const q = filter.trim().toLowerCase();
  const list = q ? THEMES.filter((t) => t[1].toLowerCase().includes(q) || (q === 'dark' && t[7]) || (q === 'light' && !t[7])) : THEMES;
  grid.innerHTML = list.map((t) => {
    const active = t[0] === prefs.theme ? ' active' : '';
    const [, name, bg, ink, , accent, bubble, dark] = t;
    const sheen = dark ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.72)';
    return `<button type="button" class="th-swatch${active}" data-th="${t[0]}" title="${name}">` +
      `<span class="th-glass" style="background:radial-gradient(circle at 80% 15%,${accent}38,transparent 65%),${bg};border-color:${sheen}">` +
        `<span class="th-bar" style="background:${bubble};border-color:${sheen}"><i style="background:${accent}"></i></span>` +
        `<span class="th-pill" style="background:${accent}"></span>` +
      `</span>` +
      `<small>${name}</small></button>`;
  }).join('');
}

function initSettings() {
  applyPrefs();
  renderThemeGrid();

  const syncActiveThemeLabel = () => {
    const activeTheme = THEMES.find((x) => x[0] === prefs.theme) || THEMES[0];
    const a1 = document.getElementById('thActiveName');
    const a2 = document.getElementById('thPopActive');
    if (a1) a1.textContent = activeTheme[1];
    if (a2) a2.textContent = activeTheme[1];
  };
  syncActiveThemeLabel();

  const modal = document.getElementById('settingsModal');
  const win = modal ? modal.querySelector('.set-win') : null;
  const thModal = document.getElementById('themeModal');
  const thWin = thModal ? thModal.querySelector('.th-win') : null;
  const openBtn = document.getElementById('settingsBtn');
  const closeBtn = document.getElementById('settingsClose');
  const openThBtn = document.getElementById('openThemePop');
  const closeThBtn = document.getElementById('themeClose');
  const search = document.getElementById('setSearch');
  const thSearch = document.getElementById('thSearch');

  if (win) win.onclick = (e) => e.stopPropagation();
  if (thWin) thWin.onclick = (e) => e.stopPropagation();

  const closeThemeOnly = () => { if (thModal) thModal.hidden = true; };
  if (openThBtn) {
    openThBtn.onclick = (e) => {
      e.stopPropagation();
      if (thModal) thModal.hidden = false;
      renderThemeGrid(thSearch ? thSearch.value : '');
    };
  }
  if (closeThBtn) closeThBtn.onclick = (e) => { e.stopPropagation(); closeThemeOnly(); };
  if (thModal) thModal.onclick = (e) => { e.stopPropagation(); if (e.target === thModal) closeThemeOnly(); };

  const openSettingsModal = (e) => {
    e.stopPropagation();
    if (typeof closeAllPops === 'function') closeAllPops();
    modal.hidden = false;
    document.body.classList.add('pop-open');
    renderThemeGrid(search ? search.value : '');
  };
  if (openBtn) openBtn.onclick = openSettingsModal;
  const mobOpenBtn = document.getElementById('mobSettingsBtn');
  if (mobOpenBtn) mobOpenBtn.onclick = openSettingsModal;
  if (closeBtn) closeBtn.onclick = () => { modal.hidden = true; document.body.classList.remove('pop-open'); };
  if (modal) modal.onclick = (e) => { if (e.target === modal) { modal.hidden = true; document.body.classList.remove('pop-open'); } };

  // Tabs
  document.querySelectorAll('.set-tab').forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll('.set-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      document.querySelectorAll('.set-pane').forEach((p) => { p.hidden = p.dataset.pane !== tab; });
    };
  });

  // Search filters themes
  if (thSearch) thSearch.oninput = () => renderThemeGrid(thSearch.value);
  if (search) {
    search.oninput = () => {
      if (search.value.trim() && thModal && thModal.hidden) {
        thModal.hidden = false;
        if (thSearch) thSearch.value = search.value;
      }
      renderThemeGrid(search.value);
    };
  }

  // Theme selection (stays open until user clicks outside or ✕)
  const grid = document.getElementById('themeGrid');
  if (grid) {
    grid.onclick = (e) => {
      e.stopPropagation();
      const b = e.target.closest('[data-th]');
      if (!b) return;
      prefs.theme = b.dataset.th;
      savePrefs();
      applyPrefs();
      syncActiveThemeLabel();
      renderThemeGrid(thSearch ? thSearch.value : '');
    };
  }

  // Custom iOS 27 Liquid Glass dropdowns inside Settings
  const closeSetDrops = () => {
    document.querySelectorAll('.set-dd.open').forEach((d) => d.classList.remove('open'));
    document.querySelectorAll('.set-drop').forEach((m) => { m.hidden = true; });
  };
  if (win) win.addEventListener('click', (e) => { if (!e.target.closest('.set-dd')) closeSetDrops(); });

  document.querySelectorAll('.set-dd').forEach((dd) => {
    const key = dd.dataset.pref;
    const btn = dd.querySelector('.set-dd-btn');
    const menu = dd.querySelector('.set-drop');
    const sync = () => {
      let label = prefs[key];
      menu.querySelectorAll('.pop-item').forEach((it) => {
        const on = it.dataset.val === prefs[key];
        it.classList.toggle('active', on);
        if (on) label = it.textContent.trim();
      });
      btn.firstElementChild.textContent = label;
    };
    sync();
    btn.onclick = (e) => {
      e.stopPropagation();
      const opening = menu.hidden;
      closeSetDrops();
      if (opening) { menu.hidden = false; dd.classList.add('open'); }
    };
    menu.onclick = (e) => {
      const it = e.target.closest('.pop-item');
      if (!it) return;
      e.stopPropagation();
      prefs[key] = it.dataset.val;
      savePrefs();
      applyPrefs();
      sync();
      closeSetDrops();
    };
  });

  const bindChk = (id, key) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.checked = !!prefs[key];
    el.onchange = () => { prefs[key] = el.checked; savePrefs(); applyPrefs(); };
  };
  bindChk('setAutoScroll', 'autoScroll');
  bindChk('setMotion', 'reducedMotion');

  const wipeBtn = document.getElementById('wipeLocalBtn');
  if (wipeBtn) {
    wipeBtn.onclick = () => {
      try { localStorage.removeItem('shaek_chats_v1'); localStorage.removeItem('shaek_cache_v1'); } catch {}
      wipeBtn.textContent = 'Cleared ✓';
      setTimeout(() => { wipeBtn.textContent = 'Clear Local Data'; }, 1500);
    };
  }
}

document.addEventListener('DOMContentLoaded', initSettings);
