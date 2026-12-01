import { describe, expect, it } from 'vitest';
import type { Star } from './constellation';
import { combatFor } from './combatSetup';
import { nextAct, startRun } from './runState';
import { awaken, keepSanctuary, refluxOf, terrainOf } from './sanctuary';
import { TEST_RUN_SETUP } from './testSetup';
import { QUIET_SETUP } from '@/sim/testSetup';

const fresh = () => startRun(TEST_RUN_SETUP, 3);

function starWith(influence: string | null, id: string): Star {
  return { id, row: 1, x: 0, kind: 'combat', house: null, influence, families: [], next: [] };
}

const LEY = { towerModifiers: [{ stat: 'damage' as const, op: 'increased' as const, value: 0.2 }] };

describe('the act sanctuary', () => {
  it('starts with the Night Glimmer and nothing woken', () => {
    const run = fresh();
    expect(run.sanctuary).toMatchObject({ towers: [], glimmer: 100, woken: [] });
  });

  it('wakes a free slot of each star influence, until none is left', () => {
    const run = fresh();
    for (const id of ['a', 'b', 'c']) awaken(run, starWith('ley_line', id));
    awaken(run, starWith(null, 'd'));
    const slots = run.sanctuary.woken.map((woken) => woken.slot).sort();
    expect(slots).toEqual([0, 1]);
    expect(terrainOf(run, { ley_line: LEY }).map((terrain) => terrain.tiles)).toHaveLength(2);
    expect(terrainOf(run, {})).toEqual([]);
  });

  it('gives each combat its towers, Glimmer and woken terrain', () => {
    const run = fresh();
    awaken(run, starWith('ley_line', 'a'));
    const towers = [{ tower: 'shooter', tile: [2, 2], level: 2, branch: null, spent: 80 }] as const;
    keepSanctuary(run, { towers: [...towers], glimmer: 42 });
    const star = run.map.stars[0];
    if (!star) throw new Error('No star');
    const setup = combatFor(
      { base: QUIET_SETUP, relics: {}, influences: { ley_line: LEY }, rites: {}, vials: {} },
      run,
      star,
    );
    expect([setup.placed, setup.rules.startingGlimmer, setup.terrain?.length]).toEqual([
      towers,
      42,
      1,
    ]);
  });

  it('empties at the next act, half the investment flowing back (Reflux)', () => {
    const run = fresh();
    keepSanctuary(run, {
      towers: [{ tower: 'shooter', tile: [2, 2], level: 3, branch: null, spent: 121 }],
      glimmer: 500,
    });
    expect(refluxOf(run)).toBe(60);
    nextAct(run);
    expect(run.sanctuary).toMatchObject({ towers: [], glimmer: 160, woken: [] });
  });
});
