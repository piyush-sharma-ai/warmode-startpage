/**
 * Hero Module - Editable hero text + terminal prompt
 */

import { store } from './storage.js';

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

export function initHero() {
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

export function saveHeroText() {
  FIELDS.forEach(({ id, key, fallback, singleLine }) => {
    const next = getText(id, fallback, singleLine);
    store.set(key, next);
    setText(id, next);
  });
}