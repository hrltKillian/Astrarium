import type { StorageBackend } from '@/platform/storage';

/** Upgrades data saved with schema version `index + 1` to version `index + 2`. */
export type Migration = (data: unknown) => unknown;

export interface SlotSpec {
  key: string;
  migrations: readonly Migration[];
}

export interface SaveEnvelope {
  schemaVersion: number;
  data: unknown;
}

export interface SaveSlot<T> {
  load(): Promise<T | null>;
  save(data: T): Promise<void>;
  clear(): Promise<void>;
}

export function currentVersion(spec: SlotSpec): number {
  return spec.migrations.length + 1;
}

/** Applies, in order, every migration the envelope has not been through yet. */
export function migrate(envelope: SaveEnvelope, migrations: readonly Migration[]): unknown {
  if (envelope.schemaVersion > migrations.length + 1) {
    throw new Error(`Save schema v${envelope.schemaVersion} is newer than this game version`);
  }
  return migrations
    .slice(envelope.schemaVersion - 1)
    .reduce((data, migration) => migration(data), envelope.data);
}

function isEnvelope(value: unknown): value is SaveEnvelope {
  return (
    typeof value === 'object' &&
    value !== null &&
    'data' in value &&
    'schemaVersion' in value &&
    typeof value.schemaVersion === 'number' &&
    Number.isInteger(value.schemaVersion) &&
    value.schemaVersion >= 1
  );
}

function parseEnvelope(raw: string | null): SaveEnvelope | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isEnvelope(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** A versioned save slot that keeps the previous valid save as a backup in case the main copy is corrupted. */
export function createSaveSlot<T>(storage: StorageBackend, spec: SlotSpec): SaveSlot<T> {
  const backupKey = `${spec.key}.backup`;
  return {
    async load() {
      const envelope =
        parseEnvelope(await storage.get(spec.key)) ?? parseEnvelope(await storage.get(backupKey));
      return envelope ? (migrate(envelope, spec.migrations) as T) : null;
    },
    async save(data) {
      const previous = await storage.get(spec.key);
      if (previous !== null && parseEnvelope(previous)) await storage.set(backupKey, previous);
      const envelope: SaveEnvelope = { schemaVersion: currentVersion(spec), data };
      await storage.set(spec.key, JSON.stringify(envelope));
    },
    async clear() {
      await storage.remove(spec.key);
      await storage.remove(backupKey);
    },
  };
}
