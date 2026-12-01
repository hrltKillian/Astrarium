/**
 * Layers of the generative music (GDD §12, §14.11), mixed by the combat's intensity (0 to 1):
 * each one fades in from `from` and is at full volume from `full` on.
 */
export type LayerId = 'drone' | 'pad' | 'bells' | 'pulse' | 'percussion';

export interface LayerMix {
  from: number;
  full: number;
}

export const LAYER_MIX: Readonly<Record<LayerId, LayerMix>> = {
  drone: { from: 0, full: 0 },
  pad: { from: 0.15, full: 0.5 },
  bells: { from: 0, full: 0.4 },
  pulse: { from: 0.45, full: 0.8 },
  percussion: { from: 0.7, full: 1 },
};

/** Linear gain in [0, 1] of a layer at the given intensity. */
export function layerGain(mix: LayerMix, intensity: number): number {
  if (intensity >= mix.full) return 1;
  if (intensity <= mix.from) return 0;
  return (intensity - mix.from) / (mix.full - mix.from);
}
