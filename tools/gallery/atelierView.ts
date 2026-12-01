import { Container, Graphics, Text } from 'pixi.js';
import { PALETTE } from '@/core/tokens';
import { RANKS, TOWER_STAGES } from '@/render/art/towerFrame';
import { drawAtlas } from '@/render/atlasBackground';
import type { GallerySettings, GalleryView, MountView } from './settings';
import { PROWLER_ID, prowlerSprite, towerSprite } from './sprites';

/** Atelier: every state of the spike tower, then animated creatures, zoomable. */
const MARGIN = 48;
const CELL = { width: 112, height: 150 };
const HEADER = 24;
const ENEMY_SPACING = 120;

function label(text: string, position: { x: number; y: number }): Text {
  const view = new Text({
    text,
    style: { fontFamily: 'Georgia', fontSize: 11, fill: PALETTE.silver },
  });
  view.anchor.set(0.5, 0);
  view.position.set(position.x, position.y);
  return view;
}

function buildTowerGrid(seed: number): Container {
  const grid = new Container();
  TOWER_STAGES.forEach((stage, column) => {
    grid.addChild(label(stage, { x: (column + 0.5) * CELL.width, y: 0 }));
  });
  RANKS.forEach((rank, row) => {
    grid.addChild(label(`★${rank}`, { x: -16, y: HEADER + row * CELL.height + 60 }));
    TOWER_STAGES.forEach((stage, column) => {
      const sprite = towerSprite({ stage, rank, seed });
      sprite.position.set((column + 0.5) * CELL.width, HEADER + row * CELL.height + 128);
      grid.addChild(sprite);
    });
  });
  return grid;
}

function buildEnemyRow(settings: GallerySettings): Container {
  const row = new Container();
  for (let i = 0; i < 4; i++) {
    const creature = prowlerSprite(settings.seed + i, settings.animate);
    creature.position.set((i + 0.5) * ENEMY_SPACING, 64);
    row.addChild(creature);
  }
  row.addChild(label(PROWLER_ID, { x: 2 * ENEMY_SPACING, y: 76 }));
  return row;
}

export const mountAtelier: MountView = (app, settings): GalleryView => {
  const content = new Container();
  const towers = buildTowerGrid(settings.seed);
  const enemies = buildEnemyRow(settings);
  enemies.position.set(0, towers.height + 24);
  content.addChild(towers, enemies);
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
  return {
    destroy() {
      background.destroy();
      content.destroy({ children: true, texture: true, textureSource: true });
    },
  };
};
