/**
 * Widget Module - Tasks, Habits, Snippets
 */

import { store, readWithLegacy } from './storage.js';
import { escapeHTML, showToast, dayKey, copyText, expandVars } from './core.js';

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

export function cancelEdit() {
  if (!editState) return;
  const input = activeInput();
  if (input) {
    input.value = '';
    if (input.classList) input.classList.remove('is-editing');
  }
  editState = null;
}

export function initWidget() {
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

export function switchWidgetTab(tabName) {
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

export function parsePriority(rawText) {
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
export function sortTodos(todos) {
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
export function renderTodos() {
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

export function addTodo(e) {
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

export function editTodo(i) {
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

export function toggleTodo(i) {
  const todos = store.get('TODOS') || [];
  if (!todos[i]) return;
  todos[i].done = !todos[i].done;
  store.set('TODOS', todos);
}

export function deleteTodo(i) {
  const todos = store.get('TODOS') || [];
  if (!todos[i]) return;
  todos.splice(i, 1);
  store.set('TODOS', todos);
}

export function clearDoneTodos() {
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
export function computeStreak(log, throughDate = dayKey(new Date())) {
  if (!log || typeof log !== 'object') return 0;
  let streak = 0;
  let d = throughDate;
  while (log[d] === true) {
    streak += 1;
    d = prevDayKey(d);
  }
  return streak;
}

export const nextStreak = computeStreak;

/* ========== HABITS ========== */
export function checkDailyHabitReset() {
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

export function updateStreakBadge() {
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

export function renderHabits() {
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

export function addHabit(e) {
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

export function editHabit(i) {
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

export function toggleHabit(i) {
  const habits = store.get('HABITS') || [];
  if (!habits[i]) return;
  habits[i].done = !habits[i].done;
  store.set('HABITS', habits);
  recomputeHabitStreak(habits);
}

export function deleteHabit(i) {
  const habits = store.get('HABITS') || [];
  if (!habits[i]) return;
  habits.splice(i, 1);
  store.set('HABITS', habits);
  recomputeHabitStreak(habits);
}

/* ========== SNIPPETS ========== */
export function renderSnippets() {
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

export function copySnippet(i) {
  const snippets = store.get('SNIPPETS') || [];
  const item = snippets[i];
  if (!item) return;
  const vars = store.get('VARS') || {};
  copyText(expandVars(item.code, vars), `Copied: ${item.title}`);
}

export function addSnippet(e) {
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

export function editSnippet(i) {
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

export function deleteSnippet(i) {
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
export function initWidgetEvents() {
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
