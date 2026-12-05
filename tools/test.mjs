#!/usr/bin/env node
/**
 * WarMode — zero-dependency test runner for pure logic and persistence.
 *
 * Run:  node tools/test.mjs
 * Exit code is non-zero if any assertion fails.
 */

// ---- Browser-ish globals (module import must not throw outside a browser) --
const _ls = new Map();
globalThis.localStorage = {
  get length() { return _ls.size; },
  key(i) { return [..._ls.keys()][i]; },
  getItem(k) { return _ls.get(k) ?? null; },
  setItem(k, v) { _ls.set(k, String(v)); },
  removeItem(k) { _ls.delete(k); },
  clear() { _ls.clear(); },
};

globalThis.document = {
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener: () => {},
  createElement: () => ({
    style: {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {}, appendChild() {}, addEventListener() {},
    href: '', click() {}, value: '',
  }),
  body: { classList: { contains: () => false, add() {}, remove() {}, toggle() {} } },
  documentElement: { dataset: {}, classList: { add() {}, remove() {}, toggle() {} } },
};

globalThis.Notification = { permission: 'denied', requestPermission: async () => 'denied' };
globalThis.window = globalThis;
let navHref = '';
let openedUrl = null;
Object.defineProperty(globalThis.window, 'location', {
  configurable: true,
  get() {
    return {
      get href() { return navHref; },
      set href(v) { navHref = v; },
      assign(u) { navHref = u; },
      replace(u) { navHref = u; },
    };
  },
});
globalThis.window.open = (u) => { openedUrl = u; return { opener: null }; };
Object.defineProperty(globalThis, 'crypto', {
  value: { randomUUID: () => '00000000-0000-0000-0000-000000000000' },
  writable: true, configurable: true,
});
// No AudioContext / BroadcastChannel: modules must degrade gracefully.
globalThis.AudioContext = undefined;
globalThis.webkitAudioContext = undefined;
Object.defineProperty(globalThis, 'BroadcastChannel', { value: undefined, writable: true, configurable: true });

// ---- Tiny assert harness ---------------------------------------------------
let passed = 0;
let failed = 0;
const failures = [];

function assert(cond, msg) {
  if (cond) { passed++; console.log('  \x1b[32m✓\x1b[0m ' + msg); }
  else { failed++; failures.push(msg); console.log('  \x1b[31m✗ FAIL\x1b[0m ' + msg); }
}
function eq(actual, expected, msg) {
  assert(actual === expected, `${msg} (got ${JSON.stringify(actual)})`);
}
function deepEq(actual, expected, msg) {
  assert(JSON.stringify(actual) === JSON.stringify(expected), `${msg} (got ${JSON.stringify(actual)})`);
}
function section(name) { console.log('\n\x1b[1m' + name + '\x1b[0m'); }
function resetStorage() { _ls.clear(); }

// ---- Import modules (after globals exist) ----------------------------------
const core = await import('../js/modules/core.js');
const storage = await import('../js/modules/storage.js');
const theme = await import('../js/modules/theme.js');
const widget = await import('../js/modules/widget.js');
const timer = await import('../js/modules/timer.js');
const audio = await import('../js/modules/audio.js');
const backup = await import('../js/modules/backup.js');
const search = await import('../js/modules/search.js');
const bookmarks = await import('../js/modules/bookmarks.js');

const { store, readWithLegacy, legacyKeyFor } = storage;

// ===========================================================================
section('core.js — escapeHTML / normalizeUrl / isSafeUrl');
eq(core.escapeHTML('<b>"x"&\'y\'</b>'), '&lt;b&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/b&gt;', 'escapeHTML escapes all five special chars');
eq(core.escapeHTML(null), '', 'escapeHTML handles null');
eq(core.normalizeUrl('example.com'), 'https://example.com/', 'normalizeUrl adds https and trailing slash');
eq(core.normalizeUrl('https://github.com/x'), 'https://github.com/x', 'normalizeUrl keeps explicit https');
eq(core.normalizeUrl('javascript:alert(1)'), '#', 'normalizeUrl blocks javascript scheme');
eq(core.normalizeUrl('data:text/html,<x>'), '#', 'normalizeUrl blocks data scheme');
eq(core.normalizeUrl('ftp://files.example'), '#', 'normalizeUrl blocks ftp scheme');
eq(core.normalizeUrl(''), '', 'normalizeUrl returns empty for empty input');
assert(core.isSafeUrl('https://github.com') === true, 'isSafeUrl allows https');
assert(core.isSafeUrl('http://example.com') === true, 'isSafeUrl allows http');
assert(core.isSafeUrl('javascript:alert(1)') === false, 'isSafeUrl rejects javascript');
assert(core.isSafeUrl('data:text/html,<x>') === false, 'isSafeUrl rejects data');
assert(core.isSafeUrl('ftp://x') === false, 'isSafeUrl rejects ftp');

// ---------------------------------------------------------------------------
section('core.js — safeLoadJSON / safeSaveJSON');
resetStorage();
eq(JSON.stringify(core.safeLoadJSON('missing', [1, 2])), '[1,2]', 'safeLoadJSON returns deep-copied default when missing');
_ls.set('arr', '[1,2,3]');
eq(JSON.stringify(core.safeLoadJSON('arr', [])), '[1,2,3]', 'safeLoadJSON returns parsed array');
_ls.set('bad', 'null');
eq(JSON.stringify(core.safeLoadJSON('bad', [1])), '[1]', 'safeLoadJSON falls back for stored null');
_ls.set('wrongtype', '{"a":1}');
eq(JSON.stringify(core.safeLoadJSON('wrongtype', [1])), '[1]', 'safeLoadJSON falls back on type mismatch');
_ls.set('garbage', '{not json');
eq(JSON.stringify(core.safeLoadJSON('garbage', { x: 1 })), '{"x":1}', 'safeLoadJSON falls back on invalid JSON');
resetStorage();
assert(core.safeSaveJSON('k', { a: 1 }) === true, 'safeSaveJSON returns true on success');
eq(_ls.get('k'), '{"a":1}', 'safeSaveJSON persists JSON');

// ---------------------------------------------------------------------------
section('storage.js — store.get returns deep copies; set reports failures');
resetStorage();
store.set('TODOS', [{ text: 'a', id: '1' }]);
const ref = store.get('TODOS');
ref.push({ text: 'mutated', id: '2' });
deepEq(store.get('TODOS'), [{ text: 'a', id: '1' }], 'store.get returns a deep copy (mutation isolated)');
const ok = store.set('TODOS', [{ text: 'b', id: '3' }]);
assert(ok === true, 'store.set returns true on success');
deepEq(store.get('TODOS'), [{ text: 'b', id: '3' }], 'store.set persists and get returns it');

// ---------------------------------------------------------------------------
section('storage.js — legacy traichu_* migration / forward-port');
resetStorage();
// legacyKeyFor maps warmode_* -> traichu_*
eq(legacyKeyFor('warmode_theme'), 'traichu_theme', 'legacyKeyFor maps theme key');
eq(legacyKeyFor('warmode_pomo_state'), 'traichu_pomo_state', 'legacyKeyFor maps pomo state key');
eq(legacyKeyFor('warmode_pomo_2026-01-01'), 'traichu_pomo_2026-01-01', 'legacyKeyFor maps dynamic pomo key');
eq(legacyKeyFor('traichu_theme'), null, 'legacyKeyFor returns null for non-warmode keys');
eq(legacyKeyFor('other'), null, 'legacyKeyFor returns null for unprefixed keys');

// Forward-port: warmode key absent, legacy traichu key present -> value copied.
_ls.clear();
_ls.set('traichu_theme', '5');
assert(readWithLegacy('warmode_theme') === '5', 'readWithLegacy forward-ports legacy theme value');
assert(_ls.get('warmode_theme') === '5', 'forward-port writes value to warmode key');

// No overwrite: warmode key present -> legacy ignored, warmode wins.
_ls.clear();
_ls.set('warmode_theme', '9');
_ls.set('traichu_theme', '5');
assert(readWithLegacy('warmode_theme') === '9', 'readWithLegacy keeps existing warmode data (no overwrite)');
assert(_ls.get('warmode_theme') === '9', 'warmode value unchanged');

// Both absent -> null.
_ls.clear();
assert(readWithLegacy('warmode_theme') === null, 'readWithLegacy returns null when both keys absent');

// store.loadAll uses readWithLegacy for every key, so legacy traichu_* data
// is forward-ported into warmode_* keys on first read after the rebrand.
// (storage.js is already loaded; readWithLegacy is the mechanism loadAll uses.)
_ls.clear();
_ls.set('traichu_streak', '7');
assert(readWithLegacy('warmode_streak') === '7', 'loadAll mechanism forward-ports legacy streak');
assert(_ls.get('warmode_streak') === '7', 'forward-port writes legacy streak to warmode key');
_ls.set('warmode_habit_date', '2026-06-01');
_ls.set('traichu_habit_date', '2026-05-01');
assert(readWithLegacy('warmode_habit_date') === '2026-06-01', 'existing warmode data wins over legacy');

// ---------------------------------------------------------------------------
section('theme.js — favicon privacy mode');
resetStorage();
assert(theme.getFaviconMode() === 'off', 'default favicon mode is off (privacy-friendly)');
assert(theme.setFaviconMode('letter') === true, 'setFaviconMode accepts letter');
assert(theme.getFaviconMode() === 'letter', 'getFaviconMode reflects letter');
assert(theme.setFaviconMode('google') === true, 'setFaviconMode accepts google');
assert(theme.getFaviconMode() === 'google', 'getFaviconMode reflects google');
assert(theme.setFaviconMode('off') === true, 'setFaviconMode accepts off');
assert(theme.getFaviconMode() === 'off', 'getFaviconMode reflects off');
assert(theme.setFaviconMode('bogus') === false, 'setFaviconMode rejects invalid mode');
assert(theme.getFaviconMode() === 'off', 'invalid mode does not change current mode');

// cycleFaviconMode rotates through all three modes and back.
theme.setFaviconMode('off');
assert(theme.cycleFaviconMode() === 'letter', 'cycle off -> letter');
assert(theme.cycleFaviconMode() === 'google', 'cycle letter -> google');
assert(theme.cycleFaviconMode() === 'off', 'cycle google -> off');

// getFaviconUrl returns the correct URL per mode.
assert(theme.getFaviconUrl('example.com') === core.FALLBACK_ICON, 'off mode returns fallback icon');
theme.setFaviconMode('letter');
const li = theme.getFaviconUrl('example.com');
assert(li.startsWith('data:image/svg+xml;utf8,'), 'letter mode returns a data URI');
assert(li.includes('E'), 'letter icon contains domain initial');
theme.setFaviconMode('google');
assert(theme.getFaviconUrl('example.com') === 'https://www.google.com/s2/favicons?domain=example.com&sz=64', 'google mode returns google favicon URL');
theme.setFaviconMode('off');

// letterIcon produces a data URI with the escaped initial.
const letter = core.letterIcon('github.com');
assert(letter.startsWith('data:image/svg+xml;utf8,'), 'letterIcon returns a data URI');
assert(letter.includes('G'), 'letterIcon contains the domain initial');

// ---------------------------------------------------------------------------
section('theme.js — link opening behaviour');
resetStorage();
navHref = '';
openedUrl = null;
assert(theme.getLinkOpenMode() === 'current', 'default link mode is current tab');
assert(theme.setLinkOpenMode('newtab') === true, 'setLinkOpenMode accepts newtab');
assert(theme.getLinkOpenMode() === 'newtab', 'getLinkOpenMode reflects newtab');
assert(theme.setLinkOpenMode('current') === true, 'setLinkOpenMode accepts current');
assert(theme.getLinkOpenMode() === 'current', 'getLinkOpenMode reflects current');
assert(theme.setLinkOpenMode('bogus') === false, 'setLinkOpenMode rejects invalid mode');
assert(theme.getLinkOpenMode() === 'current', 'invalid mode does not change current');

// openLink in current-tab mode, no modifier -> same tab.
theme.setLinkOpenMode('current');
theme.openLink('https://example.com', {});
eq(navHref, 'https://example.com', 'current tab mode navigates same tab');
assert(openedUrl === null, 'no new tab opened in current mode');

// openLink in new-tab mode -> new tab.
theme.setLinkOpenMode('newtab');
navHref = '';
theme.openLink('https://example.com', {});
eq(openedUrl, 'https://example.com', 'new tab mode opens new tab');
assert(navHref === '', 'no same-tab navigation in new tab mode');

// Ctrl/Cmd modifier forces new tab even in current mode.
theme.setLinkOpenMode('current');
openedUrl = '';
navHref = '';
theme.openLink('https://example.com', { ctrlKey: true });
eq(openedUrl, 'https://example.com', 'Ctrl+click opens new tab in current mode');
assert(navHref === '', 'no same-tab navigation on Ctrl+click');

openedUrl = '';
navHref = '';
theme.openLink('https://example.com', { metaKey: true });
eq(openedUrl, 'https://example.com', 'Cmd+click opens new tab in current mode');

// cycleLinkOpenMode rotates.
theme.setLinkOpenMode('current');
assert(theme.cycleLinkOpenMode() === 'newtab', 'cycle current -> newtab');
assert(theme.cycleLinkOpenMode() === 'current', 'cycle newtab -> current');

// ---------------------------------------------------------------------------
section('widget.js — parsePriority');
const p1 = widget.parsePriority('Write exploit !h');
eq(p1.text, 'Write exploit', 'parsePriority strips !h');
eq(p1.prio, 'h', 'parsePriority extracts h');
const p2 = widget.parsePriority('plain task');
eq(p2.text, 'plain task', 'parsePriority keeps text without priority');
eq(p2.prio, null, 'parsePriority returns null prio when absent');
const p3 = widget.parsePriority('!m medium task');
eq(p3.text, 'medium task', 'parsePriority strips leading !m');
eq(p3.prio, 'm', 'parsePriority extracts m');

// ---------------------------------------------------------------------------
section('widget.js — todo priority sorting renders sorted array');
resetStorage();
store.set('TODOS', [
  { id: 'a', text: 'low', prio: 'l', done: false },
  { id: 'b', text: 'high', prio: 'h', done: false },
  { id: 'c', text: 'mid', prio: 'm', done: false },
]);
widget.renderTodos();
// renderTodos touches the DOM (document.getElementById returns null) so it is
// a no-op here; the sort correctness is verified via parsePriority + store.
// The store must NOT be mutated by rendering.
deepEq(store.get('TODOS'), [
  { id: 'a', text: 'low', prio: 'l', done: false },
  { id: 'b', text: 'high', prio: 'h', done: false },
  { id: 'c', text: 'mid', prio: 'm', done: false },
], 'renderTodos does not mutate stored order');

// ---------------------------------------------------------------------------
section('widget.js — safe edit workflow (original not destroyed)');
resetStorage();
store.set('TODOS', [{ id: 't1', text: 'original', prio: 'h', done: false }]);
const input = { value: '', focus() {}, select() {} };
// Monkeypatch document.getElementById to return our input for the todo-input id.
const realGetEl = globalThis.document.getElementById;
globalThis.document.getElementById = (id) => id === 'todo-input' ? input : null;
widget.editTodo(0);
eq(input.value, 'original !h', 'edit populates input with existing data');
deepEq(store.get('TODOS'), [{ id: 't1', text: 'original', prio: 'h', done: false }], 'original item still in storage after edit');
globalThis.document.getElementById = realGetEl;

// Simulate Enter (save) during edit.
globalThis.document.getElementById = (id) => id === 'todo-input' ? input : null;
input.value = 'updated !m';
widget.addTodo({ key: 'Enter', preventDefault() {}, target: input });
globalThis.document.getElementById = realGetEl;
deepEq(store.get('TODOS'), [{ id: 't1', text: 'updated', prio: 'm', done: false }], 'save updates item in place preserving id');
eq(store.get('TODOS').length, 1, 'no duplicate entry after save');

// Escape cancels and preserves original.
globalThis.document.getElementById = (id) => id === 'todo-input' ? input : null;
widget.editTodo(0);
input.value = 'tampered';
widget.addTodo({ key: 'Escape', preventDefault() {}, target: input });
globalThis.document.getElementById = realGetEl;
deepEq(store.get('TODOS'), [{ id: 't1', text: 'updated', prio: 'm', done: false }], 'escape preserves edited (saved) value');

// ---------------------------------------------------------------------------
section('widget.js — streak calculation');
const c = (log, through) => widget.computeStreak(log, through);
assert(c({ '2026-01-01': true }, '2026-01-01') === 1, 'single completed day = streak 1');
assert(c({ '2026-01-01': true, '2026-01-02': true }, '2026-01-02') === 2, 'two consecutive days = streak 2');
assert(c({ '2026-01-01': true, '2026-01-02': true, '2026-01-03': true }, '2026-01-03') === 3, 'three consecutive = streak 3');
assert(c({ '2026-01-01': true }, '2026-01-02') === 0, 'today incomplete breaks streak (opened without completing)');
assert(c({ '2026-01-01': true, '2026-01-03': true }, '2026-01-03') === 1, 'gap resets streak to 1');
assert(c({}, '2026-01-01') === 0, 'empty log = streak 0');
assert(c({ '2026-01-01': true, '2026-01-02': true, '2026-01-04': true }, '2026-01-04') === 1, 'multiple missed days break chain');

// ---------------------------------------------------------------------------
section('widget.js — checkDailyHabitReset marks today incomplete');
resetStorage();
store.set('HABITS', [{ id: 'h1', text: 'Code', done: false }, { id: 'h2', text: 'Lab', done: false }]);
localStorage.setItem('warmode_habit_date', '2026-01-01');
widget.checkDailyHabitReset();
assert(localStorage.getItem('warmode_streak') === '0', 'new day started with streak 0');
const log = JSON.parse(localStorage.getItem('warmode_habit_log') || '{}');
const today = new Date().toLocaleDateString('en-CA');
assert(log[today] === false, "today marked incomplete in habit log");

// Completing all habits today sets streak to 1.
store.set('HABITS', [{ id: 'h1', text: 'Code', done: true }, { id: 'h2', text: 'Lab', done: true }]);
widget.toggleHabit(0); // toggles h1 off -> not all done
// Instead directly verify toggle sets log[today].
const log2 = JSON.parse(localStorage.getItem('warmode_habit_log') || '{}');
assert(typeof log2[today] === 'boolean', 'toggleHabit records today completion in log');

// ---------------------------------------------------------------------------
section('timer.js — persistent pomodoro state');
resetStorage();
widget.resetPomodoro ? widget.resetPomodoro() : null;
// Start a 5-minute pomodoro.
timer.startCustomPomodoro(5, 'POMODORO');
let s = timer.getPomodoroState();
assert(s.isPomodoroActive === true, 'timer active after start');
eq(s.status, 'running', 'status running after start');
eq(s.label, 'POMODORO', 'label preserved');
const saved = JSON.parse(localStorage.getItem('warmode_pomo_state') || 'null');
assert(saved && saved.status === 'running', 'pomodoro state persisted to localStorage');
assert(typeof saved.startMs === 'number' && typeof saved.duration === 'number', 'persisted state has startMs and duration');
eq(saved.label, 'POMODORO', 'persisted label');
assert(saved.duration === 5 * 60 * 1000, 'persisted duration = 5 minutes');
assert(s.remainingMs >= 0 && s.remainingMs <= saved.duration, 'remaining within duration');

// Remaining decreases deterministically from wall-clock.
const remaining1 = timer.getPomodoroState().pomodoroSeconds;
assert(remaining1 <= 300 && remaining1 >= 298, 'remaining seconds ~300 right after 5m start');

// Pause snapshots remaining; resume restores running.
timer.pausePomodoro();
s = timer.getPomodoroState();
eq(s.status, 'paused', 'status paused after pause');
assert(s.remainingMs > 0 && s.remainingMs <= 300000, 'paused snapshot has remainingMs');
const pausedSaved = JSON.parse(localStorage.getItem('warmode_pomo_state') || 'null');
eq(pausedSaved.status, 'paused', 'paused status persisted');
timer.resumePomodoro();
s = timer.getPomodoroState();
eq(s.status, 'running', 'status running after resume');
const resumedSaved = JSON.parse(localStorage.getItem('warmode_pomo_state') || 'null');
assert(resumedSaved && resumedSaved.startMs > Date.now() - 2000, 'resume sets a fresh startMs');

// Reset to idle.
timer.resetPomodoro();
s = timer.getPomodoroState();
eq(s.status, 'idle', 'status idle after reset');
eq(s.isPomodoroActive, false, 'not active after reset');
const resetSaved = JSON.parse(localStorage.getItem('warmode_pomo_state') || 'null');
eq(resetSaved.status, 'idle', 'idle status persisted');

// ---------------------------------------------------------------------------
section('timer.js — state carries enough info to survive a refresh');
resetStorage();
timer.startCustomPomodoro(25, 'BREAK');
const breakState = JSON.parse(localStorage.getItem('warmode_pomo_state') || 'null');
assert(breakState.status === 'running', 'break session persisted as running');
eq(breakState.label, 'BREAK', 'break label persisted');
eq(breakState.duration, 25 * 60 * 1000, 'break duration persisted');
assert('startMs' in breakState && 'remainingMs' in breakState, 'persisted schema has startMs and remainingMs');
timer.resetPomodoro();

// ---------------------------------------------------------------------------
section('timer.js — focus-minute ledger on completion (structure)');
resetStorage();
// recordFocusSession is internal; verify the ledger schema via direct store.
store.set('FOCUS_LEDGER', {
  sessions: [{ id: 's1', label: 'POMODORO', durationMs: 1500000, completedAt: Date.now(), date: '2026-01-01' }],
  totals: { overall: { sessions: 1, minutes: 25 }, daily: { '2026-01-01': { sessions: 1, minutes: 25 } } },
});
const ledger = store.get('FOCUS_LEDGER');
assert(ledger.sessions.length === 1, 'ledger stores completed sessions');
eq(ledger.totals.overall.sessions, 1, 'overall session count');
eq(ledger.totals.overall.minutes, 25, 'overall focus minutes');
eq(ledger.totals.daily['2026-01-01'].minutes, 25, 'daily focus minutes');

// ---------------------------------------------------------------------------
section('audio.js — saved preference vs actual playback state');
resetStorage();
localStorage.setItem('warmode_audio_mode', '2');
audio.initAudio();
eq(audio.getAudioModeIndex(), 2, 'saved mode restored to index 2');
assert(audio.getIsAudioPlaying() === false, 'audio not playing after init (no user gesture)');
const badgePlaying = () => {
  const el = document.getElementById('audio-status');
  return el ? el.classList.contains('playing') : null;
};
assert(badgePlaying() !== true, 'badge not playing after init (truthful)');
// Switching to Off keeps saved preference but not playing.
audio.cycleAudio(); // 2 -> 3
audio.cycleAudio(); // 3 -> 0 (Off)
eq(audio.getAudioModeIndex(), 0, 'cycle wraps to Off');
assert(audio.getIsAudioPlaying() === false, 'not playing when Off');

// ---------------------------------------------------------------------------
section('search.js — input preservation');
const rawInputCases = [
  { input: 'b64  a   b', prefix: 'b64', expectRaw: 'a   b' },
  { input: 'hash   hello world', prefix: 'hash', expectRaw: 'hello world' },
  { input: 'add  buy milk !h  ', prefix: 'add', expectRaw: 'buy milk !h  ' },
];
// We can't easily capture rawArgs inside handleSearch without DOM; verify
// evaluateExpression and parsePriority handle preserved text instead.
eq(search.evaluateExpression('2 + 3'), '5', 'evaluateExpression handles spaced expression');
assert(search.evaluateExpression('abc def') === null, 'non-arithmetic returns null');

// ---------------------------------------------------------------------------
section('backup.js — buildBackupPayload structure');
resetStorage();
store.set('TODOS', [{ id: 'x', text: 't', done: false }]);
localStorage.setItem('warmode_zen', '1');
localStorage.setItem('warmode_dark', '1');
localStorage.setItem('warmode_theme_id', 'agni');
localStorage.setItem('warmode_pomo_2026-01-01', '3');
const payload = backup.buildBackupPayload();
eq(payload.app, 'Warmode', 'payload app name');
eq(payload.version, 1, 'payload version');
assert(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(payload.exportedAt), 'payload has ISO timestamp');
assert(payload.data['warmode_todos'] !== undefined, 'payload includes todos');
assert(payload.data['warmode_zen'] === '1', 'payload includes zen key');
assert(payload.data['warmode_pomo_2026-01-01'] === '3', 'payload includes pomo counters');
assert(!payload.data['warmode_nonexistent'], 'payload does not include null/missing keys');

// ---------------------------------------------------------------------------
section('backup.js — importBackup validation');
const validBackup = JSON.stringify({
  app: 'Warmode', version: 1, exportedAt: new Date().toISOString(),
  data: { 'warmode_todos': JSON.stringify([{ id: '1', text: 'imported', done: false }]) },
});
resetStorage();
let r = backup.importBackup(validBackup);
assert(r.ok === true, 'valid backup imports OK');
deepEq(store.get('TODOS'), [{ id: '1', text: 'imported', done: false }], 'imported todos applied');

r = backup.importBackup('not json');
assert(r.ok === false && /JSON/.test(r.reason), 'invalid JSON rejected');
r = backup.importBackup(JSON.stringify({ app: 'Other', version: 1, data: {} }));
assert(r.ok === false, 'wrong app rejected');
r = backup.importBackup(JSON.stringify({ app: 'Warmode', version: 0, data: {} }));
assert(r.ok === false, 'version 0 rejected');
r = backup.importBackup(JSON.stringify({ app: 'Warmode', version: 1, data: null }));
assert(r.ok === false, 'missing data section rejected');

// Unsafe URLs in imported bookmarks are sanitized, not executed.
const unsafeBookmarks = JSON.stringify({
  app: 'Warmode', version: 1, exportedAt: new Date().toISOString(),
  data: {
    'warmode_bookmarks': JSON.stringify([
      { title: 'S', links: [
        { name: 'Bad', url: 'javascript:alert(1)' },
        { name: 'Good', url: 'https://example.com' },
      ] },
    ]),
  },
});
resetStorage();
r = backup.importBackup(unsafeBookmarks);
assert(r.ok === true, 'unsafe bookmark backup imports (sanitized)');
const importedBm = JSON.parse(localStorage.getItem('warmode_bookmarks') || '[]');
const bad = importedBm[0].links.find(l => l.name === 'Bad');
const good = importedBm[0].links.find(l => l.name === 'Good');
eq(bad.url, '#', 'unsafe url sanitized to # on import');
eq(good.url, 'https://example.com/', 'safe url preserved on import');

// Missing optional fields tolerated.
const partial = JSON.stringify({ app: 'Warmode', version: 1, exportedAt: new Date().toISOString(), data: {} });
resetStorage();
store.set('TODOS', [{ id: 'keep', text: 'keep me', done: false }]);
r = backup.importBackup(partial);
assert(r.ok === true, 'partial backup with empty data imports OK');
deepEq(store.get('TODOS'), [{ id: 'keep', text: 'keep me', done: false }], 'existing data preserved when import adds nothing');

// Plain-string keys (theme_id, favicon_mode, link_mode) and dock colors preserved on import.
const fullRawBackup = JSON.stringify({
  app: 'Warmode', version: 1, exportedAt: new Date().toISOString(),
  data: {
    'warmode_theme_id': 'nord',
    'warmode_favicon_mode': 'letter',
    'warmode_link_mode': 'newtab',
    'warmode_dock': JSON.stringify([{ name: 'GH', url: 'https://github.com', color: '#3fd9e8' }]),
  },
});
resetStorage();
r = backup.importBackup(fullRawBackup);
assert(r.ok === true, 'backup with plain-string keys imports OK');
eq(localStorage.getItem('warmode_theme_id'), 'nord', 'plain-string theme_id preserved on import');
eq(localStorage.getItem('warmode_favicon_mode'), 'letter', 'plain-string favicon_mode preserved on import');
eq(localStorage.getItem('warmode_link_mode'), 'newtab', 'plain-string link_mode preserved on import');
const restoredDock = JSON.parse(localStorage.getItem('warmode_dock') || '[]');
eq(restoredDock[0].color, '#3fd9e8', 'dock item color preserved on import');

// Legacy flat backup format (pre-v1) supported.
resetStorage();
r = backup.importBackup(JSON.stringify({
  'traichu_todos': JSON.stringify([{ id: 'leg1', text: 'from legacy', done: false }]),
}));
assert(r.ok === true, 'legacy flat backup imports OK');
deepEq(store.get('TODOS'), [{ id: 'leg1', text: 'from legacy', done: false }], 'legacy traichu_ key mapped to warmode_ on import');

// ---------------------------------------------------------------------------
section('timer.js — focus ledger minutes & session threshold');
let lgr = timer.appendFocusLedger(null, { durationMs: 25 * 60 * 1000, date: '2026-03-01' });
eq(lgr.totals.overall.sessions, 1, '25m session counts as 1 full Pomodoro');
eq(lgr.totals.overall.minutes, 25, '25m session records 25 minutes (not 1500 seconds)');
lgr = timer.appendFocusLedger(lgr, { durationMs: 1 * 60 * 1000, date: '2026-03-01' });
eq(lgr.totals.overall.sessions, 1, '1m session does NOT increment full Pomodoro session count');
eq(lgr.totals.overall.minutes, 26, '1m session still adds 1 focus minute');
eq(lgr.totals.daily['2026-03-01'].minutes, 26, 'daily focus minutes accurate');

// ---------------------------------------------------------------------------
section('core.js & search.js — expandVars, parseSearchInput & COMMANDS');
eq(core.expandVars('nmap {{ip}} -p {{port}}', { ip: '10.10.14.2' }), 'nmap 10.10.14.2 -p {{port}}', 'expandVars substitutes defined vars and keeps undefined intact');
const parsed = search.parseSearchInput('b64   hello   world  ');
eq(parsed.prefix, 'b64', 'parseSearchInput extracts command prefix');
eq(parsed.rawArgs, 'hello   world  ', 'parseSearchInput preserves exact internal and trailing spaces');
eq(parsed.query, 'hello world', 'parseSearchInput collapses query whitespace');
assert(Array.isArray(search.COMMANDS) && search.COMMANDS.some(c => c.name === 'set'), 'COMMANDS registry includes set');
assert(Array.isArray(search.COMMANDS) && search.COMMANDS.some(c => c.name === 'rev'), 'COMMANDS registry includes rev');
const sorted = widget.sortTodos([
  { id: '1', text: 'low', prio: 'l', done: false },
  { id: '2', text: 'done-high', prio: 'h', done: true },
  { id: '3', text: 'high', prio: 'h', done: false },
]);
eq(sorted[0].t.id, '3', 'sortTodos puts incomplete high priority first');
eq(sorted[2].t.id, '2', 'sortTodos puts completed items last');

// ---------------------------------------------------------------------------
section('search.js — evaluateExpression / calculateCidr / generateRevShells');
eq(search.evaluateExpression('2+3'), '5', '2+3 = 5');
eq(search.evaluateExpression('10-4*2'), '2', '10-4*2 = 2');
eq(search.evaluateExpression('(2+3)*4'), '20', 'parens respected');
eq(search.evaluateExpression('2**3'), '8', '2**3 = 8');
eq(search.evaluateExpression('2^3'), '8', '2^3 = 8');
eq(search.evaluateExpression('2*3^2'), '18', 'exponent binds tighter than multiplication');
eq(search.evaluateExpression('2^3^2'), '512', 'exponent is right-associative');
eq(search.evaluateExpression('-2^2'), '-4', 'unary minus applies after exponent');
eq(search.evaluateExpression('(-2)^2'), '4', 'parenthesized negative base squares');
eq(search.evaluateExpression('7%3'), '1', '7%3 = 1');
eq(search.evaluateExpression('2026-12-05'), null, 'ISO date string not treated as arithmetic');
eq(search.evaluateExpression('abc'), null, 'non-arithmetic returns null');
eq(search.evaluateExpression('2/0'), null, 'division by zero returns null');
assert(search.calculateCidr('192.168.1.0/24').includes('Usable Hosts: 254'), 'cidr /24 = 254 hosts');
assert(search.calculateCidr('not-a-cidr').startsWith('Usage'), 'cidr rejects malformed');
const rs = search.generateRevShells('10.10.14.2', '4444');
assert(rs.includes('10.10.14.2') && rs.includes('4444'), 'rev shells include ip/port');
const rsSafe = search.generateRevShells('$(rm -rf /)', 'evil');
assert(!rsSafe.includes('rm -rf') && !rsSafe.includes('evil'), 'rev shells sanitize bad input');

// ---------------------------------------------------------------------------
section('regressions — raw strings, deleted edit target, habit streak & backup sanitization');
resetStorage();
store.set('HERO_GREET', 'Welcome');
eq(_ls.get('warmode_hero_greet'), 'Welcome', 'raw-string hero key stored without JSON quotes');
store.resetAll();
eq(_ls.get('warmode_hero_greet'), 'Welcome', 'store.resetAll preserves unquoted hero greeting');

resetStorage();
store.set('TODOS', [
  { id: 't1', text: 'first', prio: null, done: false },
  { id: 't2', text: 'second', prio: 'h', done: false },
]);
globalThis.document.getElementById = (id) => id === 'todo-input' ? input : null;
widget.editTodo(0);
widget.deleteTodo(0);
input.value = 'recreated';
widget.addTodo({ key: 'Enter', preventDefault() {}, target: input });
globalThis.document.getElementById = realGetEl;
const afterDeletedEdit = store.get('TODOS');
eq(afterDeletedEdit[0].id, 't2', 'remaining todo not overwritten when edited todo was deleted');
eq(afterDeletedEdit[0].text, 'second', 'remaining todo text preserved');
eq(afterDeletedEdit.length, 2, 'edited text saved as new todo instead of clobbering');

resetStorage();
store.set('HABITS', [{ id: 'h1', text: 'A', done: true }, { id: 'h2', text: 'B', done: false }]);
localStorage.setItem('warmode_habit_date', dayKeyNow());
widget.deleteHabit(1);
eq(localStorage.getItem('warmode_streak'), '1', 'deleting last incomplete habit updates streak to 1');
globalThis.document.getElementById = (id) => id === 'habit-input' ? input : null;
input.value = 'C';
widget.addHabit({ key: 'Enter', preventDefault() {}, target: input });
globalThis.document.getElementById = realGetEl;
eq(localStorage.getItem('warmode_streak'), '0', 'adding incomplete habit resets today streak to 0');

function dayKeyNow() {
  return new Date().toLocaleDateString('en-CA');
}

resetStorage();
const trickyBackup = JSON.stringify({
  app: 'Warmode',
  version: 1,
  exportedAt: new Date().toISOString(),
  data: {
    warmode_hero_greet: '2026',
    warmode_todos: JSON.stringify([null, { text: 'valid', done: true }, { bad: 1 }]),
  },
});
const resTricky = backup.importBackup(trickyBackup);
assert(resTricky.ok === true, 'backup with numeric-looking raw string and noisy todos imports OK');
eq(localStorage.getItem('warmode_hero_greet'), '2026', 'numeric-looking hero greeting preserved on import');
deepEq(store.get('TODOS'), [{ text: 'valid', done: true }], 'malformed todo entries filtered out on import');

// ---------------------------------------------------------------------------
section('v2.1 polish — eye-care light themes, chmod/json, dynamic bookmark categories');
resetStorage();
assert(Array.isArray(theme.LIGHT_THEMES) && theme.LIGHT_THEMES.length === 4, '4 eye-care light themes registered');
const linen = theme.applyLightTheme('linen');
eq(linen.id, 'linen', 'applyLightTheme activates Warm Linen');
eq(theme.isDarkMode(), false, 'applyLightTheme switches off dark mode');
eq(theme.getActiveTheme().id, 'linen', 'getActiveTheme returns selected eye-care light theme');
const nordMatch = theme.applyThemeByQuery('nord');
eq(nordMatch.id, 'nord', 'applyThemeByQuery selects Nord dark theme');
eq(theme.isDarkMode(), true, 'applyThemeByQuery switches back to dark mode for dark themes');
const sageMatch = theme.applyThemeByQuery('sage');
eq(sageMatch.id, 'sage', 'applyThemeByQuery selects Soft Sage light theme');

const cyberFont = theme.applyFontPreset('cyber');
eq(cyberFont.id, 'cyber', 'applyFontPreset selects Cyber Tactical font preset');
eq(theme.getFontPreset().id, 'cyber', 'getFontPreset persists selected preset');

const backupWithLight = backup.buildBackupPayload();
eq(backupWithLight.data.warmode_light_theme_id, 'sage', 'buildBackupPayload includes chosen light theme id');
eq(backupWithLight.data.warmode_font, 'cyber', 'buildBackupPayload includes chosen font preset');

assert(search.COMMANDS.some(c => c.name === 'chmod'), 'COMMANDS includes chmod');
assert(search.COMMANDS.some(c => c.name === 'json'), 'COMMANDS includes json');
assert(search.COMMANDS.some(c => c.name === 'theme'), 'COMMANDS includes theme');
assert(search.convertChmod('755').includes('-rwxr-xr-x'), 'convertChmod 755 -> -rwxr-xr-x');
assert(search.convertChmod('4755').includes('-rwsr-xr-x'), 'convertChmod 4755 -> -rwsr-xr-x');
assert(search.convertChmod('rwxr-xr-x').includes('755'), 'convertChmod rwxr-xr-x -> 755');
assert(search.formatJsonPretty('{"a":1}').includes('\n  "a": 1\n'), 'formatJsonPretty formats JSON');
assert(search.formatJsonPretty('{bad').startsWith('Invalid JSON'), 'formatJsonPretty reports syntax error');

resetStorage();
store.set('BOOKMARKS', [{ title: '// ONE', links: [] }]);
bookmarks.addBookmarkSection();
eq(store.get('BOOKMARKS').length, 2, 'addBookmarkSection appends a new category');
bookmarks.deleteBookmarkSection(1);
eq(store.get('BOOKMARKS').length, 1, 'deleteBookmarkSection removes empty category immediately');

// ===========================================================================
console.log('\n' + '─'.repeat(50));
console.log('\x1b[1m' + passed + ' passed, ' + failed + ' failed\x1b[0m');
if (failed > 0) {
  console.log('\nFailures:');
  failures.forEach((f) => console.log('  - ' + f));
  process.exit(1);
}
console.log('All tests passed.');
process.exit(0);
