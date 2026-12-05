/**
 * Keyboard Module - Global keyboard shortcuts
 */

import { toggleZenMode } from './zen.js';
import { togglePomodoro } from './timer.js';
import { toggleGmailMenu, closeGmailMenu, closeGmailModal } from './gmail.js';
import { toggleScratchpad } from './scratchpad.js';
import { cycleAudio } from './audio.js';
import { toggleBreathing } from './breathing.js';
import { cycleTheme, toggleDarkMode } from './theme.js';
import { toggleEditMode } from './edit.js';
import { toggleShortcutsModal, closeShortcutsModal } from './shortcuts.js';
import { closeCheatOverlay, closeOmniSuggestions } from './overlay.js';
import { closeSiteModal } from './bookmarks.js';
import { closeDockModal } from './dock.js';
import { closeToolModal } from './tools.js';

const MODAL_IDS = ['site-modal', 'dock-modal', 'gmail-modal', 'tool-modal', 'shortcuts-modal'];

export function initKeyboard() {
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
    closeCheatOverlay();
    closeOmniSuggestions();
    closeSiteModal();
    closeDockModal();
    closeGmailModal();
    closeToolModal();
    closeShortcutsModal();
    const sp = document.getElementById('scratchpad-wrap');
    if (sp) sp.classList.remove('show');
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

  const closeModalById = {
    'site-modal': closeSiteModal,
    'dock-modal': closeDockModal,
    'gmail-modal': closeGmailModal,
    'tool-modal': closeToolModal,
    'shortcuts-modal': closeShortcutsModal,
  };
  const id = target.id;
  if (id && Object.prototype.hasOwnProperty.call(closeModalById, id)) {
    closeModalById[id]();
  }
}

export { focusSearch };