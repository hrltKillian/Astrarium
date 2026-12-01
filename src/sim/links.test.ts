import { describe, expect, it } from 'vitest';
import { defineTower } from './definitions';
import type { LinkRules } from './links';
import { addEnemy } from './spawn';
import { DUMMY, QUIET_SETUP, SHOOTER } from './testSetup';
import { createWorld, queueCommand, stepWorld, type World } from './world';

/** Merid's constellation lines (GDD §7.1). */
const LINES: LinkRules = {
  reach: 4,
  perTower: 2,
  modifiers: [{ stat: 'damage', op: 'increased', value: 0.1 }],
  crossing: { every: 0.5, width: 0.3, actions: [{ type: 'damage', amount: 5 }] },
};

const MERIDIAN = defineTower({
  id: 'meridian',
  archetype: 'support',
  school: 'dawn',
  cost: 10,
  range: 0,
  buffs: [],
  linksAcross: true,
  visual: 'tower/meridian',
});

function lined(): World {
  return createWorld({
    ...QUIET_SETUP,
    towers: { shooter: SHOOTER, meridian: MERIDIAN },
    links: LINES,
    rules: { ...QUIET_SETUP.rules, startingGlimmer: 10_000 },
  });
}

function build(world: World, tower: string, tiles: [number, number][]): void {
  for (const tile of tiles) queueCommand(world, { type: 'build', tower, tile });
  stepWorld(world);
}

const damageOf = (world: World) =>
  world.towers.map((tower) => Math.round(tower.stats.damage * 100) / 100);

describe('constellation lines', () => {
  it('link aligned towers within reach, on rows, columns and diagonals', () => {
    const world = lined();
    build(world, 'shooter', [
      [6, 2],
      [6, 5],
      [10, 5],
      [12, 12],
    ]);
    expect(world.links).toHaveLength(2);
    expect(damageOf(world)).toEqual([1.1, 1.2, 1.1, 1]);
  });

  it('hold a few links a tower, the shortest first', () => {
    const world = lined();
    build(world, 'shooter', [
      [6, 6],
      [7, 6],
      [6, 7],
      [7, 7],
    ]);
    expect(damageOf(world)).toEqual([1.2, 1.2, 1.2, 1.2]);
  });

  it('let a Meridian link its whole row and column, each link counting twice', () => {
    const world = lined();
    build(world, 'meridian', [[10, 8]]);
    build(world, 'shooter', [
      [1, 8],
      [10, 13],
      [2, 2],
    ]);
    expect(damageOf(world).slice(1)).toEqual([1.2, 1.2, 1]);
  });

  it('graze the Hollow crossing them', () => {
    const world = lined();
    build(world, 'meridian', [
      [3, 2],
      [5, 2],
    ]);
    const enemy = addEnemy(world, DUMMY, 6);
    for (let i = 0; i < 30; i++) stepWorld(world);
    expect(enemy.hp).toBe(DUMMY.hp - 5);
  });
});
