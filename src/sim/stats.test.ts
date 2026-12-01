import { describe, expect, it } from 'vitest';
import { modified, type Modifier } from './stats';

const mod = (op: Modifier['op'], value: number, stat = 'damage'): Modifier => ({ stat, op, value });

describe('modifiers', () => {
  it('add flat values first, then sum the increases, then multiply the mores', () => {
    const modifiers = [
      mod('add', 2),
      mod('increased', 0.25),
      mod('increased', 0.25),
      mod('more', 0.5),
      mod('more', 0.2),
    ];
    expect(modified(10, 'damage', modifiers)).toBeCloseTo(12 * 1.5 * 1.5 * 1.2, 9);
  });

  it('ignore other stats, and an override replaces everything', () => {
    expect(modified(10, 'damage', [mod('increased', 1, 'range')])).toBe(10);
    expect(modified(10, 'damage', [mod('increased', 1), mod('override', 3)])).toBe(3);
  });
});
