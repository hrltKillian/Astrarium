import { signal } from '@preact/signals';
import type { GameSpeed } from '@/core/fixedLoop';
import type { MessageKey } from '@/i18n/i18n';

/** UI-facing snapshot of the game. Only the app layer writes these signals; components only read them. */
export const loopView = {
  paused: signal(false),
  speed: signal<GameSpeed>(1),
};

export interface BuildOption {
  id: string;
  cost: number;
}

export interface Toast {
  key: MessageKey;
  /** Changes with every toast, so the same message shown twice still restarts its animation. */
  serial: number;
}

/** Primitive values only, so a signal re-renders its readers only when the value really changes. */
export const combatView = {
  coreHp: signal(0),
  coreMax: signal(0),
  glimmer: signal(0),
  /** Waves started so far. */
  wave: signal(0),
  waveCount: signal(0),
  /** Whole seconds before the next wave, or null while a wave is spawning or none is left. */
  countdown: signal<number | null>(null),
  outcome: signal<'playing' | 'victory' | 'defeat'>('playing'),
  buildOptions: signal<readonly BuildOption[]>([]),
  /** Tower chosen in the build bar. */
  selected: signal<string | null>(null),
  toast: signal<Toast | null>(null),
};

/** What the UI may ask of the game; the app layer implements it (GDD §14.8). */
export interface UiActions {
  callWave: () => void;
  select: (towerId: string | null) => void;
  retry: () => void;
}
