import type { StudioAsset } from '../types/studioEcosystem';

const DB_NAME = 'shotscript-studio-assets-db-v1';
const DB_VERSION = 1;
const STORE_BLOBS = 'asset_blobs';

interface StoredAssetBlob {
  id: string;
  blob: Blob;
  mimeType: string;
}

function openAssetDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_BLOBS)) {
        db.createObjectStore(STORE_BLOBS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open studio assets database'));
  });
}

export async function saveStudioAssetBlob(id: string, file: Blob): Promise<string> {
  try {
    const db = await openAssetDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_BLOBS, 'readwrite');
      tx.objectStore(STORE_BLOBS).put({
        id,
        blob: file,
        mimeType: file.type || 'application/octet-stream',
      } satisfies StoredAssetBlob);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fall back to session object URL if IndexedDB is blocked
  }
  return URL.createObjectURL(file);
}

export async function loadStudioAssetBlobUrls(
  assets: StudioAsset[],
): Promise<Record<string, string>> {
  const urls: Record<string, string> = {};
  try {
    const db = await openAssetDb();
    const records = await new Promise<StoredAssetBlob[]>((resolve, reject) => {
      const tx = db.transaction(STORE_BLOBS, 'readonly');
      const req = tx.objectStore(STORE_BLOBS).getAll();
      req.onsuccess = () => resolve((req.result ?? []) as StoredAssetBlob[]);
      req.onerror = () => reject(req.error);
    });
    const byId = new Map(records.map((r) => [r.id, r]));
    for (const asset of assets) {
      if (asset.storageBackend === 'indexeddb') {
        const rec = byId.get(asset.id);
        if (rec?.blob) {
          urls[asset.id] = URL.createObjectURL(rec.blob);
        }
      } else if (asset.externalUrl) {
        urls[asset.id] = asset.externalUrl;
      }
    }
  } catch {
    for (const asset of assets) {
      if (asset.externalUrl) urls[asset.id] = asset.externalUrl;
    }
  }
  return urls;
}

export async function deleteStudioAssetBlob(id: string): Promise<void> {
  try {
    const db = await openAssetDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_BLOBS, 'readwrite');
      tx.objectStore(STORE_BLOBS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

export function revokeObjectUrls(urlMap: Record<string, string>): void {
  for (const url of Object.values(urlMap)) {
    if (url.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }
  }
}
