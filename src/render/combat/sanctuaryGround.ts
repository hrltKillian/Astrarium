import { Container, Graphics } from 'pixi.js';
import { PALETTE } from '@/core/tokens';
import type { Point } from '@/core/vec2';
import { drawAtlas } from '../atlasBackground';
import { drawConstellationPath } from '../constellationPath';
import type { Terrain } from '@/sim/sanctuaryDefinitions';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, MAP_AREA, TILE_SIZE } from '../layout';
import { drawTerrain } from './terrainView';

/**
 * The sanctuary's ground: the night, the engraved atlas over the map, the woken terrain, the
 * paths with their breaches, and the Star Core.
 */
function clampToMap(point: Point): Point {
  return {
    x: Math.min(Math.max(point.x, MAP_AREA.x), MAP_AREA.x + MAP_AREA.width),
    y: Math.min(Math.max(point.y, MAP_AREA.y), MAP_AREA.y + MAP_AREA.height),
  };
}

function drawMarkers(paths: readonly (readonly Point[])[]): Graphics {
  const markers = new Graphics();
  for (const path of paths) {
    const breach = clampToMap(path[0] ?? { x: 0, y: 0 });
    markers.ellipse(breach.x, breach.y, 14, 30).fill(PALETTE.ink);
    markers.stroke({ width: 3, color: PALETTE.inkRim });
  }
  const core = paths[0]?.at(-1) ?? { x: 0, y: 0 };
  markers.star(core.x, core.y, 8, 26, 10).fill({ color: PALETTE.gold, alpha: 0.9 });
  markers.circle(core.x, core.y, 34).stroke({ width: 1.5, color: PALETTE.gold, alpha: 0.7 });
  return markers;
}

/** `paths` are in logical pixels, the main one first. */
export function buildSanctuaryGround(
  paths: readonly (readonly Point[])[],
  terrain: readonly Terrain[] = [],
): Container {
  const ground = new Container();
  const atlas = new Graphics();
  drawAtlas(atlas, { width: MAP_AREA.width, height: MAP_AREA.height, step: TILE_SIZE });
  atlas.position.set(MAP_AREA.x, MAP_AREA.y);
  const night = new Graphics().rect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT).fill(PALETTE.night);
  ground.addChild(night, atlas, drawTerrain(terrain));
  for (const path of paths) ground.addChild(drawConstellationPath(path));
  ground.addChild(drawMarkers(paths));
  return ground;
}
