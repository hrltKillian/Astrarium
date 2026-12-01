import type { Container, Ticker } from 'pixi.js';
import { advanceFrame, type FixedLoop } from '@/core/fixedLoop';
import type { Command } from '@/sim/commands';
import type { CombatSetup } from '@/sim/definitions';
import { applyCommandsNow, createWorld, queueCommand, stepWorld, type World } from '@/sim/world';
import { createCombatScene, type CombatScene } from '@/render/combat/combatScene';
import type { EntityViewOptions } from '@/render/combat/entityViews';
import { publishCombatSetup, publishFx } from './uiBridge';

/**
 * One combat: the simulated world and the scene that shows it. Each tick's events go to the
 * scene and to the UI before the next tick clears them.
 */
export interface CombatSession {
  readonly world: World;
  readonly scene: CombatScene;
  /** During the pause, commands take effect at once (GDD §4.3). */
  command(command: Command, paused: boolean): void;
  /** Runs the ticks this frame is due, then draws the combat between the last two ticks. */
  frame(loop: FixedLoop, ticker: Ticker): FrameStats;
  destroy(): void;
}

/** Where a frame's time went, for the performance overlay (GDD §14.12). */
export interface FrameStats {
  ticks: number;
  simMs: number;
  renderMs: number;
}

/** How the combat looks, and who listens to its events (the audio). */
export type SessionOptions = EntityViewOptions & { listen?: (world: World) => void };

export function createCombatSession(
  setup: CombatSetup,
  layer: Container,
  options: SessionOptions = {},
): CombatSession {
  const world = createWorld(setup);
  const scene = createCombatScene(world, options);
  layer.addChild(scene.view);
  publishCombatSetup(world);
  const afterTick = (): void => {
    scene.handleFx(world);
    publishFx(world);
    options.listen?.(world);
  };
  return {
    world,
    scene,
    command(command, paused) {
      queueCommand(world, command);
      if (!paused) return;
      applyCommandsNow(world);
      afterTick();
    },
    frame(loop, ticker) {
      const started = performance.now();
      const { ticks, alpha } = advanceFrame(loop, ticker.deltaMS);
      for (let i = 0; i < ticks; i++) {
        stepWorld(world);
        afterTick();
      }
      const simulated = performance.now();
      // Idle animations follow real time; combat effects follow game time (frozen while paused).
      const deltaMs = loop.paused ? 0 : ticker.deltaMS * loop.speed;
      scene.render(world, { alpha, timeMs: ticker.lastTime, deltaMs });
      return { ticks, simMs: simulated - started, renderMs: performance.now() - simulated };
    },
    destroy() {
      scene.view.destroy({ children: true });
    },
  };
}
