import type { PersonalAudioAsset, UploadedSampleOverride } from '../types/audioLibrary';

const DB_NAME = 'shotscript-audio-library-db-v1';
const DB_VERSION = 1;
const STORE_OVERRIDES = 'sample_overrides';
const STORE_PERSONAL = 'personal_assets';

interface StoredOverrideRecord extends UploadedSampleOverride {
  blob: Blob;
}

interface StoredPersonalRecord extends PersonalAudioAsset {
  blob: Blob;
}

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_OVERRIDES)) {
        db.createObjectStore(STORE_OVERRIDES, { keyPath: 'referenceId' });
      }
      if (!db.objectStoreNames.contains(STORE_PERSONAL)) {
        db.createObjectStore(STORE_PERSONAL, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open audio database'));
  });
}

export function probeAudioDuration(blob: Blob): Promise<number> {
  return new Promise((resolve) => {
    if (typeof Audio === 'undefined' || typeof URL === 'undefined') {
      resolve(0);
      return;
    }
    const url = URL.createObjectURL(blob);
    const audio = new Audio();
    const cleanup = () => {
      URL.revokeObjectURL(url);
    };
    audio.onloadedmetadata = () => {
      const dur = Number.isFinite(audio.duration) ? Number(audio.duration.toFixed(1)) : 0;
      cleanup();
      resolve(dur);
    };
    audio.onerror = () => {
      cleanup();
      resolve(0);
    };
    audio.src = url;
  });
}

export async function saveSampleOverride(
  referenceId: string,
  file: File,
): Promise<{ meta: UploadedSampleOverride; objectUrl: string }> {
  const durationSec = await probeAudioDuration(file);
  const meta: UploadedSampleOverride = {
    referenceId,
    fileName: file.name,
    mimeType: file.type || 'audio/mpeg',
    sizeBytes: file.size,
    durationSec,
    uploadedAt: new Date().toISOString(),
  };

  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_OVERRIDES, 'readwrite');
      tx.objectStore(STORE_OVERRIDES).put({ ...meta, blob: file } satisfies StoredOverrideRecord);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fall back to in-memory object URL if IndexedDB is blocked
  }

  return { meta, objectUrl: URL.createObjectURL(file) };
}

export async function loadAllSampleOverrides(): Promise<{
  metas: Record<string, UploadedSampleOverride>;
  urls: Record<string, string>;
}> {
  const metas: Record<string, UploadedSampleOverride> = {};
  const urls: Record<string, string> = {};
  try {
    const db = await openAudioDb();
    const records = await new Promise<StoredOverrideRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_OVERRIDES, 'readonly');
      const req = tx.objectStore(STORE_OVERRIDES).getAll();
      req.onsuccess = () => resolve((req.result ?? []) as StoredOverrideRecord[]);
      req.onerror = () => reject(req.error);
    });
    for (const rec of records) {
      const { blob, ...meta } = rec;
      metas[rec.referenceId] = meta;
      urls[rec.referenceId] = URL.createObjectURL(blob);
    }
  } catch {
    // Ignore when IndexedDB is unavailable
  }
  return { metas, urls };
}

export async function deleteSampleOverride(referenceId: string): Promise<void> {
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_OVERRIDES, 'readwrite');
      tx.objectStore(STORE_OVERRIDES).delete(referenceId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}

export async function savePersonalAudioAsset(
  file: File,
  details: {
    name: string;
    categoryId: PersonalAudioAsset['categoryId'];
    tags: string[];
    notes: string;
  },
): Promise<{ asset: PersonalAudioAsset; objectUrl: string }> {
  const durationSec = await probeAudioDuration(file);
  const asset: PersonalAudioAsset = {
    id: `pa_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: details.name.trim() || file.name.replace(/\.[^.]+$/, ''),
    categoryId: details.categoryId,
    mimeType: file.type || 'audio/mpeg',
    sizeBytes: file.size,
    durationSec,
    tags: details.tags,
    notes: details.notes,
    favorite: false,
    createdAt: new Date().toISOString(),
  };

  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PERSONAL, 'readwrite');
      tx.objectStore(STORE_PERSONAL).put({ ...asset, blob: file } satisfies StoredPersonalRecord);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback in-memory
  }

  return { asset, objectUrl: URL.createObjectURL(file) };
}

export async function updatePersonalAudioAssetMeta(asset: PersonalAudioAsset): Promise<void> {
  try {
    const db = await openAudioDb();
    const existing = await new Promise<StoredPersonalRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_PERSONAL, 'readonly');
      const req = tx.objectStore(STORE_PERSONAL).get(asset.id);
      req.onsuccess = () => resolve(req.result as StoredPersonalRecord | undefined);
      req.onerror = () => reject(req.error);
    });
    if (!existing) return;
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PERSONAL, 'readwrite');
      tx.objectStore(STORE_PERSONAL).put({ ...asset, blob: existing.blob } satisfies StoredPersonalRecord);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}

export async function loadAllPersonalAudioAssets(): Promise<{
  assets: PersonalAudioAsset[];
  urls: Record<string, string>;
}> {
  const assets: PersonalAudioAsset[] = [];
  const urls: Record<string, string> = {};
  try {
    const db = await openAudioDb();
    const records = await new Promise<StoredPersonalRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_PERSONAL, 'readonly');
      const req = tx.objectStore(STORE_PERSONAL).getAll();
      req.onsuccess = () => resolve((req.result ?? []) as StoredPersonalRecord[]);
      req.onerror = () => reject(req.error);
    });
    records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    for (const rec of records) {
      const { blob, ...asset } = rec;
      assets.push(asset);
      urls[rec.id] = URL.createObjectURL(blob);
    }
  } catch {
    // Ignore
  }
  return { assets, urls };
}

export async function deletePersonalAudioAsset(assetId: string): Promise<void> {
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PERSONAL, 'readwrite');
      tx.objectStore(STORE_PERSONAL).delete(assetId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}
