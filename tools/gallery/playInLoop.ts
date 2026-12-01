import { Container, type Application } from 'pixi.js';
import type { CombatSession, FrameStats } from '@/app/combatSession';
import { createFixedLoop } from '@/core/fixedLoop';
import { fitToScreen } from '@/render/layout';
import type { GallerySettings } from './settings';

/**
 * A real combat played over and over in a gallery view, fitted to the window: the session
 * restarts as soon as the combat ends.
 */
export interface LoopingCombat {
  /** The fitted stage: overlays added to it stay above the combat. */
  root: Container;
  session: () => CombatSession;
  frame: () => FrameStats;
  stop: () => void;
}

export function playInLoop(
  app: Application,
  settings: GallerySettings,
  start: (layer: Container) => CombatSession,
): LoopingCombat {
  const root = new Container();
  app.stage.addChild(root);
  const combatLayer = new Container();
  root.addChild(combatLayer);
  const loop = { ...createFixedLoop(), speed: settings.speed, paused: !settings.animate };
  let session = start(combatLayer);
  let frame: FrameStats = { ticks: 0, simMs: 0, renderMs: 0 };
  const tick = (): void => {
    if (session.world.outcome !== 'playing') {
      session.destroy();
      session = start(combatLayer);
    }
    frame = session.frame(loop, app.ticker);
  };
  const fit = (): void => {
    app.renderer.resize(window.innerWidth, window.innerHeight);
    fitToScreen(root, app.screen);
  };
  app.ticker.add(tick);
  fit();
  window.addEventListener('resize', fit);
  return {
    root,
    session: () => session,
    frame: () => frame,
    stop: () => {
      window.removeEventListener('resize', fit);
      app.ticker.remove(tick);
      session.destroy();
      root.destroy({ children: true });
    },
  };
}
