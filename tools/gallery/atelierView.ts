import { Container, Graphics, Text, type Ticker } from 'pixi.js';
import { PALETTE, SERIF_FONT } from '@/core/tokens';
import { RANKS, TOWER_STAGES } from '@/render/art/towerFrame';
import { drawAtlas } from '@/render/atlasBackground';
import astromancer from '@/render/art/recipes/avatars/astromancer';
import { createAvatarView } from '@/render/avatarView';
import { createCreatureView } from '@/render/creatureView';
import { createTowerView, type TowerView } from '@/render/towerView';
import { CREATURE_VISUALS, TOWER_VISUALS, towerVisual } from '@/render/visuals';

/** Shown when the URL names a tower that has no recipe. */
const DEFAULT_TOWER = { id: 'penitent_lantern', visual: 'tower/penitent_lantern' };
import { haloMotion, type GallerySettings, type GalleryView, type MountView } from './settings';

/** Atelier: every state of one tower, then the animated creatures and the avatar, zoomable. */
const MARGIN = 48;
const CELL = { width: 112, height: 150 };
const HEADER = 24;
const ENEMY_SPACING = 120;
const PREVIEW_SHOT_MS = 1500;

function label(text: string, position: { x: number; y: number }): Text {
  const view = new Text({
    text,
    style: { fontFamily: SERIF_FONT, fontSize: 11, fill: PALETTE.silver },
  });
  view.anchor.set(0.5, 0);
  view.position.set(position.x, position.y);
  return view;
}

function buildTowerGrid(settings: GallerySettings, towers: TowerView[]): Container {
  const grid = new Container();
  TOWER_STAGES.forEach((stage, column) => {
    grid.addChild(label(stage, { x: (column + 0.5) * CELL.width, y: 0 }));
  });
  RANKS.forEach((rank, row) => {
    grid.addChild(label(`★${rank}`, { x: -16, y: HEADER + row * CELL.height + 60 }));
    TOWER_STAGES.forEach((stage, column) => {
      const look = { stage, rank, seed: settings.seed };
      const visual = TOWER_VISUALS[settings.tower] ?? towerVisual(DEFAULT_TOWER);
      const tower = createTowerView(visual, look, haloMotion(settings));
      tower.view.position.set((column + 0.5) * CELL.width, HEADER + row * CELL.height + 128);
      grid.addChild(tower.view);
      towers.push(tower);
    });
  });
  return grid;
}

function buildCreatureRow(settings: GallerySettings): Container {
  const row = new Container();
  Object.values(CREATURE_VISUALS).forEach((visual, index) => {
    const { view: creature } = createCreatureView(visual, { seed: settings.seed, scale: 1 });
    if (settings.animate) creature.play();
    creature.position.set((index + 0.5) * ENEMY_SPACING, 64);
    row.addChild(creature, label(visual.id, { x: (index + 0.5) * ENEMY_SPACING, y: 76 }));
  });
  const avatar = createAvatarView(astromancer);
  const x = (Object.keys(CREATURE_VISUALS).length + 0.5) * ENEMY_SPACING;
  avatar.view.position.set(x, 64);
  avatar.update(0, { x: 0, y: 0 });
  row.addChild(avatar.view, label(astromancer.id, { x, y: 76 }));
  return row;
}

export const mountAtelier: MountView = (app, settings): GalleryView => {
  const content = new Container();
  const towers: TowerView[] = [];
  const grid = buildTowerGrid(settings, towers);
  const enemies = buildCreatureRow(settings);
  enemies.position.set(0, grid.height + 24);
  content.addChild(grid, enemies);
  content.scale.set(settings.zoom);
  content.position.set(MARGIN, MARGIN);
  const size = {
    width: Math.max(window.innerWidth, content.width + MARGIN * 2),
    height: Math.max(window.innerHeight, content.height + MARGIN * 2),
  };
  const background = new Graphics();
  if (settings.background) drawAtlas(background, { ...size, step: 32 });
  else background.rect(0, 0, size.width, size.height).fill(PALETTE.night);
  app.renderer.resize(size.width, size.height);
  app.stage.addChild(background, content);
  let sinceShot = 0;
  const tick = (ticker: Ticker): void => {
    // Towers do not fight here: they "fire" on a beat to preview the firing flash and halo.
    sinceShot += ticker.deltaMS;
    const fire = sinceShot >= PREVIEW_SHOT_MS;
    if (fire) sinceShot = 0;
    for (const tower of towers) {
      if (fire) tower.fire();
      tower.update(ticker.lastTime);
    }
  };
  if (settings.animate) app.ticker.add(tick);
  return {
    destroy() {
      app.ticker.remove(tick);
      background.destroy();
      content.destroy({ children: true });
    },
  };
};
