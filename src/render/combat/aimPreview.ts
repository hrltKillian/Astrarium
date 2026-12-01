import { Graphics } from 'pixi.js';
import { PALETTE } from '@/core/tokens';
import type { Point } from '@/core/vec2';
import type { Tile } from '@/sim/grid';
import { TILE_SIZE, toScreen } from '../layout';

/** What the pointer is about to do: build on a tile (square and range) or cast around a point. */
export interface AimPreview {
  /** Tile units. */
  center: Point;
  /** Tiles. */
  radius: number;
  valid: boolean;
  /** Present when aiming at a whole tile, to build. */
  tile?: Tile;
  /** Present when aiming a line (an ability) from this point to the centre. */
  from?: Point;
}

function drawPreview(graphics: Graphics, preview: AimPreview | null): void {
  graphics.clear();
  if (!preview) return;
  const center = toScreen(preview.center);
  const color = preview.valid ? PALETTE.gold : PALETTE.alarm;
  if (preview.tile) {
    const corner = toScreen({ x: preview.tile[0], y: preview.tile[1] });
    graphics.rect(corner.x, corner.y, TILE_SIZE, TILE_SIZE);
    graphics.fill({ color, alpha: 0.15 }).stroke({ width: 1.5, color, alpha: 0.8 });
  }
  if (preview.from) {
    const from = toScreen(preview.from);
    graphics.moveTo(from.x, from.y).lineTo(center.x, center.y);
    graphics.stroke({ width: preview.radius * TILE_SIZE * 2, color, alpha: 0.12 });
  }
  graphics.circle(center.x, center.y, preview.radius * TILE_SIZE).fill({ color, alpha: 0.05 });
  graphics.stroke({ width: 1, color, alpha: 0.5 });
}

export interface AimPreviewView {
  view: Graphics;
  /** Cheap to call every frame: the preview is only redrawn when it changes. */
  set: (preview: AimPreview | null) => void;
}

export function createAimPreview(): AimPreviewView {
  const view = new Graphics();
  let shown = 'null';
  return {
    view,
    set: (preview) => {
      const key = JSON.stringify(preview);
      if (key === shown) return;
      shown = key;
      drawPreview(view, preview);
    },
  };
}
