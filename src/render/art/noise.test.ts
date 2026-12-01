import { describe, expect, it } from 'vitest';
import { createHarmonics, wobble } from './noise';

describe('wobble', () => {
  const harmonics = createHarmonics(12, 5);

  it('loops seamlessly between phase 0 and phase 1', () => {
    for (const angle of [0, 1, 2.5, 4]) {
      expect(wobble(harmonics, angle, 1)).toBeCloseTo(wobble(harmonics, angle, 0), 9);
    }
  });

  it('is closed around the outline', () => {
    expect(wobble(harmonics, Math.PI * 2, 0.3)).toBeCloseTo(wobble(harmonics, 0, 0.3), 9);
  });

  it('is deterministic per seed and stays moderate', () => {
    expect(createHarmonics(12, 5)).toEqual(harmonics);
    const bound = harmonics.reduce((sum, h) => sum + Math.abs(h.amplitude), 0);
    expect(bound).toBeLessThan(0.5);
  });
});
