import { describe, expect, it } from 'vitest';
import type { RiteDef } from '@/sim/sanctuaryDefinitions';
import { QUIET_SETUP } from '@/sim/testSetup';
import type { Star } from './constellation';
import { combatFor } from './combatSetup';
import type { House } from './definitions';
import { startRun, type RunState } from './runState';
import { riteOf, sigilOf } from './sigil';
import { TEST_RUN_SETUP } from './testSetup';

function walked(houses: House[]): RunState {
  const run = startRun(TEST_RUN_SETUP, 2);
  const stars: Star[] = houses.map((house, index) => ({
    id: `s${String(index)}`,
    row: index,
    x: 0.5,
    kind: 'combat',
    house,
    influence: null,
    families: [],
    next: [],
  }));
  run.map = { act: 'test', stars };
  run.path = stars.map((star) => star.id);
  return run;
}

const CROWN: RiteDef = {
  id: 'crown',
  power: 1,
  actions: [
    { type: 'damage', amount: 10 },
    { type: 'applyStatus', status: 'slow' },
  ],
  glimmer: 5,
};

describe('the sigil', () => {
  it('follows the dominant House, as strong as its glyphs', () => {
    expect(sigilOf(walked([]))).toBeNull();
    expect(sigilOf(walked(['serpent', 'crown', 'serpent']))).toEqual({
      rite: 'serpent',
      power: 2,
    });
  });

  it('turns to Harmony when the four Houses are there', () => {
    const run = walked(['crown', 'serpent', 'chalice', 'eye', 'crown']);
    expect(sigilOf(run)).toEqual({ rite: 'harmony', power: 1 });
  });

  it('grants its Rite, scaled by its power, at the boss only', () => {
    expect(riteOf(CROWN, 3)).toMatchObject({
      power: 3,
      actions: [
        { type: 'damage', amount: 30 },
        { type: 'applyStatus', status: 'slow', stacks: 3 },
      ],
      glimmer: 15,
    });
    const run = walked(['crown', 'crown']);
    const content = {
      base: QUIET_SETUP,
      relics: {},
      influences: {},
      rites: { crown: CROWN },
      vials: {},
    };
    const boss = { ...run.map.stars[0], kind: 'boss' } as Star;
    expect(combatFor(content, run, boss).rite?.power).toBe(2);
    expect(combatFor(content, run, { ...boss, kind: 'combat' }).rite).toBeUndefined();
  });
});
