import { AnimatedSprite, Container, Sprite } from 'pixi.js';
import { SCHOOL_COLORS } from '@/core/tokens';
import { anchorToFrame } from './art/bake';
import type { Point } from '@/core/vec2';
import { FLAME_FRAME_COUNT, FLAME_HEIGHT, flameFrame } from './art/recipes/fx';
import { bakeCached } from './art/textureCache';
import type { TowerLight, TowerLook, TowerVisual } from './art/towerFrame';
import { createEmbers } from './embers';
import { createGlow, flameTextures } from './effects';
import { flicker } from './flicker';
import { createTowerHalo, DEFAULT_HALO_MOTION, type HaloMotion } from './towerHalo';

/**
 * A tower on screen: its baked body plus animated lights (crackling flames, flickering glow,
 * firing flash, embers rising from the flames). A hanging part, such as a lantern, is baked
 * apart and sways from its pivot, its lights with it (GDD §11). Range and targeting are
 * computed from the tile centre; the muzzle is only visual.
 */
export interface TowerView {
  view: Container;
  /** Where projectiles leave from, relative to the tower's ground anchor, before scaling. */
  muzzle: Point;
  update(timeMs: number): void;
  fire(): void;
}

const FLASH_MS = 160;
const GLOW_ALPHA = 0.55;
const FLAME_SPEED = 0.22;
/** Radians either way, and radians per millisecond. */
const SWAY_ANGLE = 0.07;
const SWAY_SPEED = 0.0019;

interface LightContext {
  color: number;
  /** Ground anchor in recipe coordinates: light positions are made relative to it. */
  origin: Point;
}

interface LightRig {
  glow: Sprite;
  baseScale: number;
  phase: number;
}

function relative(point: Point, origin: Point): Point {
  return { x: point.x - origin.x, y: point.y - origin.y };
}

function createFlame(
  flame: NonNullable<TowerLight['flame']>,
  context: LightContext,
): AnimatedSprite {
  const sprite = new AnimatedSprite({
    textures: flameTextures(context.color),
    animationSpeed: FLAME_SPEED,
  });
  anchorToFrame(sprite, flameFrame);
  const base = relative(flame.base, context.origin);
  sprite.position.set(base.x, base.y);
  sprite.scale.set(flame.height / FLAME_HEIGHT);
  sprite.rotation = (flame.lean ?? 0) * 0.06;
  sprite.gotoAndPlay(Math.floor(Math.abs(base.x * 7 + base.y * 3)) % FLAME_FRAME_COUNT);
  return sprite;
}

function addLight(view: Container, light: TowerLight, context: LightContext): LightRig {
  if (light.flame) view.addChild(createFlame(light.flame, context));
  const glow = createGlow(light.glowRadius, context.color);
  const center = relative(light.center, context.origin);
  glow.position.set(center.x, center.y);
  glow.alpha = GLOW_ALPHA;
  view.addChild(glow);
  return { glow, baseScale: glow.scale.x, phase: center.x + center.y };
}

/** The hanging part of the look, swaying from its pivot; null when the look has none. */
function createSwing(visual: TowerVisual, look: TowerLook, origin: Point): Container | null {
  const swing = visual.swing(look);
  if (!swing) return null;
  const part = new Sprite(bakeCached(swing.recipe, look));
  anchorToFrame(part, visual);
  const pivot = relative(swing.pivot, origin);
  const holder = new Container();
  holder.pivot.set(pivot.x, pivot.y);
  holder.position.set(pivot.x, pivot.y);
  holder.addChild(part);
  return holder;
}

export function createTowerView(
  visual: TowerVisual,
  look: TowerLook,
  haloMotion: HaloMotion = DEFAULT_HALO_MOTION,
): TowerView {
  const view = new Container();
  const halo = createTowerHalo(look, visual.school, haloMotion);
  view.addChild(halo.view);
  const body = new Sprite(bakeCached(visual, look));
  anchorToFrame(body, visual);
  view.addChild(body);
  const context = {
    color: SCHOOL_COLORS[visual.school],
    origin: { x: visual.frame.anchorX, y: visual.frame.anchorY },
  };
  const swing = createSwing(visual, look, context.origin);
  if (swing) view.addChild(swing);
  const lights = visual.lights(look);
  const rigs = lights.map((light) =>
    addLight(light.swings && swing ? swing : view, light, context),
  );
  const embers = createEmbers(lights, context);
  if (embers) view.addChild(embers.view);
  const first = lights[0];
  let now = 0;
  let flashUntil = -Infinity;
  return {
    view,
    muzzle: first ? relative(first.center, context.origin) : { x: 0, y: -visual.frame.anchorY / 2 },
    update(timeMs) {
      now = timeMs;
      halo.update(timeMs);
      if (swing) swing.rotation = SWAY_ANGLE * Math.sin(timeMs * SWAY_SPEED + look.seed);
      embers?.update(timeMs);
      const flash = Math.max(0, (flashUntil - timeMs) / FLASH_MS);
      for (const rig of rigs) {
        const intensity = flicker(timeMs, rig.phase + look.seed);
        rig.glow.alpha = Math.min(1, GLOW_ALPHA * intensity + flash * 0.45);
        rig.glow.scale.set(rig.baseScale * (intensity + flash * 0.7));
      }
    },
    fire() {
      flashUntil = now + FLASH_MS;
      halo.pulse();
    },
  };
}
