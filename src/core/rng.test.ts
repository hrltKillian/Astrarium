import { describe, expect, it } from 'vitest';
import { createRng, forkRng, hashString, nextFloat, nextInt, nextUint32, pick } from './rng';

function draw(seed: number, count: number): number[] {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => nextUint32(rng));
}

describe('rng', () => {
  it('produces the same sequence for the same seed', () => {
    expect(draw(42, 20)).toEqual(draw(42, 20));
  });

  it('produces different sequences for different seeds', () => {
    expect(draw(1, 5)).not.toEqual(draw(2, 5));
  });

  it('resumes identically after a JSON round-trip of its state', () => {
    const original = createRng(7);
    nextUint32(original);
    const restored = JSON.parse(JSON.stringify(original)) as typeof original;
    expect(nextUint32(restored)).toBe(nextUint32(original));
  });

  it('gives independent streams per fork name', () => {
    const loot = forkRng(99, 'loot');
    const combat = forkRng(99, 'combat');
    expect(nextUint32(loot)).not.toBe(nextUint32(combat));
    expect(nextUint32(forkRng(99, 'loot'))).toBe(nextUint32(forkRng(99, 'loot')));
  });

  it('keeps floats in [0, 1) and ints within inclusive bounds', () => {
    const rng = createRng(3);
    for (let i = 0; i < 1000; i++) {
      const float = nextFloat(rng);
      expect(float).toBeGreaterThanOrEqual(0);
      expect(float).toBeLessThan(1);
      const int = nextInt(rng, 2, 12);
      expect(int).toBeGreaterThanOrEqual(2);
      expect(int).toBeLessThanOrEqual(12);
    }
  });

  it('picks only existing items and rejects empty arrays', () => {
    const rng = createRng(5);
    expect(['a', 'b', 'c']).toContain(pick(rng, ['a', 'b', 'c']));
    expect(() => pick(rng, [])).toThrow();
  });

  it('hashes strings stably', () => {
    expect(hashString('daily:2026-12-01')).toBe(hashString('daily:2026-12-01'));
    expect(hashString('a')).not.toBe(hashString('b'));
  });
});
