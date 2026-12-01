import { describe, expect, it } from 'vitest';
import { playNight } from './night';

/** Act 1 can be played from end to end (GDD §15, P3), by a plain autopilot. */
describe('a whole Night', () => {
  it('crosses the constellation, fights and visits, and wins at the Mother Star', () => {
    for (const seed of [1, 4]) {
      const report = playNight(seed);
      expect(report.stars.at(-1), String(seed)).toBe('boss');
      expect(report.stars.length).toBeGreaterThanOrEqual(6);
      expect(report.outcome, String(seed)).toBe('victory');
    }
  });
});
