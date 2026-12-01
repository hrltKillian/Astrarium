import { Container, Graphics } from 'pixi.js';
import { PALETTE } from '@/core/tokens';
import type { Point } from '@/core/vec2';
import { drawAtlas } from '../atlasBackground';
import { drawConstellationPath } from '../constellationPath';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, MAP_AREA, TILE_SIZE } from '../layout';

/** The sanctuary's ground: the night, the engraved atlas over the map, the path, the breach and the Star Core. */
function clampToMap(point: Point): Point {
  return {
    x: Math.min(Math.max(point.x, MAP_AREA.x), MAP_AREA.x + MAP_AREA.width),
    y: Math.min(Math.max(point.y, MAP_AREA.y), MAP_AREA.y + MAP_AREA.height),
  };
}

function drawMarkers(path: readonly Point[]): Graphics {
  const markers = new Graphics();
  const core = path.at(-1) ?? { x: 0, y: 0 };
  markers.star(core.x, core.y, 8, 26, 10).fill({ color: PALETTE.gold, alpha: 0.9 });
  markers.circle(core.x, core.y, 34).stroke({ width: 1.5, color: PALETTE.gold, alpha: 0.7 });
  const breach = clampToMap(path[0] ?? core);
  markers.ellipse(breach.x, breach.y, 14, 30).fill(PALETTE.ink);
  markers.stroke({ width: 3, color: PALETTE.inkRim });
  return markers;
}

/** `path` is in logical pixels. */
export function buildSanctuaryGround(path: readonly Point[]): Container {
  const ground = new Container();
  const atlas = new Graphics();
  drawAtlas(atlas, { width: MAP_AREA.width, height: MAP_AREA.height, step: TILE_SIZE });
  atlas.position.set(MAP_AREA.x, MAP_AREA.y);
  const night = new Graphics().rect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT).fill(PALETTE.night);
  ground.addChild(night, atlas, drawConstellationPath(path), drawMarkers(path));
  return ground;
}
