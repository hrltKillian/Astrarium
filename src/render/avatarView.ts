import { Container, Graphics, Sprite } from 'pixi.js';
import { PALETTE } from '@/core/tokens';
import type { Point } from '@/core/vec2';
import { anchorToFrame } from './art/bake';
import type { AvatarVisual } from './art/recipes/avatars/astromancer';
import { bakeCached } from './art/textureCache';
import { createGlow } from './effects';
import { flicker } from './flicker';

/**
 * The avatar on screen: its baked figure and the flickering light of its staff, and a faint
 * golden ring on the ground where its aura reaches (GDD §4.7). Like the Hollow, it is drawn
 * facing left and mirrored to walk right; it bobs a little as it walks.
 */
export interface AvatarView {
  view: Container;
  update(timeMs: number, velocity: Point): void;
}

const GLOW_ALPHA = 0.6;
const BOB_HEIGHT = 2;
const BOB_SPEED = 0.012;

const AURA_ALPHA = 0.28;

/** `auraRadius` is in logical pixels; 0 draws no ring. */
export function createAvatarView(visual: AvatarVisual, auraRadius = 0): AvatarView {
  const view = new Container();
  if (auraRadius > 0) {
    const ring = new Graphics().circle(0, 0, auraRadius);
    view.addChild(ring.stroke({ width: 1.5, color: PALETTE.gold, alpha: AURA_ALPHA }));
  }
  const figure = new Container();
  const body = new Sprite(bakeCached(visual, null));
  anchorToFrame(body, visual);
  const glow = createGlow(14, PALETTE.starlight);
  glow.position.set(visual.light.x - visual.frame.anchorX, visual.light.y - visual.frame.anchorY);
  figure.addChild(body, glow);
  view.addChild(figure);
  return {
    view,
    update(timeMs, velocity) {
      glow.alpha = GLOW_ALPHA * flicker(timeMs, 1.7);
      if (velocity.x !== 0) figure.scale.x = velocity.x > 0 ? -1 : 1;
      const moving = velocity.x !== 0 || velocity.y !== 0;
      figure.y = moving ? -Math.abs(Math.sin(timeMs * BOB_SPEED)) * BOB_HEIGHT : 0;
    },
  };
}
