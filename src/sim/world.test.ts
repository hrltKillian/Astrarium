import { describe, expect, it } from 'vitest';
import { TICK_RATE } from '@/core/fixedLoop';
import { stateHash } from './hash';
import { TEST_SETUP } from './testSetup';
import { applyCommandsNow, createWorld, queueCommand, stepWorld, type World } from './world';

function run(world: World, ticks: number): void {
  for (let i = 0; i < ticks; i++) stepWorld(world);
}

function runUntil(world: World, done: (world: World) => boolean): void {
  for (let i = 0; i < 100 * TICK_RATE && !done(world); i++) stepWorld(world);
}

describe('waves', () => {
  it('starts the first wave when the first countdown ends', () => {
    const world = createWorld(TEST_SETUP);
    run(world, TICK_RATE - 1);
    expect(world.waves.next).toBe(0);
    stepWorld(world);
    expect(world.waves.next).toBe(1);
    expect(world.fx).toContainEqual({ type: 'waveStart', wave: 1 });
  });

  it('pays the wave bonus once the wave has finished spawning', () => {
    const world = createWorld(TEST_SETUP);
    runUntil(world, (w) => w.waves.next === 1 && w.waves.schedule.length === 0);
    stepWorld(world);
    expect(world.glimmer).toBe(100 + 10 + 2);
  });

  it('pays the skipped countdown when a wave is called early, and refuses it mid-spawn', () => {
    const world = createWorld(TEST_SETUP);
    queueCommand(world, { type: 'callWave' });
    stepWorld(world);
    expect(world.waves.next).toBe(1);
    expect(world.glimmer).toBe(100 + 3);
    queueCommand(world, { type: 'callWave' });
    stepWorld(world);
    expect(world.fx).toContainEqual({
      type: 'commandRejected',
      reason: 'combat.reject.waveInProgress',
    });
  });
});

describe('enemies', () => {
  it('walk the path, leak into the Star Core and the combat ends in victory', () => {
    const world = createWorld(TEST_SETUP);
    runUntil(world, (w) => w.outcome !== 'playing');
    expect(world.outcome).toBe('victory');
    expect(world.coreHp).toBe(20 - 3 * 2);
  });

  it('fly straight to the Star Core', () => {
    const world = createWorld(TEST_SETUP);
    runUntil(world, (w) => w.enemies.some((e) => e.def.archetype === 'flyer'));
    stepWorld(world);
    const crow = world.enemies.find((e) => e.def.archetype === 'flyer');
    expect(crow?.position.x).toBeCloseTo(crow?.position.y ?? 0, 9);
  });

  it('lose the combat when the Star Core falls', () => {
    const world = createWorld({ ...TEST_SETUP, rules: { ...TEST_SETUP.rules, coreHp: 3 } });
    runUntil(world, (w) => w.outcome !== 'playing');
    expect(world.outcome).toBe('defeat');
    expect(world.coreHp).toBe(0);
  });
});

describe('commands', () => {
  it('apply at once during the pause, without advancing time', () => {
    const world = createWorld(TEST_SETUP);
    queueCommand(world, { type: 'callWave' });
    applyCommandsNow(world);
    expect(world.tick).toBe(0);
    expect(world.waves.next).toBe(1);
    expect(world.fx).toContainEqual({ type: 'waveStart', wave: 1 });
    applyCommandsNow(world);
    expect(world.fx).toEqual([]);
  });
});

describe('determinism', () => {
  it('gives the same state for the same setup and commands', () => {
    const play = (): number => {
      const world = createWorld(TEST_SETUP);
      run(world, 30);
      queueCommand(world, { type: 'callWave' });
      run(world, 200);
      return stateHash(world);
    };
    expect(play()).toBe(play());
  });
});
