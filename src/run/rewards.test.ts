import { describe, expect, it } from 'vitest';
import type { Star } from './constellation';
import { claim, spoilsOf } from './rewards';
import { startRun } from './runState';
import { TEST_RUN_SETUP } from './testSetup';

const star = (kind: Star['kind']): Star => ({
  id: 's',
  row: 2,
  x: 0.5,
  kind,
  house: null,
  influence: null,
  families: [],
  next: [],
});

describe('spoils', () => {
  it('pay a combat 15 to 25 Starshards, and sometimes a common reliquary', () => {
    const run = startRun(TEST_RUN_SETUP, 4);
    for (let i = 0; i < 30; i++) {
      const spoils = spoilsOf(run, star('combat'));
      expect(spoils.starshards).toBeGreaterThanOrEqual(15);
      expect(spoils.starshards).toBeLessThanOrEqual(25);
      expect([null, 'common']).toContain(spoils.reliquary);
    }
  });

  it('give a red star Starshards, Corruption and a rare reliquary; the boss a legendary one', () => {
    const run = startRun(TEST_RUN_SETUP, 4);
    claim(run, spoilsOf(run, star('elite')));
    const rarities = run.reliquaries.map((reliquary) => reliquary.rarity);
    expect([run.starshards, run.corruption, rarities]).toEqual([40, 10, ['rare']]);
    expect(spoilsOf(run, star('boss'))).toEqual({
      starshards: 100,
      corruption: 0,
      reliquary: 'legendary',
    });
  });
});
