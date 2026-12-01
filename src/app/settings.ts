import { DEFAULT_BINDINGS, type Bindings } from '@/input/bindings';
import type { SaveSlot, SlotSpec } from '@/save/saveSlot';

export interface Settings {
  bindings: Bindings;
  masterVolume: number;
}

export const DEFAULT_SETTINGS: Settings = {
  bindings: DEFAULT_BINDINGS,
  masterVolume: 0.8,
};

export const SETTINGS_SLOT: SlotSpec = { key: 'settings', migrations: [] };

/** Saved settings may predate newer actions or options, so they are layered over the defaults. */
export async function loadSettings(slot: SaveSlot<Partial<Settings>>): Promise<Settings> {
  const saved = (await slot.load()) ?? {};
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    bindings: { ...DEFAULT_BINDINGS, ...saved.bindings },
  };
}
