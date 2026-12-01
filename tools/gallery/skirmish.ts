import type { Container } from 'pixi.js';
import { interceptPoint } from '@/core/intercept';
import { distance, type Point } from '@/core/vec2';
import { TILE_SIZE } from '@/render/layout';
import type { TowerView } from '@/render/towerView';
import { createProjectiles, type ProjectileSpec } from './projectiles';
import type { GallerySettings } from './settings';
import { hitPoint, type Walker } from './walkers';

/**
 * Mock combat for the preview. Range and targeting use the tile centre (predictable placement);
 * embers visually leave from the tower's light (its muzzle) and fly in a straight line.
 */
export const RANGE = 2.5 * TILE_SIZE;
const FIRE_INTERVAL_MS = 900;

/** The Penitent Lantern's ember (GDD §4.9): straight line, lead aim, vanishes at the aimed point. */
const EMBER: ProjectileSpec = { speed: (9 * TILE_SIZE) / 1000, aim: 'lead', persistence: 0 };

export interface Shooter {
  tower: TowerView;
  tile: Point;
  cooldownMs: number;
}

interface SkirmishContext {
  walkers: readonly Walker[];
  settings: GallerySettings;
  /** Colour of the shooters' school. */
  color: number;
}

function findTarget(shooter: Shooter, walkers: readonly Walker[]): Walker | undefined {
  let best: Walker | undefined;
  let bestDistance = RANGE;
  for (const walker of walkers) {
    const gap = distance(shooter.tile, walker.creature.view.position);
    if (gap <= bestDistance) {
      best = walker;
      bestDistance = gap;
    }
  }
  return best;
}

function muzzleOf(shooter: Shooter, settings: GallerySettings): Point {
  const { view, muzzle } = shooter.tower;
  return { x: view.x + muzzle.x * settings.towerScale, y: view.y + muzzle.y * settings.towerScale };
}

function aimAt(from: Point, target: Walker, spec: ProjectileSpec): Point {
  const at = hitPoint(target);
  if (spec.aim === 'current') return at;
  return interceptPoint({
    shooter: from,
    target: at,
    velocity: target.velocity,
    speed: spec.speed,
  });
}

export function createSkirmish(
  layer: Container,
  shooters: readonly Shooter[],
  context: SkirmishContext,
) {
  const projectiles = createProjectiles(layer, context);
  return (deltaMs: number): void => {
    for (const shooter of shooters) {
      shooter.cooldownMs -= deltaMs;
      const target = shooter.cooldownMs <= 0 ? findTarget(shooter, context.walkers) : undefined;
      if (!target) continue;
      shooter.cooldownMs = FIRE_INTERVAL_MS;
      shooter.tower.fire();
      const from = muzzleOf(shooter, context.settings);
      projectiles.launch({ from, to: aimAt(from, target, EMBER), spec: EMBER });
    }
    projectiles.update(deltaMs);
  };
}
