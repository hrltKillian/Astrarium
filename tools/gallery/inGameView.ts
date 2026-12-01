import { Container, Graphics, Text, type Ticker } from 'pixi.js';
import { PALETTE, SCHOOL_COLORS, SERIF_FONT } from '@/core/tokens';
import { penitentLantern } from '@/render/art/recipes/towers/penitentLantern';
import type { Rank, TowerStage } from '@/render/art/towerFrame';
import { drawAtlas } from '@/render/atlasBackground';
import { drawConstellationPath } from '@/render/constellationPath';
import {
  fitToScreen,
  HUD_ZONES,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  MAP_AREA,
  standAt,
  TILE_SIZE,
  tileCenter,
  TOWER_FOOT,
} from '@/render/layout';
import { createTowerView } from '@/render/towerView';
import type { Point } from '@/core/vec2';
import { createInkTrail } from './inkTrail';
import { haloMotion, type GallerySettings, type GalleryView, type MountView } from './settings';
import { createSkirmish, RANGE, type Shooter } from './skirmish';
import { createWalk, spawnWalkers } from './walkers';

/** Mock sanctuary at the real in-game scale, to judge the art in context. */
type Tile = readonly [column: number, row: number];

/** The path turns in all four directions so creatures are seen walking every way. */
const PATH_TILES: readonly Tile[] = [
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
];

/** A row, a column and a 2×2 block test how adjacent towers overlap; singles show other states. */
const TOWERS: readonly { tile: Tile; stage: TowerStage; rank: Rank }[] = [
  { tile: [13, 8], stage: 'level1', rank: 1 },
  { tile: [14, 8], stage: 'level2', rank: 2 },
  { tile: [15, 8], stage: 'level3', rank: 3 },
  { tile: [18, 8], stage: 'branchA', rank: 1 },
  { tile: [18, 9], stage: 'branchB', rank: 2 },
  { tile: [18, 10], stage: 'level3', rank: 3 },
  { tile: [7, 6], stage: 'level1', rank: 2 },
  { tile: [8, 6], stage: 'branchA', rank: 3 },
  { tile: [7, 7], stage: 'branchB', rank: 1 },
  { tile: [8, 7], stage: 'level2', rank: 1 },
  { tile: [18, 1], stage: 'level2', rank: 3 },
  { tile: [3, 7], stage: 'branchB', rank: 3 },
];

function buildGround(): Container {
  const ground = new Container();
  const atlas = new Graphics();
  drawAtlas(atlas, { width: MAP_AREA.width, height: MAP_AREA.height, step: TILE_SIZE });
  atlas.position.set(MAP_AREA.x, MAP_AREA.y);
  ground.addChild(
    new Graphics().rect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT).fill(PALETTE.night),
    atlas,
  );
  return ground;
}

function drawMarkers(points: readonly Point[]): Graphics {
  const markers = new Graphics();
  const core = points.at(-1) ?? { x: 0, y: 0 };
  markers.star(core.x, core.y, 8, 26, 10).fill({ color: PALETTE.gold, alpha: 0.9 });
  markers.circle(core.x, core.y, 34).stroke({ width: 1.5, color: PALETTE.gold, alpha: 0.7 });
  const breachY = points[0]?.y ?? 0;
  markers.ellipse(MAP_AREA.x + MAP_AREA.width, breachY, 14, 30).fill(PALETTE.ink);
  markers.stroke({ width: 3, color: PALETTE.inkRim });
  return markers;
}

function drawRanges(): Graphics {
  const ranges = new Graphics();
  for (const tower of TOWERS) {
    const center = tileCenter(...tower.tile);
    ranges.circle(center.x, center.y, RANGE).fill({ color: PALETTE.gold, alpha: 0.03 });
    ranges.stroke({ width: 1, color: PALETTE.gold, alpha: 0.35 });
    ranges.circle(center.x, center.y, 3).fill({ color: PALETTE.gold, alpha: 0.8 });
  }
  return ranges;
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
    const style = { fontFamily: SERIF_FONT, fontSize: 16, fill: PALETTE.silver };
    const caption = new Text({ text: `HUD ${name}`, style });
    caption.alpha = 0.4;
    caption.position.set(zone.x + 16, zone.y + 16);
    hud.addChild(caption);
  }
  return hud;
}

function placeTowers(layer: Container, settings: GallerySettings): Shooter[] {
  return TOWERS.map((placement, index) => {
    const look = { stage: placement.stage, rank: placement.rank, seed: settings.seed };
    const tower = createTowerView(penitentLantern, look, haloMotion(settings));
    const tile = tileCenter(...placement.tile);
    standAt(tower.view, { x: tile.x, y: tile.y + TOWER_FOOT });
    tower.view.scale.set(settings.towerScale);
    layer.addChild(tower.view);
    return { tower, tile, cooldownMs: index * 130 };
  });
}

export const mountInGame: MountView = (app, settings): GalleryView => {
  const points = PATH_TILES.map((tile) => tileCenter(...tile));
  const world = new Container();
  const trail = new Container();
  const entities = new Container({ sortableChildren: true });
  const effects = new Container();
  world.addChild(buildGround(), drawConstellationPath(points), trail);
  if (settings.showRange) world.addChild(drawRanges());
  world.addChild(drawMarkers(points), entities, effects);
  if (settings.showHud) world.addChild(drawHud());
  const shooters = placeTowers(entities, settings);
  const walkers = spawnWalkers(entities, points, settings);
  const walk = createWalk(points, walkers, settings);
  walk(0);
  const systems = [walk];
  if (settings.inkTrail) systems.push(createInkTrail(trail, walkers, settings));
  if (settings.firing) {
    const color = SCHOOL_COLORS[penitentLantern.school];
    systems.push(createSkirmish(effects, shooters, { walkers, settings, color }));
  }
  const tick = (ticker: Ticker): void => {
    for (const shooter of shooters) shooter.tower.update(ticker.lastTime);
    for (const system of systems) system(ticker.deltaMS);
  };
  if (settings.animate) app.ticker.add(tick);
  app.stage.addChild(world);
  const fit = (): void => {
    app.renderer.resize(window.innerWidth, window.innerHeight);
    fitToScreen(world, app.screen);
  };
  fit();
  window.addEventListener('resize', fit);
  return {
    destroy() {
      window.removeEventListener('resize', fit);
      app.ticker.remove(tick);
      world.destroy({ children: true });
    },
  };
};
