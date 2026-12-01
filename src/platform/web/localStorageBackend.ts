import { fromSyncStore, type StorageBackend } from '../storage';

/** Web backend. Saves are small (well under the localStorage quota), so no IndexedDB layer is needed (KISS). */
export function createLocalStorageBackend(): StorageBackend {
  return fromSyncStore(window.localStorage, 'astrarium:');
}
