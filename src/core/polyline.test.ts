import { describe, expect, it } from 'vitest';
import { pathLength, pointAlong } from './polyline';
import { distance, segmentContact } from './vec2';

const L_PATH = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 10 },
];

describe('polyline', () => {
  it('measures the total length', () => {
    expect(pathLength(L_PATH)).toBe(20);
  });

  it('finds the point and direction at a distance', () => {
    expect(pointAlong(L_PATH, 5)).toEqual({ point: { x: 5, y: 0 }, direction: { x: 1, y: 0 } });
    expect(pointAlong(L_PATH, 15)).toEqual({ point: { x: 10, y: 5 }, direction: { x: 0, y: 1 } });
  });

  it('stops at the last point beyond the end', () => {
    expect(pointAlong(L_PATH, 99).point).toEqual({ x: 10, y: 10 });
  });
});

describe('distance', () => {
  it('measures straight-line distance', () => {
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });
});

describe('segmentContact', () => {
  const segment = { start: { x: 0, y: 0 }, end: { x: 10, y: 0 } };

  it('finds a target crossed by the segment', () => {
    expect(segmentContact(segment, { x: 5, y: 0.5 }, 1)).toBeCloseTo(0.5, 9);
  });

  it('ignores a target too far from the segment', () => {
    expect(segmentContact(segment, { x: 5, y: 3 }, 1)).toBeUndefined();
  });
});
