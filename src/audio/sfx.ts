/** Synthesised sound effects (GDD §12): every sound is generated in code, no audio files. */
export type SfxId = 'uiChime';

type SfxRecipe = (context: AudioContext, output: AudioNode) => void;

/** Glassy bell: a fundamental plus an inharmonic partial, each with a fast attack and long decay. */
const BELL_PARTIALS = [
  { ratio: 1, gain: 0.25 },
  { ratio: 2.76, gain: 0.08 },
] as const;

function playBell(context: AudioContext, output: AudioNode): void {
  const start = context.currentTime;
  const duration = 0.8;
  for (const partial of BELL_PARTIALS) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.frequency.value = 880 * partial.ratio;
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(partial.gain, start + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope).connect(output);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }
}

export const SFX: Readonly<Record<SfxId, SfxRecipe>> = {
  uiChime: playBell,
};
