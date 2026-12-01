import { Container, Sprite } from 'pixi.js';
import { distance, type Point } from '@/core/vec2';
import { anchorToFrame } from '@/render/art/bake';
import { flameFrame } from '@/render/art/recipes/fx';
import { bakeCached } from '@/render/art/textureCache';
import { createGlow } from '@/render/effects';
import type { GallerySettings } from './settings';
import { hitPoint, type Walker } from './walkers';

/**
 * Straight-line projectiles (GDD §4.9): they fly towards a point fixed at launch, hit the first
 * creature they touch, and vanish once they have travelled past the aimed point by their Persistence.
 */
export interface ProjectileSpec {
  /** Pixels per ms. */
  speed: number;
  aim: 'current' | 'lead';
  /** Extra pixels travelled beyond the aimed point (0: the projectile vanishes there). */
  persistence: number;
}

export interface Shot {
  from: Point;
  to: Point;
  spec: ProjectileSpec;
}

interface Flight {
  view: Container;
  direction: Point;
  speed: number;
  remaining: number;
}

interface Flash {
  view: Sprite;
  ageMs: number;
}

interface ProjectileContext {
  walkers: readonly Walker[];
  settings: GallerySettings;
  color: number;
}

const HIT_RADIUS = 14;
const FLASH_MS = 220;
const HIT_FLASH = 16;
const FIZZLE_FLASH = 7;

function createEmber(at: Point, direction: Point, color: number): Container {
  const ember = new Container();
  const flame = new Sprite(bakeCached(flameFrame, { phase: 0, color }));
  anchorToFrame(flame, flameFrame);
  flame.scale.set(0.35);
  ember.addChild(createGlow(9, color), flame);
  ember.position.set(at.x, at.y);
  // The flame's tip trails behind the direction of travel.
  ember.rotation = Math.atan2(-direction.y, -direction.x) + Math.PI / 2;
  return ember;
}

/** Short-lived flashes of light where projectiles hit or burn out. */
function createFlashes(layer: Container, color: number) {
  let flashes: Flash[] = [];
  return {
    spawn(at: Point, radius: number): void {
      const view = createGlow(radius, color);
      view.position.set(at.x, at.y);
      layer.addChild(view);
      flashes.push({ view, ageMs: 0 });
    },
    update(deltaMs: number): void {
      for (const item of flashes) {
        item.ageMs += deltaMs;
        const progress = item.ageMs / FLASH_MS;
        item.view.alpha = 1 - progress;
        item.view.scale.set(0.4 + progress);
      }
      for (const item of flashes.filter((f) => f.ageMs >= FLASH_MS)) item.view.destroy();
      flashes = flashes.filter((f) => f.ageMs < FLASH_MS);
    },
  };
}

export function createProjectiles(layer: Container, context: ProjectileContext) {
  const flashes = createFlashes(layer, context.color);
  let flights: Flight[] = [];

  const touched = (flight: Flight): Walker | undefined =>
    context.walkers.find(
      (walker) =>
        distance(flight.view.position, hitPoint(walker)) <=
        HIT_RADIUS * context.settings.enemyScale,
    );

  /** Moves one flight; returns true when it has ended (hit or spent). */
  const advance = (flight: Flight, deltaMs: number): boolean => {
    const step = Math.min(flight.remaining, flight.speed * deltaMs);
    const { view, direction } = flight;
    view.position.set(view.x + direction.x * step, view.y + direction.y * step);
    flight.remaining -= step;
    if (touched(flight)) flashes.spawn(view.position, HIT_FLASH);
    else if (flight.remaining > 0) return false;
    else flashes.spawn(view.position, FIZZLE_FLASH);
    view.destroy({ children: true });
    return true;
  };

  return {
    launch(shot: Shot): void {
      const length = distance(shot.from, shot.to);
      if (length === 0) return;
      const direction = {
        x: (shot.to.x - shot.from.x) / length,
        y: (shot.to.y - shot.from.y) / length,
      };
      const view = createEmber(shot.from, direction, context.color);
      layer.addChild(view);
      flights.push({
        view,
        direction,
        speed: shot.spec.speed,
        remaining: length + shot.spec.persistence,
      });
    },
    update(deltaMs: number): void {
      flights = flights.filter((flight) => !advance(flight, deltaMs));
      flashes.update(deltaMs);
    },
  };
}
