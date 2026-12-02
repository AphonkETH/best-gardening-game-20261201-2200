// Mira's Meadow — crop catalog.
// Every crop pays off on its own schedule and loves its own seasons.
// In-season a crop grows at full speed; out of season it grows half as fast,
// so the player must choose what to plant now against what the season rewards.
export const CROPS = [
  {
    id: 'radish',
    name: 'Radish',
    days: 2,
    seasons: ['spring', 'autumn'],
    seedCost: 3,
    sellPrice: 8,
    leaf: '#3fae5a',
    fruit: '#e14b6a',
    blurb: 'Fast and cheap. The first coin of spring.',
  },
  {
    id: 'lettuce',
    name: 'Lettuce',
    days: 3,
    seasons: ['spring'],
    seedCost: 5,
    sellPrice: 14,
    leaf: '#7ed957',
    fruit: '#a8e063',
    blurb: 'Crisp spring leaves. Loves cool soil.',
  },
  {
    id: 'strawberry',
    name: 'Strawberry',
    days: 4,
    seasons: ['spring', 'summer'],
    seedCost: 8,
    sellPrice: 22,
    leaf: '#2f9e44',
    fruit: '#ff4d6d',
    blurb: 'Sweet red berries. A spring-to-summer bridge.',
  },
  {
    id: 'carrot',
    name: 'Carrot',
    days: 4,
    seasons: ['autumn'],
    seedCost: 6,
    sellPrice: 18,
    leaf: '#4caf50',
    fruit: '#ff8c42',
    blurb: 'Orange roots that sweeten in autumn chill.',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    days: 5,
    seasons: ['summer'],
    seedCost: 10,
    sellPrice: 30,
    leaf: '#2b8a3e',
    fruit: '#e5383b',
    blurb: 'Sun-hungry summer fruit. Worth the wait.',
  },
  {
    id: 'corn',
    name: 'Corn',
    days: 6,
    seasons: ['summer', 'autumn'],
    seedCost: 12,
    sellPrice: 36,
    leaf: '#66bb6a',
    fruit: '#ffd60a',
    blurb: 'Tall golden stalks for late summer.',
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    days: 6,
    seasons: ['summer'],
    seedCost: 12,
    sellPrice: 38,
    leaf: '#43a047',
    fruit: '#ffb703',
    blurb: 'A face that follows the sun. Festival favorite.',
  },
  {
    id: 'pumpkin',
    name: 'Pumpkin',
    days: 7,
    seasons: ['autumn'],
    seedCost: 15,
    sellPrice: 55,
    leaf: '#2e7d32',
    fruit: '#f4841e',
    blurb: 'The autumn showpiece. Slow, heavy, precious.',
  },
];

/** A crop's growth speed in a season: 1 in season, 0.5 out of season. */
export function seasonFactor(crop, season) {
  return crop.seasons.includes(season) ? 1 : 0.5;
}

/** The four growth stages a crop shows, by progress 0..1. */
export function growthStage(progress) {
  if (progress <= 0.02) return 'seed';
  if (progress < 0.35) return 'sprout';
  if (progress < 0.7) return 'growing';
  if (progress < 1) return 'mature';
  return 'ready';
}

/** A crop by id. */
export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}
