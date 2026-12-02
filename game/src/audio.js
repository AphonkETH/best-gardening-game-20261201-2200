// Mira's Meadow — tiny sounds, generated with WebAudio, no audio files.
// A soft plip for planting, a splash for watering, a chime for harvest,
// a short jingle when a day ends.
let ctx = null;
let muted = false;

function audioCtx() {
  if (ctx === null) {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0) {
  const ac = audioCtx();
  if (ac === null || muted) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playPlant() {
  tone(520, 0.12, 'sine', 0.12);
  tone(780, 0.1, 'sine', 0.08, 0.06);
}

export function playWater() {
  tone(300, 0.25, 'triangle', 0.1);
  tone(210, 0.3, 'triangle', 0.08, 0.08);
}

export function playHarvest() {
  tone(660, 0.12, 'sine', 0.12);
  tone(880, 0.12, 'sine', 0.12, 0.08);
  tone(1320, 0.18, 'sine', 0.1, 0.16);
}

export function playDayEnd() {
  tone(392, 0.14, 'sine', 0.1);
  tone(523, 0.14, 'sine', 0.1, 0.12);
  tone(659, 0.2, 'sine', 0.1, 0.24);
}

export function playCoin() {
  tone(988, 0.1, 'sine', 0.1);
  tone(1319, 0.16, 'sine', 0.09, 0.07);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
