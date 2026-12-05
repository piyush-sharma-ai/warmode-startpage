/**
 * Storage Module - Centralized data persistence
 *
 * Branding: all Warmode-owned localStorage keys use the `warmode_` prefix.
 * Legacy `traichu_` keys (from before the rebrand) are read as a fallback and
 * forward-ported to their `warmode_` equivalent the first time they are read.
 * Existing warmode data is never overwritten by legacy data, so returning
 * users keep all of their saved information across the rebrand.
 */

import { safeLoadJSON, safeSaveJSON } from './core.js';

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
export function legacyKeyFor(storageKey) {
  if (typeof storageKey !== 'string' || !storageKey.startsWith(PREFIX)) return null;
  return LEGACY_PREFIX + storageKey.slice(PREFIX.length);
}

/**
 * Read a value from localStorage, forward-porting from the legacy `traichu_*`
 * key when the `warmode_*` key is absent. Never overwrites existing warmode
 * data. Returns the raw string (or null).
 */
export function readWithLegacy(storageKey) {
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
export function restoreDefaultSites() {
  store.restoreAllDefaults();
  if (typeof window.showToast === 'function') {
    window.showToast('✔ All Default Sites, Emails, Dock & Tools Restored!');
  }
}

export const store = new Store();
export { STORAGE_KEYS, DEFAULTS };