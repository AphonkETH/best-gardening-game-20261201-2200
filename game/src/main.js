// Mira's Meadow — the game itself.
// Wires the garden, the inventory, the seasons and the renderer together:
// plant, water, harvest, end the day, watch the year turn, and reach the
// Harvest Festival. After the festival the meadow is yours to keep — free play.
import { CROPS, cropById } from './crops.js';
import { advanceNight, clearBed, freshGarden, isReady, plantSeed, waterBed } from './garden.js';
import { GOALS, addHarvest, buySeed, freshInventory, harvestCount, sellHarvest, spendSeed } from './inventory.js';
import { FESTIVAL_DAY, FESTIVAL_GOAL_COINS, dayInSeason, marketPremium, seasonOfDay, weatherForDay } from './seasons.js';
import { mulberry32 } from './random.js';
import { drawGarden } from './render.js';
import { bindInput } from './input.js';
import { setupShot } from './shots.js';
import { playCoin, playDayEnd, playHarvest, playPlant, playWater, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? '7') || 7;
const rng = mulberry32(seed);

const state = {
  garden: freshGarden(),
  inv: freshInventory(),
  day: 1,
  season: seasonOfDay(1),
  weather: 'sun',
  tool: 'water',
  selectedCrop: 'radish',
  message: 'Welcome to Mira’s Meadow! Pick a seed, plant it, water it, and end the day to watch it grow.',
  totalHarvested: 0,
  claimedGoals: new Set(),
  festivalWon: false,
  freePlay: false,
  cropById,
};

// ---- DOM helpers ---------------------------------------------------------
const $ = (id) => document.getElementById(id);
const coinEl = $('coins');
const dayEl = $('dayLabel');
const seasonEl = $('seasonLabel');
const weatherEl = $('weatherLabel');
const festivalEl = $('festivalBar');
const festivalText = $('festivalText');
const calendarEl = $('calendar');
const seedListEl = $('seedList');
const harvestListEl = $('harvestList');
const sellBtn = $('sellBtn');
const goalListEl = $('goalList');
const toolBeltEl = $('toolBelt');
const messageEl = $('message');
const modeEl = $('modeLabel');

function seasonName() {
  return state.season.name;
}

function renderCalendar() {
  const seasons = ['spring', 'summer', 'autumn', 'winter'];
  const names = { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' };
  calendarEl.innerHTML = '';
  for (const s of seasons) {
    const div = document.createElement('div');
    div.className = 'cal-season' + (s === state.season.id ? ' current' : '');
    const dayNum = s === state.season.id ? dayInSeason(state.day) : 0;
    let dots = '';
    for (let d = 1; d <= 10; d++) {
      const done = s === state.season.id ? d < dayNum : seasons.indexOf(s) < seasons.indexOf(state.season.id);
      dots += `<span class="cal-dot${done ? ' done' : ''}${s === state.season.id && d === dayNum ? ' today' : ''}"></span>`;
    }
    div.innerHTML = `<b>${names[s]}</b><span class="cal-dots">${dots}</span>`;
    calendarEl.appendChild(div);
  }
}

function renderSeeds() {
  seedListEl.innerHTML = '';
  for (const crop of CROPS) {
    const count = state.inv.seeds[crop.id] ?? 0;
    const row = document.createElement('div');
    row.className = 'seed-row' + (state.selectedCrop === crop.id ? ' selected' : '');
    row.innerHTML = `<span class="seed-dot" style="background:${crop.fruit}"></span>
      <span class="seed-name">${crop.name} <i>${crop.days}d · ${crop.seasons.join('/')}</i></span>
      <span class="seed-count">×${count}</span>
      <button class="buy-btn" data-crop="${crop.id}" ${state.inv.coins < crop.seedCost ? 'disabled' : ''}>Buy ${crop.seedCost}c</button>`;
    row.addEventListener('click', (e) => {
      if (e.target.classList.contains('buy-btn')) return;
      state.selectedCrop = crop.id;
      state.tool = 'plant';
      renderAll();
    });
    seedListEl.appendChild(row);
  }
  seedListEl.querySelectorAll('.buy-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (buySeed(state.inv, btn.dataset.crop)) {
        playCoin();
        state.message = `Bought a ${cropById(btn.dataset.crop).name} seed.`;
        renderAll();
      }
    });
  });
}

function renderHarvest() {
  harvestListEl.innerHTML = '';
  let any = false;
  for (const crop of CROPS) {
    const count = state.inv.harvest[crop.id] ?? 0;
    if (count <= 0) continue;
    any = true;
    const row = document.createElement('div');
    row.className = 'harvest-row';
    row.innerHTML = `<span class="seed-dot" style="background:${crop.fruit}"></span>
      <span class="seed-name">${crop.name}</span><span class="seed-count">×${count}</span>`;
    harvestListEl.appendChild(row);
  }
  if (!any) harvestListEl.innerHTML = '<div class="empty-note">Nothing harvested yet — pick a ripe crop with the basket.</div>';
  const value = Object.keys(state.inv.harvest).reduce(
    (n, id) => n + Math.round(cropById(id).sellPrice * marketPremium(state.season.id)) * state.inv.harvest[id],
    0,
  );
  sellBtn.disabled = harvestCount(state.inv) === 0;
  sellBtn.textContent = harvestCount(state.inv) === 0 ? 'Sell harvest' : `Sell harvest (+${value}c)`;
}

function renderGoals() {
  goalListEl.innerHTML = '';
  const snapshot = { totalHarvested: state.totalHarvested, inv: state.inv };
  for (const goal of GOALS) {
    const done = goal.done(snapshot);
    const claimed = state.claimedGoals.has(goal.id);
    const row = document.createElement('div');
    row.className = 'goal-row' + (done ? ' done' : '');
    row.innerHTML = `<span>${done ? '✓' : '○'} ${goal.text}</span><span>+${goal.reward}c${claimed ? ' ✓' : ''}</span>`;
    goalListEl.appendChild(row);
    if (done && !claimed) {
      state.claimedGoals.add(goal.id);
      state.inv.coins += goal.reward;
      state.message = `Goal done: ${goal.text} — earned ${goal.reward} coins!`;
    }
  }
}

function renderTools() {
  const tools = [
    ['plant', '🌱 Plant', '1'],
    ['water', '💧 Water', '2'],
    ['harvest', '🧺 Harvest', '3'],
    ['hoe', '⛏️ Clear', '4'],
  ];
  toolBeltEl.innerHTML = '';
  for (const [id, label, key] of tools) {
    const btn = document.createElement('button');
    btn.className = 'tool-btn' + (state.tool === id ? ' active' : '');
    btn.textContent = `${label} (${key})`;
    btn.addEventListener('click', () => {
      state.tool = id;
      renderAll();
    });
    toolBeltEl.appendChild(btn);
  }
}

function renderHeader() {
  coinEl.textContent = `${state.inv.coins} coins`;
  dayEl.textContent = `Day ${state.day}`;
  seasonEl.textContent = seasonName();
  weatherEl.textContent = state.weather === 'rain' ? '🌧 Rain' : '☀ Sunny';
  const pct = Math.min(100, Math.round((state.inv.coins / FESTIVAL_GOAL_COINS) * 100));
  festivalEl.style.width = `${pct}%`;
  festivalText.textContent = state.freePlay
    ? `Free play — festival won! Earned ${state.inv.earned}c in all.`
    : `Harvest Festival (day ${FESTIVAL_DAY}): ${state.inv.coins}/${FESTIVAL_GOAL_COINS} coins`;
  modeEl.textContent = state.freePlay ? 'Free play' : 'Story · 4 seasons';
}

function renderAll() {
  renderHeader();
  renderCalendar();
  renderSeeds();
  renderHarvest();
  renderGoals();
  renderTools();
  messageEl.textContent = state.message;
}

// ---- Actions -------------------------------------------------------------
function onBedClick(bedIndex) {
  const bed = state.garden[bedIndex];
  if (state.tool === 'plant') {
    if (bed.cropId !== null) {
      state.message = 'That bed is already planted. Water it, or clear it with the hoe.';
    } else if (!spendSeed(state.inv, state.selectedCrop)) {
      state.message = `No ${cropById(state.selectedCrop).name} seeds left — buy more from the seed list.`;
    } else {
      plantSeed(bed, state.selectedCrop);
      playPlant();
      state.message = `Planted ${cropById(state.selectedCrop).name}. Water it so it can grow tonight.`;
    }
  } else if (state.tool === 'water') {
    waterBed(bed);
    playWater();
    state.message = bed.cropId !== null ? `Watered the ${cropById(bed.cropId).name}. It will grow tonight.` : 'Watered the soil. Plant a seed here and it will drink.';
  } else if (state.tool === 'harvest') {
    if (!isReady(bed)) {
      state.message = bed.cropId === null ? 'Nothing to harvest in this bed.' : 'Not ripe yet — give it water and another day.';
    } else {
      const crop = cropById(bed.cropId);
      addHarvest(state.inv, bed.cropId);
      state.totalHarvested += 1;
      bed.cropId = null;
      bed.growth = 0;
      playHarvest();
      state.message = `Harvested a ${crop.name}! Sell it at the market when you are ready.`;
    }
  } else if (state.tool === 'hoe') {
    if (bed.cropId === null) {
      state.message = 'This bed is already empty.';
    } else {
      const name = cropById(bed.cropId).name;
      clearBed(bed);
      state.message = `Cleared the ${name}. The bed is ready for something new.`;
    }
  }
  renderAll();
}

function onEndDay() {
  const rained = weatherForDay(state.day + 1, rng) === 'rain';
  const result = advanceNight(state.garden, state.season.id, rained);
  state.day += 1;
  state.season = seasonOfDay(state.day);
  state.weather = rained ? 'rain' : 'sun';
  playDayEnd();
  const bits = [];
  if (result.grown.length > 0) bits.push(`${result.grown.length} crop${result.grown.length > 1 ? 's' : ''} ripened`);
  if (result.stalled.length > 0) bits.push(`${result.stalled.length} thirsty — water them`);
  if (rained) bits.push('rain watered every bed');
  state.message = bits.length > 0
    ? `Day ${state.day} — ${seasonName()}. ${bits.join('; ')}.`
    : `Day ${state.day} — ${seasonName()}. A quiet night in the meadow.`;
  if (state.day === FESTIVAL_DAY && !state.freePlay) {
    if (state.inv.coins >= FESTIVAL_GOAL_COINS) {
      state.festivalWon = true;
      state.freePlay = true;
      state.message = `🎉 The Harvest Festival! Mira reached ${state.inv.coins} coins — the meadow wins! Free play now: keep growing as long as you like.`;
    } else {
      state.message = `The Harvest Festival came, but Mira has ${state.inv.coins} of ${FESTIVAL_GOAL_COINS} coins. The meadow stays open — keep growing in free play!`;
      state.freePlay = true;
    }
  }
  renderAll();
}

// ---- Boot ----------------------------------------------------------------
const canvas = $('gardenCanvas');
const mouse = bindInput(canvas, {
  onBedClick,
  onTool: (tool) => {
    state.tool = tool;
    renderAll();
  },
  onEndDay,
  onMute: () => {
    const muted = toggleMute();
    $('muteBtn').textContent = muted ? '🔇 Muted' : '🔊 Sound';
  },
});
$('endDayBtn').addEventListener('click', onEndDay);
$('muteBtn').addEventListener('click', () => {
  const muted = toggleMute();
  $('muteBtn').textContent = muted ? '🔇 Muted' : '🔊 Sound';
});
sellBtn.addEventListener('click', () => {
  const earned = sellHarvest(state.inv, marketPremium(state.season.id));
  if (earned > 0) {
    playCoin();
    state.message = `Sold the harvest for ${earned} coins${state.season.id === 'winter' ? ' (winter premium!)' : ''}.`;
    renderAll();
  }
});

const shot = params.get('shot');
if (shot === 'start' || shot === 'play' || shot === 'end') {
  setupShot(shot, state);
  state.season = seasonOfDay(state.day);
}
renderAll();

function frame(t) {
  drawGarden(canvas, state, mouse, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
