import { Sprite, type Container } from 'pixi.js';
import { inkStain } from '@/render/art/recipes/fx';
import { bakeCached } from '@/render/art/textureCache';
import type { GallerySettings } from './settings';
import type { Walker } from './walkers';

/**
 * The Hollow leave ink behind them. Each stamp is faint, so the trail is cumulative: a lone
 * creature only dims the atlas, a pack carves a deep black scar. The map heals as stamps fade.
 */
const STAMP_EVERY_MS = 120;
const HEAL_MS = 4000;
const STAMP_ALPHA = 0.18;

export function createInkTrail(
  layer: Container,
  walkers: readonly Walker[],
  settings: GallerySettings,
) {
  let stamps: Sprite[] = [];
  let sinceStamp = 0;
  return (deltaMs: number): void => {
    sinceStamp += deltaMs;
    if (sinceStamp >= STAMP_EVERY_MS) {
      sinceStamp = 0;
      for (const walker of walkers) {
        const stamp = new Sprite(bakeCached(inkStain, null));
        stamp.anchor.set(0.5);
        stamp.position.set(walker.creature.view.x, walker.creature.view.y - 4);
        stamp.scale.set(settings.enemyScale);
        stamp.alpha = STAMP_ALPHA;
        layer.addChild(stamp);
        stamps.push(stamp);
      }
    }
    for (const stamp of stamps) stamp.alpha -= (deltaMs / HEAL_MS) * STAMP_ALPHA;
    const healed = stamps.filter((stamp) => stamp.alpha <= 0);
    for (const stamp of healed) stamp.destroy();
    stamps = stamps.filter((stamp) => stamp.alpha > 0);
  };
}
