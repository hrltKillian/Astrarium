import { describe, expect, it } from 'vitest';
import { DEFAULT_BINDINGS } from '@/input/bindings';
import { createMemoryStorage } from '@/platform/storage';
import { createSaveSlot } from '@/save/saveSlot';
import { DEFAULT_SETTINGS, loadSettings, SETTINGS_SLOT, type Settings } from './settings';

function createSlot() {
  return createSaveSlot<Partial<Settings>>(createMemoryStorage(), SETTINGS_SLOT);
}

describe('loadSettings', () => {
  it('returns the defaults when nothing is saved', async () => {
    expect(await loadSettings(createSlot())).toEqual(DEFAULT_SETTINGS);
  });

  it('falls back to the defaults when the save cannot be read', async () => {
    const broken = {
      load: () => Promise.reject(new Error('newer schema')),
      save: () => Promise.resolve(),
      clear: () => Promise.resolve(),
    };
    expect(await loadSettings(broken)).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps saved values and fills in missing bindings', async () => {
    const slot = createSlot();
    await slot.save({
      masterVolume: 0.3,
      bindings: { ...DEFAULT_BINDINGS, togglePause: ['KeyP'] },
    });
    const settings = await loadSettings(slot);
    expect(settings.masterVolume).toBe(0.3);
    expect(settings.bindings.togglePause).toEqual(['KeyP']);
    expect(settings.bindings.speed2).toEqual(DEFAULT_BINDINGS.speed2);
  });
});
