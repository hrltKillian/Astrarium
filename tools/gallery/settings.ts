import type { Application } from 'pixi.js';

/** Dev-only gallery: "inGame" shows the art at real size in a mock sanctuary, "atelier" shows every state. */
export const VIEWS = ['inGame', 'atelier'] as const;
export type ViewId = (typeof VIEWS)[number];

export const PATH_STYLES = ['engraved', 'constellation', 'opaque'] as const;
export type PathStyle = (typeof PATH_STYLES)[number];

export interface GallerySettings {
  view: ViewId;
  seed: number;
  animate: boolean;
  showHud: boolean;
  pathStyle: PathStyle;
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

export function readSettings(search: string): GallerySettings {
  const view = new URLSearchParams(search).get('view') === 'atelier' ? 'atelier' : 'inGame';
  return {
    view,
    seed: 1,
    animate: true,
    showHud: true,
    pathStyle: 'engraved',
    inkTrail: true,
    firing: true,
    showRange: false,
    towerScale: 1,
    enemyScale: 0.75,
    enemySpeed: 1.2,
    zoom: 1.5,
    background: true,
  };
}

export interface GalleryView {
  destroy(): void;
}

export type MountView = (app: Application, settings: GallerySettings) => GalleryView;
