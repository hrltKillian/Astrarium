import { Container, Sprite } from 'pixi.js';
import { SCHOOL_COLORS } from '@/core/tokens';
import { anchorToFrame } from '@/render/art/bake';
import { flameFrame } from '@/render/art/recipes/fx';
import { bakeCached } from '@/render/art/textureCache';
import { TILE_SIZE } from '@/render/layout';
import { createGlow, type TowerView } from '@/render/towerView';
import { segmentLength, type Point } from '@/render/polyline';
import type { GallerySettings } from './settings';
import { hitPoint, type Walker } from './walkers';

/**
 * Mock combat for the preview. Range and targeting use the tile centre (predictable placement);
 * embers visually leave from the tower's light (its muzzle).
 */
export const RANGE = 2.5 * TILE_SIZE;
const FIRE_INTERVAL_MS = 900;
const PROJECTILE_SPEED = (9 * TILE_SIZE) / 1000;
const IMPACT_MS = 220;
const FIRE = SCHOOL_COLORS.pyre;

export interface Shooter {
  tower: TowerView;
  tile: Point;
  cooldownMs: number;
}

interface Projectile {
  view: Container;
  target: Walker;
}

interface Impact {
  view: Sprite;
  ageMs: number;
}

interface SkirmishContext {
  walkers: readonly Walker[];
  settings: GallerySettings;
}

function findTarget(shooter: Shooter, walkers: readonly Walker[]): Walker | undefined {
  let best: Walker | undefined;
  let bestDistance = RANGE;
  for (const walker of walkers) {
    const distance = segmentLength(shooter.tile, walker.sprite.position);
    if (distance <= bestDistance) {
      best = walker;
      bestDistance = distance;
    }
  }
  return best;
}

function muzzleOf(shooter: Shooter, settings: GallerySettings): Point {
  const { view, muzzle } = shooter.tower;
  return { x: view.x + muzzle.x * settings.towerScale, y: view.y + muzzle.y * settings.towerScale };
}

function createEmber(at: Point): Container {
  const ember = new Container();
  const flame = new Sprite(bakeCached(flameFrame, { phase: 0, color: FIRE }));
  anchorToFrame(flame, flameFrame);
  flame.scale.set(0.35);
  ember.addChild(createGlow(9, FIRE), flame);
  ember.position.set(at.x, at.y);
  return ember;
}

/** Homes towards the target; the flame's tail trails behind. Returns true on arrival. */
function moveProjectile(projectile: Projectile, step: number, settings: GallerySettings): boolean {
  const target = hitPoint(projectile.target, settings);
  const { view } = projectile;
  const dx = target.x - view.x;
  const dy = target.y - view.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= step) return true;
  view.position.set(view.x + (dx / distance) * step, view.y + (dy / distance) * step);
  view.rotation = Math.atan2(-dy, -dx) + Math.PI / 2;
  return false;
}

export function createSkirmish(
  layer: Container,
  shooters: readonly Shooter[],
  context: SkirmishContext,
) {
  const { walkers, settings } = context;
  let projectiles: Projectile[] = [];
  let impacts: Impact[] = [];

  const fire = (deltaMs: number): void => {
    for (const shooter of shooters) {
      shooter.cooldownMs -= deltaMs;
      const target = shooter.cooldownMs <= 0 ? findTarget(shooter, walkers) : undefined;
      if (!target) continue;
      shooter.cooldownMs = FIRE_INTERVAL_MS;
      shooter.tower.fire();
      const view = createEmber(muzzleOf(shooter, settings));
      layer.addChild(view);
      projectiles.push({ view, target });
    }
  };

  const fly = (deltaMs: number): void => {
    const landed = projectiles.filter((p) =>
      moveProjectile(p, PROJECTILE_SPEED * deltaMs, settings),
    );
    for (const projectile of landed) {
      const flash = createGlow(16, FIRE);
      flash.position.copyFrom(hitPoint(projectile.target, settings));
      layer.addChild(flash);
      impacts.push({ view: flash, ageMs: 0 });
      projectile.view.destroy({ children: true });
    }
    projectiles = projectiles.filter((p) => !landed.includes(p));
  };

  const fade = (deltaMs: number): void => {
    for (const impact of impacts) {
      impact.ageMs += deltaMs;
      const progress = impact.ageMs / IMPACT_MS;
      impact.view.alpha = 1 - progress;
      impact.view.scale.set(0.4 + progress);
    }
    for (const impact of impacts.filter((i) => i.ageMs >= IMPACT_MS)) impact.view.destroy();
    impacts = impacts.filter((i) => i.ageMs < IMPACT_MS);
  };

  return (deltaMs: number): void => {
    fire(deltaMs);
    fly(deltaMs);
    fade(deltaMs);
  };
}
