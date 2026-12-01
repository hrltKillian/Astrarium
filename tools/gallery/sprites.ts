import { AnimatedSprite, Sprite, type Texture } from 'pixi.js';
import { anchorToFrame, bakeTexture } from '@/render/art/bake';
import { INK_FRAME_COUNT } from '@/render/art/inkCreature';
import { prowler } from '@/render/art/recipes/enemies/prowler';
import { penitentLantern } from '@/render/art/recipes/towers/penitentLantern';
import type { TowerLook } from '@/render/art/towerFrame';

export function towerSprite(look: TowerLook): Sprite {
  const sprite = new Sprite(bakeTexture(penitentLantern, look));
  anchorToFrame(sprite, penitentLantern);
  return sprite;
}

function prowlerFrames(seed: number): Texture[] {
  return Array.from({ length: INK_FRAME_COUNT }, (_, frame) =>
    bakeTexture(prowler, { seed, phase: frame / INK_FRAME_COUNT }),
  );
}

export function prowlerSprite(seed: number, animate: boolean): AnimatedSprite {
  const creature = new AnimatedSprite({ textures: prowlerFrames(seed), animationSpeed: 0.12 });
  anchorToFrame(creature, prowler);
  if (animate) creature.play();
  return creature;
}

export const PROWLER_ID = prowler.id;
