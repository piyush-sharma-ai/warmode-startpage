/**
 * Main Entry Point - Initialize all modules
 */

import { store, restoreDefaultSites } from './modules/storage.js';

import { initDock, openDockModal, closeDockModal, saveDockSite, renderDock } from './modules/dock.js';
import { initBookmarks, openSiteModal, closeSiteModal, saveNewSite, renderBookmarks } from './modules/bookmarks.js';
import { initGmail, openGmailModal, closeGmailModal, saveGmailAccount, closeGmailMenu, toggleGmailMenu } from './modules/gmail.js';
import {
  initTools, openToolModal, closeToolModal, saveCustomTool,
  runQuickCmd, fillQuickCmd, editCurrentCheatSheet, setToolModalMode,
} from './modules/tools.js';
import { initWidget, initWidgetEvents, switchWidgetTab, clearDoneTodos, addTodo, addHabit, addSnippet } from './modules/widget.js';
import { initSearch, handleSearch } from './modules/search.js';
import { initTimer, startCustomPomodoro, togglePomodoro, resetStatus, toggleFocusPopover, closeFocusPopover } from './modules/timer.js';
import { initAudio, cycleAudio } from './modules/audio.js';
import { initScratchpad, toggleScratchpad, downloadScratchpad, renderPomoChart } from './modules/scratchpad.js';
import { exportAllData, triggerImportData, importAllData } from './modules/backup.js';
import { initHero, saveHeroText } from './modules/hero.js';
import {
  initTheme, cycleTheme, toggleDarkMode, getActiveTheme,
  toggleThemeModal, closeThemeModal,
  cycleFaviconMode, initFaviconUI,
  cycleLinkOpenMode, initLinkUI,
} from './modules/theme.js';
import { initEditMode, toggleEditMode } from './modules/edit.js';
import { initKeyboard } from './modules/keyboard.js';
import { initTaskbar } from './modules/taskbar.js';
import { toggleShortcutsModal, closeShortcutsModal } from './modules/shortcuts.js';
import { toggleZenMode, initZen } from './modules/zen.js';
import { toggleBreathing } from './modules/breathing.js';
import { setFocus, clearFocus, renderFocus } from './modules/focus.js';
import { showToast } from './modules/core.js';
import { closeCheatOverlay, closeOmniSuggestions, copyOverlayText } from './modules/overlay.js';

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
