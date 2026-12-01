import { signal } from '@preact/signals';
import type { GameSpeed } from '@/core/fixedLoop';
import type { MessageKey } from '@/i18n/i18n';

/** UI-facing snapshot of the game. Only the app layer writes these signals; components only read them. */
export const loopView = {
  paused: signal(false),
  speed: signal<GameSpeed>(1),
};

/** Something the player can choose in the HUD: a tower to build or a spell to cast. */
export interface Option {
  id: string;
  /** Glimmer for a tower, mana for a spell. */
  cost: number;
}

/** What a left click on the map will do (GDD §13). */
export type Aim = { kind: 'build'; id: string } | { kind: 'spell'; id: string };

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
  mana: signal(0),
  manaMax: signal(0),
  buildOptions: signal<readonly Option[]>([]),
  spellOptions: signal<readonly Option[]>([]),
  /** Whole seconds before each spell is ready again, in slot order. */
  spellCooldowns: signal<readonly number[]>([]),
  aim: signal<Aim | null>(null),
  toast: signal<Toast | null>(null),
};

/** What the UI may ask of the game; the app layer implements it (GDD §14.8). */
export interface UiActions {
  callWave: () => void;
  aim: (aim: Aim | null) => void;
  retry: () => void;
}
