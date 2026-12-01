import type { Texture } from 'pixi.js';
import { bakeTexture } from './bake';
import type { VisualRecipe } from './visual';

const cache = new Map<string, Texture>();

/** Bakes each (recipe, params) pair once and shares the texture: many towers and creatures look alike. */
export function bakeCached<P>(recipe: VisualRecipe<P>, params: P): Texture {
  const key = `${recipe.id}:${JSON.stringify(params)}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const texture = bakeTexture(recipe, params);
  cache.set(key, texture);
  return texture;
}

export function clearTextureCache(): void {
  for (const texture of cache.values()) texture.destroy(true);
  cache.clear();
}
