import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  FavoriteSnippet,
  FolderAccent,
  PackageRevision,
  RepoFolder,
  ShotPackage,
} from '../types/shotPackage';
import { calculatePackageStats, normalizeShotPackage } from '../utils/shotLogic';

function safeDocId(raw: string, prefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 110);
  return cleaned || `${prefix}_${Date.now()}`;
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    const displayName = (user.displayName || user.email?.split('@')[0] || 'Director').slice(0, 120);
    const email = (user.email || 'user@example.com').slice(0, 254);

    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeUserFolders(
  uid: string,
  onData: (folders: RepoFolder[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/folders`;
  const q = query(collection(db, 'users', uid, 'folders'), orderBy('name', 'asc'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const folders: RepoFolder[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id ?? d.id),
          parent_id: typeof data.parentId === 'string' ? data.parentId : '',
          name: String(data.name ?? 'Untitled Folder'),
          accent: (data.accent as FolderAccent) || 'amber',
          icon: (data.icon as RepoFolder['icon']) || 'folder',
          created_at:
            data.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
          updated_at:
            data.updatedAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
        };
      });
      onData(folders);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

export async function createCloudFolder(
  uid: string,
  name: string,
  accent: FolderAccent,
  icon: RepoFolder['icon'] = 'folder',
  parentId = '',
): Promise<RepoFolder> {
  const id = safeDocId(`fld_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, 'fld');
  const path = `users/${uid}/folders/${id}`;
  const trimmedName = name.trim().slice(0, 80) || 'New Collection';

  try {
    await setDoc(doc(db, 'users', uid, 'folders', id), {
      id,
      ownerId: uid,
      parentId,
      name: trimmedName,
      accent,
      icon,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const now = new Date().toISOString();
    return {
      id,
      parent_id: parentId,
      name: trimmedName,
      accent,
      icon,
      created_at: now,
      updated_at: now,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateCloudFolder(
  uid: string,
  folderId: string,
  patch: Partial<{ name: string; accent: FolderAccent; icon: RepoFolder['icon']; parentId: string }>,
): Promise<void> {
  const path = `users/${uid}/folders/${folderId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (typeof patch.name === 'string') payload.name = patch.name.trim().slice(0, 80) || 'Untitled Folder';
    if (patch.accent) payload.accent = patch.accent;
    if (patch.icon) payload.icon = patch.icon;
    if (typeof patch.parentId === 'string') payload.parentId = patch.parentId;
    await updateDoc(doc(db, 'users', uid, 'folders', folderId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteCloudFolder(uid: string, folderId: string): Promise<void> {
  const path = `users/${uid}/folders/${folderId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'folders', folderId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeUserPackages(
  uid: string,
  onData: (packages: ShotPackage[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/packages`;
  const q = query(
    collection(db, 'users', uid, 'packages'),
    orderBy('updatedAt', 'desc'),
    limit(50),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ShotPackage[] = [];
      for (const d of snapshot.docs) {
        const data = d.data();
        if (typeof data.payloadJson === 'string') {
          try {
            const parsed = JSON.parse(data.payloadJson);
            const normalized = normalizeShotPackage(parsed);
            if (normalized) {
              normalized.id = String(data.id ?? d.id);
              normalized.folder_id = typeof data.folderId === 'string' ? data.folderId : '';
              items.push(normalized);
            }
          } catch {
            // Skip malformed package doc
          }
        }
      }
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

export async function saveCloudPackage(uid: string, pkg: ShotPackage): Promise<void> {
  const packageId = safeDocId(pkg.id, 'pkg');
  const path = `users/${uid}/packages/${packageId}`;
  const cleanPkg: ShotPackage = { ...pkg, id: packageId, folder_id: pkg.folder_id ?? '' };
  const payloadJson = JSON.stringify(cleanPkg);
  if (payloadJson.length > 445000) {
    throw new Error('Package JSON exceeds cloud document size limit (445 KB).');
  }

  const stats = calculatePackageStats(cleanPkg);
  const ref = doc(db, 'users', uid, 'packages', packageId);

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        id: packageId,
        ownerId: uid,
        folderId: cleanPkg.folder_id ?? '',
        videoTitle: cleanPkg.title.slice(0, 200) || 'Untitled Video',
        sourceUrl: cleanPkg.source_url.slice(0, 1000),
        shotCount: stats.totalShots,
        approvedCount: stats.approvedCount,
        highRiskCount: stats.highRiskCount,
        payloadJson,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        folderId: cleanPkg.folder_id ?? '',
        videoTitle: cleanPkg.title.slice(0, 200) || 'Untitled Video',
        sourceUrl: cleanPkg.source_url.slice(0, 1000),
        shotCount: stats.totalShots,
        approvedCount: stats.approvedCount,
        highRiskCount: stats.highRiskCount,
        payloadJson,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCloudPackage(uid: string, packageId: string): Promise<void> {
  const safeId = safeDocId(packageId, 'pkg');
  const path = `users/${uid}/packages/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'packages', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function loadCloudRevisions(
  uid: string,
  packageId: string,
): Promise<PackageRevision[]> {
  const safePkgId = safeDocId(packageId, 'pkg');
  const path = `users/${uid}/packages/${safePkgId}/revisions`;
  try {
    const q = query(
      collection(db, 'users', uid, 'packages', safePkgId, 'revisions'),
      orderBy('createdAt', 'desc'),
      limit(30),
    );
    const snap = await getDocs(q);
    const revisions: PackageRevision[] = [];
    for (const d of snap.docs) {
      const data = d.data();
      if (typeof data.payloadJson === 'string') {
        try {
          const parsed = normalizeShotPackage(JSON.parse(data.payloadJson));
          if (parsed) {
            revisions.push({
              id: String(data.id ?? d.id),
              package_id: safePkgId,
              label: String(data.label ?? 'Snapshot'),
              shot_count: Number(data.shotCount) || parsed.shots.length,
              snapshot: parsed,
              created_at:
                data.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
            });
          }
        } catch {
          // Skip invalid revision
        }
      }
    }
    return revisions;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createCloudRevision(
  uid: string,
  pkg: ShotPackage,
  label: string,
): Promise<PackageRevision> {
  const safePkgId = safeDocId(pkg.id, 'pkg');
  const revId = safeDocId(`rev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, 'rev');
  const path = `users/${uid}/packages/${safePkgId}/revisions/${revId}`;
  const cleanLabel = label.trim().slice(0, 120) || 'Manual Snapshot';
  const payloadJson = JSON.stringify(pkg);

  try {
    await setDoc(doc(db, 'users', uid, 'packages', safePkgId, 'revisions', revId), {
      id: revId,
      ownerId: uid,
      packageId: safePkgId,
      label: cleanLabel,
      shotCount: pkg.shots.length,
      payloadJson,
      createdAt: serverTimestamp(),
    });
    return {
      id: revId,
      package_id: safePkgId,
      label: cleanLabel,
      shot_count: pkg.shots.length,
      snapshot: pkg,
      created_at: new Date().toISOString(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteCloudRevision(
  uid: string,
  packageId: string,
  revisionId: string,
): Promise<void> {
  const safePkgId = safeDocId(packageId, 'pkg');
  const path = `users/${uid}/packages/${safePkgId}/revisions/${revisionId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'packages', safePkgId, 'revisions', revisionId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeUserFavorites(
  uid: string,
  onData: (favorites: FavoriteSnippet[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/favorites`;
  const q = query(
    collection(db, 'users', uid, 'favorites'),
    orderBy('createdAt', 'desc'),
    limit(100),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const favs: FavoriteSnippet[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id ?? d.id),
          category: (data.category as FavoriteSnippet['category']) || 'prompt',
          title: String(data.title ?? 'Saved Snippet'),
          content: String(data.content ?? ''),
          source_video_title: String(data.sourceVideoTitle ?? ''),
          shot_number: Number(data.shotNumber) || 0,
          created_at:
            data.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
        };
      });
      onData(favs);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

export async function createCloudFavorite(
  uid: string,
  snippet: Omit<FavoriteSnippet, 'id' | 'created_at'>,
): Promise<FavoriteSnippet> {
  const id = safeDocId(`fav_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, 'fav');
  const path = `users/${uid}/favorites/${id}`;

  try {
    await setDoc(doc(db, 'users', uid, 'favorites', id), {
      id,
      ownerId: uid,
      category: snippet.category,
      title: snippet.title.trim().slice(0, 140) || 'Saved Snippet',
      content: snippet.content.trim().slice(0, 4000) || '-',
      sourceVideoTitle: snippet.source_video_title.slice(0, 200),
      shotNumber: Math.max(0, Math.min(500, Math.round(snippet.shot_number))),
      createdAt: serverTimestamp(),
    });
    return {
      ...snippet,
      id,
      created_at: new Date().toISOString(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteCloudFavorite(uid: string, favoriteId: string): Promise<void> {
  const path = `users/${uid}/favorites/${favoriteId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'favorites', favoriteId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ============================================================================
// DOMAIN 3 & ECOSYSTEM CLOUD PERSISTENCE (METADATA ONLY — NO LARGE BINARIES)
// ============================================================================

export async function saveCloudFilmProject(
  uid: string,
  project: { id: string; title: string; status: string; originalShots: unknown[] },
): Promise<void> {
  const projectId = safeDocId(project.id, 'proj');
  const path = `users/${uid}/filmProjects/${projectId}`;
  const payloadJson = JSON.stringify(project);
  if (payloadJson.length > 445000) {
    throw new Error('Film project JSON exceeds cloud size limit (445 KB).');
  }
  try {
    await setDoc(doc(db, 'users', uid, 'filmProjects', projectId), {
      id: projectId,
      ownerId: uid,
      title: project.title.slice(0, 200) || 'Untitled Film Project',
      status: project.status || 'planned',
      shotCount: project.originalShots.length,
      payloadJson,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCloudFilmProject(uid: string, projectId: string): Promise<void> {
  const safeId = safeDocId(projectId, 'proj');
  const path = `users/${uid}/filmProjects/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'filmProjects', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveCloudAssetMeta(
  uid: string,
  asset: { id: string; name: string; type: string },
): Promise<void> {
  const assetId = safeDocId(asset.id, 'ast');
  const path = `users/${uid}/assets/${assetId}`;
  const payloadJson = JSON.stringify(asset);
  if (payloadJson.length > 24000) {
    throw new Error('Asset metadata exceeds 24 KB limit.');
  }
  try {
    await setDoc(doc(db, 'users', uid, 'assets', assetId), {
      id: assetId,
      ownerId: uid,
      name: asset.name.slice(0, 240) || 'Asset',
      type: asset.type,
      payloadJson,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCloudAssetMeta(uid: string, assetId: string): Promise<void> {
  const safeId = safeDocId(assetId, 'ast');
  const path = `users/${uid}/assets/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'assets', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveCloudVideoCorrections(
  uid: string,
  packageId: string,
  correctionsForVideo: Record<string, unknown>,
): Promise<void> {
  const safePkgId = safeDocId(packageId, 'pkg');
  const path = `users/${uid}/videoCorrections/${safePkgId}`;
  const payloadJson = JSON.stringify(correctionsForVideo);
  if (payloadJson.length > 115000) {
    throw new Error('Corrections payload exceeds 115 KB limit.');
  }
  try {
    await setDoc(doc(db, 'users', uid, 'videoCorrections', safePkgId), {
      packageId: safePkgId,
      ownerId: uid,
      payloadJson,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}
