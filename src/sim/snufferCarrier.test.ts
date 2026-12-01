import { describe, expect, it } from 'vitest';
import { runActions } from './actions';
import { defineEnemy, defineTower } from './definitions';
import { addEnemy } from './spawn';
import { DUMMY, HARP, QUIET_SETUP, SHOOTER } from './testSetup';
import { createWorld, queueCommand, stepWorld } from './world';

/** The Snuffer's dispel and the Carrier's reliquary (GDD §4.8). */
const SNUFFER = defineEnemy({
  ...DUMMY,
  id: 'snuffer',
  traits: [{ type: 'dispel', radius: 3, every: 0.5, duration: 1 }],
});
const CARRIER = defineEnemy({
  ...DUMMY,
  id: 'carrier',
  traits: [{ type: 'carrier', rarity: 'common' }],
});

describe('the Snuffer', () => {
  it('strips the towers around it of their supports for a while', () => {
    const towers = { shooter: SHOOTER, harp: defineTower(HARP) };
    const world = createWorld({
      ...QUIET_SETUP,
      towers,
      rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
    });
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [2, 2] });
    queueCommand(world, { type: 'build', tower: 'harp', tile: [3, 2] });
    stepWorld(world);
    const shooter = world.towers[0];
    const boosted = shooter?.stats.attackSpeed ?? 0;
    expect(boosted).toBeGreaterThan(1);
    addEnemy(world, SNUFFER, 3);
    for (let i = 0; i < 31; i++) stepWorld(world);
    expect([(shooter?.dispelled ?? 0) > 0, shooter?.stats.attackSpeed]).toEqual([true, 1]);
    for (let i = 0; i < 90; i++) {
      for (const enemy of world.enemies) enemy.alive = false;
      stepWorld(world);
    }
    expect(shooter?.stats.attackSpeed).toBe(boosted);
  });
});

describe('the Carrier', () => {
  it('leaves its reliquary when slain, not when it gets through', () => {
    const world = createWorld(QUIET_SETUP);
    runActions(world, addEnemy(world, CARRIER, 2), [{ type: 'damage', amount: 1000 }]);
    expect(world.found).toEqual(['common']);
  });
});
