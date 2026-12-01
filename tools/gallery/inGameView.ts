import { Container, Graphics, Text, type AnimatedSprite, type Ticker } from 'pixi.js';
import { PALETTE } from '@/core/tokens';
import type { Rank, TowerStage } from '@/render/art/towerFrame';
import { drawAtlas } from '@/render/atlasBackground';
import {
  fitToScreen,
  HUD_ZONES,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  MAP_AREA,
  TILE_SIZE,
  tileCenter,
} from '@/render/layout';
import type { GallerySettings, GalleryView, MountView } from './settings';
import { prowlerSprite, towerSprite } from './sprites';

/** Mock sanctuary at the real in-game scale: a path, towers on tiles and prowlers walking. */
interface Point {
  x: number;
  y: number;
}

type Tile = readonly [column: number, row: number];

const PATH_TILES: readonly Tile[] = [
  [24, 3],
  [18, 3],
  [18, 9],
  [12, 9],
  [12, 4],
  [6, 4],
  [6, 10],
  [1, 10],
];
const TOWERS: readonly { tile: Tile; stage: TowerStage; rank: Rank }[] = [
  { tile: [20, 2], stage: 'level1', rank: 1 },
  { tile: [17, 6], stage: 'level2', rank: 1 },
  { tile: [15, 8], stage: 'level3', rank: 2 },
  { tile: [13, 6], stage: 'branchA', rank: 2 },
  { tile: [9, 5], stage: 'branchB', rank: 3 },
  { tile: [5, 8], stage: 'level1', rank: 3 },
  { tile: [3, 11], stage: 'level2', rank: 2 },
];
const ENEMY_COUNT = 8;
const ENEMY_GAP = 1.7 * TILE_SIZE;
/** Feet sit slightly below the tile centre so plinths and creatures stand on their tile. */
const TOWER_FOOT = TILE_SIZE * 0.3;
const ENEMY_FOOT = TILE_SIZE * 0.2;
const ROUND = { join: 'round', cap: 'round' } as const;

function tracePath(graphics: Graphics, points: readonly Point[]): Graphics {
  points.forEach((point, index) => {
    if (index === 0) graphics.moveTo(point.x, point.y);
    else graphics.lineTo(point.x, point.y);
  });
  return graphics;
}

function drawTerrain(points: readonly Point[]): Graphics {
  const terrain = new Graphics();
  tracePath(terrain, points).stroke({
    ...ROUND,
    width: TILE_SIZE * 0.9,
    color: PALETTE.gold,
    alpha: 0.45,
  });
  tracePath(terrain, points).stroke({ ...ROUND, width: TILE_SIZE * 0.82, color: PALETTE.vellum });
  const core = points.at(-1) ?? { x: 0, y: 0 };
  terrain.star(core.x, core.y, 8, 26, 10).fill({ color: PALETTE.gold, alpha: 0.9 });
  terrain.circle(core.x, core.y, 34).stroke({ width: 1.5, color: PALETTE.gold, alpha: 0.7 });
  const breach = { x: MAP_AREA.x + MAP_AREA.width, y: tileCenter(0, PATH_TILES[0]?.[1] ?? 0).y };
  terrain
    .ellipse(breach.x, breach.y, 14, 30)
    .fill(PALETTE.ink)
    .stroke({ width: 3, color: PALETTE.inkRim });
  return terrain;
}

function drawHud(): Container {
  const hud = new Container();
  const panels = new Graphics();
  hud.addChild(panels);
  for (const [name, zone] of Object.entries(HUD_ZONES)) {
    panels.rect(zone.x + 4, zone.y + 4, zone.width - 8, zone.height - 8);
    panels
      .fill({ color: PALETTE.nightDeep, alpha: 0.85 })
      .stroke({ width: 1, color: PALETTE.silver, alpha: 0.25 });
    const caption = new Text({
      text: `HUD ${name}`,
      style: { fontFamily: 'Georgia', fontSize: 16, fill: PALETTE.silver },
    });
    caption.alpha = 0.4;
    caption.position.set(zone.x + 16, zone.y + 16);
    hud.addChild(caption);
  }
  return hud;
}

function placeTowers(layer: Container, settings: GallerySettings): void {
  for (const tower of TOWERS) {
    const sprite = towerSprite({ stage: tower.stage, rank: tower.rank, seed: settings.seed });
    const center = tileCenter(...tower.tile);
    sprite.position.set(center.x, center.y + TOWER_FOOT);
    sprite.scale.set(settings.towerScale);
    sprite.zIndex = sprite.y;
    layer.addChild(sprite);
  }
}

interface Walker {
  sprite: AnimatedSprite;
  distance: number;
}

function segmentLength(from: Point, to: Point): number {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

/** Position at `distance` along the path, and the horizontal direction of travel there. */
function pointAlong(points: readonly Point[], distance: number): { point: Point; dx: number } {
  let remaining = distance;
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1];
    const to = points[i];
    if (!from || !to) break;
    const length = segmentLength(from, to);
    if (remaining <= length) {
      const t = remaining / length;
      return {
        point: { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t },
        dx: to.x - from.x,
      };
    }
    remaining -= length;
  }
  return { point: points.at(-1) ?? { x: 0, y: 0 }, dx: 0 };
}

function createWalk(
  points: readonly Point[],
  walkers: readonly Walker[],
  settings: GallerySettings,
) {
  const total = points
    .slice(1)
    .reduce((sum, point, i) => sum + segmentLength(points[i] ?? point, point), 0);
  return (ticker?: Ticker): void => {
    const advance = ticker ? (settings.enemySpeed * TILE_SIZE * ticker.deltaMS) / 1000 : 0;
    for (const walker of walkers) {
      walker.distance = (walker.distance + advance) % total;
      const { point, dx } = pointAlong(points, walker.distance);
      walker.sprite.position.set(point.x, point.y + ENEMY_FOOT);
      // Prowlers are drawn facing left; mirror them when they walk right.
      if (dx !== 0) walker.sprite.scale.x = (dx > 0 ? -1 : 1) * settings.enemyScale;
      walker.sprite.zIndex = walker.sprite.y;
    }
  };
}

function spawnWalkers(layer: Container, settings: GallerySettings): Walker[] {
  return Array.from({ length: ENEMY_COUNT }, (_, index) => {
    const sprite = prowlerSprite(settings.seed + (index % 3), settings.animate);
    sprite.scale.set(settings.enemyScale);
    layer.addChild(sprite);
    return { sprite, distance: index * ENEMY_GAP };
  });
}

export const mountInGame: MountView = (app, settings): GalleryView => {
  const world = new Container();
  const ground = new Graphics().rect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT).fill(PALETTE.night);
  const atlas = new Graphics();
  drawAtlas(atlas, { width: MAP_AREA.width, height: MAP_AREA.height, step: TILE_SIZE });
  atlas.position.set(MAP_AREA.x, MAP_AREA.y);
  const points = PATH_TILES.map((tile) => tileCenter(...tile));
  const entities = new Container({ sortableChildren: true });
  placeTowers(entities, settings);
  const walk = createWalk(points, spawnWalkers(entities, settings), settings);
  walk();
  world.addChild(ground, atlas, drawTerrain(points), entities);
  if (settings.showHud) world.addChild(drawHud());
  app.stage.addChild(world);
  const fit = (): void => {
    app.renderer.resize(window.innerWidth, window.innerHeight);
    fitToScreen(world, app.screen);
  };
  fit();
  window.addEventListener('resize', fit);
  if (settings.animate) app.ticker.add(walk);
  return {
    destroy() {
      window.removeEventListener('resize', fit);
      app.ticker.remove(walk);
      world.destroy({ children: true, texture: true, textureSource: true });
    },
  };
};
