import { describe, expect, it } from 'vitest';
import { isInsideGrid, pathTileKeys, tileCenter } from './grid';

describe('grid', () => {
  it('lists every tile of a path, corners included', () => {
    const keys = pathTileKeys([
      [0, 0],
      [2, 0],
      [2, 2],
    ]);
    expect([...keys]).toEqual(['0,0', '1,0', '2,0', '2,1', '2,2']);
  });

  it('knows which tiles are on the map', () => {
    expect(isInsideGrid([0, 0])).toBe(true);
    expect(isInsideGrid([24, 2])).toBe(false);
  });

  it('centres positions on their tile', () => {
    expect(tileCenter([3, 4])).toEqual({ x: 3.5, y: 4.5 });
  });
});
