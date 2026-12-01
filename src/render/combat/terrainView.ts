import { Graphics } from 'pixi.js';
import { PALETTE, SCHOOL_COLORS } from '@/core/tokens';
import type { Terrain } from '@/sim/sanctuaryDefinitions';
import { tileCenter } from '@/sim/grid';
import { TILE_SIZE, toScreen } from '../layout';

/**
 * The woken slots of the sanctuary (GDD §5.2, §11), engraved on the atlas: a gold ley line, a
 * stone altar, a nebula's haze, an ink rift, a star well. Second breaches are drawn as paths.
 */
type DrawTile = (graphics: Graphics, center: { x: number; y: number }) => void;

const HALF = TILE_SIZE / 2;

const LOOKS: Readonly<Record<string, DrawTile>> = {
  ley_line: (graphics, { x, y }) => {
    graphics
      .rect(x - HALF, y - HALF, TILE_SIZE, TILE_SIZE)
      .fill({ color: PALETTE.gold, alpha: 0.07 });
    graphics
      .moveTo(x - HALF, y)
      .lineTo(x + HALF, y)
      .stroke({ width: 2, color: PALETTE.gold, alpha: 0.5 });
    graphics
      .poly([x, y - 7, x + 7, y, x, y + 7, x - 7, y])
      .fill({ color: PALETTE.gold, alpha: 0.7 });
  },
  stone_altar: (graphics, { x, y }) => {
    graphics.rect(x - HALF + 6, y - HALF + 6, TILE_SIZE - 12, TILE_SIZE - 12);
    graphics.fill({ color: PALETTE.silver, alpha: 0.12 });
    graphics.stroke({ width: 2, color: PALETTE.silver, alpha: 0.6 });
    graphics.circle(x, y, HALF - 12).stroke({ width: 1.5, color: PALETTE.gold, alpha: 0.6 });
    graphics.star(x, y, 4, 9, 3).fill({ color: PALETTE.gold, alpha: 0.8 });
  },
  nebula: (graphics, { x, y }) => {
    graphics.circle(x, y, TILE_SIZE * 0.75).fill({ color: SCHOOL_COLORS.void, alpha: 0.09 });
    graphics.circle(x, y, TILE_SIZE * 0.4).fill({ color: SCHOOL_COLORS.tempest, alpha: 0.05 });
  },
  ink_rift: (graphics, { x, y }) => {
    graphics.roundRect(x - HALF + 2, y - HALF + 2, TILE_SIZE - 4, TILE_SIZE - 4, 18);
    graphics.fill({ color: PALETTE.ink, alpha: 0.9 });
    graphics.stroke({ width: 2, color: PALETTE.inkRim, alpha: 0.9 });
  },
  star_well: (graphics, { x, y }) => {
    graphics.circle(x, y, HALF - 4).fill({ color: PALETTE.starlight, alpha: 0.06 });
    graphics.circle(x, y, HALF - 4).stroke({ width: 1, color: PALETTE.starlight, alpha: 0.35 });
    graphics.star(x, y, 5, 5, 2).fill({ color: PALETTE.starlight, alpha: 0.6 });
  },
};

const PLAIN: DrawTile = (graphics, { x, y }) => {
  graphics
    .rect(x - HALF, y - HALF, TILE_SIZE, TILE_SIZE)
    .fill({ color: PALETTE.gold, alpha: 0.08 });
};

export function drawTerrain(terrain: readonly Terrain[]): Graphics {
  const graphics = new Graphics();
  for (const { influence, tiles, effect } of terrain) {
    if (effect.breach) continue;
    const draw = LOOKS[influence] ?? PLAIN;
    for (const tile of tiles) draw(graphics, toScreen(tileCenter(tile)));
  }
  return graphics;
}
