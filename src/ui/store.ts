import { signal } from '@preact/signals';
import type { GameSpeed } from '@/core/fixedLoop';

/** UI-facing snapshot of the game. Only the app layer writes these signals; components only read them. */
export const loopView = {
  paused: signal(false),
  speed: signal<GameSpeed>(1),
};
