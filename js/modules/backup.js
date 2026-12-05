/**
 * Backup Module - Export / Import all WarMode data as JSON
 *
 * Export shape:
 *   {
 *     app: "Warmode",
 *     version: 1,
 *     exportedAt: ISO_TIMESTAMP,
 *     data: { [storageKey]: serializedValue, ... }
 *   }
 *
 * Import validates the envelope (and supports legacy flat backups for backward
 * compatibility) and validates each section independently before touching
 * localStorage. Invalid sections are skipped without overwriting existing data,
 * malformed/corrupt data is rejected, URLs are sanitized at the import boundary,
 * and imported content is never executed.
 */

import { store, STORAGE_KEYS } from './storage.js';
import { showToast, dayKey, normalizeUrl } from './core.js';

const BACKUP_VERSION = 1;
const EXTRA_KEYS = ['warmode_zen', 'warmode_dark', 'warmode_theme_id', 'warmode_light_theme_id', 'warmode_font'];

/** Keys stored as raw plain strings (not necessarily JSON-encoded). */
const RAW_STRING_KEYS = new Set([
  'warmode_zen',
  'warmode_dark',
  'warmode_theme_id',
  'warmode_light_theme_id',
  'warmode_font',
  'warmode_habit_date',
  'warmode_favicon_mode',
  'warmode_link_mode',
  'warmode_hero_greet',
  'warmode_hero_sub',
  'warmode_prompt_user',
  'warmode_prompt_path',
  'warmode_prompt_hash',
  'warmode_streak',
  'warmode_audio_mode',
  'warmode_theme',
]);

/** Raw keys whose semantic value is a string (even if the text looks like "2026" or "true"). */
const RAW_TEXT_KEYS = new Set([
  'warmode_zen',
  'warmode_dark',
  'warmode_theme_id',
  'warmode_light_theme_id',
  'warmode_font',
  'warmode_habit_date',
  'warmode_favicon_mode',
  'warmode_link_mode',
  'warmode_hero_greet',
  'warmode_hero_sub',
  'warmode_prompt_user',
  'warmode_prompt_path',
  'warmode_prompt_hash',
]);

function collectPomoCounterKeys() {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('warmode_pomo_') && k !== STORAGE_KEYS.POMO_STATE) {
      keys.push(k);
    }
  }
  return keys;
}

export function exportAllData() {
  const payload = buildBackupPayload();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `warmode-backup-${dayKey(new Date())}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Backup JSON Downloaded');
}

/** Build the backup payload object (separated for testing). */
export function buildBackupPayload() {
  const data = {};

  Object.values(STORAGE_KEYS).forEach((k) => {
    const v = localStorage.getItem(k);
    if (v !== null) data[k] = v;
  });

  EXTRA_KEYS.forEach((k) => {
    const v = localStorage.getItem(k);
    if (v !== null) data[k] = v;
  });

  collectPomoCounterKeys().forEach((k) => {
    const v = localStorage.getItem(k);
    if (v !== null) data[k] = v;
  });

  return {
    app: 'Warmode',
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
}

function normalizeBackupKey(k) {
  if (typeof k !== 'string') return null;
  if (k.startsWith('warmode_')) return k;
  if (k.startsWith('traichu_')) return 'warmode_' + k.slice('traichu_'.length);
  return null;
}

function isSafeUrl(raw) {
  return normalizeUrl(String(raw ?? '')) !== '#';
}

function sanitizeBookmarks(bookmarks) {
  if (!Array.isArray(bookmarks)) return [];
  return bookmarks.map((section) => {
    if (!section || typeof section !== 'object') return { title: '// SECTION', links: [] };
    const links = Array.isArray(section.links)
      ? section.links.filter((l) => l && typeof l === 'object')
      : [];
    return {
      title: typeof section.title === 'string' ? section.title : '// SECTION',
      links: links.map((l) => ({
        name: typeof l.name === 'string' ? l.name : 'Link',
        url: isSafeUrl(l.url) ? normalizeUrl(l.url) : '#',
      })),
    };
  });
}

function sanitizeDock(dock) {
  if (!Array.isArray(dock)) return [];
  return dock
    .filter((d) => d && typeof d === 'object')
    .map((d) => ({
      name: typeof d.name === 'string' ? d.name : 'App',
      url: isSafeUrl(d.url) ? normalizeUrl(d.url) : '#',
      color: typeof d.color === 'string' && (/^#[0-9a-fA-F]{3,8}$/.test(d.color) || d.color.startsWith('var(--'))
        ? d.color
        : 'var(--color-primary)',
    }));
}

function sanitizeGmails(gmails) {
  if (!Array.isArray(gmails)) return [];
  return gmails
    .filter((g) => g && typeof g === 'object')
    .map((g) => ({
      name: typeof g.name === 'string' ? g.name : '',
      email: typeof g.email === 'string' ? g.email : '',
      color: typeof g.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(g.color) ? g.color : '#00897b',
      url: g.url && typeof g.url === 'string' && g.url.trim()
        ? (isSafeUrl(g.url) ? normalizeUrl(g.url) : '')
        : '',
    }));
}

function sanitizeTodos(todos) {
  if (!Array.isArray(todos)) return [];
  return todos
    .filter((t) => t && typeof t === 'object' && typeof t.text === 'string')
    .map((t) => ({
      ...(typeof t.id === 'string' && t.id ? { id: t.id } : {}),
      text: t.text,
      ...(['h', 'm', 'l'].includes(t.prio) ? { prio: t.prio } : {}),
      done: Boolean(t.done),
    }));
}

function sanitizeHabits(habits) {
  if (!Array.isArray(habits)) return [];
  return habits
    .filter((h) => h && typeof h === 'object' && typeof h.text === 'string')
    .map((h) => ({
      ...(typeof h.id === 'string' && h.id ? { id: h.id } : {}),
      text: h.text,
      done: Boolean(h.done),
    }));
}

function sanitizeSnippets(snippets) {
  if (!Array.isArray(snippets)) return [];
  return snippets
    .filter((s) => s && typeof s === 'object' && typeof s.code === 'string')
    .map((s) => ({
      ...(typeof s.id === 'string' && s.id ? { id: s.id } : {}),
      title: typeof s.title === 'string' && s.title ? s.title : 'Snippet',
      code: s.code,
    }));
}

function sanitizeQuickTools(tools) {
  if (!Array.isArray(tools)) return [];
  return tools
    .filter((t) => t && typeof t === 'object' && typeof t.label === 'string' && typeof t.cmd === 'string')
    .map((t) => ({
      label: t.label,
      mode: t.mode === 'fill' ? 'fill' : 'run',
      cmd: t.cmd,
    }));
}

function sanitizeStringMap(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
  const out = {};
  Object.entries(obj).forEach(([k, v]) => {
    if (typeof k === 'string' && v !== null && v !== undefined) {
      out[k] = String(v);
    }
  });
  return out;
}

function validateSection(key, value) {
  switch (key) {
    case STORAGE_KEYS.TODOS:
    case STORAGE_KEYS.HABITS:
    case STORAGE_KEYS.SNIPPETS:
    case STORAGE_KEYS.DOCK:
    case STORAGE_KEYS.GMAILS:
    case STORAGE_KEYS.QUICK_TOOLS:
    case STORAGE_KEYS.BOOKMARKS:
      return Array.isArray(value);
    case STORAGE_KEYS.CHEATS:
    case STORAGE_KEYS.HABIT_LOG:
    case STORAGE_KEYS.VARS:
      return Boolean(value && typeof value === 'object' && !Array.isArray(value));
    case STORAGE_KEYS.THEME:
    case STORAGE_KEYS.AUDIO_MODE:
    case STORAGE_KEYS.STREAK:
      return typeof value === 'number' && Number.isFinite(value);
    case STORAGE_KEYS.POMO_STATE:
      return Boolean(value && typeof value === 'object' && !Array.isArray(value) && typeof value.status === 'string');
    case STORAGE_KEYS.FOCUS_LEDGER:
      return Boolean(value && typeof value === 'object' && !Array.isArray(value) && Array.isArray(value.sessions));
    case STORAGE_KEYS.FOCUS:
    case STORAGE_KEYS.SCRATCHPAD:
    case STORAGE_KEYS.HERO_GREET:
    case STORAGE_KEYS.HERO_SUB:
    case STORAGE_KEYS.PROMPT_USER:
    case STORAGE_KEYS.PROMPT_PATH:
    case STORAGE_KEYS.PROMPT_HASH:
    case STORAGE_KEYS.HABIT_DATE:
    case STORAGE_KEYS.TASKBAR_VIS:
    case STORAGE_KEYS.FAVICON_MODE:
    case STORAGE_KEYS.LINK_OPEN_MODE:
      return typeof value === 'string';
    default:
      return true;
  }
}

/**
 * Import a backup from raw JSON text (separated for testing).
 * Returns { ok, warnings, reason }. Never executes imported content.
 */
export function importBackup(text) {
  let root;
  try {
    root = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'Not valid JSON' };
  }

  if (!root || typeof root !== 'object' || Array.isArray(root)) {
    return { ok: false, reason: 'Top level must be an object' };
  }

  let rawEntries;

  if ('app' in root || 'version' in root || 'data' in root) {
    if (root.app !== 'Warmode') {
      return { ok: false, reason: 'Not a Warmode export' };
    }
    const version = Number(root.version);
    if (!Number.isFinite(version) || version < 1) {
      return { ok: false, reason: 'Unsupported backup version' };
    }
    if (!root.data || typeof root.data !== 'object' || Array.isArray(root.data)) {
      return { ok: false, reason: 'Missing data section' };
    }
    rawEntries = root.data;
  } else {
    // Backward-compatible support for legacy flat backups ({ warmode_*: ... } or { traichu_*: ... }).
    const keys = Object.keys(root);
    const hasWarmodeKeys = keys.some((k) => k.startsWith('warmode_') || k.startsWith('traichu_'));
    if (!hasWarmodeKeys) {
      return { ok: false, reason: 'Not a Warmode export' };
    }
    rawEntries = root;
  }

  const toStore = {};
  const warnings = [];

  Object.entries(rawEntries).forEach(([origKey, rawVal]) => {
    const key = normalizeBackupKey(origKey);
    if (!key) return;
    if (typeof rawVal !== 'string' || rawVal === 'null') {
      warnings.push(key);
      return;
    }

    // Dynamic daily pomo counter keys (warmode_pomo_YYYY-MM-DD).
    if (key.startsWith('warmode_pomo_') && key !== STORAGE_KEYS.POMO_STATE) {
      const n = Number(rawVal);
      if (Number.isFinite(n) && n >= 0) {
        toStore[key] = String(Math.floor(n));
      } else {
        warnings.push(key);
      }
      return;
    }

    // Try JSON.parse; if it fails, allow plain strings for known raw-string keys.
    let parsed;
    let isJson = true;
    try {
      parsed = JSON.parse(rawVal);
    } catch {
      isJson = false;
      parsed = rawVal;
    }

    if (!isJson) {
      if (RAW_STRING_KEYS.has(key)) {
        toStore[key] = rawVal;
      } else {
        warnings.push(key);
      }
      return;
    }

    if (RAW_TEXT_KEYS.has(key)) {
      if (typeof parsed === 'string') {
        toStore[key] = parsed;
      } else if (typeof parsed === 'number' || typeof parsed === 'boolean') {
        toStore[key] = rawVal;
      } else {
        warnings.push(key);
      }
      return;
    }

    if (key === STORAGE_KEYS.BOOKMARKS) {
      if (!Array.isArray(parsed)) { warnings.push(key); return; }
      toStore[key] = JSON.stringify(sanitizeBookmarks(parsed));
      return;
    }
    if (key === STORAGE_KEYS.DOCK) {
      if (!Array.isArray(parsed)) { warnings.push(key); return; }
      toStore[key] = JSON.stringify(sanitizeDock(parsed));
      return;
    }
    if (key === STORAGE_KEYS.GMAILS) {
      if (!Array.isArray(parsed)) { warnings.push(key); return; }
      toStore[key] = JSON.stringify(sanitizeGmails(parsed));
      return;
    }
    if (key === STORAGE_KEYS.TODOS) {
      if (!Array.isArray(parsed)) { warnings.push(key); return; }
      toStore[key] = JSON.stringify(sanitizeTodos(parsed));
      return;
    }
    if (key === STORAGE_KEYS.HABITS) {
      if (!Array.isArray(parsed)) { warnings.push(key); return; }
      toStore[key] = JSON.stringify(sanitizeHabits(parsed));
      return;
    }
    if (key === STORAGE_KEYS.SNIPPETS) {
      if (!Array.isArray(parsed)) { warnings.push(key); return; }
      toStore[key] = JSON.stringify(sanitizeSnippets(parsed));
      return;
    }
    if (key === STORAGE_KEYS.QUICK_TOOLS) {
      if (!Array.isArray(parsed)) { warnings.push(key); return; }
      toStore[key] = JSON.stringify(sanitizeQuickTools(parsed));
      return;
    }
    if (key === STORAGE_KEYS.CHEATS || key === STORAGE_KEYS.VARS) {
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) { warnings.push(key); return; }
      toStore[key] = JSON.stringify(sanitizeStringMap(parsed));
      return;
    }

    if (!validateSection(key, parsed)) {
      warnings.push(key);
      return;
    }

    toStore[key] = RAW_STRING_KEYS.has(key) && typeof parsed === 'string'
      ? parsed
      : JSON.stringify(parsed);
  });

  try {
    Object.entries(toStore).forEach(([k, v]) => localStorage.setItem(k, v));
  } catch (e) {
    return { ok: false, reason: 'Storage quota exceeded while restoring backup' };
  }

  store.loadAll();
  Object.keys(store.data).forEach((k) => store.notify(k, store.data[k]));

  return { ok: true, warnings };
}

export function triggerImportData() {
  const input = document.getElementById('import-file');
  if (input) input.click();
}

export function importAllData(e) {
  const input = e && e.target ? e.target : null;
  const file = input && input.files ? input.files[0] : null;
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    input.value = '';
    const result = importBackup(ev.target.result);
    if (result.ok) {
      const msg = result.warnings.length
        ? 'Backup Restored! (some sections skipped) Reloading...'
        : 'Backup Restored! Reloading...';
      showToast(msg);
      setTimeout(() => window.location.reload(), 900);
    } else {
      showToast('Import failed: ' + result.reason);
    }
  };
  reader.onerror = () => {
    input.value = '';
    showToast('Could not read backup file');
  };
  reader.readAsText(file);
}
