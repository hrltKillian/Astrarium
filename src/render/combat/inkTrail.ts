import { Sprite, type Container } from 'pixi.js';
import type { Point } from '@/core/vec2';
import { inkStain } from '../art/recipes/fx';
import { bakeCached } from '../art/textureCache';

/**
 * The Hollow leave ink behind them (GDD §11). Each stamp is faint, so the trail is cumulative:
 * a lone creature only dims the atlas, a pack carves a deep black scar. The map heals as stamps fade.
 */
const STAMP_EVERY_MS = 120;
const HEAL_MS = 4000;
const STAMP_ALPHA = 0.18;
/** Stamps sit slightly above the creature's feet, under its body. */
const STAMP_LIFT = 4;

export interface InkTrail {
  /** `deltaMs` is game time (0 while paused); `feet` are the creatures' ground points on screen. */
  update(deltaMs: number, feet: readonly Point[]): void;
}

export function createInkTrail(layer: Container): InkTrail {
  let stamps: Sprite[] = [];
  let sinceStamp = 0;
  return {
    update(deltaMs, feet) {
      sinceStamp += deltaMs;
      if (sinceStamp >= STAMP_EVERY_MS) {
        sinceStamp = 0;
        for (const foot of feet) {
          const stamp = new Sprite(bakeCached(inkStain, null));
          stamp.anchor.set(0.5);
          stamp.position.set(foot.x, foot.y - STAMP_LIFT);
          stamp.alpha = STAMP_ALPHA;
          layer.addChild(stamp);
          stamps.push(stamp);
        }
      }
      for (const stamp of stamps) stamp.alpha -= (deltaMs / HEAL_MS) * STAMP_ALPHA;
      for (const stamp of stamps.filter((s) => s.alpha <= 0)) stamp.destroy();
      stamps = stamps.filter((stamp) => stamp.alpha > 0);
    },
  };
}
