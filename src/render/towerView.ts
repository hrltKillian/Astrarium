import { AnimatedSprite, Container, Sprite, type Texture } from 'pixi.js';
import { SCHOOL_COLORS } from '@/core/tokens';
import { anchorToFrame } from './art/bake';
import type { Point } from './art/geometry';
import { FLAME_FRAME_COUNT, FLAME_HEIGHT, flameFrame, GLOW_SIZE, glowDisc } from './art/recipes/fx';
import { bakeCached } from './art/textureCache';
import type { TowerLight, TowerLook, TowerVisual } from './art/towerFrame';
import { flicker } from './flicker';

/**
 * A tower on screen: its baked body plus animated lights (crackling flames, flickering glow,
 * firing flash). Range and targeting are computed from the tile centre; the muzzle is only visual.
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

export function flameTextures(color: number): Texture[] {
  return Array.from({ length: FLAME_FRAME_COUNT }, (_, frame) =>
    bakeCached(flameFrame, { phase: frame / FLAME_FRAME_COUNT, color }),
  );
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

export function createGlow(radius: number, color: number): Sprite {
  const glow = new Sprite(bakeCached(glowDisc, null));
  glow.anchor.set(0.5);
  glow.blendMode = 'add';
  glow.tint = color;
  glow.scale.set((radius * 2) / GLOW_SIZE);
  return glow;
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

export function createTowerView(visual: TowerVisual, look: TowerLook): TowerView {
  const view = new Container();
  const body = new Sprite(bakeCached(visual, look));
  anchorToFrame(body, visual);
  view.addChild(body);
  const context = {
    color: SCHOOL_COLORS[visual.school],
    origin: { x: visual.frame.anchorX, y: visual.frame.anchorY },
  };
  const lights = visual.lights(look);
  const rigs = lights.map((light) => addLight(view, light, context));
  const first = lights[0];
  let now = 0;
  let flashUntil = -Infinity;
  return {
    view,
    muzzle: first ? relative(first.center, context.origin) : { x: 0, y: -visual.frame.anchorY / 2 },
    update(timeMs) {
      now = timeMs;
      const flash = Math.max(0, (flashUntil - timeMs) / FLASH_MS);
      for (const rig of rigs) {
        const intensity = flicker(timeMs, rig.phase + look.seed);
        rig.glow.alpha = Math.min(1, GLOW_ALPHA * intensity + flash * 0.45);
        rig.glow.scale.set(rig.baseScale * (intensity + flash * 0.7));
      }
    },
    fire() {
      flashUntil = now + FLASH_MS;
    },
  };
}
