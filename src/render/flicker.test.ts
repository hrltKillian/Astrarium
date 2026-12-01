import { describe, expect, it } from 'vitest';
import { flicker } from './flicker';

describe('flicker', () => {
  it('stays within a gentle range around 1', () => {
    for (let time = 0; time < 5000; time += 37) {
      const value = flicker(time, 1.3);
      expect(value).toBeGreaterThanOrEqual(0.88);
      expect(value).toBeLessThanOrEqual(1.12);
    }
  });

  it('desynchronises lights with different phases', () => {
    expect(flicker(1000, 0)).not.toBeCloseTo(flicker(1000, 2), 3);
  });
});
