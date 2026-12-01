import * as Tone from 'tone';
import { LAYER_MIX, layerGain, type LayerId } from './layers';
import { chance, degreeToMidi, midiToHz, randomDegree, type Theme } from './theme';

/**
 * Generative music prototype (GDD §12, §14.11): a dark celestial ambience in five layers
 * (drone, choir-like pad, glass bells, pulse, rare percussion) whose volumes follow the
 * combat's intensity. Loaded on demand, once audio is unlocked: Tone.js stays out of the
 * first download.
 */
export interface GenerativeMusic {
  setIntensity(intensity: number): void;
  dispose(): void;
}

const TEMPO = 66;
const MUSIC_DB = -9;
/** Intensity changes smaller than this are not worth a new fade. */
const MIN_CHANGE = 0.02;
const FADE_SECONDS = 1.5;
/** Pad chords as scale degrees, one every two bars: i, VI, iv, v. */
const PROGRESSION = [
  [7, 9, 11],
  [12, 14, 16],
  [10, 12, 14],
  [11, 13, 15],
];

interface LayerContext {
  theme: Theme;
  output: Tone.Gain;
  reverb: Tone.Reverb;
  transport: ReturnType<typeof Tone.getTransport>;
  audible: () => boolean;
  /** Bells grow denser with the intensity. */
  intensity: () => number;
}

type LayerBuilder = (layer: LayerContext) => Tone.ToneAudioNode[];

const hz = (theme: Theme, degree: number): number => midiToHz(degreeToMidi(theme, degree));

function drone({ theme, output }: LayerContext): Tone.ToneAudioNode[] {
  const filter = new Tone.Filter(320, 'lowpass').connect(output);
  const voices = [0, 4].map((degree) =>
    new Tone.FatOscillator({
      frequency: hz(theme, degree),
      type: 'sawtooth',
      count: 3,
      spread: 14,
      volume: -14,
    })
      .connect(filter)
      .start(),
  );
  return [filter, ...voices];
}

/** Choir-like pad: soft detuned chords through a closed filter, a chorus and the reverb. */
function pad({ theme, output, reverb, transport }: LayerContext): Tone.ToneAudioNode[] {
  const chorus = new Tone.Chorus(0.3, 3.5, 0.6).start().connect(output);
  const filter = new Tone.Filter(900, 'lowpass').connect(chorus);
  output.connect(reverb);
  const synth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'fatsawtooth', count: 3, spread: 20 },
    envelope: { attack: 2.5, decay: 1, sustain: 0.7, release: 4 },
    volume: -20,
  }).connect(filter);
  let chord = 0;
  transport.scheduleRepeat((time) => {
    const degrees = PROGRESSION[chord % PROGRESSION.length] ?? [];
    synth.triggerAttackRelease(
      degrees.map((degree) => hz(theme, degree)),
      '2m',
      time,
    );
    chord += 1;
  }, '2m');
  return [chorus, filter, synth];
}

function bells(layer: LayerContext): Tone.ToneAudioNode[] {
  const synth = new Tone.FMSynth({
    harmonicity: 3.01,
    modulationIndex: 12,
    envelope: { attack: 0.002, decay: 2.5, sustain: 0, release: 2 },
    modulationEnvelope: { attack: 0.002, decay: 0.4, sustain: 0, release: 0.3 },
    volume: -22,
  }).connect(layer.output);
  layer.output.connect(layer.reverb);
  layer.transport.scheduleRepeat((time) => {
    if (!layer.audible() || !chance(layer.theme, 0.08 + 0.3 * layer.intensity())) return;
    synth.triggerAttackRelease(hz(layer.theme, randomDegree(layer.theme, [14, 23])), '2n', time);
  }, '8n');
  return [synth];
}

function pulse({ theme, output, transport, audible }: LayerContext): Tone.ToneAudioNode[] {
  const synth = new Tone.MembraneSynth({
    pitchDecay: 0.06,
    octaves: 2,
    envelope: { attack: 0.001, decay: 0.5, sustain: 0 },
    volume: -12,
  }).connect(output);
  let beat = 0;
  transport.scheduleRepeat((time) => {
    if (audible()) synth.triggerAttackRelease(hz(theme, beat % 4 === 2 ? 4 : 0), '8n', time);
    beat += 1;
  }, '4n');
  return [synth];
}

function percussion({
  theme,
  output,
  reverb,
  transport,
  audible,
}: LayerContext): Tone.ToneAudioNode[] {
  const filter = new Tone.Filter(1400, 'bandpass').connect(output);
  output.connect(reverb);
  const synth = new Tone.NoiseSynth({
    noise: { type: 'pink' },
    envelope: { attack: 0.004, decay: 0.7, sustain: 0 },
    volume: -16,
  }).connect(filter);
  transport.scheduleRepeat((time) => {
    if (audible() && chance(theme, 0.5)) synth.triggerAttackRelease('4n', time);
  }, '1m');
  return [filter, synth];
}

const LAYERS: Readonly<Record<LayerId, LayerBuilder>> = { drone, pad, bells, pulse, percussion };

export async function createGenerativeMusic(
  context: AudioContext,
  destination: AudioNode,
  theme: Theme,
): Promise<GenerativeMusic> {
  Tone.setContext(context);
  const bus = new Tone.Gain(Tone.dbToGain(MUSIC_DB)).connect(destination);
  const reverb = new Tone.Reverb({ decay: 9, wet: 1 }).connect(bus);
  await reverb.ready;
  const transport = Tone.getTransport();
  transport.bpm.value = TEMPO;
  let intensity = -1;
  const nodes: Tone.ToneAudioNode[] = [bus, reverb];
  const outputs = new Map<LayerId, Tone.Gain>();
  for (const id of Object.keys(LAYERS) as LayerId[]) {
    const output = new Tone.Gain(0).connect(bus);
    outputs.set(id, output);
    const audible = (): boolean => layerGain(LAYER_MIX[id], intensity) > 0;
    const layer = { theme, output, reverb, transport, audible, intensity: () => intensity };
    nodes.push(output, ...LAYERS[id](layer));
  }
  transport.start();
  return {
    setIntensity(next) {
      if (Math.abs(next - intensity) < MIN_CHANGE) return;
      intensity = next;
      for (const [id, output] of outputs) {
        output.gain.rampTo(layerGain(LAYER_MIX[id], intensity), FADE_SECONDS);
      }
    },
    dispose() {
      transport.stop();
      transport.cancel();
      for (const node of nodes) node.dispose();
    },
  };
}
