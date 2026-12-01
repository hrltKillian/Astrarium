import type { Application } from 'pixi.js';
import { DEFAULT_HALO_MOTION, type HaloMotion } from '@/render/towerHalo';

/** Dev-only gallery: "inGame" shows the art at real size in a mock sanctuary, "atelier" shows every state. */
export type ViewId = 'inGame' | 'atelier';

export interface GallerySettings {
  view: ViewId;
  seed: number;
  animate: boolean;
  showHud: boolean;
  /** Erased patches left behind the Hollow, fading as the map heals. */
  inkTrail: boolean;
  firing: boolean;
  showRange: boolean;
  towerScale: number;
  enemyScale: number;
  /** Enemy speed in tiles per second. */
  enemySpeed: number;
  /** Minimum delay between two rises of a rank-3 emblem, in seconds. */
  haloRiseEverySec: number;
  /** Rise height of a rank-3 emblem, in logical pixels. */
  haloRiseHeight: number;
  /** Idle float of a rank-3 emblem between rises: amplitude in pixels and period in seconds. */
  haloFloatHeight: number;
  haloFloatPeriodSec: number;
  zoom: number;
  background: boolean;
}

/** URL parameters: `?view=atelier` and `?zoom=4` (atelier zoom), handy to share a precise view. */
export function readSettings(search: string): GallerySettings {
  const params = new URLSearchParams(search);
  const view = params.get('view') === 'atelier' ? 'atelier' : 'inGame';
  return {
    view,
    seed: 1,
    animate: true,
    showHud: true,
    inkTrail: true,
    firing: true,
    showRange: false,
    towerScale: 1,
    enemyScale: 1,
    enemySpeed: 1.2,
    haloRiseEverySec: DEFAULT_HALO_MOTION.riseEveryMs / 1000,
    haloRiseHeight: DEFAULT_HALO_MOTION.riseHeight,
    haloFloatHeight: DEFAULT_HALO_MOTION.floatHeight,
    haloFloatPeriodSec: DEFAULT_HALO_MOTION.floatPeriodMs / 1000,
    zoom: Number(params.get('zoom')) || 1.5,
    background: true,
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
