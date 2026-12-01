import { describe, expect, it } from 'vitest';
import { TICK_RATE } from '@/core/fixedLoop';
import { addEnemy } from './spawn';
import { DUMMY, QUIET_SETUP } from './testSetup';
import { applyCommandsNow, createWorld, queueCommand, stepWorld, type World } from './world';

const REGEN_PER_TICK = QUIET_SETUP.rules.mana.perSecond / TICK_RATE;

function run(world: World, ticks: number): void {
  for (let i = 0; i < ticks; i++) stepWorld(world);
}

function cast(world: World, at: { x: number; y: number }): void {
  queueCommand(world, { type: 'castSpell', spell: 'blast', at });
  stepWorld(world);
}

function rejections(world: World): string[] {
  return world.fx.flatMap((fx) => (fx.type === 'commandRejected' ? [fx.reason] : []));
}

describe('spells', () => {
  it('spend mana, strike every enemy around the aimed point, then cool down', () => {
    const world = createWorld(QUIET_SETUP);
    const dummy = addEnemy(world, DUMMY, 2);
    cast(world, dummy.position);
    expect(dummy.hp).toBe(DUMMY.hp - 25);
    expect(world.mana).toBeCloseTo(40 - 30 + REGEN_PER_TICK, 9);
    expect(world.fx).toContainEqual({
      type: 'spell',
      spell: 'blast',
      at: dummy.position,
      radius: 1,
    });
    cast(world, dummy.position);
    expect(rejections(world)).toEqual(['combat.reject.spellNotReady']);
  });

  it('need enough mana; kills and time give it back, up to the maximum', () => {
    const world = createWorld(QUIET_SETUP);
    const runner = addEnemy(world, QUIET_SETUP.enemies.runner ?? DUMMY, 2);
    cast(world, runner.position);
    expect(runner.alive).toBe(false);
    expect(world.mana).toBeCloseTo(40 - 30 + 5 + REGEN_PER_TICK, 9);
    run(world, 2 * TICK_RATE - 1);
    world.mana = 10;
    cast(world, { x: 2, y: 2 });
    expect(rejections(world)).toEqual(['combat.reject.notEnoughMana']);
    run(world, 20 * TICK_RATE);
    expect(world.mana).toBe(QUIET_SETUP.rules.mana.max);
  });

  it('cast during the pause wait for the resume', () => {
    const world = createWorld(QUIET_SETUP);
    const dummy = addEnemy(world, DUMMY, 2);
    queueCommand(world, { type: 'castSpell', spell: 'blast', at: dummy.position });
    applyCommandsNow(world);
    expect(dummy.hp).toBe(DUMMY.hp);
    stepWorld(world);
    expect(dummy.hp).toBe(DUMMY.hp - 25);
  });
});
