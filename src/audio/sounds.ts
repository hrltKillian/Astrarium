import type { SoundSpec } from './synth';

/**
 * Every sound of the game (GDD §12), as data for the synthesiser: an id, a category whose
 * voices are limited, and how far its pitch may vary between two plays.
 */
export type Category = 'shot' | 'impact' | 'death' | 'magic' | 'event' | 'ui';

export interface Sound {
  readonly category: Category;
  /** Playback rate varies by up to this share, so repeated sounds never sound mechanical. */
  readonly variation: number;
  readonly spec: SoundSpec;
}

/** How many sounds of a category may ring at once; the others are skipped. */
export const VOICE_LIMITS: Readonly<Record<Category, number>> = {
  shot: 6,
  impact: 6,
  death: 4,
  magic: 3,
  event: 2,
  ui: 2,
};

const bell = (frequency: number, gain: number, decay: number) =>
  [
    { wave: 'sine', frequency, gain, attack: 0.01, decay },
    {
      wave: 'sine',
      frequency: frequency * 2.76,
      gain: gain * 0.3,
      attack: 0.01,
      decay: decay * 0.8,
    },
  ] as const;

const notes = (frequencies: readonly number[], step: number, decay: number) =>
  frequencies.map((frequency, index) => ({
    wave: 'sine' as const,
    frequency,
    gain: 0.12,
    attack: 0.01,
    decay,
    delay: index * step,
  }));

const lowpass = (frequency: number) => ({ type: 'lowpass' as const, frequency });
const highpass = (frequency: number) => ({ type: 'highpass' as const, frequency });

export const SOUNDS = {
  uiChime: { category: 'ui', variation: 0, spec: { voices: bell(880, 0.25, 0.8) } },
  rejected: {
    category: 'ui',
    variation: 0,
    spec: {
      voices: [{ wave: 'square', frequency: 160, gain: 0.05, attack: 0.005, decay: 0.12 }],
      filter: lowpass(800),
    },
  },
  shotPyre: {
    category: 'shot',
    variation: 0.12,
    spec: {
      voices: [
        { wave: 'noise', frequency: 0, gain: 0.22, attack: 0.005, decay: 0.12 },
        { wave: 'triangle', frequency: 220, sweep: 0.5, gain: 0.08, attack: 0.005, decay: 0.1 },
      ],
      filter: lowpass(1800),
    },
  },
  shotRime: {
    category: 'shot',
    variation: 0.08,
    spec: {
      voices: [
        { wave: 'sine', frequency: 1760, sweep: 1.2, gain: 0.1, attack: 0.003, decay: 0.18 },
        { wave: 'sine', frequency: 2640, gain: 0.04, attack: 0.003, decay: 0.25 },
      ],
    },
  },
  shotTempest: {
    category: 'shot',
    variation: 0.15,
    spec: {
      voices: [
        { wave: 'square', frequency: 1200, sweep: 0.3, gain: 0.05, attack: 0.002, decay: 0.08 },
        { wave: 'noise', frequency: 0, gain: 0.1, attack: 0.002, decay: 0.06 },
      ],
      filter: highpass(800),
    },
  },
  shotStar: { category: 'shot', variation: 0.1, spec: { voices: bell(990, 0.08, 0.3) } },
  hit: {
    category: 'impact',
    variation: 0.2,
    spec: {
      voices: [{ wave: 'noise', frequency: 0, gain: 0.18, attack: 0.002, decay: 0.08 }],
      filter: lowpass(1200),
    },
  },
  crit: { category: 'impact', variation: 0.05, spec: { voices: bell(2400, 0.08, 0.15) } },
  explosion: {
    category: 'impact',
    variation: 0.1,
    spec: {
      voices: [
        { wave: 'noise', frequency: 0, gain: 0.45, attack: 0.005, decay: 0.5 },
        { wave: 'sine', frequency: 90, sweep: 0.5, gain: 0.35, attack: 0.005, decay: 0.4 },
      ],
      filter: lowpass(700),
    },
  },
  death: {
    category: 'death',
    variation: 0.15,
    spec: {
      voices: [
        { wave: 'noise', frequency: 0, gain: 0.2, attack: 0.01, decay: 0.25 },
        { wave: 'sine', frequency: 300, sweep: 0.4, gain: 0.07, attack: 0.01, decay: 0.2 },
      ],
      filter: lowpass(900),
    },
  },
  leak: {
    category: 'event',
    variation: 0.05,
    spec: {
      voices: [
        { wave: 'sawtooth', frequency: 110, sweep: 0.7, gain: 0.15, attack: 0.02, decay: 0.5 },
      ],
      filter: lowpass(900),
    },
  },
  waveStart: {
    category: 'event',
    variation: 0,
    spec: {
      voices: [
        ...bell(220, 0.3, 1.6),
        { wave: 'sine', frequency: 330, gain: 0.1, attack: 0.02, decay: 1.4 },
      ],
    },
  },
  towerBuilt: {
    category: 'ui',
    variation: 0.05,
    spec: {
      voices: [
        { wave: 'noise', frequency: 0, gain: 0.3, attack: 0.003, decay: 0.15 },
        { wave: 'sine', frequency: 140, sweep: 0.7, gain: 0.25, attack: 0.003, decay: 0.2 },
      ],
      filter: lowpass(500),
    },
  },
  towerUpgraded: {
    category: 'ui',
    variation: 0,
    spec: { voices: notes([660, 880, 1320], 0.08, 0.3) },
  },
  towerSold: { category: 'ui', variation: 0, spec: { voices: notes([1320, 1760], 0.06, 0.25) } },
  chain: {
    category: 'magic',
    variation: 0.15,
    spec: {
      voices: [
        { wave: 'sawtooth', frequency: 900, sweep: 0.2, gain: 0.06, attack: 0.002, decay: 0.15 },
        { wave: 'noise', frequency: 0, gain: 0.08, attack: 0.002, decay: 0.1 },
      ],
      filter: highpass(400),
    },
  },
  discharge: {
    category: 'magic',
    variation: 0.2,
    spec: {
      voices: [
        { wave: 'square', frequency: 2000, sweep: 0.4, gain: 0.035, attack: 0.002, decay: 0.05 },
      ],
    },
  },
  pulse: {
    category: 'magic',
    variation: 0.08,
    spec: {
      voices: [{ wave: 'sine', frequency: 160, sweep: 0.5, gain: 0.28, attack: 0.01, decay: 0.45 }],
    },
  },
  cone: {
    category: 'magic',
    variation: 0.1,
    spec: {
      voices: [{ wave: 'noise', frequency: 0, gain: 0.22, attack: 0.05, decay: 0.35 }],
      filter: lowpass(1400),
    },
  },
  spell: {
    category: 'magic',
    variation: 0.05,
    spec: {
      voices: [
        { wave: 'noise', frequency: 0, gain: 0.22, attack: 0.02, decay: 0.6 },
        { wave: 'sine', frequency: 440, sweep: 2, gain: 0.1, attack: 0.02, decay: 0.5 },
      ],
      filter: lowpass(2500),
    },
  },
  reaction: {
    category: 'magic',
    variation: 0.1,
    spec: {
      voices: [
        { wave: 'triangle', frequency: 1500, sweep: 0.5, gain: 0.12, attack: 0.002, decay: 0.3 },
        { wave: 'noise', frequency: 0, gain: 0.14, attack: 0.002, decay: 0.2 },
      ],
      filter: highpass(600),
    },
  },
  sabotage: {
    category: 'event',
    variation: 0.05,
    spec: {
      voices: [
        { wave: 'sine', frequency: 70, sweep: 0.6, gain: 0.3, attack: 0.005, decay: 0.3 },
        { wave: 'noise', frequency: 0, gain: 0.18, attack: 0.005, decay: 0.2 },
      ],
      filter: lowpass(400),
    },
  },
  bossPhase: {
    category: 'event',
    variation: 0,
    spec: {
      voices: [
        { wave: 'sine', frequency: 55, gain: 0.5, attack: 0.02, decay: 2 },
        { wave: 'sawtooth', frequency: 110, gain: 0.08, attack: 0.05, decay: 1.5 },
      ],
      filter: lowpass(500),
    },
  },
  relic: { category: 'magic', variation: 0.05, spec: { voices: notes([1568, 2093], 0.05, 0.4) } },
  rite: {
    category: 'event',
    variation: 0,
    spec: {
      voices: [262, 330, 392, 523].map((frequency) => ({
        wave: 'sine' as const,
        frequency,
        gain: 0.12,
        attack: 0.2,
        decay: 2.5,
      })),
    },
  },
  ability: {
    category: 'magic',
    variation: 0.05,
    spec: {
      voices: [
        { wave: 'noise', frequency: 0, gain: 0.18, attack: 0.05, decay: 0.4 },
        { wave: 'sine', frequency: 600, sweep: 1.5, gain: 0.08, attack: 0.05, decay: 0.4 },
      ],
      filter: lowpass(2000),
    },
  },
  dice: {
    category: 'magic',
    variation: 0.1,
    spec: {
      voices: [0, 0.05, 0.12, 0.2].map((delay) => ({
        wave: 'noise' as const,
        frequency: 0,
        gain: 0.3,
        attack: 0.002,
        decay: 0.025,
        delay,
      })),
      filter: { type: 'bandpass', frequency: 2500 },
    },
  },
  prophecyFulfilled: {
    category: 'event',
    variation: 0,
    spec: { voices: notes([523, 659, 784], 0.1, 0.5) },
  },
  prophecyFailed: {
    category: 'event',
    variation: 0,
    spec: { voices: notes([392, 311], 0.15, 0.5) },
  },
  seal: { category: 'ui', variation: 0, spec: { voices: bell(523, 0.2, 1) } },
  reveal: {
    category: 'ui',
    variation: 0,
    spec: { voices: [...bell(1047, 0.18, 1.4), ...notes([523, 784, 1047], 0.04, 1.2)] },
  },
} as const satisfies Readonly<Record<string, Sound>>;

export type SfxId = keyof typeof SOUNDS;
