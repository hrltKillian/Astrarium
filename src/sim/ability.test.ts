import { describe, expect, it } from 'vitest';
import type { AbilityDef } from './definitions';
import { AVATAR, QUIET_SETUP } from './testSetup';
import { createWorld, queueCommand, stepWorld, type World } from './world';

/** The avatar's ability (GDD §4.7): Merid's Trace lays a line of zones, then cools down. */
const TRACE: AbilityDef = {
  kind: 'line',
  id: 'trace',
  cooldown: 2,
  length: 3,
  zone: { radius: 0.5, duration: 1, every: 0.5, actions: [{ type: 'damage', amount: 1 }] },
};

function tracer(): World {
  return createWorld({ ...QUIET_SETUP, avatar: { ...AVATAR, ability: TRACE } });
}

describe('the ability', () => {
  it('lays its zones one tile apart from the avatar, no further than its length', () => {
    const world = tracer();
    const from = world.avatar.position;
    queueCommand(world, { type: 'useAbility', at: { x: from.x + 10, y: from.y } });
    stepWorld(world);
    expect(world.zones.map((zone) => Math.round(zone.at.x - from.x))).toEqual([0, 1, 2, 3]);
  });

  it('cools down before it can be used again', () => {
    const world = tracer();
    const at = world.avatar.position;
    queueCommand(world, { type: 'useAbility', at });
    stepWorld(world);
    queueCommand(world, { type: 'useAbility', at });
    stepWorld(world);
    expect(world.fx).toContainEqual({
      type: 'commandRejected',
      reason: 'combat.reject.abilityCooling',
    });
    for (let i = 0; i < 120; i++) stepWorld(world);
    expect(world.abilityCooldown).toBe(0);
  });

  it('is refused to an avatar without one', () => {
    const world = createWorld(QUIET_SETUP);
    queueCommand(world, { type: 'useAbility', at: world.avatar.position });
    stepWorld(world);
    expect(world.fx).toContainEqual({ type: 'commandRejected', reason: 'combat.reject.noAbility' });
  });
});
