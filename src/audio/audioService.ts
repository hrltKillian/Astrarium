import type { World } from '@/sim/world';
import { soundsOf } from './fxSounds';
import type { GenerativeMusic } from './music/generativeMusic';
import { actTheme } from './music/theme';
import type { SfxId } from './sounds';
import { createVoices } from './voices';

/**
 * The game's audio (GDD §12, §14.11): the sounds on one bus, baked when audio unlocks; the
 * generative music on another, following the combat's intensity.
 */
export interface AudioService {
  /** Must be called from a user gesture: browsers keep audio suspended until then. */
  unlock(): void;
  /** `pitch` multiplies the playback rate (2 is an octave up). */
  playSfx(id: SfxId, pitch?: number): void;
  /** Plays the sounds of the tick that just ran. */
  hear(world: World): void;
  /** Combat intensity in [0, 1]; the music follows it once loaded (GDD §14.11). */
  setMusicIntensity(intensity: number): void;
  musicIntensity(): number;
}

interface Mixer {
  context: AudioContext;
  sfx: GainNode;
  music: GainNode;
}

const MUSIC_SHARE = 0.8;

function createMixer(volume: number): Mixer {
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = volume;
  master.connect(context.destination);
  const sfx = context.createGain();
  const music = context.createGain();
  music.gain.value = MUSIC_SHARE;
  sfx.connect(master);
  music.connect(master);
  return { context, sfx, music };
}

/** `musicSeed` names the act whose musical theme plays (one theme per act). */
export function createAudioService(volume: number, musicSeed: string): AudioService {
  let mixer: Mixer | null = null;
  let music: GenerativeMusic | null = null;
  const voices = createVoices();
  let intensity = 0;

  const start = async ({ context, music: bus }: Mixer): Promise<void> => {
    await voices.bake();
    const { createGenerativeMusic } = await import('./music/generativeMusic');
    music = await createGenerativeMusic(context, bus, actTheme(musicSeed));
    music.setIntensity(intensity);
  };

  const playSfx = (id: SfxId, pitch?: number): void => {
    if (mixer) voices.play(mixer, { id, pitch });
  };

  return {
    unlock() {
      if (!mixer) {
        mixer = createMixer(volume);
        start(mixer).catch((error: unknown) => {
          console.warn('Audio partly unavailable', error);
        });
      }
      if (mixer.context.state === 'suspended') void mixer.context.resume();
    },
    playSfx,
    hear(world) {
      for (const id of soundsOf(world)) playSfx(id);
    },
    setMusicIntensity(next) {
      intensity = next;
      music?.setIntensity(next);
    },
    musicIntensity: () => intensity,
  };
}

/** Unlocks audio on the first click or key press anywhere on the page. */
export function unlockOnFirstGesture(audio: AudioService): void {
  const unlock = (): void => {
    audio.unlock();
  };
  window.addEventListener('pointerdown', unlock, { once: true });
  window.addEventListener('keydown', unlock, { once: true });
}
