// Mira's Meadow — the garden beds.
// A bed holds one crop, its growth, and its soil moisture. Water carries
// between days: a watered bed stays moist and keeps growing, a dry bed stalls.
import { cropById, seasonFactor } from './crops.js';

export const BEDS_COLS = 5;
export const BEDS_ROWS = 4;
export const BED_COUNT = BEDS_COLS * BEDS_ROWS;

/** A fresh bed: tilled, empty, dry. */
export function emptyBed() {
  return { cropId: null, growth: 0, moisture: 0, tilled: true };
}

/** A fresh garden of empty beds. */
export function freshGarden() {
  return Array.from({ length: BED_COUNT }, () => emptyBed());
}

/** Plant a seed in a bed. Returns false when the bed is already planted. */
export function plantSeed(bed, cropId) {
  if (bed.cropId !== null) return false;
  bed.cropId = cropId;
  bed.growth = 0;
  return true;
}

/** Water a bed: moisture rises, capped at 1. */
export function waterBed(bed) {
  bed.moisture = Math.min(1, bed.moisture + 0.6);
}

/** A crop is ready to harvest when its growth reaches 1. */
export function isReady(bed) {
  return bed.cropId !== null && bed.growth >= 1;
}

/** Clear a bed back to empty tilled soil. */
export function clearBed(bed) {
  bed.cropId = null;
  bed.growth = 0;
  bed.moisture = Math.max(0, bed.moisture - 0.2);
}

/** One night passes: crops grow where the soil is moist, moisture dries. */
export function advanceNight(garden, seasonId, rained) {
  const grown = [];
  const stalled = [];
  for (let i = 0; i < garden.length; i++) {
    const bed = garden[i];
    if (rained) bed.moisture = Math.min(1, bed.moisture + 0.5);
    if (bed.cropId === null) {
      bed.moisture = Math.max(0, bed.moisture - 0.15);
      continue;
    }
    const crop = cropById(bed.cropId);
    if (bed.moisture > 0.2) {
      const step = (seasonFactor(crop, seasonId) / crop.days) * (0.7 + bed.moisture * 0.3);
      const before = bed.growth;
      bed.growth = Math.min(1, bed.growth + step);
      if (before < 1 && bed.growth >= 1) grown.push({ bed: i, cropId: bed.cropId });
    } else {
      stalled.push({ bed: i, cropId: bed.cropId });
    }
    bed.moisture = Math.max(0, bed.moisture - 0.3);
  }
  return { grown, stalled };
}
