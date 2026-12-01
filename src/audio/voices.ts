import { SOUNDS, VOICE_LIMITS, type Category, type SfxId } from './sounds';
import { renderSound } from './synth';

/**
 * The sound player (GDD §14.11): sounds are rendered once into buffers, then replayed with a
 * little pitch variation; past a category's voice limit, new sounds of it are skipped.
 */
export interface Voices {
  bake(): Promise<void>;
  /** `pitch` multiplies the playback rate (2 is an octave up). */
  play(
    output: { context: AudioContext; sfx: AudioNode },
    sound: { id: SfxId; pitch?: number },
  ): void;
}

export function createVoices(): Voices {
  let buffers = new Map<SfxId, AudioBuffer>();
  const ringing: Record<Category, number> = {
    shot: 0,
    impact: 0,
    death: 0,
    magic: 0,
    event: 0,
    ui: 0,
  };
  return {
    async bake() {
      const ids = Object.keys(SOUNDS) as SfxId[];
      const rendered = await Promise.all(ids.map((id) => renderSound(SOUNDS[id].spec)));
      buffers = new Map(ids.map((id, index) => [id, rendered[index] as AudioBuffer]));
    },
    play({ context, sfx }, { id, pitch = 1 }) {
      const sound = SOUNDS[id];
      const buffer = buffers.get(id);
      if (context.state !== 'running' || !buffer) return;
      if (ringing[sound.category] >= VOICE_LIMITS[sound.category]) return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = pitch * (1 + (Math.random() * 2 - 1) * sound.variation);
      source.connect(sfx);
      ringing[sound.category] += 1;
      source.onended = () => {
        ringing[sound.category] -= 1;
      };
      source.start();
    },
  };
}
