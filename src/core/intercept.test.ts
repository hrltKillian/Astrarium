import { describe, expect, it } from 'vitest';
import { interceptPoint } from './intercept';
import { distance } from './vec2';

const shooter = { x: 0, y: 0 };

describe('interceptPoint', () => {
  it('aims at a still target', () => {
    const target = { x: 30, y: 40 };
    expect(interceptPoint({ shooter, target, velocity: { x: 0, y: 0 }, speed: 5 })).toEqual(target);
  });

  it('leads a moving target so that both arrive at the same time', () => {
    const target = { x: 100, y: 0 };
    const velocity = { x: 0, y: 3 };
    const speed = 10;
    const aim = interceptPoint({ shooter, target, velocity, speed });
    const projectileTime = distance(shooter, aim) / speed;
    const targetTime = distance(target, aim) / 3;
    expect(projectileTime).toBeCloseTo(targetTime, 9);
    expect(aim.x).toBe(100);
    expect(aim.y).toBeGreaterThan(0);
  });

  it('falls back to the current position when the target cannot be caught', () => {
    const target = { x: 10, y: 0 };
    expect(interceptPoint({ shooter, target, velocity: { x: 20, y: 0 }, speed: 5 })).toEqual(
      target,
    );
  });
});
