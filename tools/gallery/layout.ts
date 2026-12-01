import { AnimatedSprite, Container, Sprite, Text, type Texture } from 'pixi.js';
import { PALETTE } from '@/core/tokens';
import { anchorToFrame, bakeTexture } from '@/render/art/bake';
import { INK_FRAME_COUNT, type InkLook } from '@/render/art/inkCreature';
import { prowler } from '@/render/art/recipes/enemies/prowler';
import { penitentLantern } from '@/render/art/recipes/towers/penitentLantern';
import { RANKS, TOWER_STAGES } from '@/render/art/towerFrame';
import type { VisualRecipe } from '@/render/art/visual';

/** Dev-only gallery layout: every state of the spike tower, then animated Hollow creatures. */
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

function towerSprite(look: Parameters<typeof penitentLantern.draw>[1]): Sprite {
  const sprite = new Sprite(bakeTexture(penitentLantern, look));
  anchorToFrame(sprite, penitentLantern);
  return sprite;
}

export function buildTowerGrid(seed: number): Container {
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

function bakeFrames(recipe: VisualRecipe<InkLook>, seed: number): Texture[] {
  return Array.from({ length: INK_FRAME_COUNT }, (_, frame) =>
    bakeTexture(recipe, { seed, phase: frame / INK_FRAME_COUNT }),
  );
}

export function buildEnemyRow(seed: number, animate: boolean): Container {
  const row = new Container();
  for (let i = 0; i < 4; i++) {
    const creature = new AnimatedSprite({
      textures: bakeFrames(prowler, seed + i),
      animationSpeed: 0.12,
    });
    anchorToFrame(creature, prowler);
    creature.position.set((i + 0.5) * ENEMY_SPACING, 64);
    if (animate) creature.play();
    row.addChild(creature);
  }
  row.addChild(label(prowler.id, { x: 2 * ENEMY_SPACING, y: 76 }));
  return row;
}
