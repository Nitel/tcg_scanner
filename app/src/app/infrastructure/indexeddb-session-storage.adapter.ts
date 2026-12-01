import type { SessionStoragePort } from '../application/ports/session-storage.port';
import { parseTally, type Tally } from '../domain/tally';

const DATABASE = 'tcg-scanner';
const STORE = 'session';
const KEY = 'tally';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Resolves once the transaction is committed, not merely requested. */
async function run<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await openDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(STORE, mode);
      const request = operation(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

/** `SessionStoragePort` on top of IndexedDB. Checked on a device: jsdom has no IndexedDB. */
export class IndexedDbSessionStorageAdapter implements SessionStoragePort {
  async load(): Promise<Tally | undefined> {
    const data: unknown = await run('readonly', (store) => store.get(KEY));
    if (data === undefined) return undefined;
    const tally = parseTally(data);
    if (!tally) throw new Error('Saved session is not readable');
    return tally;
  }

  async save(tally: Tally): Promise<void> {
    await run('readwrite', (store) => store.put(tally, KEY));
  }

  async clear(): Promise<void> {
    await run('readwrite', (store) => store.delete(KEY));
  }
}
