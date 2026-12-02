// Mira's Meadow — a small seeded random generator (mulberry32).
// The same seed always grows the same garden, so screenshots are repeatable.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random integer in [0, n). */
export function randInt(rng, n) {
  return Math.floor(rng() * n);
}

/** Pick one item from a list at random. */
export function pick(rng, list) {
  return list[randInt(rng, list.length)];
}
