import { createRng, hashString, nextFloat, type Rng } from '@/core/rng';

/**
 * Musical theme of an act (GDD §12, §14.11): a dark mode (Phrygian or Aeolian) on a root
 * drawn from the act's seed, so every act keeps its own colour from one night to the next.
 */
export type Mode = 'phrygian' | 'aeolian';

const MODE_STEPS: Readonly<Record<Mode, readonly number[]>> = {
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  aeolian: [0, 2, 3, 5, 7, 8, 10],
};

/** Low roots (MIDI): D2, E2, F2, A2. */
const ROOTS = [38, 40, 41, 45];

export interface Theme {
  mode: Mode;
  /** MIDI note of the drone. */
  root: number;
  /** Randomness of the melodic layers: seeded, so a theme always sounds alike. */
  rng: Rng;
}

function pick<T>(rng: Rng, items: readonly T[]): T {
  const item = items[Math.floor(nextFloat(rng) * items.length)];
  if (item === undefined) throw new Error('Cannot pick from an empty list');
  return item;
}

export function actTheme(seed: string): Theme {
  const rng = createRng(hashString(`music:${seed}`));
  const mode = pick<Mode>(rng, ['phrygian', 'aeolian']);
  return { mode, root: pick(rng, ROOTS), rng };
}

/** MIDI note of a scale degree (0 = root; 7 = the root an octave up; may be negative). */
export function degreeToMidi(theme: Theme, degree: number): number {
  const steps = MODE_STEPS[theme.mode];
  const octave = Math.floor(degree / steps.length);
  const step = steps[degree - octave * steps.length] ?? 0;
  return theme.root + octave * 12 + step;
}

export function midiToHz(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

/** A random degree in the given range, from the theme's own randomness. */
export function randomDegree(theme: Theme, range: readonly [from: number, to: number]): number {
  return range[0] + Math.floor(nextFloat(theme.rng) * (range[1] - range[0] + 1));
}

export function chance(theme: Theme, probability: number): boolean {
  return nextFloat(theme.rng) < probability;
}
