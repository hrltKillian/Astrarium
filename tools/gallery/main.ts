import { Application } from 'pixi.js';
import { Pane } from 'tweakpane';
import { PALETTE } from '@/core/tokens';
import { clearTextureCache } from '@/render/art/textureCache';
import { baseRendererOptions } from '@/render/createRenderer';
import { applyCssTokens } from '@/ui/applyCssTokens';
import { mountAtelier } from './atelierView';
import { mountInGame } from './inGameView';
import { mountStress } from './stressView';
import {
  readSettings,
  type GallerySettings,
  type GalleryView,
  type MountView,
  type ViewId,
} from './settings';

/**
 * Dev-only art gallery (GDD §14.10), served by `npm run dev`:
 * /tools/gallery/ shows the art at real in-game size, /tools/gallery/?view=atelier shows every state,
 * /tools/gallery/?view=stress replays the stress scene.
 */
const MOUNTERS: Readonly<Record<ViewId, MountView>> = {
  inGame: mountInGame,
  atelier: mountAtelier,
  stress: mountStress,
};

function createPane(settings: GallerySettings, onChange: () => void): void {
  const pane = new Pane({ title: 'Gallery' });
  pane.addBinding(settings, 'view', {
    options: { 'En jeu (taille réelle)': 'inGame', Atelier: 'atelier', Stress: 'stress' },
  });
  pane.addBinding(settings, 'seed', { min: 1, max: 999, step: 1 });
  pane.addBinding(settings, 'animate');
  const inGame = pane.addFolder({ title: 'En jeu' });
  inGame.addBinding(settings, 'showHud');
  inGame.addBinding(settings, 'speed', { options: { x1: 1, x2: 2, x3: 3 } });
  inGame.addBinding(settings, 'haloRiseEverySec', { min: 1, max: 20, step: 0.5 });
  inGame.addBinding(settings, 'haloRiseHeight', { min: 0, max: 40, step: 1 });
  inGame.addBinding(settings, 'haloFloatHeight', { min: 0, max: 12, step: 0.25 });
  inGame.addBinding(settings, 'haloFloatPeriodSec', { min: 1, max: 8, step: 0.25 });
  const atelier = pane.addFolder({ title: 'Atelier', expanded: false });
  atelier.addBinding(settings, 'zoom', { min: 0.5, max: 4, step: 0.25 });
  atelier.addBinding(settings, 'background');
  pane.on('change', onChange);
}

async function start(): Promise<void> {
  applyCssTokens(document.documentElement);
  const settings = readSettings(window.location.search);
  const app = new Application();
  await app.init({ ...baseRendererOptions(), background: PALETTE.nightDeep });
  document.body.appendChild(app.canvas);
  let view: GalleryView | null = null;
  const render = (): void => {
    view?.destroy();
    clearTextureCache();
    view = MOUNTERS[settings.view](app, settings);
  };
  render();
  createPane(settings, render);
}

start().catch((error: unknown) => {
  console.error(error);
});
