import { Container, Rectangle } from 'pixi.js';
import { AdvancedBloomFilter } from 'pixi-filters';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../layout';

/**
 * The light of the combat (GDD §11, §14.10): beams, sparks, flashes and rings, gathered in one
 * layer, the only one that blooms. The bloom works at half resolution over a fixed area, so its
 * cost does not depend on what shines (GDD §17: GPU budget). It stays soft: only the brightest
 * cores halo, like starlight, never a neon glare (GDD §11). Tower flames and halos carry their
 * own baked glow and stay out of it.
 */
const BLOOM = {
  threshold: 0.55,
  bloomScale: 0.55,
  brightness: 1,
  blur: 5,
  quality: 4,
  resolution: 0.5,
} as const;

/** The options trade the bloom's finesse for speed, or turn it off (GDD §13, §17). */
export type BloomQuality = 'off' | 'low' | 'high';

const LOW_BLOOM = { ...BLOOM, quality: 2, resolution: 0.25 } as const;

export function createLightLayer(quality: BloomQuality, ...children: Container[]): Container {
  const layer = new Container();
  layer.addChild(...children);
  if (quality === 'off') return layer;
  layer.filters = [new AdvancedBloomFilter(quality === 'high' ? BLOOM : LOW_BLOOM)];
  layer.filterArea = new Rectangle(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  return layer;
}
