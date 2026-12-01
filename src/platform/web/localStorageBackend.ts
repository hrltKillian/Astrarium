import { createMemoryStorage, fromSyncStore, type StorageBackend } from '../storage';

/**
 * Web backend. Saves are small (well under the localStorage quota), so no IndexedDB layer is needed (KISS).
 * When storage is blocked (sandboxed iframe, privacy mode) the game still runs, without persistence.
 */
export function createLocalStorageBackend(): StorageBackend {
  try {
    return fromSyncStore(window.localStorage, 'astrarium:');
  } catch (error) {
    console.warn('localStorage unavailable, saves will not persist', error);
    return createMemoryStorage();
  }
}
