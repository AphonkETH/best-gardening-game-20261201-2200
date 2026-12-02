// Mira's Meadow — seasons, the calendar and the weather.
// A year is four seasons of ten days. The calendar on screen always shows
// where the year stands, and the season decides how fast crops grow and
// what the market pays.
export const SEASONS = [
  { id: 'spring', name: 'Spring', days: 10, sky: '#bfe8c9', soil: '#7a5230', accent: '#ff8fab' },
  { id: 'summer', name: 'Summer', days: 10, sky: '#ffe9a8', soil: '#8a5a33', accent: '#ffb703' },
  { id: 'autumn', name: 'Autumn', days: 10, sky: '#f6c89f', soil: '#6e4525', accent: '#f4841e' },
  { id: 'winter', name: 'Winter', days: 10, sky: '#dfe9f5', soil: '#5d4037', accent: '#90caf9' },
];

/** The season of an absolute day number (day 1 is Spring day 1). */
export function seasonOfDay(day) {
  const index = Math.floor((day - 1) / 10) % 4;
  return SEASONS[index];
}

/** The day within its season (1..10). */
export function dayInSeason(day) {
  return ((day - 1) % 10) + 1;
}

/** Winter pays a market premium: the cold makes fresh produce scarce. */
export function marketPremium(seasonId) {
  return seasonId === 'winter' ? 1.25 : 1;
}

/** The weather of a day: sunny most days, rain on about one day in four. */
export function weatherForDay(day, rng) {
  return rng() < 0.25 ? 'rain' : 'sun';
}

/** The Harvest Festival is the last day of autumn (day 30). */
export const FESTIVAL_DAY = 30;

/** The coins the festival asks for. */
export const FESTIVAL_GOAL_COINS = 500;
