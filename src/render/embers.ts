import { Container, Graphics } from 'pixi.js';
import type { Point } from '@/core/vec2';
import type { TowerLight } from './art/towerFrame';

/**
 * Embers rising from a tower's flames (GDD §11): a few sparks per flame climb, drift and fade,
 * then start again, each at its own pace. Plain graphics, no particle system: they loop forever.
 */
export interface Embers {
  view: Container;
  update(timeMs: number): void;
}

const PER_FLAME = 3;
const RISE = 26;
const CYCLE_MS = 1700;
const DRIFT = 3;

interface Ember {
  spark: Graphics;
  base: Point;
  offset: number;
}

export function createEmbers(
  lights: readonly TowerLight[],
  context: { color: number; origin: Point },
): Embers | null {
  const flames = lights.flatMap((light) => (light.flame ? [light.flame] : []));
  if (flames.length === 0) return null;
  const view = new Container();
  const embers: Ember[] = flames.flatMap((flame, index) =>
    Array.from({ length: PER_FLAME }, (_, spark) => {
      const graphics = new Graphics().circle(0, 0, 0.9).fill({ color: context.color });
      view.addChild(graphics);
      const base = {
        x: flame.base.x - context.origin.x,
        y: flame.base.y - flame.height - context.origin.y,
      };
      return { spark: graphics, base, offset: (spark / PER_FLAME + index * 0.37) * CYCLE_MS };
    }),
  );
  return {
    view,
    update(timeMs) {
      for (const { spark, base, offset } of embers) {
        const life = ((timeMs + offset) % CYCLE_MS) / CYCLE_MS;
        spark.position.set(base.x + Math.sin(life * 6 + offset) * DRIFT, base.y - life * RISE);
        spark.alpha = (1 - life) * 0.9;
      }
    },
  };
}
