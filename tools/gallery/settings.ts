import type { Application } from 'pixi.js';

/** Dev-only gallery: "inGame" shows the art at real size in a mock sanctuary, "atelier" shows every state. */
export const VIEWS = ['inGame', 'atelier'] as const;
export type ViewId = (typeof VIEWS)[number];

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
    zoom: Number(params.get('zoom')) || 1.5,
    background: true,
  };
}

export interface GalleryView {
  destroy(): void;
}

export type MountView = (app: Application, settings: GallerySettings) => GalleryView;
