import type { SanctuaryDef } from '@/sim/sanctuaryDefinitions';
import type { Tile } from '@/sim/grid';

/** Every tile of a rectangle, corners included. */
function area(from: Tile, to: Tile): Tile[] {
  const tiles: Tile[] = [];
  for (let row = from[1]; row <= to[1]; row++) {
    for (let column = from[0]; column <= to[0]; column++) tiles.push([column, row]);
  }
  return tiles;
}

/**
 * First sanctuary of act 1: the path turns in all four directions (GDD §4.1). Its dormant
 * slots (GDD §5.2) wait for the act's influences: second breaches join the path on its way to
 * the Star Core, ley lines are free rows, nebulae and star wells straddle the path.
 */
export const act1Trail: SanctuaryDef = {
  id: 'act1_trail',
  path: [
    [24, 2],
    [16, 2],
    [16, 6],
    [21, 6],
    [21, 11],
    [11, 11],
    [11, 4],
    [5, 4],
    [5, 9],
    [1, 9],
  ],
  dormant: {
    secondary_breach: [
      [
        [8, -1],
        [8, 4],
        [5, 4],
        [5, 9],
        [1, 9],
      ],
      [
        [16, 14],
        [16, 11],
        [11, 11],
        [11, 4],
        [5, 4],
        [5, 9],
        [1, 9],
      ],
    ],
    ley_line: [area([12, 8], [20, 8]), area([2, 1], [14, 1]), area([2, 13], [20, 13])],
    stone_altar: [[[8, 6]], [[18, 9]], [[14, 3]]],
    nebula: [area([12, 9], [15, 12]), area([2, 7], [6, 10])],
    ink_rift: [area([13, 4], [15, 6]), area([6, 11], [8, 13]), area([22, 7], [23, 10])],
    star_well: [area([17, 1], [20, 3]), area([8, 3], [11, 5])],
  },
};
