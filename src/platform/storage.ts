/** Asynchronous key-value storage: one interface for the web backend now and the Electron (files) backend later. */
export interface StorageBackend {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

/** Minimal synchronous store shape, matching the DOM `Storage` interface. */
export interface SyncStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Adapts any synchronous store to the asynchronous `StorageBackend`, with an optional key prefix. */
export function fromSyncStore(store: SyncStore, keyPrefix = ''): StorageBackend {
  return {
    get: (key) => Promise.resolve(store.getItem(keyPrefix + key)),
    set: (key, value) => {
      store.setItem(keyPrefix + key, value);
      return Promise.resolve();
    },
    remove: (key) => {
      store.removeItem(keyPrefix + key);
      return Promise.resolve();
    },
  };
}

/** In-memory backend for tests and headless simulation. */
export function createMemoryStorage(): StorageBackend {
  const entries = new Map<string, string>();
  return fromSyncStore({
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: (key) => entries.delete(key),
  });
}
