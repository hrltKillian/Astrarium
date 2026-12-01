import { describe, expect, it } from 'vitest';
import { findPath, type Cell } from './gridPath';

/** 5×5 grid; `walls` are blocked cells. */
function walkableExcept(walls: readonly Cell[]) {
  const blocked = new Set(walls.map((cell) => cell.join()));
  return (cell: Cell): boolean =>
    cell[0] >= 0 && cell[0] < 5 && cell[1] >= 0 && cell[1] < 5 && !blocked.has(cell.join());
}

describe('findPath', () => {
  it('goes straight on an empty grid, diagonals included', () => {
    expect(findPath([0, 0], [3, 0], walkableExcept([]))).toEqual([
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
    ]);
    expect(findPath([0, 0], [2, 2], walkableExcept([]))).toEqual([
      [0, 0],
      [1, 1],
      [2, 2],
    ]);
  });

  it('walks around a wall without cutting its corners', () => {
    const path =
      findPath(
        [0, 2],
        [4, 2],
        walkableExcept([
          [2, 1],
          [2, 2],
          [2, 3],
        ]),
      ) ?? [];
    expect(path[0]).toEqual([0, 2]);
    expect(path.at(-1)).toEqual([4, 2]);
    expect(path.some(([column, row]) => column === 2 && row >= 1 && row <= 3)).toBe(false);
    for (let i = 1; i < path.length; i++) {
      const [x0, y0] = path[i - 1] ?? [0, 0];
      const [x1, y1] = path[i] ?? [0, 0];
      const cutsCorner = x0 !== x1 && y0 !== y1 && (x0 === 2 || x1 === 2);
      expect(cutsCorner && [y0, y1].some((row) => row >= 1 && row <= 3)).toBe(false);
    }
  });

  it('returns the start alone when already there, and nothing when the goal is out of reach', () => {
    expect(findPath([1, 1], [1, 1], walkableExcept([]))).toEqual([[1, 1]]);
    const walledIn = walkableExcept([
      [3, 4],
      [4, 3],
      [3, 3],
    ]);
    expect(findPath([0, 0], [4, 4], walledIn)).toBeUndefined();
    expect(findPath([0, 0], [2, 2], walkableExcept([[2, 2]]))).toBeUndefined();
  });
});
