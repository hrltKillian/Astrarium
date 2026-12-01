import { Container, Graphics, Sprite } from 'pixi.js';
import { PALETTE } from '@/core/tokens';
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

/** A bolt of starlight: a small four-pointed star in its glow. */
function starBolt(color: number): Container {
  const view = new Container();
  const star = new Graphics().star(0, 0, 4, 5, 1.6).fill({ color: PALETTE.starlight });
  view.addChild(createGlow(8, color), star);
  return view;
}

/** A lance of ice: a long thin shard, its point ahead (drawn pointing up, like the flames). */
function lance(color: number): Container {
  const view = new Container();
  const shard = new Graphics()
    .poly([0, -11, 2.2, 0, 0, 7, -2.2, 0])
    .fill({ color: PALETTE.starlight })
    .stroke({ width: 0.8, color });
  shard.rotation = Math.PI;
  view.addChild(createGlow(7, color), shard);
  return view;
}

/** A lobbed orb of embers or incense: a round glow with a bright heart. */
function orb(color: number): Container {
  const view = new Container();
  view.addChild(createGlow(12, color), new Graphics().circle(0, 0, 3.5).fill({ color }));
  return view;
}

const PROJECTILE_VISUALS: Readonly<Record<string, (color: number) => Container>> = {
  'projectile/ember': ember,
  'projectile/starBolt': starBolt,
  'projectile/lance': lance,
  'projectile/orb': orb,
};

export function hasProjectileVisual(visual: string): boolean {
  return visual in PROJECTILE_VISUALS;
}

export function createProjectileView(visual: string, color: number): Container {
  const make = PROJECTILE_VISUALS[visual];
  if (!make) throw new Error(`No projectile visual "${visual}"`);
  return make(color);
}

/** Flames are drawn pointing up; their tip trails behind the direction of travel. */
export function orientAlong(view: Container, direction: Point): void {
  view.rotation = Math.atan2(-direction.y, -direction.x) + Math.PI / 2;
}
