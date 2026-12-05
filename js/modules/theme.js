/**
 * Theme Module - Curated dark palette system + light/dark mode toggle
 *
 * Architecture:
 *   - `DARK_THEMES` is an ordered list of premium dark palettes. The numeric
 *     index persisted in `warmode_theme` is the position in this list.
 *   - `LIGHT_THEME` is applied when Dark Mode is switched off. It is NOT part
 *     of the cycle: cycling always lands back on a dark palette.
 *   - `warmode_theme_id` stores the resolved theme id so the inline pre-paint
 *     bootstrap in index.html can apply the palette before first paint
 *     (prevents a flash of the default theme).
 *   - All color values live in css/themes.css; this module only owns ids,
 *     names, ordering, and mode state.
 */

import { store } from './storage.js';
import { showToast, FALLBACK_ICON, letterIcon, escapeHTML } from './core.js';
import { prepareModal, restoreModal, focusFirst } from './modal.js';

/** Premium dark palettes, in cycle order. */
export const DARK_THEMES = [
  { name: 'Agni', id: 'agni' },
  { name: 'Sagar', id: 'sagar' },
  { name: 'Van', id: 'van' },
  { name: 'Akasha', id: 'akasha' },
  { name: 'Himadri', id: 'himadri' },
  { name: 'Aranya', id: 'aranya' },
  { name: 'Calm Dark', id: 'calm' },
  { name: 'HackTheBox', id: 'htb' },
  { name: 'Catppuccin', id: 'catppuccin' },
  { name: 'GitHub', id: 'github' },
  { name: 'VS Code', id: 'vscode' },
  { name: 'Nord', id: 'nord' },
  { name: 'Claude', id: 'claude' },
  { name: 'ChatGPT', id: 'chatgpt' },
  { name: 'Atom', id: 'atom' },
  { name: 'Athena OS', id: 'athena' },
  { name: 'Kali Linux', id: 'kali' },
];

/** Eye-care light palettes (low-glare, zero pure white). */
export const LIGHT_THEMES = [
  { name: 'Daylight', id: 'daylight' },
  { name: 'Warm Linen', id: 'linen' },
  { name: 'Soft Sage', id: 'sage' },
  { name: 'Arctic Mist', id: 'frost' },
];

/** Applied by default when Dark Mode is off. Deliberately excluded from the dark cycle. */
export const LIGHT_THEME = LIGHT_THEMES[0];

const THEME_META = {
  agni:       { desc: 'Warm charcoal & ember',       swatches: ['#14100E', '#1D1714', '#D88444', '#7FB98A'] },
  sagar:      { desc: 'Deep navy & ocean cyan',      swatches: ['#0C141C', '#121E28', '#6BA7C4', '#72BF9D'] },
  van:        { desc: 'Forest moss & sage',          swatches: ['#0D140E', '#131D15', '#7CA97E', '#D1B26E'] },
  akasha:     { desc: 'Indigo dusk & soft lilac',    swatches: ['#120F1B', '#191528', '#A093D8', '#82C0A2'] },
  himadri:    { desc: 'Nordic slate & pale ice',     swatches: ['#1B2027', '#222831', '#93ACC1', '#8FBF9F'] },
  aranya:     { desc: 'Misty pine & jade',           swatches: ['#0D1615', '#131F1D', '#72AB9E', '#82C39D'] },
  calm:       { desc: 'Neutral warm charcoal',       swatches: ['#13171D', '#1A2028', '#82A8C6', '#86B893'] },
  htb:        { desc: 'OffSec obsidian & lime',      swatches: ['#0E131A', '#151C25', '#86AC54', '#D6B462'] },
  catppuccin: { desc: 'Mocha navy & pastel mauve',   swatches: ['#1E1E2E', '#262637', '#BC9DE4', '#A2DBA0'] },
  github:     { desc: 'GitHub dark slate & blue',    swatches: ['#0E1218', '#161B22', '#63A3EB', '#58B868'] },
  vscode:     { desc: 'Dark+ graphite & sky blue',   swatches: ['#1A1A1D', '#222226', '#5DA7E8', '#8FBF7F'] },
  nord:       { desc: 'Arctic frost & aurora cyan',  swatches: ['#2E3440', '#383F4E', '#9ECBD8', '#A1BD8B'] },
  claude:     { desc: 'Paper-ink black & terracotta',swatches: ['#1F1E1D', '#272523', '#D48E70', '#8FAF96'] },
  chatgpt:    { desc: 'Graphite & emerald mint',     swatches: ['#1E1F20', '#262728', '#57B59A', '#D1A460'] },
  atom:       { desc: 'One Dark slate & sky',        swatches: ['#1B1D21', '#23262C', '#7AA9DA', '#96C179'] },
  athena:     { desc: 'Security purple & violet',    swatches: ['#110F17', '#181522', '#A38FD1', '#7EC39B'] },
  kali:       { desc: 'Terminal black & Kali blue',  swatches: ['#0D1218', '#131B24', '#669CEB', '#74C891'] },
  daylight:   { desc: 'Warm parchment, zero glare',  swatches: ['#E8E1D3', '#F1ECE2', '#2B5D9B', '#266D45'] },
  linen:      { desc: 'Sepia e-ink warm paper',      swatches: ['#EAE0CC', '#F3EADA', '#9E4D1F', '#2F6E49'] },
  sage:       { desc: 'Calm botanical mist paper',   swatches: ['#DCE3DC', '#E7ECE7', '#2B6B56', '#865B0B'] },
  frost:      { desc: 'Soft cool-slate daylight',    swatches: ['#DCE2EA', '#E7ECF2', '#2C5FA8', '#236E4A'] },
};

const THEME_INDEX_KEY = 'warmode_theme';
const THEME_ID_KEY = 'warmode_theme_id';
const LIGHT_THEME_ID_KEY = 'warmode_light_theme_id';
const DARK_MODE_KEY = 'warmode_dark';
const FONT_KEY = 'warmode_font';

export const FONT_PRESETS = [
  { id: 'modern', label: 'Modern Crisp',   sample: 'Barlow Condensed', desc: 'Barlow Condensed + Inter + JetBrains Mono', css: "'Barlow Condensed', sans-serif" },
  { id: 'cyber',  label: 'Cyber Tactical', sample: 'Rajdhani',         desc: 'Rajdhani + Inter + JetBrains Mono',         css: "'Rajdhani', sans-serif" },
  { id: 'mono',   label: 'Pure Terminal',  sample: 'JetBrains Mono',   desc: '100% monospace everywhere',                 css: "'JetBrains Mono', monospace" },
  { id: 'system', label: 'System Offline', sample: 'Native UI',        desc: 'Zero external font requests',               css: "system-ui, -apple-system, sans-serif" },
];

export function getFontPreset() {
  const id = localStorage.getItem(FONT_KEY);
  return FONT_PRESETS.find(f => f.id === id) || FONT_PRESETS[0];
}

export function applyFontPreset(id) {
  const preset = FONT_PRESETS.find(f => f.id === id) || FONT_PRESETS[0];
  localStorage.setItem(FONT_KEY, preset.id);
  document.documentElement.dataset.font = preset.id;
  renderThemeStudio();
  return preset;
}

/** Favicon privacy modes. Defaults to 'off' (no external requests). */
export const FAVICON_MODE_OFF = 'off';
export const FAVICON_MODE_LETTER = 'letter';
export const FAVICON_MODE_GOOGLE = 'google';
const FAVICON_MODE_KEY = 'warmode_favicon_mode';
const FAVICON_MODES = [FAVICON_MODE_OFF, FAVICON_MODE_LETTER, FAVICON_MODE_GOOGLE];

/** Google favicon service URL. Reveals the requested domain to that service. */
function googleFaviconUrl(domain) {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
}

/**
 * Resolve the favicon URL for a domain according to the current privacy mode.
 * 'off' and 'letter' never make an external request; 'google' does.
 */
export function getFaviconUrl(domain) {
  const mode = getFaviconMode();
  if (mode === FAVICON_MODE_OFF) return FALLBACK_ICON;
  if (mode === FAVICON_MODE_LETTER) return letterIcon(domain);
  return googleFaviconUrl(domain);
}

export function getFaviconMode() {
  const raw = localStorage.getItem(FAVICON_MODE_KEY);
  return FAVICON_MODES.includes(raw) ? raw : FAVICON_MODE_OFF;
}

export function setFaviconMode(mode) {
  if (!FAVICON_MODES.includes(mode)) return false;
  localStorage.setItem(FAVICON_MODE_KEY, mode);
  return true;
}

export function cycleFaviconMode() {
  const current = getFaviconMode();
  const idx = FAVICON_MODES.indexOf(current);
  const next = FAVICON_MODES[(idx + 1) % FAVICON_MODES.length];
  setFaviconMode(next);
  updateFaviconStatusUI();
  return next;
}

const FAVICON_LABELS = {
  [FAVICON_MODE_OFF]: 'Off',
  [FAVICON_MODE_LETTER]: 'Letter',
  [FAVICON_MODE_GOOGLE]: 'Google',
};

/** Refresh the favicon status badge text to reflect the current mode. */
export function updateFaviconStatusUI() {
  const el = document.getElementById('favicon-status');
  if (!el) return;
  const mode = getFaviconMode();
  el.textContent = `🌐 Favicon ${FAVICON_LABELS[mode]}`;
  el.setAttribute(
    'aria-label',
    `Favicon privacy mode: ${FAVICON_LABELS[mode]} (Off / Local Letter / Google Favicon)`,
  );
}

/** Initialise the favicon status badge on first load. */
export function initFaviconUI() {
  updateFaviconStatusUI();
}

/* =========================================================
   Link opening behaviour
   ========================================================= */
export const LINK_MODE_CURRENT = 'current';
export const LINK_MODE_NEWTAB = 'newtab';
const LINK_MODE_KEY = 'warmode_link_mode';
const LINK_MODES = [LINK_MODE_CURRENT, LINK_MODE_NEWTAB];

export function getLinkOpenMode() {
  const raw = localStorage.getItem(LINK_MODE_KEY);
  return LINK_MODES.includes(raw) ? raw : LINK_MODE_CURRENT;
}

export function setLinkOpenMode(mode) {
  if (!LINK_MODES.includes(mode)) return false;
  localStorage.setItem(LINK_MODE_KEY, mode);
  return true;
}

export function cycleLinkOpenMode() {
  const current = getLinkOpenMode();
  const idx = LINK_MODES.indexOf(current);
  const next = LINK_MODES[(idx + 1) % LINK_MODES.length];
  setLinkOpenMode(next);
  updateLinkStatusUI();
  return next;
}

const LINK_LABELS = {
  [LINK_MODE_CURRENT]: 'Current tab',
  [LINK_MODE_NEWTAB]: 'New tab',
};

/** Refresh the link-open-mode badge text. */
export function updateLinkStatusUI() {
  const el = document.getElementById('link-status');
  if (!el) return;
  const mode = getLinkOpenMode();
  el.textContent = `🔗 Links ${LINK_LABELS[mode]}`;
  el.setAttribute(
    'aria-label',
    `Open links in: ${LINK_LABELS[mode]} (Current tab / New tab)`,
  );
}

/** Initialise the link-open-mode badge on first load. */
export function initLinkUI() {
  updateLinkStatusUI();
}

/**
 * Open a URL respecting the saved link-opening preference and any modifier
 * keys on the triggering event. Ctrl/Cmd+click always opens in a new tab.
 * New-tab openings are isolated (opener = null) to avoid tabnabbing.
 */
export function openLink(url, event) {
  if (!url || url === '#') return;
  const newTab =
    getLinkOpenMode() === LINK_MODE_NEWTAB ||
    (event && (event.ctrlKey || event.metaKey));
  try {
    if (newTab) {
      const win = window.open(url, '_blank');
      if (win) win.opener = null;
    } else {
      window.location.href = url;
    }
  } catch (e) {
    window.location.href = url;
  }
}

/** All selectable themes, exposed for UIs that list them. */
export const THEMES = [...DARK_THEMES, ...LIGHT_THEMES];

export function getLightTheme() {
  const id = localStorage.getItem(LIGHT_THEME_ID_KEY);
  return LIGHT_THEMES.find(t => t.id === id) || LIGHT_THEME;
}

export function getThemeIndex() {
  const raw = parseInt(localStorage.getItem(THEME_INDEX_KEY), 10);
  if (!Number.isFinite(raw)) return 0;
  return ((raw % DARK_THEMES.length) + DARK_THEMES.length) % DARK_THEMES.length;
}

/** Dark Mode is on unless the user explicitly stored '0'. */
export function isDarkMode() {
  return localStorage.getItem(DARK_MODE_KEY) !== '0';
}

function persist(themeId, index, dark) {
  localStorage.setItem(THEME_ID_KEY, themeId);
  localStorage.setItem(THEME_INDEX_KEY, String(index));
  localStorage.setItem(DARK_MODE_KEY, dark ? '1' : '0');
}

function paint(themeId, displayName) {
  const dark = isDarkMode();
  document.documentElement.dataset.theme = themeId;
  document.documentElement.classList.toggle('light-mode', !dark);

  const k = document.getElementById('theme-name');
  if (k) k.textContent = displayName;

  const toggle = document.getElementById('dark-mode-toggle');
  if (toggle) {
    toggle.setAttribute('aria-checked', String(dark));
    toggle.classList.toggle('is-dark', dark);
    toggle.setAttribute('aria-label', dark ? 'Dark Mode on — switch to Eye-Care Light Mode' : 'Light Mode on — switch to Dark Mode');
    const label = document.getElementById('dark-mode-label');
    if (label) label.textContent = dark ? 'Dark' : 'Light';
  }
  renderThemeStudio();
}

/**
 * Apply a dark palette by index. Switching to any dark palette also turns
 * Dark Mode back on, which is what a user expects after picking a theme.
 */
export function applyTheme(index) {
  const safeIdx = ((index % DARK_THEMES.length) + DARK_THEMES.length) % DARK_THEMES.length;
  const theme = DARK_THEMES[safeIdx];
  persist(theme.id, safeIdx, true);
  paint(theme.id, theme.name);
  store.set('THEME', safeIdx);
  return theme;
}

/** Apply an eye-care light palette by id (defaults to 'daylight'). */
export function applyLightTheme(id) {
  const theme = LIGHT_THEMES.find(t => t.id === id) || LIGHT_THEME;
  localStorage.setItem(LIGHT_THEME_ID_KEY, theme.id);
  persist(theme.id, getThemeIndex(), false);
  paint(theme.id, theme.name);
  return theme;
}

/** Switch between the selected dark palette and the selected eye-care light palette. */
export function setDarkMode(enabled, announce = false) {
  const dark = Boolean(enabled);
  if (dark) {
    applyTheme(getThemeIndex());
  } else {
    const lt = getLightTheme();
    persist(lt.id, getThemeIndex(), false);
    paint(lt.id, lt.name);
  }
  if (announce) {
    const active = getActiveTheme();
    showToast(dark ? `🌙 Dark Mode · ${active.name}` : `☀️ Eye-Care Light · ${active.name}`);
  }
  return dark;
}

export function toggleDarkMode() {
  return setDarkMode(!isDarkMode(), true);
}

/** Advance to the next dark palette (always exits light mode). */
export function cycleTheme() {
  const next = (getThemeIndex() + 1) % DARK_THEMES.length;
  const theme = applyTheme(next);
  showToast(`Theme: ${theme.name}`);
  return theme;
}

export function applyThemeByQuery(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return null;
  const darkIdx = DARK_THEMES.findIndex(t => t.id === q || t.name.toLowerCase() === q)
    ?? -1;
  const matchedDarkIdx = darkIdx >= 0
    ? darkIdx
    : DARK_THEMES.findIndex(t => t.id.includes(q) || t.name.toLowerCase().includes(q));
  if (matchedDarkIdx >= 0) {
    const theme = applyTheme(matchedDarkIdx);
    showToast(`Theme: ${theme.name}`);
    return theme;
  }
  const matchedLight = LIGHT_THEMES.find(t => t.id === q || t.name.toLowerCase() === q)
    || LIGHT_THEMES.find(t => t.id.includes(q) || t.name.toLowerCase().includes(q));
  if (matchedLight) {
    const theme = applyLightTheme(matchedLight.id);
    showToast(`Eye-Care Light: ${theme.name}`);
    return theme;
  }
  return null;
}

export function initTheme() {
  applyFontPreset(getFontPreset().id);
  if (!isDarkMode()) {
    setDarkMode(false);
    return getLightTheme();
  }
  return applyTheme(getThemeIndex());
}

/** Currently displayed palette, regardless of mode. */
export function getActiveTheme() {
  if (!isDarkMode()) return getLightTheme();
  return DARK_THEMES[getThemeIndex()] || DARK_THEMES[0];
}

export function renderThemeStudio() {
  const darkGrid = document.getElementById('theme-dark-grid');
  const lightGrid = document.getElementById('theme-light-grid');
  if (!darkGrid || !lightGrid) return;

  const active = getActiveTheme();

  const buildCards = (list, isLight) => list.map((t) => {
    const meta = THEME_META[t.id] || { desc: '', swatches: ['#14100E', '#1C1714', '#E08238', '#7FB98A'] };
    const isActive = active.id === t.id;
    const dots = meta.swatches
      .map(hex => `<span class="theme-swatch" style="background:${escapeHTML(hex)}"></span>`)
      .join('');
    return `
      <button type="button" class="theme-card${isActive ? ' active' : ''}" data-theme-id="${escapeHTML(t.id)}" data-light="${isLight ? '1' : '0'}">
        <div class="theme-card__top">
          <span class="theme-card__name">${escapeHTML(t.name)}</span>
          ${isActive ? '<span class="theme-card__badge">✓ Active</span>' : ''}
        </div>
        <div class="theme-swatches">${dots}</div>
        <div class="theme-card__desc">${escapeHTML(meta.desc)}</div>
      </button>
    `;
  }).join('');

  darkGrid.innerHTML = buildCards(DARK_THEMES, false);
  lightGrid.innerHTML = buildCards(LIGHT_THEMES, true);

  const onSelect = (e) => {
    const card = e.target.closest('.theme-card');
    if (!card) return;
    const id = card.dataset.themeId;
    if (card.dataset.light === '1') {
      const t = applyLightTheme(id);
      showToast(`☀️ Eye-Care Light · ${t.name}`);
    } else {
      const idx = DARK_THEMES.findIndex(x => x.id === id);
      if (idx >= 0) {
        const t = applyTheme(idx);
        showToast(`🌙 Theme: ${t.name}`);
      }
    }
  };

  darkGrid.onclick = onSelect;
  lightGrid.onclick = onSelect;

  const fontGrid = document.getElementById('theme-font-grid');
  if (fontGrid) {
    const activeFont = getFontPreset();
    fontGrid.innerHTML = FONT_PRESETS.map(f => {
      const isActive = activeFont.id === f.id;
      return `
        <button type="button" class="theme-card${isActive ? ' active' : ''}" data-font-id="${escapeHTML(f.id)}">
          <div class="theme-card__top">
            <span class="theme-card__name">${escapeHTML(f.label)}</span>
            ${isActive ? '<span class="theme-card__badge">✓ Active</span>' : ''}
          </div>
          <div class="font-card__sample" style="font-family:${escapeHTML(f.css)}">${escapeHTML(f.sample)}</div>
          <div class="theme-card__desc">${escapeHTML(f.desc)}</div>
        </button>
      `;
    }).join('');
    fontGrid.onclick = (e) => {
      const card = e.target.closest('.theme-card');
      if (!card || !card.dataset.fontId) return;
      const p = applyFontPreset(card.dataset.fontId);
      showToast(`Font: ${p.label}`);
    };
  }
}

export function toggleThemeModal() {
  const modal = document.getElementById('theme-modal');
  if (!modal) return;
  const showing = !modal.classList.contains('show');
  if (showing) {
    const sc = document.getElementById('shortcuts-modal');
    if (sc && sc.classList.contains('show')) {
      sc.classList.remove('show');
      restoreModal('shortcuts-modal');
    }
    renderThemeStudio();
    prepareModal('theme-modal');
    modal.classList.add('show');
    focusFirst('theme-modal');
  } else {
    closeThemeModal();
  }
}

export function closeThemeModal() {
  const modal = document.getElementById('theme-modal');
  if (modal) {
    modal.classList.remove('show');
    restoreModal('theme-modal');
  }
}