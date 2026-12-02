import { describe, expect, it } from 'vitest';
import { defineEnemy } from './definitions';
import { runActions } from './actions';
import { addEnemy } from './spawn';
import { outOfService } from './terrain';
import { DUMMY, QUIET_SETUP } from './testSetup';
import { createWorld, queueCommand, stepWorld } from './world';

/** The Ink Shepherd's later phases (GDD §4.8): a breach torn open, ink spread on the ground. */
const sanctuary = {
  ...QUIET_SETUP.sanctuary,
  dormant: {
    secondary_breach: [
      [
        [8, 4],
        [4, 4],
      ] as const,
    ],
  },
};

describe('the Ink Shepherd', () => {
  it('tears a second breach open and calls Hollow through it', () => {
    const shepherd = defineEnemy({
      ...DUMMY,
      id: 'shepherd',
      traits: [{ type: 'openBreach', enemy: 'dummy', every: 0.5, count: 1 }],
    });
    const world = createWorld({ ...QUIET_SETUP, sanctuary });
    addEnemy(world, shepherd, 1);
    for (let i = 0; i < 31; i++) stepWorld(world);
    expect(world.routes).toHaveLength(2);
    expect(world.pathKeys.has('6,4')).toBe(true);
    expect(world.enemies.filter((enemy) => enemy.route === 1)).toHaveLength(1);
  });

  it('blots out the ground of the tower nearest to it', () => {
    const shepherd = defineEnemy({
      ...DUMMY,
      id: 'shepherd',
      traits: [{ type: 'inkErase', every: 0.5, radius: 0 }],
    });
    const world = createWorld({
      ...QUIET_SETUP,
      rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
    });
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [2, 2] });
    stepWorld(world);
    addEnemy(world, shepherd, 1);
    for (let i = 0; i < 31; i++) stepWorld(world);
    const tower = world.towers[0];
    expect(tower && outOfService(world, tower)).toBe(true);
  });

  it('says when it falls, for the slow motion of its last blow', () => {
    const world = createWorld(QUIET_SETUP);
    const shepherd = addEnemy(world, defineEnemy({ ...DUMMY, id: 'boss', archetype: 'boss' }), 1);
    const prowler = addEnemy(world, DUMMY, 1);
    runActions(world, prowler, [{ type: 'damage', amount: 1000 }]);
    runActions(world, shepherd, [{ type: 'damage', amount: 1000 }]);
    const deaths = world.fx.flatMap((fx) => (fx.type === 'death' ? [fx.boss] : []));
    expect(deaths).toEqual([false, true]);
  });
});
