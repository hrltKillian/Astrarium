import { Sprite, type Container } from 'pixi.js';
import { inkStain } from '@/render/art/recipes/fx';
import { bakeCached } from '@/render/art/textureCache';
import type { GallerySettings } from './settings';
import type { Walker } from './walkers';

/** The Hollow leave erased patches of atlas behind them; the map heals as the patches fade. */
const STAMP_EVERY_MS = 150;
const HEAL_MS = 2500;
const STAMP_ALPHA = 0.35;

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
        stamp.position.set(walker.sprite.x, walker.sprite.y - 6);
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
