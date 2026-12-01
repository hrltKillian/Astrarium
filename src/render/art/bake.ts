import { CanvasSource, Sprite, Texture } from 'pixi.js';
import type { VisualRecipe } from './visual';

/** Visuals are painted at twice their logical size so they stay crisp when scaled up or on dense screens. */
const BAKE_RESOLUTION = 2;

/** Paints a recipe once and uploads it as a texture. */
export function bakeTexture<P>(recipe: VisualRecipe<P>, params: P): Texture {
  const { width, height } = recipe.frame;
  const canvas = new OffscreenCanvas(
    Math.ceil(width * BAKE_RESOLUTION),
    Math.ceil(height * BAKE_RESOLUTION),
  );
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  ctx.scale(BAKE_RESOLUTION, BAKE_RESOLUTION);
  recipe.draw(ctx, params);
  const source = new CanvasSource({
    resource: canvas,
    resolution: BAKE_RESOLUTION,
    autoGenerateMipmaps: true,
  });
  return new Texture({ source });
}

/** Sets a sprite's anchor to the recipe's ground contact point. */
export function anchorToFrame<P>(sprite: Sprite, recipe: VisualRecipe<P>): void {
  const { width, height, anchorX, anchorY } = recipe.frame;
  sprite.anchor.set(anchorX / width, anchorY / height);
}
