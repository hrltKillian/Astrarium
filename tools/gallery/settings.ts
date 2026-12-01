import type { Application } from 'pixi.js';
import type { GameSpeed } from '@/core/fixedLoop';
import { DEFAULT_HALO_MOTION, type HaloMotion } from '@/render/towerHalo';

/**
 * Dev-only gallery: "inGame" runs the real combat at real size, "atelier" shows every state,
 * "stress" replays the fixed stress scene with the performance overlay.
 */
export type ViewId = 'inGame' | 'atelier' | 'stress';

export interface GallerySettings {
  view: ViewId;
  seed: number;
  animate: boolean;
  showHud: boolean;
  /** Speed of the simulated combat in the in-game view. */
  speed: GameSpeed;
  /** Minimum delay between two rises of a rank-3 emblem, in seconds. */
  haloRiseEverySec: number;
  /** Rise height of a rank-3 emblem, in logical pixels. */
  haloRiseHeight: number;
  /** Idle float of a rank-3 emblem between rises: amplitude in pixels and period in seconds. */
  haloFloatHeight: number;
  haloFloatPeriodSec: number;
  zoom: number;
  background: boolean;
  /** Visual id of the tower shown in the atelier, e.g. `tower/frost_vigil`. */
  tower: string;
}

/**
 * URL parameters: `?view=atelier` or `?view=stress`, `?zoom=4` (atelier zoom) and
 * `?tower=frost_vigil` (the atelier's tower), handy to share a precise view.
 */
export function readSettings(search: string): GallerySettings {
  const params = new URLSearchParams(search);
  const requested = params.get('view');
  const view = requested === 'atelier' || requested === 'stress' ? requested : 'inGame';
  return {
    view,
    seed: 1,
    animate: true,
    showHud: true,
    speed: 1,
    haloRiseEverySec: DEFAULT_HALO_MOTION.riseEveryMs / 1000,
    haloRiseHeight: DEFAULT_HALO_MOTION.riseHeight,
    haloFloatHeight: DEFAULT_HALO_MOTION.floatHeight,
    haloFloatPeriodSec: DEFAULT_HALO_MOTION.floatPeriodMs / 1000,
    zoom: Number(params.get('zoom')) || 1.5,
    background: true,
    tower: `tower/${params.get('tower') ?? 'penitent_lantern'}`,
  };
}

export interface GalleryView {
  destroy(): void;
}

export type MountView = (app: Application, settings: GallerySettings) => GalleryView;

export function haloMotion(settings: GallerySettings): HaloMotion {
  return {
    riseEveryMs: settings.haloRiseEverySec * 1000,
    riseHeight: settings.haloRiseHeight,
    floatHeight: settings.haloFloatHeight,
    floatPeriodMs: settings.haloFloatPeriodSec * 1000,
  };
}
