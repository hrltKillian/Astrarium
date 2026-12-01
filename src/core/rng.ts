/**
 * Deterministic pseudo-random generator (sfc32), seeded with splitmix32.
 * The state is a plain tuple so it can be saved as JSON and resumed exactly.
 * Each concern gets its own stream via `forkRng`, so drawing loot never shifts combat randomness.
 */
export interface Rng {
  state: [number, number, number, number];
}

const WARM_UP_ROUNDS = 12;

/** Hashes a string into an unsigned 32-bit integer (FNV-1a). */
export function hashString(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  }
  return hash >>> 0;
}

function splitmix32(seed: number): () => number {
  let current = seed | 0;
  return () => {
    current = (current + 0x9e3779b9) | 0;
    let mixed = current ^ (current >>> 16);
    mixed = Math.imul(mixed, 0x21f0aaad);
    mixed ^= mixed >>> 15;
    mixed = Math.imul(mixed, 0x735a2d97);
    return (mixed ^ (mixed >>> 15)) >>> 0;
  };
}

export function createRng(seed: number): Rng {
  const next = splitmix32(seed);
  const rng: Rng = { state: [next(), next(), next(), next()] };
  for (let i = 0; i < WARM_UP_ROUNDS; i++) nextUint32(rng);
  return rng;
}

/** Derives an independent stream from a seed and a stream name, e.g. `forkRng(runSeed, 'loot')`. */
export function forkRng(seed: number, name: string): Rng {
  return createRng(hashString(`${seed}:${name}`));
}

export function nextUint32(rng: Rng): number {
  let [a, b, c, d] = rng.state;
  const result = (((a + b) | 0) + d) | 0;
  d = (d + 1) | 0;
  a = b ^ (b >>> 9);
  b = (c + (c << 3)) | 0;
  c = (c << 21) | (c >>> 11);
  c = (c + result) | 0;
  rng.state = [a, b, c, d];
  return result >>> 0;
}

/** Float in [0, 1). */
export function nextFloat(rng: Rng): number {
  return nextUint32(rng) / 0x100000000;
}

/** Integer in [min, max], both inclusive. */
export function nextInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(nextFloat(rng) * (max - min + 1));
}

export function pick<T>(rng: Rng, items: readonly T[]): T {
  const item = items[nextInt(rng, 0, items.length - 1)];
  if (item === undefined) throw new Error('pick() needs a non-empty array');
  return item;
}

/** One item of a list, drawn evenly from the stream. */
export function pickFrom<T>(rng: Rng, items: readonly T[]): T {
  const item = items[Math.floor(nextFloat(rng) * items.length)];
  if (item === undefined) throw new Error('Cannot pick from an empty list');
  return item;
}
