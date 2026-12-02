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

import { store } from './storage.js';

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

export function initTaskbar() {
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
