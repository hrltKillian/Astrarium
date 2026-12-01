import type { GenerativeMusic } from './music/generativeMusic';
import { actTheme } from './music/theme';
import { SFX, type SfxId } from './sfx';

export interface AudioService {
  /** Must be called from a user gesture: browsers keep audio suspended until then. */
  unlock(): void;
  playSfx(id: SfxId): void;
  /** Combat intensity in [0, 1]; the music follows it once loaded (GDD §14.11). */
  setMusicIntensity(intensity: number): void;
  musicIntensity(): number;
}

/** `musicSeed` names the act whose musical theme plays (one theme per act). */
export function createAudioService(volume: number, musicSeed: string): AudioService {
  let context: AudioContext | null = null;
  let master: GainNode | null = null;
  let music: GenerativeMusic | null = null;
  let intensity = 0;

  const startMusic = async (audio: AudioContext, output: AudioNode): Promise<void> => {
    const { createGenerativeMusic } = await import('./music/generativeMusic');
    music = await createGenerativeMusic(audio, output, actTheme(musicSeed));
    music.setIntensity(intensity);
  };

  return {
    unlock() {
      if (!context) {
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = volume;
        master.connect(context.destination);
        startMusic(context, master).catch((error: unknown) => {
          console.warn('Music unavailable', error);
        });
      }
      if (context.state === 'suspended') void context.resume();
    },
    playSfx(id) {
      if (context?.state !== 'running' || !master) return;
      SFX[id](context, master);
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
