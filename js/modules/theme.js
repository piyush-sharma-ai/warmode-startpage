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
import { showToast, FALLBACK_ICON, letterIcon } from './core.js';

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

/** Applied when Dark Mode is off. Deliberately excluded from the cycle. */
export const LIGHT_THEME = { name: 'Daylight', id: 'daylight' };

const THEME_INDEX_KEY = 'warmode_theme';
const THEME_ID_KEY = 'warmode_theme_id';
const DARK_MODE_KEY = 'warmode_dark';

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
export const THEMES = [...DARK_THEMES, LIGHT_THEME];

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
    toggle.setAttribute('aria-label', dark ? 'Dark Mode on — switch to Light Mode' : 'Light Mode on — switch to Dark Mode');
    const label = document.getElementById('dark-mode-label');
    if (label) label.textContent = dark ? 'Dark' : 'Light';
  }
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

/** Switch between the selected dark palette and the light palette. */
export function setDarkMode(enabled, announce = false) {
  const dark = Boolean(enabled);
  if (dark) {
    applyTheme(getThemeIndex());
  } else {
    persist(LIGHT_THEME.id, getThemeIndex(), false);
    paint(LIGHT_THEME.id, LIGHT_THEME.name);
  }
  if (announce) showToast(dark ? '🌙 Dark Mode on' : '☀️ Light Mode on');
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

export function initTheme() {
  if (!isDarkMode()) {
    setDarkMode(false);
    return LIGHT_THEME;
  }
  return applyTheme(getThemeIndex());
}

/** Currently displayed palette, regardless of mode. */
export function getActiveTheme() {
  if (!isDarkMode()) return LIGHT_THEME;
  return DARK_THEMES[getThemeIndex()] || DARK_THEMES[0];
}