import { describe, expect, it } from 'vitest';
import { mixColor, PALETTE, tokensToCssVars, toCssHex } from './tokens';

describe('toCssHex', () => {
  it('pads short values to six digits', () => {
    expect(toCssHex(0x00000f)).toBe('#00000f');
  });

  it('converts a full colour', () => {
    expect(toCssHex(PALETTE.gold)).toBe('#d9b26a');
  });

  it('appends an alpha byte when translucent', () => {
    expect(toCssHex(0xffffff, 0.5)).toBe('#ffffff80');
    expect(toCssHex(0xffffff, 0)).toBe('#ffffff00');
  });
});

describe('tokensToCssVars', () => {
  it('exposes every token group as a CSS custom property', () => {
    const vars = tokensToCssVars();
    expect(vars['--palette-night']).toBe('#070a1c');
    expect(vars['--school-pyre']).toBe('#ff8a3d');
    expect(vars['--rarity-legendary']).toBe('#f2c14e');
  });

  it('exposes the serif font', () => {
    expect(tokensToCssVars()['--font-serif']).toContain('Georgia');
  });

  it('uses kebab-case names', () => {
    expect(tokensToCssVars()['--palette-night-deep']).toBe('#03040d');
  });
});

describe('mixColor', () => {
  it('returns the ends of the mix', () => {
    expect(mixColor(0x000000, 0xffffff, 0)).toBe(0x000000);
    expect(mixColor(0x000000, 0xffffff, 1)).toBe(0xffffff);
  });

  it('mixes each channel independently', () => {
    expect(mixColor(0xff0000, 0x0000ff, 0.5)).toBe(0x800080);
  });
});
