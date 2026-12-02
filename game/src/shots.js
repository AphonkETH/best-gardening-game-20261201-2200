// Mira's Meadow — screenshot states.
// ?shot=start|play|end&seed=N arranges the garden into a fixed, readable
// scene so each screenshot shows the game at its best: beds with crops at
// several stages, the watering can in hand, the seed and harvest inventory
// and the season's calendar.
import { plantSeed, waterBed } from './garden.js';

function setBed(garden, i, cropId, growth, moisture) {
  const bed = garden[i];
  bed.cropId = cropId;
  bed.growth = growth;
  bed.moisture = moisture;
}

/** Arrange a fixed scene for a screenshot shot. */
export function setupShot(shot, state) {
  const g = state.garden;
  if (shot === 'start') {
    // Spring day 1: fresh beds, first sprouts, can in hand.
    state.day = 1;
    state.tool = 'water';
    state.selectedCrop = 'radish';
    setBed(g, 0, 'radish', 0.25, 0.7);
    setBed(g, 1, 'radish', 0.15, 0.7);
    setBed(g, 2, 'lettuce', 0.3, 0.6);
    setBed(g, 5, 'lettuce', 0.1, 0.6);
    setBed(g, 6, 'strawberry', 0.05, 0.5);
    state.inv.seeds = { radish: 6, lettuce: 4, strawberry: 3, carrot: 2, tomato: 2, corn: 1, sunflower: 1, pumpkin: 1 };
    state.message = 'Spring, day 1 — Mira plants her first seeds. Water the sprouts, then end the day.';
  } else if (shot === 'play') {
    // Summer: beds at every stage, the can watering, full baskets.
    state.day = 14;
    state.tool = 'water';
    state.selectedCrop = 'tomato';
    setBed(g, 0, 'tomato', 1, 0.4);
    setBed(g, 1, 'tomato', 0.65, 0.8);
    setBed(g, 2, 'corn', 0.45, 0.7);
    setBed(g, 3, 'sunflower', 0.85, 0.6);
    setBed(g, 4, 'strawberry', 1, 0.3);
    setBed(g, 5, 'radish', 0.2, 0.9);
    setBed(g, 6, 'lettuce', 0.55, 0.7);
    setBed(g, 7, 'corn', 1, 0.5);
    setBed(g, 8, 'tomato', 0.3, 0.8);
    setBed(g, 9, 'sunflower', 0.1, 0.6);
    setBed(g, 10, 'strawberry', 0.7, 0.6);
    setBed(g, 11, 'radish', 1, 0.4);
    state.inv.coins = 186;
    state.inv.seeds = { radish: 5, lettuce: 3, strawberry: 2, carrot: 4, tomato: 3, corn: 2, sunflower: 2, pumpkin: 1 };
    state.inv.harvest = { radish: 6, lettuce: 4, strawberry: 3, carrot: 0, tomato: 2, corn: 0, sunflower: 0, pumpkin: 0 };
    state.inv.earned = 142;
    state.totalHarvested = 15;
    state.message = 'Summer, day 14 — tomatoes ripen, sunflowers turn. Keep the beds moist and harvest what is ready.';
  } else if (shot === 'end') {
    // Autumn harvest: pumpkins and carrots ready, baskets full, festival near.
    state.day = 29;
    state.tool = 'harvest';
    state.selectedCrop = 'pumpkin';
    setBed(g, 0, 'pumpkin', 1, 0.4);
    setBed(g, 1, 'pumpkin', 0.9, 0.6);
    setBed(g, 2, 'carrot', 1, 0.3);
    setBed(g, 3, 'carrot', 0.75, 0.7);
    setBed(g, 4, 'corn', 1, 0.5);
    setBed(g, 5, 'tomato', 0.6, 0.6);
    setBed(g, 6, 'pumpkin', 0.5, 0.7);
    setBed(g, 7, 'carrot', 1, 0.4);
    setBed(g, 8, 'sunflower', 1, 0.3);
    setBed(g, 9, 'corn', 0.4, 0.8);
    setBed(g, 10, 'carrot', 0.55, 0.6);
    setBed(g, 11, 'pumpkin', 1, 0.5);
    state.inv.coins = 421;
    state.inv.seeds = { radish: 3, lettuce: 2, strawberry: 1, carrot: 3, tomato: 1, corn: 2, sunflower: 1, pumpkin: 2 };
    state.inv.harvest = { radish: 4, lettuce: 2, strawberry: 5, carrot: 6, tomato: 4, corn: 3, sunflower: 2, pumpkin: 1 };
    state.inv.earned = 380;
    state.totalHarvested = 34;
    state.message = 'Autumn, day 29 — the Harvest Festival is tomorrow. One more harvest and Mira reaches 500 coins.';
  }
  // Water a couple of beds so the can's work is visible in the play shot.
  if (shot === 'play') {
    waterBed(g[1]);
    waterBed(g[8]);
  }
  state.weather = shot === 'play' ? 'sun' : 'sun';
}
