import type { Container, Ticker } from 'pixi.js';
import { advanceFrame, type FixedLoop } from '@/core/fixedLoop';
import type { Command } from '@/sim/commands';
import type { CombatSetup } from '@/sim/definitions';
import { applyCommandsNow, createWorld, queueCommand, stepWorld, type World } from '@/sim/world';
import {
  createCombatScene,
  type CombatScene,
  type SceneOptions,
} from '@/render/combat/combatScene';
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

/** On the boss's last blow, time slows a moment (GDD §11: juice). */
const SLOW_MOTION = { ms: 1200, scale: 0.25 } as const;

/** How the combat looks, and who listens to its events (the audio). */
export type SessionOptions = SceneOptions & { listen?: (world: World) => void };

export function createCombatSession(
  setup: CombatSetup,
  layer: Container,
  options: SessionOptions = {},
): CombatSession {
  const world = createWorld(setup);
  const scene = createCombatScene(world, options);
  layer.addChild(scene.view);
  publishCombatSetup(world);
  let slowMs = 0;
  const afterTick = (): void => {
    if (world.fx.some((event) => event.type === 'death' && event.boss)) slowMs = SLOW_MOTION.ms;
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
      const scale = slowMs > 0 ? SLOW_MOTION.scale : 1;
      slowMs = Math.max(0, slowMs - ticker.deltaMS);
      const { ticks, alpha } = advanceFrame(loop, ticker.deltaMS * scale);
      for (let i = 0; i < ticks; i++) {
        stepWorld(world);
        afterTick();
      }
      const simulated = performance.now();
      // Idle animations follow real time; combat effects follow game time (frozen while paused).
      const deltaMs = loop.paused ? 0 : ticker.deltaMS * loop.speed * scale;
      scene.render(world, { alpha, timeMs: ticker.lastTime, deltaMs });
      return { ticks, simMs: simulated - started, renderMs: performance.now() - simulated };
    },
    destroy() {
      scene.view.destroy({ children: true });
    },
  };
}
