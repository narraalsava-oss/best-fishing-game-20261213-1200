// Keyboard and mouse: one hold-button (SPACE or mouse) casts, strikes and
// reels; number keys pick the spot, letters handle bait, shop and journal.
import { unlockAudio } from './audio-synth.js';

export function bindInput(canvas, actions) {
  window.addEventListener('keydown', (e) => {
    unlockAudio();
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) actions.press(); return; }
    if (e.repeat) return;
    actions.key(e.key.toLowerCase());
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') { e.preventDefault(); actions.release(); }
  });
  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * 1280 / r.width;
    const y = (e.clientY - r.top) * 720 / r.height;
    if (!actions.click(x, y)) actions.press();
  });
  window.addEventListener('pointerup', () => actions.release());
}
