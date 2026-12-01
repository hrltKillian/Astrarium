import { AnimatedSprite } from 'pixi.js';
import { anchorToFrame } from '@/render/art/bake';
import { INK_FRAME_COUNT } from '@/render/art/inkCreature';
import { prowler } from '@/render/art/recipes/enemies/prowler';
import { bakeCached } from '@/render/art/textureCache';

export function prowlerSprite(seed: number, animate: boolean): AnimatedSprite {
  const textures = Array.from({ length: INK_FRAME_COUNT }, (_, frame) =>
    bakeCached(prowler, { seed, phase: frame / INK_FRAME_COUNT }),
  );
  const creature = new AnimatedSprite({ textures, animationSpeed: 0.12 });
  anchorToFrame(creature, prowler);
  if (animate) creature.play();
  return creature;
}

export const PROWLER_ID = prowler.id;
