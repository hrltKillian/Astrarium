import { describe, expect, it } from 'vitest';
import { cosDegrees, rotateDegrees, sinDegrees } from './trig';

/** Reference cosines, written out: native trigonometry is banned in the pure layers. */
const REFERENCE: readonly [degrees: number, cosine: number][] = [
  [15, 0.965926],
  [30, 0.866025],
  [45, 0.707107],
  [60, 0.5],
  [75, 0.258819],
  [120, -0.5],
  [135, -0.707107],
  [165, -0.965926],
  [-60, 0.5],
  [300, 0.5],
];

describe('cosDegrees', () => {
  it('stays within 0.002 of the true cosine all around the circle', () => {
    for (const [degrees, cosine] of REFERENCE) {
      expect(Math.abs(cosDegrees(degrees) - cosine), String(degrees)).toBeLessThan(0.002);
    }
  });

  it('is exact at the right angles', () => {
    expect([0, 90, 180].map(cosDegrees)).toEqual([1, 0, -1]);
  });

  it('gives the sine and turns vectors', () => {
    expect(sinDegrees(30)).toBeCloseTo(0.5, 2);
    const turned = rotateDegrees({ x: 1, y: 0 }, 90);
    expect([turned.x, turned.y]).toEqual([0, 1]);
  });
});
