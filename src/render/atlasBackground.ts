import type { Graphics } from 'pixi.js';
import { createRng, nextFloat } from '@/core/rng';
import { PALETTE } from '@/core/tokens';

export interface AtlasSpec {
  width: number;
  height: number;
  /** Spacing of the engraved coordinate grid. */
  step: number;
}

const STARS_PER_MEGAPIXEL = 300;

/** Engraved celestial grid on night vellum: the ground every sanctuary is drawn on (GDD §11). */
export function drawAtlas(graphics: Graphics, spec: AtlasSpec): void {
  const { width, height, step } = spec;
  graphics.rect(0, 0, width, height).fill(PALETTE.night);
  for (let x = 0; x <= width; x += step) graphics.moveTo(x, 0).lineTo(x, height);
  for (let y = 0; y <= height; y += step) graphics.moveTo(0, y).lineTo(width, y);
  graphics.stroke({ width: 1, color: PALETTE.gold, alpha: 0.14 });
  const rng = createRng(7);
  const stars = Math.round((width * height * STARS_PER_MEGAPIXEL) / 1_000_000);
  for (let i = 0; i < stars; i++) {
    const star = { x: nextFloat(rng) * width, y: nextFloat(rng) * height };
    graphics
      .circle(star.x, star.y, 0.6 + nextFloat(rng))
      .fill({ color: PALETTE.starlight, alpha: 0.5 });
  }
}
