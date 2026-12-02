import { DEFAULT_BINDINGS, type Bindings } from '@/input/bindings';
import { FULL_LOOK } from '@/render/combat/combatScene';
import type { SaveSlot, SlotSpec } from '@/save/saveSlot';
import type { OptionsView } from '@/ui/store';

export type Settings = OptionsView & { bindings: Bindings };

export const DEFAULT_SETTINGS: Settings = {
  bindings: DEFAULT_BINDINGS,
  masterVolume: 0.8,
  musicVolume: 0.8,
  sfxVolume: 1,
  ...FULL_LOOK,
  fastRitual: false,
};

export const SETTINGS_SLOT: SlotSpec = { key: 'settings', migrations: [] };

/** An unreadable save (or one from a newer version) must never stop the game from starting. */
async function readSaved(slot: SaveSlot<Partial<Settings>>): Promise<Partial<Settings>> {
  try {
    return (await slot.load()) ?? {};
  } catch (error) {
    console.warn('Saved settings ignored', error);
    return {};
  }
}

/** Saved settings may predate newer actions or options, so they are layered over the defaults. */
export async function loadSettings(slot: SaveSlot<Partial<Settings>>): Promise<Settings> {
  const saved = await readSaved(slot);
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    bindings: { ...DEFAULT_BINDINGS, ...saved.bindings },
  };
}
