/**
 * Breathing Module - Interactive Box Breathing Pacer (4-4-4-4)
 */

import { showToast } from './core.js';
import { prepareModal, restoreModal, focusFirst } from './modal.js';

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

export function toggleBreathing() {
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

export function stopBreathingGuide() {
  if (rafId !== null) stopBreathing(false);
}