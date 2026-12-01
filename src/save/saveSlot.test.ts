import { describe, expect, it } from 'vitest';
import { createMemoryStorage } from '@/platform/storage';
import { createSaveSlot, migrate, type SlotSpec } from './saveSlot';

const NO_MIGRATIONS: SlotSpec = { key: 'test', migrations: [] };

describe('migrate', () => {
  const migrations = [
    (data: unknown) => ({ ...(data as object), v2: true }),
    (data: unknown) => ({ ...(data as object), v3: true }),
  ];

  it('applies only the missing migrations, in order', () => {
    expect(migrate({ schemaVersion: 1, data: {} }, migrations)).toEqual({ v2: true, v3: true });
    expect(migrate({ schemaVersion: 2, data: { v2: true } }, migrations)).toEqual({
      v2: true,
      v3: true,
    });
  });

  it('refuses saves from a newer game version', () => {
    expect(() => migrate({ schemaVersion: 9, data: {} }, migrations)).toThrow();
  });
});

describe('createSaveSlot', () => {
  it('round-trips data', async () => {
    const slot = createSaveSlot<{ gold: number }>(createMemoryStorage(), NO_MIGRATIONS);
    await slot.save({ gold: 150 });
    expect(await slot.load()).toEqual({ gold: 150 });
  });

  it('returns null when nothing was saved', async () => {
    expect(await createSaveSlot(createMemoryStorage(), NO_MIGRATIONS).load()).toBeNull();
  });

  it('falls back to the previous save when the main copy is corrupted', async () => {
    const storage = createMemoryStorage();
    const slot = createSaveSlot<number>(storage, NO_MIGRATIONS);
    await slot.save(1);
    await slot.save(2);
    await storage.set('test', '{corrupted');
    expect(await slot.load()).toBe(1);
  });

  it('ignores envelopes whose schema version is not a positive integer', async () => {
    const storage = createMemoryStorage();
    await storage.set('test', JSON.stringify({ schemaVersion: 0, data: 1 }));
    expect(await createSaveSlot<number>(storage, NO_MIGRATIONS).load()).toBeNull();
  });

  it('clears both copies', async () => {
    const slot = createSaveSlot<number>(createMemoryStorage(), NO_MIGRATIONS);
    await slot.save(1);
    await slot.save(2);
    await slot.clear();
    expect(await slot.load()).toBeNull();
  });
});
