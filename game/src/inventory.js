// Mira's Meadow — seed and harvest inventory, coins and the shop.
// Seeds are bought with coins; harvests are sold at the market, which pays
// a premium in winter. Goals give the year its ladder.
import { cropById } from './crops.js';

export function freshInventory() {
  return {
    coins: 40,
    seeds: { radish: 4, lettuce: 3, strawberry: 2, carrot: 0, tomato: 0, corn: 0, sunflower: 0, pumpkin: 0 },
    harvest: { radish: 0, lettuce: 0, strawberry: 0, carrot: 0, tomato: 0, corn: 0, sunflower: 0, pumpkin: 0 },
    earned: 0,
    sold: 0,
  };
}

/** Buy one seed of a crop. Returns false when the player cannot afford it. */
export function buySeed(inv, cropId) {
  const crop = cropById(cropId);
  if (inv.coins < crop.seedCost) return false;
  inv.coins -= crop.seedCost;
  inv.seeds[cropId] = (inv.seeds[cropId] ?? 0) + 1;
  return true;
}

/** Spend one seed to plant it. Returns false when none are held. */
export function spendSeed(inv, cropId) {
  if ((inv.seeds[cropId] ?? 0) <= 0) return false;
  inv.seeds[cropId] -= 1;
  return true;
}

/** Add a harvested crop to the harvest basket. */
export function addHarvest(inv, cropId) {
  inv.harvest[cropId] = (inv.harvest[cropId] ?? 0) + 1;
}

/** Sell the whole harvest basket at the market price. Returns coins earned. */
export function sellHarvest(inv, premium) {
  let earned = 0;
  for (const id of Object.keys(inv.harvest)) {
    const count = inv.harvest[id];
    if (count <= 0) continue;
    earned += Math.round(cropById(id).sellPrice * premium) * count;
    inv.harvest[id] = 0;
  }
  inv.coins += earned;
  inv.earned += earned;
  inv.sold += earned;
  return earned;
}

/** How many crops sit in the harvest basket. */
export function harvestCount(inv) {
  return Object.values(inv.harvest).reduce((n, c) => n + c, 0);
}

/** The three goals of the year, each with its reward. */
export const GOALS = [
  { id: 'first-harvest', text: 'Harvest your first crop', reward: 15, done: (s) => s.totalHarvested >= 1 },
  { id: 'ten-harvests', text: 'Harvest 10 crops', reward: 40, done: (s) => s.totalHarvested >= 10 },
  { id: 'festival', text: 'Reach 500 coins by the Harvest Festival', reward: 100, done: (s) => s.inv.coins >= 500 },
];
