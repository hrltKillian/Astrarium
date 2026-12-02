import { describe, expect, it } from 'vitest';
import { defineRelic, defineTower } from '@/sim/definitions';
import { QUIET_SETUP, SHOOTER } from '@/sim/testSetup';
import { combatFor } from './combatSetup';
import { startRun } from './runState';
import { TEST_RUN_SETUP } from './testSetup';

describe('combat of a star', () => {
  it('keeps only what the Grimoire holds, and the Star Core as the run left it', () => {
    const other = defineTower({ ...SHOOTER, id: 'other' });
    const charm = defineRelic({ id: 'charm', equip: () => undefined });
    const grimoire = { towers: { shooter: 2 as const }, spells: [], relics: ['charm'], curses: [] };
    const run = startRun(TEST_RUN_SETUP, 1);
    run.grimoire = grimoire;
    run.coreHp = 12;
    const base = { ...QUIET_SETUP, towers: { shooter: SHOOTER, other } };
    const star = run.map.stars[0];
    if (!star) throw new Error('No star');
    const setup = combatFor(
      { base, relics: { charm }, influences: {}, rites: {}, vials: {} },
      run,
      star,
    );
    expect(Object.keys(setup.towers)).toEqual(['shooter']);
    expect(setup.waves.length).toBeGreaterThanOrEqual(5);
    expect([setup.spells, setup.relics, setup.ranks, setup.coreStart]).toEqual([
      [],
      [charm],
      { shooter: 2 },
      12,
    ]);
  });

  it('gives each star its own random stream, the same on every reload', () => {
    const run = startRun(TEST_RUN_SETUP, 1);
    const [first, second] = run.map.stars;
    if (!first || !second) throw new Error('No stars');
    const content = { base: QUIET_SETUP, relics: {}, influences: {}, rites: {}, vials: {} };
    const seedOf = (star: typeof first) => combatFor(content, run, star).seed;
    expect(seedOf(first)).toBe(seedOf(first));
    expect(seedOf(first)).not.toBe(seedOf(second));
    expect(seedOf(first)).not.toBe(combatFor(content, startRun(TEST_RUN_SETUP, 2), first).seed);
  });
});
