import { describe, expect, it } from 'vitest';
import {
  advanceFrame,
  createFixedLoop,
  MAX_TICKS_PER_FRAME,
  secondsToTicks,
  TICK_MS,
} from './fixedLoop';

describe('fixedLoop', () => {
  it('runs one tick per 60 Hz frame at normal speed', () => {
    const loop = createFixedLoop();
    expect(advanceFrame(loop, TICK_MS).ticks).toBe(1);
  });

  it('runs proportionally more ticks at x2 and x3', () => {
    const loop = createFixedLoop();
    loop.speed = 2;
    expect(advanceFrame(loop, TICK_MS).ticks).toBe(2);
    loop.speed = 3;
    expect(advanceFrame(loop, TICK_MS).ticks).toBe(3);
  });

  it('accumulates partial frames and reports interpolation alpha', () => {
    const loop = createFixedLoop();
    const first = advanceFrame(loop, TICK_MS / 2);
    expect(first.ticks).toBe(0);
    expect(first.alpha).toBeCloseTo(0.5);
    expect(advanceFrame(loop, TICK_MS / 2).ticks).toBe(1);
  });

  it('runs no tick while paused and keeps the accumulator', () => {
    const loop = createFixedLoop();
    advanceFrame(loop, TICK_MS / 2);
    loop.paused = true;
    const paused = advanceFrame(loop, 1000);
    expect(paused.ticks).toBe(0);
    expect(paused.alpha).toBeCloseTo(0.5);
  });

  it('caps ticks after a long freeze and drops the backlog', () => {
    const loop = createFixedLoop();
    expect(advanceFrame(loop, 5000).ticks).toBe(MAX_TICKS_PER_FRAME);
    expect(advanceFrame(loop, 0).ticks).toBeLessThanOrEqual(1);
  });
});

describe('secondsToTicks', () => {
  it('rounds durations to whole ticks', () => {
    expect(secondsToTicks(1)).toBe(60);
    expect(secondsToTicks(0.51)).toBe(31);
  });
});
