import { describe, expect, it } from 'vitest';
import { defineAct, type RunSetup } from './definitions';
import { currentStar, nextAct, reachableStars, startRun, travel } from './runState';

const ACT = defineAct({
  id: 'test',
  rows: 4,
  width: [2, 2],
  kinds: [{ kind: 'combat', weight: 1 }],
  restKinds: ['altar'],
  influences: ['nebula'],
  families: ['prowler'],
});

const SETUP: RunSetup = {
  acts: [ACT, { ...ACT, id: 'second' }],
  grimoire: { towers: { lantern: 1 }, spells: [], relics: [] },
  coreHp: 30,
};

describe('runs', () => {
  it('start before the first row, then follow the links from star to star', () => {
    const run = startRun(SETUP, 1);
    expect(reachableStars(run).map((star) => star.row)).toEqual([0, 0]);
    const first = reachableStars(run)[0];
    expect(first && travel(run, first.id)).toBe(true);
    expect(reachableStars(run).map((star) => star.id)).toEqual(currentStar(run)?.next);
  });

  it('refuse a star out of reach', () => {
    const run = startRun(SETUP, 1);
    const boss = run.map.stars.find((star) => star.kind === 'boss');
    expect(boss && travel(run, boss.id)).toBe(false);
    expect(run.path).toEqual([]);
  });

  it('go on to the next act after the boss, and end the Night after the last', () => {
    const run = startRun(SETUP, 1);
    nextAct(run);
    expect([run.act, run.map.act, run.path]).toEqual([1, 'second', []]);
    nextAct(run);
    expect(run.outcome).toBe('victory');
  });

  it('are the same for the same seed', () => {
    expect(startRun(SETUP, 3).map).toEqual(startRun(SETUP, 3).map);
  });
});
