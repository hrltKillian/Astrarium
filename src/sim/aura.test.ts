import { describe, expect, it } from 'vitest';
import { AVATAR, QUIET_SETUP } from './testSetup';
import { createWorld, queueCommand, stepWorld, type World } from './world';

/** The avatar's aura (GDD §4.7): towers near it gain its modifiers while it stays. */
const COMPASS = {
  ...AVATAR,
  aura: {
    radius: 2,
    modifiers: [{ stat: 'attackSpeed' as const, op: 'increased' as const, value: 0.15 }],
  },
};

function steps(world: World, count: number): void {
  for (let i = 0; i < count; i++) stepWorld(world);
}

describe('the avatar aura', () => {
  it('quickens the towers near the avatar, and lets go when it walks away', () => {
    const world = createWorld({
      ...QUIET_SETUP,
      avatar: COMPASS,
      rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
    });
    const core = world.avatar.position;
    const near: [number, number] = [Math.floor(core.x) - 1, Math.floor(core.y) + 1];
    queueCommand(world, { type: 'build', tower: 'shooter', tile: near });
    steps(world, 7);
    expect(world.towers[0]?.stats.attackSpeed).toBeCloseTo(1.15);
    queueCommand(world, { type: 'moveAvatar', tile: [0, 3] });
    steps(world, 180);
    expect(world.towers[0]?.stats.attackSpeed).toBe(1);
  });
});
