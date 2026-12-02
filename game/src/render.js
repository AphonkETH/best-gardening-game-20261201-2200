// Mira's Meadow — canvas rendering.
// Draws the garden beds, every crop at its growth stage, Mira the gardener
// with her watering can in hand, and the season's sky. The beds are the hero:
// each one shows its soil, its moisture and its plant at a glance.
import { growthStage } from './crops.js';
import { BEDS_COLS, BEDS_ROWS } from './garden.js';

const BED_W = 148;
const BED_H = 108;
const BED_GAP = 14;
const ORIGIN_X = 36;
const ORIGIN_Y = 96;

/** The pixel rect of a bed index. */
export function bedRect(i) {
  const col = i % BEDS_COLS;
  const row = Math.floor(i / BEDS_COLS);
  return {
    x: ORIGIN_X + col * (BED_W + BED_GAP),
    y: ORIGIN_Y + row * (BED_H + BED_GAP),
    w: BED_W,
    h: BED_H,
  };
}

/** Draw one plant at its growth stage. */
function drawPlant(ctx, cx, baseY, crop, stage, t) {
  const sway = Math.sin(t / 500 + cx) * 2;
  if (stage === 'seed') {
    ctx.fillStyle = '#5b3a1e';
    ctx.beginPath();
    ctx.arc(cx - 8, baseY - 6, 3, 0, Math.PI * 2);
    ctx.arc(cx + 6, baseY - 4, 3, 0, Math.PI * 2);
    ctx.arc(cx, baseY - 10, 3, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const height = stage === 'sprout' ? 16 : stage === 'growing' ? 30 : stage === 'mature' ? 44 : 50;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway, baseY - height * 0.6, cx + sway * 1.5, baseY - height);
  ctx.stroke();
  // Leaves.
  ctx.fillStyle = crop.leaf;
  for (const [dx, dy, r] of [[-10, -height * 0.45, 8], [10, -height * 0.6, 8], [0, -height * 0.8, 7]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx + sway * 0.5, baseY + dy, r, r * 0.55, dx * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 'mature' || stage === 'ready') {
    // Fruit.
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-12, -height * 0.75], [12, -height * 0.85], [0, -height * 0.55]]) {
      ctx.beginPath();
      ctx.arc(cx + dx + sway * 0.5, baseY + dy, stage === 'ready' ? 8 : 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(cx + dx + sway * 0.5 - 2, baseY + dy - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  }
  if (stage === 'ready') {
    // Sparkle: ready to harvest.
    const s = 0.6 + 0.4 * Math.sin(t / 250);
    ctx.fillStyle = `rgba(255, 240, 120, ${s})`;
    ctx.font = '18px sans-serif';
    ctx.fillText('✦', cx + 22, baseY - height - 6);
  }
}

/** Draw the watering can Mira holds. */
function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3d8bfd';
  ctx.beginPath();
  ctx.roundRect(-16, -12, 32, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#2f6fd0';
  ctx.beginPath();
  ctx.roundRect(-16, -12, 32, 8, 4);
  ctx.fill();
  // Spout.
  ctx.strokeStyle = '#2f6fd0';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, -4);
  ctx.lineTo(30, -14);
  ctx.stroke();
  ctx.fillStyle = '#7ec8ff';
  ctx.beginPath();
  ctx.arc(31, -15, 4, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#2f6fd0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-16, 0, 10, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.stroke();
  ctx.restore();
}

/** Draw Mira the gardener, can in hand, at the garden's edge. */
function drawMira(ctx, x, y, tool, t) {
  const bob = Math.sin(t / 600) * 1.5;
  // Straw hat.
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(x, y - 52 + bob, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0a92e';
  ctx.beginPath();
  ctx.ellipse(x, y - 56 + bob, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#ffd9b3';
  ctx.beginPath();
  ctx.arc(x, y - 42 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  // Hair.
  ctx.fillStyle = '#8d5a2b';
  ctx.beginPath();
  ctx.arc(x, y - 46 + bob, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  // Dress.
  ctx.fillStyle = '#4caf7d';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 30 + bob);
  ctx.lineTo(x + 12, y - 30 + bob);
  ctx.lineTo(x + 18, y + bob);
  ctx.lineTo(x - 18, y + bob);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#fff3e0';
  ctx.beginPath();
  ctx.moveTo(x - 7, y - 28 + bob);
  ctx.lineTo(x + 7, y - 28 + bob);
  ctx.lineTo(x + 10, y - 4 + bob);
  ctx.lineTo(x - 10, y - 4 + bob);
  ctx.closePath();
  ctx.fill();
  // Arm + watering can in hand.
  const canX = x + 26;
  const canY = y - 18 + bob;
  ctx.strokeStyle = '#ffd9b3';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 26 + bob);
  ctx.lineTo(canX - 10, canY + 2);
  ctx.stroke();
  drawWateringCan(ctx, canX, canY, tool === 'water' ? 1.15 : 0.95, tool === 'water' ? -0.35 : 0.1);
  if (tool === 'water') {
    // Water droplets from the spout.
    ctx.fillStyle = 'rgba(126, 200, 255, 0.85)';
    for (let i = 0; i < 3; i++) {
      const dy = ((t / 12 + i * 14) % 42);
      ctx.beginPath();
      ctx.arc(canX + 30 + i * 3, canY - 12 + dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Draw the whole garden scene. */
export function drawGarden(canvas, state, mouse, t) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const season = state.season;
  // Sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(0.55, '#cdebb0');
  sky.addColorStop(1, '#a8d88a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Title strip.
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#2e5d33';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText("Mira's Meadow", 36, 42);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#4a6b4f';
  ctx.fillText('A garden through four seasons — plant, water, harvest, celebrate.', 260, 42);
  // Garden soil patch behind the beds.
  ctx.fillStyle = 'rgba(122, 82, 48, 0.25)';
  ctx.beginPath();
  ctx.roundRect(ORIGIN_X - 16, ORIGIN_Y - 16, BEDS_COLS * (BED_W + BED_GAP) - BED_GAP + 32, BEDS_ROWS * (BED_H + BED_GAP) - BED_GAP + 32, 18);
  ctx.fill();
  // Beds.
  for (let i = 0; i < state.garden.length; i++) {
    const bed = state.garden[i];
    const r = bedRect(i);
    const wet = bed.moisture;
    const soilBase = [122, 82, 48];
    const soilWet = [84, 56, 34];
    const mix = (a, b) => Math.round(a + (b - a) * wet);
    ctx.fillStyle = `rgb(${mix(soilBase[0], soilWet[0])}, ${mix(soilBase[1], soilWet[1])}, ${mix(soilBase[2], soilWet[2])})`;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let f = 1; f <= 3; f++) {
      const y = r.y + (r.h / 4) * f;
      ctx.beginPath();
      ctx.moveTo(r.x + 10, y);
      ctx.lineTo(r.x + r.w - 10, y);
      ctx.stroke();
    }
    // Moisture sheen.
    if (wet > 0.35) {
      ctx.fillStyle = `rgba(90, 160, 255, ${0.1 + wet * 0.14})`;
      ctx.beginPath();
      ctx.roundRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8, 10);
      ctx.fill();
    }
    // Crop.
    if (bed.cropId !== null) {
      const crop = state.cropById(bed.cropId);
      const stage = growthStage(bed.growth);
      drawPlant(ctx, r.x + r.w / 2, r.y + r.h - 14, crop, stage, t + i * 130);
      // Growth bar.
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(r.x + 12, r.y + r.h - 10, r.w - 24, 5);
      ctx.fillStyle = stage === 'ready' ? '#ffd60a' : '#7ed957';
      ctx.fillRect(r.x + 12, r.y + r.h - 10, (r.w - 24) * Math.min(1, bed.growth), 5);
      // Crop label.
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(crop.name, r.x + 10, r.y + 18);
      if (stage === 'ready') {
        ctx.fillStyle = '#fff3b0';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('READY', r.x + r.w - 52, r.y + 18);
      }
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = '13px sans-serif';
      ctx.fillText('tilled · empty', r.x + 14, r.y + 24);
    }
    // Hover highlight.
    if (mouse.bed === i) {
      ctx.strokeStyle = '#ffd60a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14);
      ctx.stroke();
    }
  }
  // Mira, bottom-left of the garden, can in hand.
  drawMira(ctx, 60, H - 26, state.tool, t);
  // Floating watering can follows the mouse when the water tool is active.
  if (state.tool === 'water' && mouse.x !== null && mouse.y !== null) {
    drawWateringCan(ctx, mouse.x, mouse.y - 8, 0.9, -0.3);
  }
  // Rain.
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(140, 180, 255, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = ((i * 97 + t / 8) % (W + 40)) - 20;
      const y = (i * 61 + t / 3) % H;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 16);
      ctx.stroke();
    }
  }
}
