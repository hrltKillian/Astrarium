import type { Container } from 'pixi.js';

/**
 * A light shake of the whole sanctuary on heavy blows (GDD §11: juice), fading within a few
 * tenths of a second; the options can turn it off (GDD §13). It follows real time, so a shake
 * still settles during the pause.
 */
export interface ScreenShake {
  /** Pixels of the jolt; jolts add up to a ceiling. */
  kick(pixels: number): void;
  update(timeMs: number): void;
}

const MAX_PIXELS = 12;
/** Pixels lost per millisecond. */
const DECAY = 0.04;

export function createScreenShake(view: Container, enabled: boolean): ScreenShake {
  let energy = 0;
  let last: number | null = null;
  return {
    kick(pixels) {
      if (enabled) energy = Math.min(MAX_PIXELS, energy + pixels);
    },
    update(timeMs) {
      const elapsed = last === null ? 0 : timeMs - last;
      last = timeMs;
      energy = Math.max(0, energy - elapsed * DECAY);
      if (energy === 0) view.position.set(0, 0);
      else
        view.position.set((Math.random() - 0.5) * 2 * energy, (Math.random() - 0.5) * 2 * energy);
    },
  };
}
