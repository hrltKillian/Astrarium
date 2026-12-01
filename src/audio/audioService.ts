import { SFX, type SfxId } from './sfx';

export interface AudioService {
  /** Must be called from a user gesture: browsers keep audio suspended until then. */
  unlock(): void;
  playSfx(id: SfxId): void;
  setMasterVolume(volume: number): void;
}

export function createAudioService(initialVolume: number): AudioService {
  let volume = initialVolume;
  let context: AudioContext | null = null;
  let master: GainNode | null = null;

  return {
    unlock() {
      if (!context) {
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = volume;
        master.connect(context.destination);
      }
      if (context.state === 'suspended') void context.resume();
    },
    playSfx(id) {
      if (context?.state !== 'running' || !master) return;
      SFX[id](context, master);
    },
    setMasterVolume(nextVolume) {
      volume = nextVolume;
      if (master) master.gain.value = nextVolume;
    },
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
