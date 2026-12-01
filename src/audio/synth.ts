/**
 * The sound synthesiser (GDD §12, §14.11): a sound is data — tones and noise with an envelope,
 * a pitch sweep and a filter — rendered once into an AudioBuffer, then only replayed.
 */
export type Wave = OscillatorType | 'noise';

export interface Voice {
  readonly wave: Wave;
  /** Hz at the start; noise ignores it unless filtered. */
  readonly frequency: number;
  /** Frequency at the end, as a ratio of the start (a fall below 1, a rise above). */
  readonly sweep?: number;
  readonly gain: number;
  /** Seconds. */
  readonly attack: number;
  readonly decay: number;
  /** Starts this many seconds after the sound. */
  readonly delay?: number;
}

export interface SoundSpec {
  readonly voices: readonly Voice[];
  /** Low-pass (or high-pass) colour of the whole sound. */
  readonly filter?: { readonly type: BiquadFilterType; readonly frequency: number };
}

const SAMPLE_RATE = 44_100;
const TAIL = 0.05;

function lengthOf(spec: SoundSpec): number {
  return (
    Math.max(...spec.voices.map((voice) => (voice.delay ?? 0) + voice.attack + voice.decay)) + TAIL
  );
}

function noiseBuffer(context: BaseAudioContext, seconds: number): AudioBuffer {
  const buffer = context.createBuffer(
    1,
    Math.ceil(seconds * context.sampleRate),
    context.sampleRate,
  );
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index++) data[index] = Math.random() * 2 - 1;
  return buffer;
}

function sourceOf(
  context: OfflineAudioContext,
  voice: Voice,
  start: number,
): AudioScheduledSourceNode {
  const end = start + voice.attack + voice.decay;
  if (voice.wave === 'noise') {
    const noise = context.createBufferSource();
    noise.buffer = noiseBuffer(context, end - start + TAIL);
    return noise;
  }
  const oscillator = context.createOscillator();
  oscillator.type = voice.wave;
  oscillator.frequency.setValueAtTime(voice.frequency, start);
  if (voice.sweep)
    oscillator.frequency.exponentialRampToValueAtTime(voice.frequency * voice.sweep, end);
  return oscillator;
}

function scheduleVoice(context: OfflineAudioContext, voice: Voice, output: AudioNode): void {
  const start = voice.delay ?? 0;
  const envelope = context.createGain();
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(voice.gain, start + voice.attack);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + voice.attack + voice.decay);
  const source = sourceOf(context, voice, start);
  source.connect(envelope).connect(output);
  source.start(start);
  source.stop(start + voice.attack + voice.decay + TAIL);
}

export async function renderSound(spec: SoundSpec): Promise<AudioBuffer> {
  const context = new OfflineAudioContext(1, Math.ceil(lengthOf(spec) * SAMPLE_RATE), SAMPLE_RATE);
  let output: AudioNode = context.destination;
  if (spec.filter) {
    const filter = context.createBiquadFilter();
    filter.type = spec.filter.type;
    filter.frequency.value = spec.filter.frequency;
    filter.connect(context.destination);
    output = filter;
  }
  for (const voice of spec.voices) scheduleVoice(context, voice, output);
  return context.startRendering();
}
