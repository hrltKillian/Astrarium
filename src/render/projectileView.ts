import { Container, Sprite } from 'pixi.js';
import type { Point } from '@/core/vec2';
import { anchorToFrame } from './art/bake';
import { flameFrame } from './art/recipes/fx';
import { bakeCached } from './art/textureCache';
import { createGlow } from './effects';

/** Projectile visuals by id (GDD §4.9); each is a small container oriented along its flight. */
function ember(color: number): Container {
  const view = new Container();
  const flame = new Sprite(bakeCached(flameFrame, { phase: 0, color }));
  anchorToFrame(flame, flameFrame);
  flame.scale.set(0.35);
  view.addChild(createGlow(9, color), flame);
  return view;
}

const PROJECTILE_VISUALS: Readonly<Record<string, (color: number) => Container>> = {
  'projectile/ember': ember,
};

export function createProjectileView(visual: string, color: number): Container {
  const make = PROJECTILE_VISUALS[visual];
  if (!make) throw new Error(`No projectile visual "${visual}"`);
  return make(color);
}

/** Flames are drawn pointing up; their tip trails behind the direction of travel. */
export function orientAlong(view: Container, direction: Point): void {
  view.rotation = Math.atan2(-direction.y, -direction.x) + Math.PI / 2;
}
