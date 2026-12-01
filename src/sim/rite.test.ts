import { describe, expect, it } from 'vitest';
import type { RiteDef } from './sanctuaryDefinitions';
import { addEnemy } from './spawn';
import { DUMMY, QUIET_SETUP } from './testSetup';
import { applyCommandsNow, createWorld, queueCommand, stepWorld } from './world';

/** The sigil's Rite at the boss (GDD §5.2): once, on every enemy at once. */
const RITE: RiteDef = {
  id: 'crown',
  power: 2,
  actions: [{ type: 'damage', amount: 15 }],
  glimmer: 30,
  mana: 5,
  refresh: true,
};

describe('the Rite', () => {
  it('strikes every enemy, pays its Glimmer and mana, and readies the spells, once', () => {
    const world = createWorld({ ...QUIET_SETUP, rite: RITE });
    const enemies = [addEnemy(world, DUMMY, 1), addEnemy(world, DUMMY, 3)];
    world.spellCooldowns.set('blast', 99);
    world.mana = 10;
    const glimmer = world.glimmer;
    queueCommand(world, { type: 'invokeRite' });
    stepWorld(world);
    expect(enemies.map((enemy) => enemy.hp)).toEqual([DUMMY.hp - 15, DUMMY.hp - 15]);
    expect([world.glimmer - glimmer, world.spellCooldowns.size, world.riteReady]).toEqual([
      30,
      0,
      false,
    ]);
    expect(world.mana).toBeGreaterThanOrEqual(15);
    queueCommand(world, { type: 'invokeRite' });
    stepWorld(world);
    expect(world.fx).toContainEqual({ type: 'commandRejected', reason: 'combat.reject.riteSpent' });
  });

  it('waits for the resume when invoked during the pause', () => {
    const world = createWorld({ ...QUIET_SETUP, rite: RITE });
    queueCommand(world, { type: 'invokeRite' });
    applyCommandsNow(world);
    expect(world.riteReady).toBe(true);
    stepWorld(world);
    expect(world.riteReady).toBe(false);
  });

  it('is not there without a sigil', () => {
    const world = createWorld(QUIET_SETUP);
    expect(world.riteReady).toBe(false);
  });
});
