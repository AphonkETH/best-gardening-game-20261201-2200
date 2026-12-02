// Mira's Meadow — mouse and keyboard input.
// Click a bed to use the selected tool on it; keys 1-4 pick a tool,
// Space ends the day, M mutes.
import { bedRect } from './render.js';
import { BEDS_COLS, BEDS_ROWS } from './garden.js';

export const TOOLS = ['plant', 'water', 'harvest', 'hoe'];

/** Which bed, if any, sits under a canvas point. */
export function bedAtPoint(canvas, x, y) {
  const rect = canvas.getBoundingClientRect();
  const px = ((x - rect.left) / rect.width) * canvas.width;
  const py = ((y - rect.top) / rect.height) * canvas.height;
  for (let i = 0; i < BEDS_COLS * BEDS_ROWS; i++) {
    const r = bedRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return null;
}

/** Wire the canvas and keys to the game callbacks. */
export function bindInput(canvas, hooks) {
  const mouse = { x: null, y: null, bed: null };
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    mouse.bed = bedAtPoint(canvas, e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
    mouse.bed = null;
  });
  canvas.addEventListener('click', (e) => {
    const bed = bedAtPoint(canvas, e.clientX, e.clientY);
    if (bed !== null) hooks.onBedClick(bed);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '4') hooks.onTool(TOOLS[Number(e.key) - 1]);
    else if (e.key === ' ') {
      e.preventDefault();
      hooks.onEndDay();
    } else if (e.key === 'm' || e.key === 'M') hooks.onMute();
  });
  return mouse;
}
