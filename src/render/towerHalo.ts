import { Container, Sprite } from 'pixi.js';
import type { SchoolId } from '@/core/tokens';
import { anchorToFrame } from './art/bake';
import { bakeCached } from './art/textureCache';
import { towerHalo, type TowerLook } from './art/towerFrame';

/**
 * The halo behind a tower (GDD §4.4). At rank 3 the school emblem lights up on every shot and,
 * at most once per `riseEveryMs`, rises gently above the tower and settles back, so it is seen
 * even where the tower hides it, without constant motion when many towers stand side by side.
 */
export interface HaloMotion {
  riseEveryMs: number;
  /** Rise height in logical pixels, before the tower's scale. */
  riseHeight: number;
}

export const DEFAULT_HALO_MOTION: HaloMotion = { riseEveryMs: 8000, riseHeight: 12 };

const FLASH_MS = 220;
const RISE_MS = 1600;
const FLASH_LIGHT = 0.6;
const RISE_LIGHT = 0.35;

export interface TowerHalo {
  view: Container;
  update(timeMs: number): void;
  /** Called when the tower fires. */
  pulse(): void;
}

/** 0 → 1 → 0 over the rise, 0 outside it. */
function riseCurve(elapsedMs: number): number {
  if (elapsedMs < 0 || elapsedMs > RISE_MS) return 0;
  return Math.sin((elapsedMs / RISE_MS) * Math.PI);
}

function haloSprite(look: TowerLook, school: SchoolId): Sprite {
  const sprite = new Sprite(bakeCached(towerHalo, { rank: look.rank, school, seed: look.seed }));
  anchorToFrame(sprite, towerHalo);
  return sprite;
}

export function createTowerHalo(look: TowerLook, school: SchoolId, motion: HaloMotion): TowerHalo {
  const view = new Container();
  const glass = haloSprite(look, school);
  view.addChild(glass);
  if (look.rank !== 3) return { view, update: () => undefined, pulse: () => undefined };
  const light = haloSprite(look, school);
  light.blendMode = 'add';
  light.alpha = 0;
  view.addChild(light);
  let now = 0;
  let flashAt = -Infinity;
  let riseAt = -Infinity;
  return {
    view,
    update(timeMs) {
      now = timeMs;
      const flash = Math.max(0, 1 - (timeMs - flashAt) / FLASH_MS);
      const rise = riseCurve(timeMs - riseAt);
      view.y = -rise * motion.riseHeight;
      light.alpha = Math.min(1, flash * FLASH_LIGHT + rise * RISE_LIGHT);
    },
    pulse() {
      flashAt = now;
      if (now - riseAt >= motion.riseEveryMs) riseAt = now;
    },
  };
}
