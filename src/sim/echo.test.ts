import { describe, expect, it } from 'vitest';
import { defineTower } from './definitions';
import { addEnemy } from './spawn';
import { DUMMY, QUIET_SETUP, SHOOTER } from './testSetup';
import { createWorld, queueCommand, stepWorld } from './world';

/** The Boreal Mirror's echo (GDD §4.5): a shot of the towers nearby may be fired twice. */
const MIRROR = defineTower({
  id: 'mirror',
  archetype: 'support',
  school: 'rime',
  cost: 10,
  range: 2,
  buffs: [{ stat: 'echo', op: 'add', value: 1 }],
  visual: 'tower/mirror',
});

function shotsWith(towers: string[]): number {
  const world = createWorld({
    ...QUIET_SETUP,
    towers: { shooter: SHOOTER, mirror: MIRROR },
    rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
  });
  towers.forEach((tower, index) => {
    queueCommand(world, { type: 'build', tower, tile: [2 + index, 2] });
  });
  stepWorld(world);
  addEnemy(world, DUMMY, 2);
  for (let tick = 0; tick < 3; tick++) stepWorld(world);
  return world.projectiles.length;
}

describe('the echo', () => {
  it('fires a second shot from the towers a mirror reaches', () => {
    expect(shotsWith(['shooter'])).toBe(1);
    expect(shotsWith(['shooter', 'mirror'])).toBe(2);
  });
});
