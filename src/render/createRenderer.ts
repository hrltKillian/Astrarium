import { Application } from 'pixi.js';
import { PALETTE } from '@/core/tokens';

/** Caps the pixel ratio so Retina screens do not render a 4K back buffer (GDD §17). */
const MAX_RESOLUTION = 1.5;

export function renderResolution(): number {
  return Math.min(window.devicePixelRatio, MAX_RESOLUTION);
}

/** Creates the Pixi application and mounts its canvas inside the given host element. */
export async function createRenderer(host: HTMLElement): Promise<Application> {
  const app = new Application();
  await app.init({
    background: PALETTE.night,
    resizeTo: host,
    antialias: true,
    autoDensity: true,
    resolution: renderResolution(),
  });
  host.appendChild(app.canvas);
  return app;
}
