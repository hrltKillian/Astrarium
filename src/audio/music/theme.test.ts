import { describe, expect, it } from 'vitest';
import { actTheme, degreeToMidi, midiToHz } from './theme';
import { layerGain, LAYER_MIX } from './layers';

describe('music theme', () => {
  it('gives each act its own lasting colour', () => {
    const first = actTheme('act1');
    const again = actTheme('act1');
    expect([again.mode, again.root]).toEqual([first.mode, first.root]);
  });

  it('walks the mode degree by degree, across octaves', () => {
    const theme = { ...actTheme('act1'), mode: 'phrygian' as const, root: 40 };
    expect([0, 1, 2, 7, -1].map((degree) => degreeToMidi(theme, degree))).toEqual([
      40, 41, 43, 52, 38,
    ]);
    expect(midiToHz(69)).toBe(440);
  });
});

describe('music layers', () => {
  it('fade in between their thresholds', () => {
    expect(layerGain(LAYER_MIX.pad, 0.1)).toBe(0);
    expect(layerGain(LAYER_MIX.pad, 0.325)).toBeCloseTo(0.5, 9);
    expect(layerGain(LAYER_MIX.pad, 0.9)).toBe(1);
    expect(layerGain(LAYER_MIX.drone, 0)).toBe(1);
  });
});
