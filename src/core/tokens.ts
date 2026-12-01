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
  starlight: 0xfff4d6,
} as const;

export const SCHOOL_COLORS = {
  pyre: 0xff8a3d,
  rime: 0x8fd3ff,
  tempest: 0xc9b8ff,
  ichor: 0xc2273b,
  void: 0x6b3fa0,
  dawn: 0xf4b6a8,
} as const;

export const RARITY_COLORS = {
  common: 0xc9d3e6,
  rare: 0x5aa9ff,
  epic: 0xa970ff,
  legendary: 0xf2c14e,
  divine: 0xffffff,
  cursed: 0x9e1b32,
} as const;

type ColorGroup = Readonly<Record<string, number>>;

const TOKEN_GROUPS: Readonly<Record<string, ColorGroup>> = {
  palette: PALETTE,
  school: SCHOOL_COLORS,
  rarity: RARITY_COLORS,
};

/** Converts a 0xRRGGBB number to a CSS hex string. */
export function toCssHex(color: number): string {
  return `#${color.toString(16).padStart(6, '0')}`;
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
  return vars;
}
