// Shaek AI - macOS 27 Liquid Glass Settings + 50 iOS 27 Themes
const PREFS_KEY = 'shaek_prefs_v1';

// 50 curated iOS 27 Liquid Glass deep themes: [id, name, bg, ink, muted, accent, bubble, dark]
const THEMES = [
  ['gemini-white', 'Gemini Pure', '#f4f8fd', '#111827', '#4b5563', '#16a34a', '#dce8f8', 0],
  ['claude-warm', 'Claude Alabaster', '#efe6d5', '#1c1814', '#5c5043', '#d95d30', '#dfd0b6', 0],
  ['madinah-green', 'Madinah Emerald', '#c7eed6', '#062013', '#1e5438', '#059669', '#a5e2be', 0],
  ['makkah-gold', 'Makkah Pearl', '#f3dfb6', '#241806', '#664a1f', '#b45309', '#e8ca8e', 0],
  ['ios-sky', 'iOS 27 Sky', '#c7dfff', '#091933', '#2d4c7a', '#2563eb', '#a6ccff', 0],
  ['tahoe-mist', 'Tahoe Mist', '#cfdff0', '#0f1c2e', '#3a5373', '#0284c7', '#b3cbe6', 0],
  ['mint-glass', 'Mint Frost', '#bfeede', '#06211a', '#1e574c', '#0d9488', '#9be2cb', 0],
  ['rose-quartz', 'Rose Quartz', '#f9c8d7', '#2b0d17', '#6e3247', '#e11d48', '#f4a9c1', 0],
  ['lavender-haze', 'Lavender Haze', '#d9cbff', '#180d36', '#4a3480', '#7c3aed', '#c2adff', 0],
  ['peach-cream', 'Peach Cream', '#fcd4b6', '#2b1306', '#704026', '#ea580c', '#f8bc90', 0],
  ['sand-dune', 'Desert Sand', '#e6d3b3', '#24190c', '#5e482e', '#a16207', '#d6bc92', 0],
  ['sage-leaf', 'Sage Leaf', '#cde0c3', '#102112', '#39573b', '#4d7c0f', '#b3cf9f', 0],
  ['arctic-ice', 'Arctic Ice', '#bfe7ff', '#071d2b', '#285570', '#0891b2', '#9cd8fc', 0],
  ['sakura-blush', 'Sakura Blush', '#fac6e0', '#2b0b1c', '#703052', '#db2777', '#f5a6ce', 0],
  ['amber-glow', 'Amber Glow', '#fde496', '#291a03', '#6b4b14', '#d97706', '#fbd463', 0],
  ['lilac-cloud', 'Lilac Cloud', '#e3c4ff', '#1f0b36', '#563180', '#9333ea', '#cfa3fc', 0],
  ['aqua-breeze', 'Aqua Breeze', '#b7f0e6', '#062421', '#1e5953', '#0f766e', '#91e4d6', 0],
  ['coral-soft', 'Coral Soft', '#fcc8c2', '#2b0f0c', '#70342e', '#dc2626', '#f8a89f', 0],
  ['ivory-paper', 'Ivory Paper', '#ede4c2', '#1f1c11', '#595138', '#15803d', '#dfd19f', 0],
  ['slate-light', 'Cool Slate', '#cddae8', '#0f172a', '#3d4f66', '#1e293b', '#b4c6db', 0],
  ['indigo-day', 'Indigo Day', '#cbd2ff', '#10143b', '#384085', '#4f46e5', '#adb8ff', 0],
  ['olive-grove', 'Olive Grove', '#dae3b8', '#192108', '#495729', '#65a30d', '#c5d494', 0],
  ['berry-milk', 'Berry Milk', '#efc0ff', '#270a30', '#682c7a', '#c026d3', '#e29cfa', 0],
  ['azure-silk', 'Azure Silk', '#c2d9ff', '#091836', '#2b4980', '#1d4ed8', '#9ec2ff', 0],
  ['honey-linen', 'Honey Linen', '#f7e592', '#291f04', '#665419', '#ca8a04', '#f0d562', 0],
  // 25 Deep Luminous Dark iOS 27 / macOS 27 Liquid Glass Themes
  ['macos-dark', 'macOS 27 Dark', '#0b0e14', '#f8fafc', '#94a3b8', '#22c55e', '#161c28', 1],
  ['claude-dark', 'Claude Night', '#140f0b', '#faf3e8', '#bfa993', '#e87a54', '#261c14', 1],
  ['oled-black', 'OLED Pure Black', '#000000', '#f5f5f7', '#8e8e93', '#30d158', '#12151c', 1],
  ['emerald-night', 'Emerald Night', '#03170e', '#ecfdf5', '#6ee7b7', '#10b981', '#07301e', 1],
  ['midnight-blue', 'Midnight Blue', '#050d26', '#eff6ff', '#7aa7f7', '#3b82f6', '#0c1f52', 1],
  ['obsidian-gold', 'Obsidian Gold', '#140e04', '#fef3c7', '#d4b46a', '#f59e0b', '#291d09', 1],
  ['deep-plum', 'Deep Plum', '#160629', '#f5f3ff', '#c09cf5', '#a855f7', '#2b0e4f', 1],
  ['nord-frost', 'Nord Frost', '#0d1524', '#f0f6fc', '#84a5cc', '#38bdf8', '#182842', 1],
  ['crimson-dusk', 'Crimson Dusk', '#1f050c', '#fff1f2', '#e0899c', '#f43f5e', '#3b0b18', 1],
  ['ocean-abyss', 'Ocean Abyss', '#021521', '#ecfeff', '#67c6de', '#06b6d4', '#062d45', 1],
  ['forest-pine', 'Forest Pine', '#041a0d', '#f0fdf4', '#75cc95', '#22c55e', '#0a331c', 1],
  ['graphite-pro', 'Graphite Pro', '#0e1015', '#fafafa', '#a1a1aa', '#10b981', '#1d212b', 1],
  ['amethyst-dark', 'Amethyst Dark', '#12062b', '#f3e8ff', '#be94f7', '#c084fc', '#240d52', 1],
  ['espresso-roast', 'Espresso Roast', '#1c0d06', '#fef3c7', '#d1a382', '#f97316', '#361a0c', 1],
  ['teal-velvet', 'Teal Velvet', '#031a18', '#f0fdfa', '#64cfc4', '#14b8a6', '#083330', 1],
  ['indigo-space', 'Indigo Space', '#070a2e', '#eef2ff', '#8f9df5', '#6366f1', '#121959', 1],
  ['rose-noir', 'Rose Noir', '#210615', '#fdf2f8', '#de8ab9', '#ec4899', '#3d0d28', 1],
  ['charcoal-mint', 'Charcoal Mint', '#071714', '#ecfdf5', '#76bfb1', '#34d399', '#102e28', 1],
  ['copper-dark', 'Copper Night', '#1f0c05', '#ffedd5', '#d99e84', '#f97316', '#3b180b', 1],
  ['sapphire-deep', 'Sapphire Deep', '#030e2b', '#eff6ff', '#75a6f0', '#2563eb', '#091f57', 1],
  ['jade-shadow', 'Jade Shadow', '#041a11', '#ecfdf5', '#6bc9a7', '#10b981', '#093625', 1],
  ['violet-dusk', 'Violet Dusk', '#14072b', '#f5f3ff', '#b594f0', '#8b5cf6', '#270f52', 1],
  ['slate-night', 'Slate Night', '#071026', '#f8fafc', '#89a7cc', '#0ea5e9', '#112247', 1],
  ['amber-noir', 'Amber Noir', '#1a1003', '#fffbeb', '#d4b366', '#fbbf24', '#332007', 1],
  ['moss-dark', 'Moss Dark', '#0b1a07', '#f7fee7', '#8ecc7e', '#84cc16', '#16330f', 1],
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
  r.setProperty('--accent-soft', dark ? `${accent}44` : `${accent}33`);
  r.setProperty('--accent-glow', dark ? `${accent}66` : `${accent}4d`);
  r.setProperty('--bg-deep', bubble);
  r.setProperty('--bubble-bg', dark ? `${bubble}d9` : `${bubble}cc`);
  r.setProperty('--glass', dark
    ? `linear-gradient(145deg,${bubble}b8,${bg}d4)`
    : `linear-gradient(145deg,rgba(255,255,255,.58),${bubble}88)`);
  r.setProperty('--pop-bg', dark
    ? `linear-gradient(155deg,${bubble}f2,${bg}f5)`
    : `linear-gradient(155deg,rgba(255,255,255,.82),${bubble}d8)`);
  r.setProperty('--rim', dark ? `${accent}59` : 'rgba(255,255,255,.72)');
  r.setProperty('--line', dark ? `${accent}33` : `${accent}2b`);
  r.setProperty('--glass-shadow', dark
    ? `0 14px 36px rgba(0,0,0,.48),0 0 24px -8px ${accent}40,inset 0 1px 0 rgba(255,255,255,.16)`
    : `0 12px 32px ${accent}22,0 2px 6px rgba(15,23,42,.06),inset 0 1.5px 0 rgba(255,255,255,.82)`);
  r.setProperty('--pill-shadow', dark
    ? `0 4px 14px rgba(0,0,0,.36),inset 0 1px 0 rgba(255,255,255,.14)`
    : `0 3px 10px ${accent}1c,inset 0 1.5px 0 rgba(255,255,255,.8)`);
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
