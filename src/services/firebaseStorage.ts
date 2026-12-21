import {
  deleteObject,
  getDownloadURL,
  getStorage,
  ref,
  uploadBytesResumable,
  type UploadTask,
} from 'firebase/storage';
import { getApps } from 'firebase/app';
import firebaseConfig from '../../firebase-applet-config.json';

export interface StorageUploadHandle {
  cancel: () => void;
  promise: Promise<{ storagePath: string; downloadUrl: string }>;
}

export function isFirebaseStorageConfigured(): boolean {
  return Boolean(firebaseConfig?.storageBucket && getApps().length > 0);
}

/**
 * Resumable upload to Firebase Storage under strict single-owner path:
 * users/{uid}/{folder}/{assetId}_{safeName}
 * Only metadata and storage references are saved in Firestore (never binary media).
 */
export function uploadUserFileToFirebaseStorage(
  uid: string,
  folder: 'assets' | 'videos',
  assetId: string,
  file: File,
  onProgress?: (pct: number) => void,
): StorageUploadHandle {
  if (!isFirebaseStorageConfigured()) {
    return {
      cancel: () => {},
      promise: Promise.reject(
        new Error('Firebase Storage bucket is not configured in firebase-applet-config.json.'),
      ),
    };
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const storagePath = `users/${uid}/${folder}/${assetId}_${safeName}`;
  const storage = getStorage(getApps()[0], `gs://${firebaseConfig.storageBucket}`);
  const storageRef = ref(storage, storagePath);

  const task: UploadTask = uploadBytesResumable(storageRef, file, {
    contentType: file.type || 'application/octet-stream',
    customMetadata: {
      ownerId: uid,
      assetId,
    },
  });

  const promise = new Promise<{ storagePath: string; downloadUrl: string }>((resolve, reject) => {
    task.on(
      'state_changed',
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      (error) => reject(error),
      async () => {
        try {
          const downloadUrl = await getDownloadURL(task.snapshot.ref);
          resolve({ storagePath, downloadUrl });
        } catch (err) {
          reject(err);
        }
      },
    );
  });

  return {
    cancel: () => task.cancel(),
    promise,
  };
}

export async function deleteFirebaseStorageObject(storagePath: string): Promise<void> {
  if (!isFirebaseStorageConfigured() || !storagePath) return;
  const storage = getStorage(getApps()[0], `gs://${firebaseConfig.storageBucket}`);
  await deleteObject(ref(storage, storagePath));
}
