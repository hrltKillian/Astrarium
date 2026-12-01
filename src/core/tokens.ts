/**
 * Design tokens: the single source of truth for colours shared by the Pixi renderer and the DOM UI.
 * Pixi reads the numeric values directly; the UI receives them as CSS custom properties.
 */
export const PALETTE = {
  night: 0x070a1c,
  nightDeep: 0x03040d,
  vellum: 0x1a1a2e,
  gold: 0xd9b26a,
  silver: 0xc9d3e6,
  ink: 0x020206,
  /** Cold violet rim that separates ink creatures from the night background. */
  inkRim: 0x2e2850,
  starlight: 0xfff4d6,
  /** Danger signals: the Star Core being hit, invalid placements. */
  alarm: 0xe0433a,
} as const;

export const SCHOOL_COLORS = {
  pyre: 0xff8a3d,
  rime: 0x8fd3ff,
  tempest: 0xc9b8ff,
  ichor: 0xc2273b,
  void: 0x6b3fa0,
  dawn: 0xf4b6a8,
} as const;

export type SchoolId = keyof typeof SCHOOL_COLORS;

/** Colour of a school's magic; schoolless magic (the avatar, some spells) shines with starlight. */
export function magicColor(school?: SchoolId): number {
  return school ? SCHOOL_COLORS[school] : PALETTE.starlight;
}

export const RARITY_COLORS = {
  common: PALETTE.silver,
  rare: 0x5aa9ff,
  epic: 0xa970ff,
  legendary: 0xf2c14e,
  divine: 0xffffff,
  cursed: 0x9e1b32,
} as const;

/** Serif family used by every text, in the DOM UI and in Pixi. */
export const SERIF_FONT = "Georgia, 'Times New Roman', serif";

type ColorGroup = Readonly<Record<string, number>>;

const TOKEN_GROUPS: Readonly<Record<string, ColorGroup>> = {
  palette: PALETTE,
  school: SCHOOL_COLORS,
  rarity: RARITY_COLORS,
};

/** Linear mix of two 0xRRGGBB colours: `amount` 0 gives `from`, 1 gives `to`. */
export function mixColor(from: number, to: number, amount: number): number {
  const channel = (shift: number): number => {
    const start = (from >> shift) & 0xff;
    const end = (to >> shift) & 0xff;
    return Math.round(start + (end - start) * amount) << shift;
  };
  return channel(16) | channel(8) | channel(0);
}

/** Converts a 0xRRGGBB number to a CSS hex string, with an optional alpha in [0, 1]. */
export function toCssHex(color: number, alpha = 1): string {
  const rgb = `#${color.toString(16).padStart(6, '0')}`;
  if (alpha >= 1) return rgb;
  const alphaByte = Math.round(Math.max(0, alpha) * 255);
  return rgb + alphaByte.toString(16).padStart(2, '0');
}

function toKebabCase(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

/** Builds the CSS custom properties for every token, e.g. `--palette-night-deep: #03040d`. */
export function tokensToCssVars(): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [group, colors] of Object.entries(TOKEN_GROUPS)) {
    for (const [name, color] of Object.entries(colors)) {
      vars[`--${group}-${toKebabCase(name)}`] = toCssHex(color);
    }
  }
  vars['--font-serif'] = SERIF_FONT;
  return vars;
}
