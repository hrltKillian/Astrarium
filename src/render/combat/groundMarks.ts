import { Container, Graphics } from 'pixi.js';
import { PALETTE } from '@/core/tokens';
import type { Point } from '@/core/vec2';
import type { Tile } from '@/sim/grid';
import { drawConstellationPath } from '../constellationPath';
import { TILE_SIZE, toScreen } from '../layout';

/**
 * What the Ink Shepherd leaves on the ground during the combat (GDD §4.8): a second breach
 * drawn like the path, and tiles blotted out with ink. They stay until the combat ends.
 */
export interface GroundMarks {
  view: Container;
  route(points: readonly Point[]): void;
  ink(tiles: readonly Tile[]): void;
}

export function createGroundMarks(): GroundMarks {
  const view = new Container();
  return {
    view,
    route(points) {
      view.addChild(drawConstellationPath(points));
    },
    ink(tiles) {
      const blot = new Graphics();
      for (const tile of tiles) {
        const corner = toScreen({ x: tile[0], y: tile[1] });
        blot.roundRect(corner.x + 2, corner.y + 2, TILE_SIZE - 4, TILE_SIZE - 4, 18);
      }
      blot
        .fill({ color: PALETTE.ink, alpha: 0.9 })
        .stroke({ width: 2, color: PALETTE.inkRim, alpha: 0.9 });
      view.addChild(blot);
    },
  };
}
