import { describe, expect, it } from 'vitest';
import { offsetPolyline, pathLength, pointAlong } from './polyline';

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

  it('offsets right-angle paths with exact miters', () => {
    expect(offsetPolyline(L_PATH, 1)).toEqual([
      { x: 0, y: 1 },
      { x: 9, y: 1 },
      { x: 9, y: 10 },
    ]);
  });
});
