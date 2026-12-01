import type { Ticker } from 'pixi.js';
import type { FolderApi } from 'tweakpane';
import type { FrameStats } from '@/app/combatSession';
import type { World } from '@/sim/world';

/**
 * Performance overlay (GDD §14.12): FPS, simulation ms per tick, render ms, entity and
 * particle counts. Shared by the debug panel and the gallery's stress scene.
 */
export interface PerfSource {
  frame(): FrameStats;
  /** The combat measured, if one is running. */
  world(): World | null;
  particles(): number;
}

/** Weight of the newest frame in the smoothed timings. */
const SMOOTHING = 0.1;

/** Returns a function that stops sampling (the folder itself belongs to its pane). */
export function addPerfMonitor(folder: FolderApi, ticker: Ticker, source: PerfSource): () => void {
  const perf = { fps: 0, simMsPerTick: 0, renderMs: 0, enemies: 0, projectiles: 0, particles: 0 };
  const sample = (): void => {
    const frame = source.frame();
    const world = source.world();
    perf.fps = ticker.FPS;
    if (frame.ticks > 0) {
      const perTick = frame.simMs / frame.ticks;
      perf.simMsPerTick += (perTick - perf.simMsPerTick) * SMOOTHING;
    }
    perf.renderMs += (frame.renderMs - perf.renderMs) * SMOOTHING;
    perf.enemies = world?.enemies.length ?? 0;
    perf.projectiles = world?.projectiles.length ?? 0;
    perf.particles = source.particles();
  };
  ticker.add(sample);
  const precise = { readonly: true, format: (value: number) => value.toFixed(2) } as const;
  const whole = { readonly: true, format: (value: number) => value.toFixed(0) } as const;
  folder.addBinding(perf, 'fps', whole);
  folder.addBinding(perf, 'simMsPerTick', precise);
  folder.addBinding(perf, 'renderMs', precise);
  for (const key of ['enemies', 'projectiles', 'particles'] as const) {
    folder.addBinding(perf, key, whole);
  }
  return () => {
    ticker.remove(sample);
  };
}
