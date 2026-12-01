import { createRng, nextFloat, nextInt } from '@/core/rng';

/** One sine component of a closed-outline wobble. */
export interface Harmonic {
  frequency: number;
  amplitude: number;
  offset: number;
  /** Whole number of cycles per animation loop, so phase 0 and phase 1 match exactly. */
  drift: number;
}

/** Seeded, smooth, periodic wobble for organic outlines such as ink creatures. */
export function createHarmonics(seed: number, count: number): Harmonic[] {
  const rng = createRng(seed);
  return Array.from({ length: count }, (_, index) => ({
    frequency: 2 + index + nextInt(rng, 0, 2),
    amplitude: (0.12 / (index + 1)) * (0.6 + nextFloat(rng) * 0.8),
    offset: nextFloat(rng) * Math.PI * 2,
    drift: nextInt(rng, 1, 2) * (nextFloat(rng) < 0.5 ? -1 : 1),
  }));
}

/** Relative radius offset at `angle` for an animation `phase` in [0, 1]. */
export function wobble(harmonics: readonly Harmonic[], angle: number, phase: number): number {
  return harmonics.reduce(
    (sum, h) =>
      sum + h.amplitude * Math.sin(h.frequency * angle + h.offset + h.drift * phase * Math.PI * 2),
    0,
  );
}
