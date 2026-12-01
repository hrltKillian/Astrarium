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

/**
 * How grown its source is (GDD §4.9): each level makes the projectile bigger and its trail
 * longer; a rank-3 source rims it with stained glass in its jewel colours.
 */
export interface ProjectileLook {
  level: number;
  glass: readonly number[] | null;
}

export const PLAIN_PROJECTILE: ProjectileLook = { level: 1, glass: null };

const GROWTH = 0.18;
const TRAIL_LENGTH = 12;
const RIM_RADIUS = 6;

/** A tapering wake behind it (projectiles fly with their top behind them). */
function trail(color: number, level: number): Graphics {
  const length = TRAIL_LENGTH * (level - 1);
  return new Graphics().poly([-2.2, 0, 2.2, 0, 0, -length]).fill({ color, alpha: 0.35 });
}

/** Leaded arcs of jewel glass around it. */
function glassRim(colors: readonly number[]): Graphics {
  const rim = new Graphics();
  const arc = (Math.PI * 2) / colors.length;
  colors.forEach((color, index) => {
    rim.arc(0, 0, RIM_RADIUS, index * arc + 0.12, (index + 1) * arc - 0.12);
    rim.stroke({ width: 1.6, color });
  });
  return rim;
}

export function createProjectileView(
  visual: string,
  color: number,
  look: ProjectileLook = PLAIN_PROJECTILE,
): Container {
  const make = PROJECTILE_VISUALS[visual];
  if (!make) throw new Error(`No projectile visual "${visual}"`);
  const view = make(color);
  if (look.level >= 2) view.addChildAt(trail(color, look.level), 0);
  if (look.glass) view.addChild(glassRim(look.glass));
  view.scale.set(1 + GROWTH * (look.level - 1));
  return view;
}

/** Flames are drawn pointing up; their tip trails behind the direction of travel. */
export function orientAlong(view: Container, direction: Point): void {
  view.rotation = Math.atan2(-direction.y, -direction.x) + Math.PI / 2;
}
