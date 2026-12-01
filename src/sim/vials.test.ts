import { describe, expect, it } from 'vitest';
import { runActions } from './actions';
import { defineEnemy, defineVial } from './definitions';
import { addEnemy } from './spawn';
import { DUMMY, QUIET_SETUP } from './testSetup';
import { createWorld, queueCommand, stepWorld } from './world';

/** Vials (GDD §8): carried into the combat, used once; Carriers leave them (GDD §4.8). */
const LIGHT = defineVial({ id: 'light', burst: { glimmer: 40 } });
const CARRIER = defineEnemy({
  ...DUMMY,
  id: 'carrier',
  traits: [{ type: 'carrier', rarity: 'common' }],
});

function carrying(carried: string[]) {
  return createWorld({ ...QUIET_SETUP, vials: { pool: [LIGHT], carried, slots: 2 } });
}

describe('vials', () => {
  it('release their burst once, from their slot', () => {
    const world = carrying(['light']);
    const glimmer = world.glimmer;
    queueCommand(world, { type: 'useVial', slot: 0 });
    stepWorld(world);
    expect([world.glimmer - glimmer, world.vials]).toEqual([40, []]);
    queueCommand(world, { type: 'useVial', slot: 0 });
    stepWorld(world);
    expect(world.fx).toContainEqual({ type: 'commandRejected', reason: 'combat.reject.noVial' });
  });

  it('are left by slain Carriers while a slot is free, reliquaries after that', () => {
    const world = carrying(['light']);
    const slay = () => {
      runActions(world, addEnemy(world, CARRIER, 2), [{ type: 'damage', amount: 1000 }]);
    };
    slay();
    slay();
    expect([world.vials, world.found]).toEqual([['light', 'light'], ['common']]);
  });
});
