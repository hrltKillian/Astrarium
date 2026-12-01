import { Sprite, type Texture } from 'pixi.js';
import { FLAME_FRAME_COUNT, flameFrame, GLOW_SIZE, glowDisc } from './art/recipes/fx';
import { bakeCached } from './art/textureCache';

/** Runtime effect sprites shared by towers, projectiles and impacts (GDD §14.10). */
export function flameTextures(color: number): Texture[] {
  return Array.from({ length: FLAME_FRAME_COUNT }, (_, frame) =>
    bakeCached(flameFrame, { phase: frame / FLAME_FRAME_COUNT, color }),
  );
}

/** Additive disc of light of the given radius, tinted with a school colour. */
export function createGlow(radius: number, color: number): Sprite {
  const glow = new Sprite(bakeCached(glowDisc, null));
  glow.anchor.set(0.5);
  glow.blendMode = 'add';
  glow.tint = color;
  glow.scale.set((radius * 2) / GLOW_SIZE);
  return glow;
}
