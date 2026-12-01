import { describe, expect, it } from 'vitest';
import { playNight } from './night';

/**
 * Act 1 can be played from end to end (GDD §15, P3), by a plain autopilot; and its two
 * Astromancers play in clearly different ways (GDD §15, P4).
 */
describe('a whole Night', () => {
  it('crosses the constellation, fights and visits, and wins at the Mother Star', () => {
    const report = playNight(1);
    expect(report.stars.at(-1)).toBe('boss');
    expect(report.stars.length).toBeGreaterThanOrEqual(6);
    expect(report.outcome).toBe('victory');
  });

  it("is won by Merid's lines and by Aléa's omens, each in their own way", () => {
    const merid = playNight(4, 'merid');
    const alea = playNight(4, 'alea');
    expect([merid.outcome, alea.outcome]).toEqual(['victory', 'victory']);
    expect(merid.links).toBeGreaterThan(0);
    expect([merid.prophecies, merid.fortune]).toEqual([0, 0]);
    expect(alea.links).toBe(0);
    expect(alea.prophecies).toBeGreaterThan(0);
    expect(alea.fortune).toBeGreaterThan(0);
    expect(Math.min(merid.abilities, alea.abilities)).toBeGreaterThan(0);
  });
});
