import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Check, Download, Loader2, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { auth, signInWithGoogle, signOutUser } from './firebase';
import {
  createCloudFavorite,
  createCloudFolder,
  createCloudRevision,
  deleteCloudAssetMeta,
  deleteCloudFavorite,
  deleteCloudFilmProject,
  deleteCloudFolder,
  deleteCloudPackage,
  deleteCloudRevision,
  ensureUserProfile,
  loadCloudRevisions,
  saveCloudAssetMeta,
  saveCloudFilmProject,
  saveCloudPackage,
  saveCloudVideoCorrections,
  subscribeUserFavorites,
  subscribeUserFolders,
  subscribeUserPackages,
  updateCloudFolder,
} from './services/cloudRepo';
import { LOCKER_SHOT_PACKAGE } from './data/lockerPackage';
import type {
  ExportFormat,
  FavoriteSnippet,
  FolderAccent,
  FolderIconKey,
  PackageRevision,
  RepoFolder,
  ShotFilterState,
  ShotItem,
  ShotPackage,
  StudioView,
  StyleGuide,
} from './types/shotPackage';
import type {
  FilmProject,
  FindingCorrection,
  StudioAsset,
  VideoCorrectionsMap,
} from './types/studioEcosystem';
import {
  buildExportFilename,
  calculatePackageStats,
  canMoveFolder,
  filterShots,
  getPackageCoverUrl,
  normalizeShotPackage,
  serializePackage,
  updateShotInPackage,
  type GlobalSearchMatch,
} from './utils/shotLogic';
import {
  createDefaultFilmProject,
  migrateFilmProject,
  migrateStudioAssets,
  migrateVideoCorrections,
} from './utils/studioMigrations';
import { getUnifiedVideoAnalysis } from './utils/unifiedVideoAnalysis';
import { copyTextToClipboard, triggerJsonDownload } from './utils/downloadJson';
import { Sidebar } from './components/Sidebar';
import { ShotBreakdownView } from './components/ShotBreakdownView';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { StudioChatDrawer } from './components/StudioChatDrawer';
import { attachAudioToShotPatch } from './utils/audioLibraryLogic';
import type { AudioLibraryTab, ShotAudioAttachment } from './types/audioLibrary';

// Route-level code splitting for heavy workspace modules (Performance Engineering Section 23)
const StyleGuideView = lazy(() =>
  import('./components/StyleGuideView').then((m) => ({ default: m.StyleGuideView })),
);
const StitchNotesView = lazy(() =>
  import('./components/StitchNotesView').then((m) => ({ default: m.StitchNotesView })),
);
const CinematographyGuideView = lazy(() =>
  import('./components/CinematographyGuideView').then((m) => ({ default: m.CinematographyGuideView })),
);
const AudioDesignLibraryView = lazy(() =>
  import('./components/audio/AudioDesignLibraryView').then((m) => ({ default: m.AudioDesignLibraryView })),
);
const LightingLibraryView = lazy(() =>
  import('./components/libraries/KnowledgeLibraryShell').then((m) => ({ default: m.LightingLibraryView })),
);
const ColorGradingLibraryView = lazy(() =>
  import('./components/libraries/KnowledgeLibraryShell').then((m) => ({ default: m.ColorGradingLibraryView })),
);
const CameraMovementLibraryView = lazy(() =>
  import('./components/libraries/KnowledgeLibraryShell').then((m) => ({ default: m.CameraMovementLibraryView })),
);
const EditingLibraryView = lazy(() =>
  import('./components/libraries/KnowledgeLibraryShell').then((m) => ({ default: m.EditingLibraryView })),
);
const StoryDevelopmentStudioView = lazy(() =>
  import('./components/production/StoryDevelopmentStudioView').then((m) => ({
    default: m.StoryDevelopmentStudioView,
  })),
);
const StoryboardStudioView = lazy(() =>
  import('./components/production/StoryboardStudioView').then((m) => ({
    default: m.StoryboardStudioView,
  })),
);
const CharacterContinuityStudioView = lazy(() =>
  import('./components/production/CharacterContinuityStudioView').then((m) => ({
    default: m.CharacterContinuityStudioView,
  })),
);
const ProductionPlanningStudioView = lazy(() =>
  import('./components/production/ProductionPlanningStudioView').then((m) => ({
    default: m.ProductionPlanningStudioView,
  })),
);
const AiModelPromptStudioView = lazy(() =>
  import('./components/production/AiModelPromptStudioView').then((m) => ({
    default: m.AiModelPromptStudioView,
  })),
);
const FilmAssemblyExportStudioView = lazy(() =>
  import('./components/production/FilmAssemblyExportStudioView').then((m) => ({
    default: m.FilmAssemblyExportStudioView,
  })),
);
const VisualAssetLibraryView = lazy(() =>
  import('./components/assets/VisualAssetLibraryView').then((m) => ({
    default: m.VisualAssetLibraryView,
  })),
);
const ProjectManagementView = lazy(() =>
  import('./components/projects/ProjectManagementView').then((m) => ({
    default: m.ProjectManagementView,
  })),
);
const PromptBuilderView = lazy(() =>
  import('./components/PromptBuilderView').then((m) => ({ default: m.PromptBuilderView })),
);
const FavoritesView = lazy(() =>
  import('./components/FavoritesView').then((m) => ({ default: m.FavoritesView })),
);
const JsonExportView = lazy(() =>
  import('./components/JsonExportView').then((m) => ({ default: m.JsonExportView })),
);
const AnalyzeVideoView = lazy(() =>
  import('./components/AnalyzeVideoView').then((m) => ({ default: m.AnalyzeVideoView })),
);
const DocsLearnView = lazy(() =>
  import('./components/DocsLearnView').then((m) => ({ default: m.DocsLearnView })),
);

const STORAGE_PACKAGES_KEY = 'shotscript-studio-packages-v2';
const LEGACY_PACKAGES_KEY = 'shotscript-studio-packages-v1';
const STORAGE_FOLDERS_KEY = 'shotscript-studio-folders-v2';
const STORAGE_FAVORITES_KEY = 'shotscript-studio-favorites-v2';
const STORAGE_REVISIONS_KEY = 'shotscript-studio-revisions-v2';
const STORAGE_SIDEBAR_COLLAPSED_KEY = 'shotscript-sidebar-collapsed-v1';
const STORAGE_FILM_PROJECTS_KEY = 'shotscript-studio-film-projects-v3';
const STORAGE_VIDEO_CORRECTIONS_KEY = 'shotscript-studio-video-corrections-v3';
const STORAGE_STUDIO_ASSETS_KEY = 'shotscript-studio-assets-v3';

function loadLocalPackages(): ShotPackage[] {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_PACKAGES_KEY) ??
      window.localStorage.getItem(LEGACY_PACKAGES_KEY);
    if (!raw) return [LOCKER_SHOT_PACKAGE];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const normalized = parsed
        .map((item) => normalizeShotPackage(item))
        .filter((item): item is ShotPackage => item !== null);
      if (normalized.length > 0) return normalized;
    }
  } catch {
    // Fall back to default dataset
  }
  return [LOCKER_SHOT_PACKAGE];
}

function loadLocalFolders(): RepoFolder[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_FOLDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((f: Record<string, unknown>) => ({
      id: String(f.id ?? `fld_${Date.now()}`),
      parent_id: typeof f.parent_id === 'string' ? f.parent_id : '',
      name: String(f.name ?? 'Untitled Folder'),
      accent: (f.accent as FolderAccent) ?? 'amber',
      icon: (f.icon as FolderIconKey) ?? 'folder',
      created_at: String(f.created_at ?? ''),
      updated_at: String(f.updated_at ?? ''),
    }));
  } catch {
    return [];
  }
}

function loadLocalFavorites(): FavoriteSnippet[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FavoriteSnippet[]) : [];
  } catch {
    return [];
  }
}

function loadLocalRevisions(): Record<string, PackageRevision[]> {
  try {
    const raw = window.localStorage.getItem(STORAGE_REVISIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, PackageRevision[]>)
      : {};
  } catch {
    return {};
  }
}

function loadLocalFilmProjects(): FilmProject[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_FILM_PROJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const migrated = parsed
          .map((item) => migrateFilmProject(item))
          .filter((item): item is FilmProject => item !== null);
        if (migrated.length > 0) return migrated;
      }
    }
  } catch {
    // fall back to starter original film project
  }
  return [createDefaultFilmProject('Midnight Signal (Original Short)', [LOCKER_SHOT_PACKAGE.id])];
}

function loadLocalVideoCorrections(): VideoCorrectionsMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_VIDEO_CORRECTIONS_KEY);
    if (!raw) return {};
    return migrateVideoCorrections(JSON.parse(raw));
  } catch {
    return {};
  }
}

function loadLocalStudioAssets(): StudioAsset[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_STUDIO_ASSETS_KEY);
    if (!raw) return [];
    return migrateStudioAssets(JSON.parse(raw));
  } catch {
    return [];
  }
}

const VIEW_LABELS: Record<StudioView, string> = {
  analyze: 'Analyze New Video',
  shots: 'Shot Breakdown',
  style_guide: 'Style Guide & Master Bible',
  stitch: 'Stitch Notes',
  cinematography: 'Cinematography Guide',
  audio_library: 'Audio Design Library',
  lighting_library: 'Lighting Design Library',
  color_grading_library: 'Color Grading Library',
  camera_movement_library: 'Camera Movement Library',
  editing_library: 'Editing & Transitions Library',
  story_studio: 'Story Development Studio',
  storyboard_studio: 'Storyboard & Previsualization Studio',
  character_continuity_studio: 'Character & Continuity Studio',
  production_planning_studio: 'Production Planning Studio',
  ai_model_prompt_studio: 'AI Model Prompt Studio',
  film_assembly_studio: 'Film Assembly & Export Studio',
  asset_library: 'Visual Reference & Asset Library',
  prompt_builder: 'Visual Prompt Builder',
  favorites: 'Favorites Vault',
  project_management: 'Project Management',
  json: 'JSON Import / Export',
  docs: 'Learn & Docs',
};

function WorkspaceLoader() {
  return (
    <div className="h-full w-full flex items-center justify-center text-xs text-slate-400 gap-2">
      <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
      <span>Loading studio workspace...</span>
    </div>
  );
}

export default function App() {
  const [packages, setPackages] = useState<ShotPackage[]>(loadLocalPackages);
  const [folders, setFolders] = useState<RepoFolder[]>(loadLocalFolders);
  const [favorites, setFavorites] = useState<FavoriteSnippet[]>(loadLocalFavorites);
  const [revisionsByPkg, setRevisionsByPkg] =
    useState<Record<string, PackageRevision[]>>(loadLocalRevisions);
  const [filmProjects, setFilmProjects] = useState<FilmProject[]>(loadLocalFilmProjects);
  const [activeFilmProjectId, setActiveFilmProjectId] = useState<string>(
    () => loadLocalFilmProjects()[0]?.id ?? '',
  );
  const [videoCorrections, setVideoCorrections] = useState<VideoCorrectionsMap>(
    loadLocalVideoCorrections,
  );
  const [studioAssets, setStudioAssets] = useState<StudioAsset[]>(loadLocalStudioAssets);

  const [activePackageId, setActivePackageId] = useState<string>(
    () => loadLocalPackages()[0]?.id ?? LOCKER_SHOT_PACKAGE.id,
  );
  const [activeFolderFilter, setActiveFolderFilter] = useState<string>('all');
  const [activeView, setActiveView] = useState<StudioView>('shots');
  const [audioLibraryTab, setAudioLibraryTab] = useState<AudioLibraryTab>('overview');
  const [selectedShotNumber, setSelectedShotNumber] = useState<number>(1);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('structured');
  const [filter, setFilter] = useState<ShotFilterState>({
    query: '',
    quickFilter: 'all',
    cutType: 'all',
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_SIDEBAR_COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Firebase Auth & Cloud Sync state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced'>('local');

  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const cloudSaveTimersRef = useRef<Map<string, number>>(new Map());
  const seededCloudUserRef = useRef<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  }, []);

  // Persist desktop sidebar collapse preference
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SIDEBAR_COLLAPSED_KEY, sidebarCollapsed ? '1' : '0');
    } catch {
      // Ignore storage error
    }
  }, [sidebarCollapsed]);

  // Persist local guest fallback cleanly
  useEffect(() => {
    if (user) return;
    try {
      window.localStorage.setItem(STORAGE_PACKAGES_KEY, JSON.stringify(packages));
    } catch {
      // Ignore quota issues
    }
  }, [packages, user]);

  useEffect(() => {
    if (user) return;
    try {
      window.localStorage.setItem(STORAGE_FOLDERS_KEY, JSON.stringify(folders));
    } catch {
      // Ignore
    }
  }, [folders, user]);

  useEffect(() => {
    if (user) return;
    try {
      window.localStorage.setItem(STORAGE_FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore
    }
  }, [favorites, user]);

  useEffect(() => {
    if (user) return;
    try {
      window.localStorage.setItem(STORAGE_REVISIONS_KEY, JSON.stringify(revisionsByPkg));
    } catch {
      // Ignore
    }
  }, [revisionsByPkg, user]);

  // Persist Original Film Projects, Video Corrections, and Studio Assets metadata cleanly
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_FILM_PROJECTS_KEY, JSON.stringify(filmProjects));
    } catch {
      // Ignore storage quota issues
    }
  }, [filmProjects]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_VIDEO_CORRECTIONS_KEY, JSON.stringify(videoCorrections));
    } catch {
      // Ignore
    }
  }, [videoCorrections]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STUDIO_ASSETS_KEY, JSON.stringify(studioAssets));
    } catch {
      // Ignore
    }
  }, [studioAssets]);

  // Cleanup timers on unmount
  useEffect(() => {
    const timersMap = cloudSaveTimersRef.current;
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      for (const id of timersMap.values()) {
        window.clearTimeout(id);
      }
      timersMap.clear();
    };
  }, []);

  // Firebase Auth state listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setSyncStatus('local');
      }
    });
    return () => unsub();
  }, []);

  // Attach Firestore real-time subscriptions only when authReady && verified user
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    setSyncStatus('syncing');
    let unsubFolders: (() => void) | null = null;
    let unsubPackages: (() => void) | null = null;
    let unsubFavorites: (() => void) | null = null;
    let cancelled = false;

    ensureUserProfile(user)
      .then(() => {
        if (cancelled) return;
        unsubFolders = subscribeUserFolders(
          user.uid,
          (cloudFolders) => {
            setFolders(cloudFolders);
          },
          () => showToast('Could not sync folders from cloud.'),
        );

        unsubPackages = subscribeUserPackages(
          user.uid,
          (cloudPackages) => {
            if (cloudPackages.length === 0 && seededCloudUserRef.current !== user.uid) {
              seededCloudUserRef.current = user.uid;
              void saveCloudPackage(user.uid, LOCKER_SHOT_PACKAGE).catch(() => {});
              setPackages([LOCKER_SHOT_PACKAGE]);
            } else if (cloudPackages.length > 0) {
              setPackages(cloudPackages);
              setActivePackageId((curr) =>
                cloudPackages.some((p) => p.id === curr) ? curr : cloudPackages[0].id,
              );
            }
            setSyncStatus('synced');
          },
          () => showToast('Could not sync video packages from cloud.'),
        );

        unsubFavorites = subscribeUserFavorites(
          user.uid,
          (cloudFavs) => setFavorites(cloudFavs),
          () => showToast('Could not sync favorites from cloud.'),
        );
      })
      .catch(() => {
        if (!cancelled) {
          setSyncStatus('local');
          showToast('Cloud profile sync failed — continuing locally.');
        }
      });

    return () => {
      cancelled = true;
      unsubFolders?.();
      unsubPackages?.();
      unsubFavorites?.();
    };
  }, [authReady, user, showToast]);

  const activePackage =
    packages.find((p) => p.id === activePackageId) ?? packages[0] ?? LOCKER_SHOT_PACKAGE;

  // Load cloud revisions when active package changes for signed-in users
  useEffect(() => {
    if (!user || !user.emailVerified) return;
    let cancelled = false;
    loadCloudRevisions(user.uid, activePackage.id)
      .then((revs) => {
        if (!cancelled) {
          setRevisionsByPkg((prev) => ({ ...prev, [activePackage.id]: revs }));
        }
      })
      .catch(() => {
        // Ignore transient revision fetch failure
      });
    return () => {
      cancelled = true;
    };
  }, [user, activePackage.id]);

  // Debounced Firestore save (>= 1.2s) for active package edits
  const scheduleCloudPackageSave = useCallback(
    (pkgToSave: ShotPackage) => {
      if (!user || !user.emailVerified) return;
      const existingTimer = cloudSaveTimersRef.current.get(pkgToSave.id);
      if (existingTimer) window.clearTimeout(existingTimer);
      setSyncStatus('syncing');
      const timerId = window.setTimeout(() => {
        cloudSaveTimersRef.current.delete(pkgToSave.id);
        saveCloudPackage(user.uid, pkgToSave)
          .then(() => setSyncStatus('synced'))
          .catch(() => {
            setSyncStatus('local');
            showToast('Cloud save failed — check connection or sign in again.');
          });
      }, 1200);
      cloudSaveTimersRef.current.set(pkgToSave.id, timerId);
    },
    [user, showToast],
  );

  const filteredShots = useMemo(
    () => filterShots(activePackage.shots, filter),
    [activePackage.shots, filter],
  );

  const stats = useMemo(() => calculatePackageStats(activePackage), [activePackage]);

  const isLockerModified = useMemo(() => {
    if (activePackage.id !== LOCKER_SHOT_PACKAGE.id) return false;
    return JSON.stringify(activePackage) !== JSON.stringify(LOCKER_SHOT_PACKAGE);
  }, [activePackage]);

  // Global keyboard shortcuts: "/" for Global Search, J/K or ArrowUp/ArrowDown for stepping shots
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase() ?? '';
      const isEditing =
        tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable;
      if (isEditing) return;

      if (e.key === '/') {
        e.preventDefault();
        setGlobalSearchOpen(true);
        return;
      }

      if (activeView === 'shots' && filteredShots.length > 0 && !globalSearchOpen) {
        const idx = filteredShots.findIndex((s) => s.shot_number === selectedShotNumber);
        if (e.key === 'j' || e.key === 'ArrowDown') {
          e.preventDefault();
          const next = filteredShots[Math.min(filteredShots.length - 1, Math.max(0, idx + 1))];
          if (next) setSelectedShotNumber(next.shot_number);
        } else if (e.key === 'k' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = filteredShots[Math.max(0, idx - 1)];
          if (prev) setSelectedShotNumber(prev.shot_number);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, filteredShots, selectedShotNumber, globalSearchOpen]);

  const updateActivePackage = (updater: (pkg: ShotPackage) => ShotPackage) => {
    setPackages((prev) =>
      prev.map((pkg) => {
        if (pkg.id !== activePackage.id) return pkg;
        const next = updater(pkg);
        scheduleCloudPackageSave(next);
        return next;
      }),
    );
  };

  const handleUpdateShot = (shotNumber: number, patch: Partial<ShotItem>) => {
    updateActivePackage((pkg) => updateShotInPackage(pkg, shotNumber, patch));
  };

  const handleUpdateStyleGuide = (nextStyleGuide: StyleGuide) => {
    updateActivePackage((pkg) => ({
      ...pkg,
      style_guide: nextStyleGuide,
    }));
  };

  const handleUpdateStitchSummary = (summary: string) => {
    updateActivePackage((pkg) => ({
      ...pkg,
      master_stitch_notes: {
        ...pkg.master_stitch_notes,
        transitions_and_pacing_summary: summary,
      },
    }));
  };

  const handleResetLocker = () => {
    updateActivePackage(() => LOCKER_SHOT_PACKAGE);
    showToast('Restored original 55-shot Locker package.');
  };

  const handleSignIn = async () => {
    setAuthLoading(true);
    try {
      await signInWithGoogle();
      showToast('Signed in — cloud repository sync is active.');
    } catch {
      showToast('Google sign-in was cancelled or blocked by popup settings.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      setPackages(loadLocalPackages());
      setFolders(loadLocalFolders());
      setFavorites(loadLocalFavorites());
      showToast('Signed out — switched back to local browser mode.');
    } catch {
      showToast('Sign-out failed.');
    }
  };

  const handleCreateFolder = async (
    name: string,
    accent: FolderAccent,
    icon: FolderIconKey,
    parentId: string,
  ) => {
    if (user && user.emailVerified) {
      try {
        await createCloudFolder(user.uid, name, accent, icon, parentId);
        showToast(parentId ? `Created subfolder "${name}".` : `Created cloud folder "${name}".`);
      } catch {
        showToast('Failed to create folder.');
      }
      return;
    }
    const now = new Date().toISOString();
    const localFolder: RepoFolder = {
      id: `fld_${Date.now()}`,
      parent_id: parentId,
      name,
      accent,
      icon,
      created_at: now,
      updated_at: now,
    };
    setFolders((prev) => [...prev, localFolder]);
    showToast(parentId ? `Created subfolder "${name}".` : `Created folder "${name}".`);
  };

  const handleMoveFolder = async (folderId: string, targetParentId: string) => {
    if (!canMoveFolder(folders, folderId, targetParentId)) return;
    const now = new Date().toISOString();
    setFolders((prev) =>
      prev.map((f) =>
        f.id === folderId ? { ...f, parent_id: targetParentId, updated_at: now } : f,
      ),
    );
    if (user && user.emailVerified) {
      try {
        await updateCloudFolder(user.uid, folderId, { parentId: targetParentId });
      } catch {
        showToast('Could not update folder nesting in cloud.');
      }
    }
    const targetName = targetParentId
      ? folders.find((f) => f.id === targetParentId)?.name ?? 'folder'
      : 'Root';
    showToast(`Moved folder into ${targetName}.`);
  };

  const handleDeleteFolder = async (folderId: string) => {
    if (activeFolderFilter === folderId) setActiveFolderFilter('all');
    // Unassign packages in this folder
    setPackages((prev) =>
      prev.map((pkg) => {
        if (pkg.folder_id !== folderId) return pkg;
        const updated = { ...pkg, folder_id: '' };
        scheduleCloudPackageSave(updated);
        return updated;
      }),
    );

    // Promote direct child subfolders back to root so none are orphaned
    const childSubfolders = folders.filter((f) => f.parent_id === folderId);
    setFolders((prev) =>
      prev
        .filter((f) => f.id !== folderId)
        .map((f) => (f.parent_id === folderId ? { ...f, parent_id: '' } : f)),
    );

    if (user && user.emailVerified) {
      try {
        for (const child of childSubfolders) {
          await updateCloudFolder(user.uid, child.id, { parentId: '' });
        }
        await deleteCloudFolder(user.uid, folderId);
        showToast('Folder removed.');
      } catch {
        showToast('Could not remove cloud folder.');
      }
      return;
    }
    showToast('Folder removed.');
  };

  const handleMovePackageToFolder = (packageId: string, folderId: string) => {
    setPackages((prev) =>
      prev.map((pkg) => {
        if (pkg.id !== packageId) return pkg;
        const updated = { ...pkg, folder_id: folderId };
        scheduleCloudPackageSave(updated);
        return updated;
      }),
    );
    const folderName = folders.find((f) => f.id === folderId)?.name ?? 'Root';
    showToast(`Moved video to ${folderName}.`);
  };

  const handleUpdatePackageThumbnail = (packageId: string, thumbnailUrl: string) => {
    setPackages((prev) =>
      prev.map((pkg) => {
        if (pkg.id !== packageId) return pkg;
        const updated = { ...pkg, thumbnail_url: thumbnailUrl };
        scheduleCloudPackageSave(updated);
        return updated;
      }),
    );
    showToast('Updated video cover image.');
  };

  const handleDeletePackage = async (packageId: string) => {
    if (packages.length <= 1) return;
    const remaining = packages.filter((p) => p.id !== packageId);
    setPackages(remaining);
    if (activePackageId === packageId && remaining[0]) {
      setActivePackageId(remaining[0].id);
      setSelectedShotNumber(remaining[0].shots[0]?.shot_number ?? 1);
    }
    if (user && user.emailVerified) {
      try {
        await deleteCloudPackage(user.uid, packageId);
      } catch {
        showToast('Could not delete package from cloud.');
      }
    }
    showToast('Video package deleted.');
  };

  const handleSaveFavorite = async (
    snippet: Omit<FavoriteSnippet, 'id' | 'created_at'>,
  ) => {
    if (user && user.emailVerified) {
      try {
        await createCloudFavorite(user.uid, snippet);
        showToast(`Saved "${snippet.title}" to Favorites.`);
      } catch {
        showToast('Failed to save favorite to cloud.');
      }
      return;
    }
    const created: FavoriteSnippet = {
      ...snippet,
      id: `fav_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      created_at: new Date().toISOString(),
    };
    setFavorites((prev) => [created, ...prev]);
    showToast(`Saved "${snippet.title}" to Favorites.`);
  };

  const handleDeleteFavorite = async (favoriteId: string) => {
    if (user && user.emailVerified) {
      try {
        await deleteCloudFavorite(user.uid, favoriteId);
      } catch {
        showToast('Could not delete cloud favorite.');
      }
      return;
    }
    setFavorites((prev) => prev.filter((f) => f.id !== favoriteId));
    showToast('Removed from Favorites.');
  };

  const handleCreateRevision = async (label: string) => {
    const snapshotCopy = JSON.parse(JSON.stringify(activePackage)) as ShotPackage;
    if (user && user.emailVerified) {
      try {
        const rev = await createCloudRevision(user.uid, snapshotCopy, label);
        setRevisionsByPkg((prev) => ({
          ...prev,
          [activePackage.id]: [rev, ...(prev[activePackage.id] ?? [])],
        }));
        showToast(`Saved revision "${label}".`);
      } catch {
        showToast('Failed to save cloud revision.');
      }
      return;
    }

    const localRev: PackageRevision = {
      id: `rev_${Date.now()}`,
      package_id: activePackage.id,
      label,
      shot_count: snapshotCopy.shots.length,
      snapshot: snapshotCopy,
      created_at: new Date().toISOString(),
    };
    setRevisionsByPkg((prev) => ({
      ...prev,
      [activePackage.id]: [localRev, ...(prev[activePackage.id] ?? [])],
    }));
    showToast(`Saved revision "${label}".`);
  };

  const handleRestoreRevision = (rev: PackageRevision) => {
    const restored = JSON.parse(JSON.stringify(rev.snapshot)) as ShotPackage;
    updateActivePackage(() => restored);
    setSelectedShotNumber(restored.shots[0]?.shot_number ?? 1);
    showToast(`Restored snapshot "${rev.label}".`);
  };

  const handleDeleteRevision = async (revisionId: string) => {
    setRevisionsByPkg((prev) => ({
      ...prev,
      [activePackage.id]: (prev[activePackage.id] ?? []).filter((r) => r.id !== revisionId),
    }));
    if (user && user.emailVerified) {
      try {
        await deleteCloudRevision(user.uid, activePackage.id, revisionId);
      } catch {
        showToast('Could not delete cloud snapshot.');
      }
    }
    showToast('Deleted revision snapshot.');
  };

  const handleCopyText = async (key: string, text: string, label: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
      showToast(`Copied ${label} to clipboard.`);
    } else {
      showToast('Clipboard copy failed — select text manually instead.');
    }
  };

  const handleDownloadPrimaryJson = () => {
    const jsonContent = serializePackage(activePackage, { format: exportFormat });
    const filename = buildExportFilename(activePackage, exportFormat);
    triggerJsonDownload(filename, jsonContent);
    showToast(`Downloaded ${filename}`);
  };

  const handleDownloadCustomJson = (filename: string, content: string, label?: string) => {
    triggerJsonDownload(filename, content);
    showToast(`Downloaded ${label ?? filename}`);
  };

  const handlePackageCreated = (created: ShotPackage) => {
    setPackages((prev) => {
      const withoutDup = prev.filter((p) => p.id !== created.id);
      return [created, ...withoutDup];
    });
    if (user && user.emailVerified) {
      void saveCloudPackage(user.uid, created).catch(() => {});
    }
    setActivePackageId(created.id);
    setSelectedShotNumber(created.shots[0]?.shot_number ?? 1);
    setFilter({ query: '', quickFilter: 'all', cutType: 'all' });
    setActiveView('shots');
    showToast(`Loaded ${created.shots.length}-shot package for ${created.title}`);
  };

  const handleImportPackages = (imported: ShotPackage[], targetFolderId: string) => {
    const assigned = imported.map((pkg, idx) => ({
      ...pkg,
      id: packages.some((p) => p.id === pkg.id)
        ? `${pkg.id}_imp_${Date.now()}_${idx}`
        : pkg.id,
      folder_id: targetFolderId || pkg.folder_id || '',
    }));

    setPackages((prev) => [...assigned, ...prev]);
    if (user && user.emailVerified) {
      for (const item of assigned) {
        void saveCloudPackage(user.uid, item).catch(() => {});
      }
    }
    if (assigned[0]) {
      setActivePackageId(assigned[0].id);
      setSelectedShotNumber(assigned[0].shots[0]?.shot_number ?? 1);
    }
    showToast(
      `Imported ${assigned.length} ${assigned.length === 1 ? 'package' : 'packages'} into repository.`,
    );
  };

  const handleSelectPackage = (id: string) => {
    setActivePackageId(id);
    setSelectedShotNumber(1);
    setFilter({ query: '', quickFilter: 'all', cutType: 'all' });
    if (activeView === 'analyze') {
      setActiveView('shots');
    }
  };

  const handleJumpToShot = (shotNumber: number) => {
    setFilter({ query: '', quickFilter: 'all', cutType: 'all' });
    setSelectedShotNumber(shotNumber);
    setActiveView('shots');
  };

  const handleSelectGlobalMatch = (match: GlobalSearchMatch) => {
    setActivePackageId(match.packageId);
    setFilter({ query: '', quickFilter: 'all', cutType: 'all' });
    if (match.matchType === 'shot' && typeof match.shotNumber === 'number') {
      setSelectedShotNumber(match.shotNumber);
      setActiveView('shots');
    } else {
      setActiveView('style_guide');
    }
  };

  const handleOpenAudioLibrary = (tab: AudioLibraryTab = 'overview') => {
    setAudioLibraryTab(tab);
    setActiveView('audio_library');
  };

  const handleAttachAudioToActiveShot = (
    attachment: Omit<ShotAudioAttachment, 'id' | 'attachedAt'>,
  ) => {
    const targetShot =
      activePackage.shots.find((s) => s.shot_number === selectedShotNumber) ??
      activePackage.shots[0];
    if (!targetShot) {
      showToast('No active shot available to attach audio.');
      return;
    }
    handleUpdateShot(targetShot.shot_number, attachAudioToShotPatch(targetShot, attachment));
    showToast(
      `Attached "${attachment.title}" to Shot ${String(targetShot.shot_number).padStart(2, '0')}.`,
    );
  };

  const activeFilmProject =
    filmProjects.find((p) => p.id === activeFilmProjectId) ?? filmProjects[0];

  const unifiedAnalysis = useMemo(
    () => getUnifiedVideoAnalysis(activePackage, videoCorrections[activePackage.id]),
    [activePackage, videoCorrections],
  );

  const handleUpdateFilmProject = useCallback(
    (nextProject: FilmProject) => {
      setFilmProjects((prev) => prev.map((p) => (p.id === nextProject.id ? nextProject : p)));
      if (user && user.emailVerified) {
        void saveCloudFilmProject(user.uid, nextProject).catch(() => {});
      }
    },
    [user],
  );

  const handleCreateFilmProject = useCallback(
    (title: string) => {
      const created = createDefaultFilmProject(title, [activePackage.id]);
      setFilmProjects((prev) => [created, ...prev]);
      setActiveFilmProjectId(created.id);
      if (user && user.emailVerified) {
        void saveCloudFilmProject(user.uid, created).catch(() => {});
      }
      showToast(`Created original film project "${title}".`);
    },
    [activePackage.id, user, showToast],
  );

  const handleDeleteFilmProject = useCallback(
    (projectId: string) => {
      setFilmProjects((prev) => {
        if (prev.length <= 1) return prev;
        const remaining = prev.filter((p) => p.id !== projectId);
        if (activeFilmProjectId === projectId && remaining[0]) {
          setActiveFilmProjectId(remaining[0].id);
        }
        return remaining;
      });
      if (user && user.emailVerified) {
        void deleteCloudFilmProject(user.uid, projectId).catch(() => {});
      }
      showToast('Deleted film project.');
    },
    [activeFilmProjectId, user, showToast],
  );

  const handleSaveFindingCorrection = useCallback(
    (videoId: string, correction: FindingCorrection) => {
      setVideoCorrections((prev) => {
        const nextForVideo = {
          ...(prev[videoId] ?? {}),
          [correction.findingId]: correction,
        };
        if (user && user.emailVerified) {
          void saveCloudVideoCorrections(user.uid, videoId, nextForVideo).catch(() => {});
        }
        return { ...prev, [videoId]: nextForVideo };
      });
      showToast(`Saved ${correction.approvalStatus} review for this video.`);
    },
    [user, showToast],
  );

  const handleAddStudioAsset = useCallback(
    (asset: StudioAsset) => {
      setStudioAssets((prev) => [asset, ...prev]);
      if (user && user.emailVerified) {
        void saveCloudAssetMeta(user.uid, asset).catch(() => {});
      }
    },
    [user],
  );

  const handleUpdateStudioAsset = useCallback(
    (assetId: string, patch: Partial<StudioAsset>) => {
      setStudioAssets((prev) =>
        prev.map((a) => {
          if (a.id !== assetId) return a;
          const updated = { ...a, ...patch };
          if (user && user.emailVerified) {
            void saveCloudAssetMeta(user.uid, updated).catch(() => {});
          }
          return updated;
        }),
      );
    },
    [user],
  );

  const handleDeleteStudioAsset = useCallback(
    (assetId: string) => {
      setStudioAssets((prev) => prev.filter((a) => a.id !== assetId));
      if (user && user.emailVerified) {
        void deleteCloudAssetMeta(user.uid, assetId).catch(() => {});
      }
      showToast('Removed asset from library.');
    },
    [user, showToast],
  );

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0B1120] text-slate-100">
      <Sidebar
        packages={packages}
        folders={folders}
        activePackageId={activePackage.id}
        activeFolderFilter={activeFolderFilter}
        activeView={activeView}
        shotCount={stats.totalShots}
        highRiskCount={stats.highRiskCount}
        favoritesCount={favorites.length}
        isModified={isLockerModified}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileNavOpen}
        user={user}
        authLoading={authLoading}
        syncStatus={syncStatus}
        onSelectPackage={handleSelectPackage}
        onSelectFolderFilter={setActiveFolderFilter}
        onCreateFolder={handleCreateFolder}
        onMoveFolder={handleMoveFolder}
        onDeleteFolder={handleDeleteFolder}
        onMovePackageToFolder={handleMovePackageToFolder}
        onUpdatePackageThumbnail={handleUpdatePackageThumbnail}
        onDeletePackage={handleDeletePackage}
        onSelectView={setActiveView}
        onOpenGlobalSearch={() => setGlobalSearchOpen(true)}
        onResetCurrent={handleResetLocker}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-x-hidden">
        {/* Top bar with persistent Reference Video Switcher & Active Original Film Project */}
        <header className="h-14 shrink-0 px-4 sm:px-6 border-b border-slate-800/90 bg-[#0F172A] flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 shrink-0"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={
                sidebarCollapsed ? 'Expand navigation sidebar' : 'Collapse navigation sidebar'
              }
              aria-expanded={!sidebarCollapsed}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:inline-flex items-center justify-center p-2 -ml-2 rounded-md text-slate-400 hover:text-amber-300 hover:bg-slate-800/70 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <select
                aria-label="Active reference video selector"
                value={activePackage.id}
                onChange={(e) => handleSelectPackage(e.target.value)}
                className="rounded bg-[#0B1120] border border-slate-700/80 hover:border-amber-400/60 px-2 py-1 text-xs font-medium text-amber-200 max-w-[160px] sm:max-w-[230px] truncate focus:outline-none focus:border-amber-400"
                title="Active Reference Video Context"
              >
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    Ref: {p.title}
                  </option>
                ))}
              </select>
              <span className="text-slate-600 hidden md:inline" aria-hidden="true">
                /
              </span>
              <span className="text-slate-300 text-xs font-medium whitespace-nowrap hidden md:inline truncate">
                {VIEW_LABELS[activeView]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeFilmProject && (
              <select
                aria-label="Active original film project selector"
                value={activeFilmProject.id}
                onChange={(e) => setActiveFilmProjectId(e.target.value)}
                className="hidden xl:block rounded bg-[#0B1120] border border-emerald-500/35 px-2.5 py-1.5 text-xs text-emerald-300 max-w-[210px] truncate focus:outline-none focus:border-emerald-400"
                title="Active Original Film Production Project"
              >
                {filmProjects.map((fp) => (
                  <option key={fp.id} value={fp.id}>
                    Film: {fp.title}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={handleDownloadPrimaryJson}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A]"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Download JSON</span>
            </button>
          </div>
        </header>

        {/* Main viewport with route-level Suspense code splitting */}
        <main className="flex-1 min-h-0 min-w-0 overflow-hidden">
          <Suspense fallback={<WorkspaceLoader />}>
            {activeView === 'shots' && (
              <ShotBreakdownView
                pkg={activePackage}
                filteredShots={filteredShots}
                filter={filter}
                selectedShotNumber={selectedShotNumber}
                copiedKey={copiedKey}
                revisions={revisionsByPkg[activePackage.id] ?? []}
                unifiedAnalysis={unifiedAnalysis}
                onChangeFilter={setFilter}
                onSelectShot={setSelectedShotNumber}
                onUpdateShot={handleUpdateShot}
                onCopyText={handleCopyText}
                onDownloadShot={handleDownloadCustomJson}
                onSaveFavorite={handleSaveFavorite}
                onCreateRevision={handleCreateRevision}
                onRestoreRevision={handleRestoreRevision}
                onDeleteRevision={handleDeleteRevision}
                onOpenAudioLibrary={handleOpenAudioLibrary}
                onNavigateView={setActiveView}
              />
            )}

            {activeView === 'style_guide' && (
              <StyleGuideView
                pkg={activePackage}
                allPackages={packages}
                videoTitle={activePackage.title}
                videoCoverUrl={getPackageCoverUrl(activePackage)}
                styleGuide={activePackage.style_guide}
                activeFilmProject={activeFilmProject}
                onSelectPackage={handleSelectPackage}
                onUpdateStyleGuide={handleUpdateStyleGuide}
                onUpdateFilmProject={handleUpdateFilmProject}
                onSaveFavorite={handleSaveFavorite}
                onOpenAudioLibrary={handleOpenAudioLibrary}
              />
            )}

            {activeView === 'stitch' && (
              <StitchNotesView
                pkg={activePackage}
                allPackages={packages}
                notes={activePackage.master_stitch_notes}
                activeFilmProject={activeFilmProject}
                onSelectPackage={handleSelectPackage}
                onUpdateSummary={handleUpdateStitchSummary}
                onJumpToShot={handleJumpToShot}
                onUpdateFilmProject={handleUpdateFilmProject}
              />
            )}

            {activeView === 'cinematography' && (
              <CinematographyGuideView
                pkg={activePackage}
                allPackages={packages}
                unifiedAnalysis={unifiedAnalysis}
                copiedKey={copiedKey}
                onSelectPackage={handleSelectPackage}
                onCopyText={handleCopyText}
                onSaveFindingCorrection={handleSaveFindingCorrection}
                onJumpToShot={handleJumpToShot}
              />
            )}

            {activeView === 'audio_library' && (
              <AudioDesignLibraryView
                activePackage={activePackage}
                allPackages={packages}
                unifiedAnalysis={unifiedAnalysis}
                activeShot={
                  activePackage.shots.find((s) => s.shot_number === selectedShotNumber) ??
                  activePackage.shots[0]
                }
                copiedKey={copiedKey}
                initialTab={audioLibraryTab}
                onSelectPackage={handleSelectPackage}
                onSaveFindingCorrection={handleSaveFindingCorrection}
                onCopyText={handleCopyText}
                onSaveFavorite={handleSaveFavorite}
                onAttachAudioToActiveShot={handleAttachAudioToActiveShot}
                onJumpToShot={handleJumpToShot}
                onNotify={showToast}
              />
            )}

            {activeView === 'lighting_library' && (
              <LightingLibraryView
                analysis={unifiedAnalysis}
                allPackages={packages}
                copiedKey={copiedKey}
                onSelectPackage={handleSelectPackage}
                onJumpToShot={handleJumpToShot}
                onCopyText={handleCopyText}
                onSaveFavorite={handleSaveFavorite}
                onSaveFindingCorrection={handleSaveFindingCorrection}
              />
            )}

            {activeView === 'color_grading_library' && (
              <ColorGradingLibraryView
                analysis={unifiedAnalysis}
                allPackages={packages}
                copiedKey={copiedKey}
                onSelectPackage={handleSelectPackage}
                onJumpToShot={handleJumpToShot}
                onCopyText={handleCopyText}
                onSaveFavorite={handleSaveFavorite}
                onSaveFindingCorrection={handleSaveFindingCorrection}
              />
            )}

            {activeView === 'camera_movement_library' && (
              <CameraMovementLibraryView
                analysis={unifiedAnalysis}
                allPackages={packages}
                copiedKey={copiedKey}
                onSelectPackage={handleSelectPackage}
                onJumpToShot={handleJumpToShot}
                onCopyText={handleCopyText}
                onSaveFavorite={handleSaveFavorite}
                onSaveFindingCorrection={handleSaveFindingCorrection}
              />
            )}

            {activeView === 'editing_library' && (
              <EditingLibraryView
                analysis={unifiedAnalysis}
                allPackages={packages}
                copiedKey={copiedKey}
                onSelectPackage={handleSelectPackage}
                onJumpToShot={handleJumpToShot}
                onCopyText={handleCopyText}
                onSaveFavorite={handleSaveFavorite}
                onSaveFindingCorrection={handleSaveFindingCorrection}
              />
            )}

            {activeView === 'story_studio' && activeFilmProject && (
              <StoryDevelopmentStudioView
                project={activeFilmProject}
                onUpdateProject={handleUpdateFilmProject}
                onOpenStoryboard={() => setActiveView('storyboard_studio')}
                onNotify={showToast}
              />
            )}

            {activeView === 'storyboard_studio' && activeFilmProject && (
              <StoryboardStudioView
                project={activeFilmProject}
                onUpdateProject={handleUpdateFilmProject}
                onOpenAiPromptStudio={() => setActiveView('ai_model_prompt_studio')}
                onNotify={showToast}
              />
            )}

            {activeView === 'character_continuity_studio' && activeFilmProject && (
              <CharacterContinuityStudioView
                project={activeFilmProject}
                onUpdateProject={handleUpdateFilmProject}
                onNotify={showToast}
              />
            )}

            {activeView === 'production_planning_studio' && activeFilmProject && (
              <ProductionPlanningStudioView
                project={activeFilmProject}
                onUpdateProject={handleUpdateFilmProject}
                onNotify={showToast}
              />
            )}

            {activeView === 'ai_model_prompt_studio' && activeFilmProject && (
              <AiModelPromptStudioView
                project={activeFilmProject}
                activePackage={activePackage}
                copiedKey={copiedKey}
                onUpdateProject={handleUpdateFilmProject}
                onCopyText={handleCopyText}
                onNotify={showToast}
              />
            )}

            {activeView === 'film_assembly_studio' && activeFilmProject && (
              <FilmAssemblyExportStudioView
                project={activeFilmProject}
                assets={studioAssets}
                onNotify={showToast}
              />
            )}

            {activeView === 'asset_library' && (
              <VisualAssetLibraryView
                assets={studioAssets}
                projects={filmProjects}
                packages={packages}
                activeProjectId={activeFilmProject?.id ?? ''}
                activePackageId={activePackage.id}
                user={user}
                onAddAsset={handleAddStudioAsset}
                onUpdateAsset={handleUpdateStudioAsset}
                onDeleteAsset={handleDeleteStudioAsset}
                onNotify={showToast}
              />
            )}

            {activeView === 'project_management' && (
              <ProjectManagementView
                projects={filmProjects}
                activeProjectId={activeFilmProject?.id ?? ''}
                packages={packages}
                activePackageId={activePackage.id}
                videoCorrections={videoCorrections}
                assets={studioAssets}
                onSelectProject={setActiveFilmProjectId}
                onCreateProject={handleCreateFilmProject}
                onDeleteProject={handleDeleteFilmProject}
                onSelectPackage={handleSelectPackage}
                onNavigateView={setActiveView}
                onNotify={showToast}
              />
            )}

            {activeView === 'prompt_builder' && (
              <PromptBuilderView
                activePackage={activePackage}
                activeFilmProject={activeFilmProject}
                activeShot={
                  activePackage.shots.find((s) => s.shot_number === selectedShotNumber) ??
                  activePackage.shots[0]
                }
                copiedKey={copiedKey}
                onCopyText={handleCopyText}
                onApplyToActiveShot={(patch) => {
                  const targetNum =
                    activePackage.shots.find((s) => s.shot_number === selectedShotNumber)
                      ?.shot_number ??
                    activePackage.shots[0]?.shot_number ??
                    1;
                  handleUpdateShot(targetNum, patch);
                  setActiveView('shots');
                  showToast(
                    `Applied visual prompt to Shot ${String(targetNum).padStart(2, '0')}.`,
                  );
                }}
                onSaveFavorite={handleSaveFavorite}
                onOpenAudioLibrary={handleOpenAudioLibrary}
              />
            )}

            {activeView === 'favorites' && (
              <FavoritesView
                favorites={favorites}
                copiedKey={copiedKey}
                onCopyText={handleCopyText}
                onDeleteFavorite={handleDeleteFavorite}
              />
            )}

            {activeView === 'json' && (
              <JsonExportView
                pkg={activePackage}
                allPackages={packages}
                folders={folders}
                activeFolderFilter={activeFolderFilter}
                filteredShots={filteredShots}
                exportFormat={exportFormat}
                copiedKey={copiedKey}
                onChangeFormat={setExportFormat}
                onCopyJson={(content) => handleCopyText('full-json', content, 'full JSON package')}
                onDownloadJson={handleDownloadCustomJson}
                onImportPackages={handleImportPackages}
              />
            )}

            {activeView === 'analyze' && (
              <AnalyzeVideoView
                folders={folders}
                existingPackages={packages}
                onSelectExistingPackage={(id) => {
                  handleSelectPackage(id);
                  setActiveView('shots');
                }}
                onPackageCreated={handlePackageCreated}
              />
            )}

            {activeView === 'docs' && (
              <DocsLearnView onOpenAudioLibrary={handleOpenAudioLibrary} />
            )}
          </Suspense>
        </main>
      </div>

      {/* Global Search Modal */}
      <GlobalSearchModal
        open={globalSearchOpen}
        packages={packages}
        onClose={() => setGlobalSearchOpen(false)}
        onSelectMatch={handleSelectGlobalMatch}
      />

      {/* Floating Side AI Film Director Coach Drawer */}
      <StudioChatDrawer
        allPackages={packages}
        activePackage={activePackage}
        activeFilmProject={activeFilmProject}
        activeView={activeView}
        selectedShot={
          activePackage.shots.find((s) => s.shot_number === selectedShotNumber) ??
          activePackage.shots[0]
        }
        onJumpToPackageShot={(pkgId, shotNum) => {
          setActivePackageId(pkgId);
          setFilter({ query: '', quickFilter: 'all', cutType: 'all' });
          setSelectedShotNumber(shotNum);
          setActiveView('shots');
        }}
        onOpenPromptBuilder={() => setActiveView('prompt_builder')}
      />

      {/* Confirmation toast (positioned clear of the bottom-right AI chat button) */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#111827] border border-slate-700 text-xs font-medium text-slate-100 shadow-lg"
        >
          <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
