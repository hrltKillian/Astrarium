import { AnimatedSprite } from 'pixi.js';
import { anchorToFrame } from './art/bake';
import { INK_FRAME_COUNT, type CreatureVisual } from './art/inkCreature';
import { bakeCached } from './art/textureCache';

/**
 * A Hollow creature on screen. Creatures are drawn facing left and mirrored to walk right;
 * moving up or down keeps the last horizontal facing (GDD §4.8).
 */
export interface CreatureView {
  view: AnimatedSprite;
  /** Where projectiles hit, above the ground point, already scaled. */
  hitHeight: number;
  face(directionX: number): void;
  /** A creature that cannot move stops boiling (frozen). */
  hold(still: boolean): void;
}

const ANIMATION_SPEED = 0.12;

export function createCreatureView(
  visual: CreatureVisual,
  look: { seed: number; scale: number },
): CreatureView {
  const textures = Array.from({ length: INK_FRAME_COUNT }, (_, frame) =>
    bakeCached(visual, { seed: look.seed, phase: frame / INK_FRAME_COUNT }),
  );
  const view = new AnimatedSprite({ textures, animationSpeed: ANIMATION_SPEED });
  anchorToFrame(view, visual);
  view.scale.set(look.scale);
  return {
    view,
    hitHeight: visual.hitHeight * look.scale,
    face(directionX) {
      if (directionX !== 0) view.scale.x = (directionX > 0 ? -1 : 1) * look.scale;
    },
    hold(still) {
      view.animationSpeed = still ? 0 : ANIMATION_SPEED;
    },
  };
}
