import type { Container, Sprite } from 'pixi.js';
import { SCHOOL_COLORS } from '@/core/tokens';
import type { StatusInstance } from '@/sim/statuses';
import { createGlow } from '../effects';

/**
 * Statuses seen on an enemy (GDD §4.5): one glow per status in its school's colour, brighter
 * as its stacks pile up. Ink stays black, so the light is laid over the body.
 */
const AURA_RADIUS = 22;

export interface StatusAuras {
  update(statuses: readonly StatusInstance[]): void;
}

/** Elites carry a steady glow per affix, in the affix's tint (GDD §4.8). */
export function addAffixGlows(parent: Container, height: number, tints: readonly number[]): void {
  for (const tint of tints) {
    const glow = createGlow(AURA_RADIUS * 1.3, tint);
    glow.y = -height;
    glow.alpha = 0.45;
    parent.addChildAt(glow, 0);
  }
}

export function createStatusAuras(parent: Container, height: number): StatusAuras {
  const glows = new Map<string, Sprite>();
  return {
    update(statuses) {
      for (const [id, glow] of glows) {
        if (statuses.some((status) => status.def.id === id)) continue;
        glow.destroy();
        glows.delete(id);
      }
      for (const status of statuses) {
        let glow = glows.get(status.def.id);
        if (!glow) {
          glow = createGlow(AURA_RADIUS, SCHOOL_COLORS[status.def.school]);
          glow.y = -height;
          parent.addChild(glow);
          glows.set(status.def.id, glow);
        }
        glow.alpha = 0.25 + (0.5 * status.stacks) / status.def.maxStacks;
      }
    },
  };
}
