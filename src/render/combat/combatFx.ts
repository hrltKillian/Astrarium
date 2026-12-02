import { Graphics, type Container } from 'pixi.js';
import type { Point } from '@/core/vec2';
import { createGlow } from '../effects';

/** Short-lived combat effects: flashes, chain lightning and pulse rings (GDD §11: juice). */
/** Every effect fades out over its life; some also grow between two scales. */
interface Effect {
  view: Container;
  ageMs: number;
  lifeMs: number;
  scale?: readonly [from: number, to: number];
  /** Opacity at birth (1 by default). */
  peak?: number;
}

const FLASH_MS = 220;
/** With fewer flashes (GDD §11: accessibility), they stay dim and small. */
const SOFT_FLASH = { alpha: 0.35, radius: 60 } as const;
const CHAIN_MS = 180;
const PULSE_MS = 400;
/** Sideways jitter of a chain bolt between two links, in pixels. */
const BOLT_JITTER = 6;

function bolt(points: readonly Point[], color: number): Graphics {
  const graphics = new Graphics();
  points.forEach((point, index) => {
    const jitter =
      index === 0 || index === points.length - 1 ? 0 : (Math.random() - 0.5) * BOLT_JITTER;
    if (index === 0) graphics.moveTo(point.x, point.y);
    else graphics.lineTo(point.x + jitter, point.y + jitter);
  });
  return graphics.stroke({ width: 2, color, alpha: 0.9 });
}

/** A breath of the cone archetype: `direction` is a unit vector, `angle` in degrees. */
export interface Breath {
  at: Point;
  direction: Point;
  radius: number;
  angle: number;
}

function sector(breath: Breath, color: number): Graphics {
  const heading = Math.atan2(breath.direction.y, breath.direction.x);
  const half = (breath.angle * Math.PI) / 360;
  return new Graphics()
    .moveTo(0, 0)
    .arc(0, 0, breath.radius, heading - half, heading + half)
    .closePath()
    .fill({ color, alpha: 0.35 });
}

export interface CombatFx {
  flash(at: Point, radius: number, color: number): void;
  chain(points: readonly Point[], color: number): void;
  pulse(at: Point, radius: number, color: number): void;
  cone(breath: Breath, color: number): void;
  update(deltaMs: number): void;
}

export function createCombatFx(layer: Container, softFlashes = false): CombatFx {
  let effects: Effect[] = [];
  const add = (effect: Omit<Effect, 'ageMs'>): void => {
    layer.addChild(effect.view);
    effects.push({ ...effect, ageMs: 0 });
  };
  return {
    flash(at, radius, color) {
      const view = createGlow(softFlashes ? Math.min(radius, SOFT_FLASH.radius) : radius, color);
      view.position.set(at.x, at.y);
      const peak = softFlashes ? SOFT_FLASH.alpha : 1;
      add({ view, lifeMs: FLASH_MS, scale: [0.4, 1.4], peak });
    },
    chain(points, color) {
      add({ view: bolt(points, color), lifeMs: CHAIN_MS });
    },
    cone(breath, color) {
      const view = sector(breath, color);
      view.position.set(breath.at.x, breath.at.y);
      add({ view, lifeMs: PULSE_MS, scale: [0.6, 1] });
    },
    pulse(at, radius, color) {
      const view = new Graphics().circle(0, 0, radius).stroke({ width: 2, color });
      view.position.set(at.x, at.y);
      add({ view, lifeMs: PULSE_MS, scale: [0.3, 1] });
    },
    update(deltaMs) {
      for (const effect of effects) {
        effect.ageMs += deltaMs;
        const progress = Math.min(1, effect.ageMs / effect.lifeMs);
        effect.view.alpha = (effect.peak ?? 1) * (1 - progress);
        if (effect.scale)
          effect.view.scale.set(effect.scale[0] + (effect.scale[1] - effect.scale[0]) * progress);
      }
      for (const done of effects.filter((e) => e.ageMs >= e.lifeMs)) done.view.destroy();
      effects = effects.filter((effect) => effect.ageMs < effect.lifeMs);
    },
  };
}
