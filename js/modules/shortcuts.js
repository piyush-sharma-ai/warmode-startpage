/**
 * Shortcuts Module - Keyboard shortcuts modal
 */

import { prepareModal, restoreModal, focusFirst } from './modal.js';
import { closeThemeModal } from './theme.js';

export function toggleShortcutsModal() {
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

export function closeShortcutsModal() {
  const modal = document.getElementById('shortcuts-modal');
  if (modal) {
    modal.classList.remove('show');
    restoreModal('shortcuts-modal');
  }
}