import { useEffect, useState } from 'react';
import {
  BookOpen,
  Camera,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  ClipboardList,
  Cloud,
  CloudOff,
  FileJson,
  Film,
  Flame,
  Folder,
  FolderKanban,
  FolderPlus,
  GitMerge,
  Globe,
  GraduationCap,
  GripVertical,
  Headphones,
  ImagePlus,
  Images,
  Layers,
  Lightbulb,
  LogIn,
  LogOut,
  Move,
  Music,
  Package,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  Plus,
  PlusCircle,
  Rocket,
  RotateCcw,
  Scissors,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  FolderAccent,
  FolderIconKey,
  RepoFolder,
  ShotPackage,
  StudioView,
} from '../types/shotPackage';
import { canMoveFolder, getFolderDescendantIds, getPackageCoverUrl } from '../utils/shotLogic';
import { STUDIO_PLATES } from '../data/cinemaVisuals';

interface SidebarProps {
  packages: ShotPackage[];
  folders: RepoFolder[];
  activePackageId: string;
  activeFolderFilter: string; // 'all' | 'uncategorized' | folderId
  activeView: StudioView;
  shotCount: number;
  highRiskCount: number;
  favoritesCount: number;
  isModified: boolean;
  collapsed: boolean;
  mobileOpen: boolean;
  user: User | null;
  authLoading: boolean;
  syncStatus: 'local' | 'syncing' | 'synced';
  onSelectPackage: (id: string) => void;
  onSelectFolderFilter: (folderId: string) => void;
  onCreateFolder: (
    name: string,
    accent: FolderAccent,
    icon: FolderIconKey,
    parentId: string,
  ) => void;
  onMoveFolder: (folderId: string, targetParentId: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onMovePackageToFolder: (packageId: string, folderId: string) => void;
  onUpdatePackageThumbnail: (packageId: string, thumbnailUrl: string) => void;
  onDeletePackage: (packageId: string) => void;
  onSelectView: (view: StudioView) => void;
  onOpenGlobalSearch: () => void;
  onResetCurrent: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

const ACCENT_DOT: Record<FolderAccent, string> = {
  amber: 'bg-amber-400',
  teal: 'bg-teal-400',
  sky: 'bg-sky-400',
  rose: 'bg-rose-400',
  violet: 'bg-violet-400',
  slate: 'bg-slate-400',
};

const ACCENT_TEXT: Record<FolderAccent, string> = {
  amber: 'text-amber-400',
  teal: 'text-teal-400',
  sky: 'text-sky-400',
  rose: 'text-rose-400',
  violet: 'text-violet-400',
  slate: 'text-slate-400',
};

const FOLDER_ICON_MAP: Record<FolderIconKey, typeof Folder> = {
  folder: Folder,
  film: Film,
  sparkles: Sparkles,
  clapperboard: Clapperboard,
  camera: Camera,
  flame: Flame,
  globe: Globe,
  music: Music,
  star: Star,
  rocket: Rocket,
};

const FOLDER_ICON_KEYS: FolderIconKey[] = [
  'folder',
  'film',
  'clapperboard',
  'camera',
  'sparkles',
  'flame',
  'globe',
  'music',
  'star',
  'rocket',
];

function compressCoverFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 320;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas error'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => reject(new Error('Invalid image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Read error'));
    reader.readAsDataURL(file);
  });
}

export function Sidebar({
  packages,
  folders,
  activePackageId,
  activeFolderFilter,
  activeView,
  shotCount,
  highRiskCount,
  favoritesCount,
  isModified,
  collapsed,
  mobileOpen,
  user,
  authLoading,
  syncStatus,
  onSelectPackage,
  onSelectFolderFilter,
  onCreateFolder,
  onMoveFolder,
  onDeleteFolder,
  onMovePackageToFolder,
  onUpdatePackageThumbnail,
  onDeletePackage,
  onSelectView,
  onOpenGlobalSearch,
  onResetCurrent,
  onSignIn,
  onSignOut,
  onToggleCollapse,
  onCloseMobile,
}: SidebarProps) {
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [creatingParentId, setCreatingParentId] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderAccent, setNewFolderAccent] = useState<FolderAccent>('amber');
  const [newFolderIcon, setNewFolderIcon] = useState<FolderIconKey>('folder');
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);
  const [coverEditPkgId, setCoverEditPkgId] = useState<string | null>(null);
  const [coverUrlInput, setCoverUrlInput] = useState('');

  // Close mobile overlay drawer on Escape key
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const toggleExpand = (folderId: string) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [folderId]: !(prev[folderId] ?? true),
    }));
  };

  // Count videos inside a folder AND its nested subfolders
  const countFolderPackages = (folderId: string) => {
    const desc = getFolderDescendantIds(folders, folderId);
    desc.add(folderId);
    return packages.filter((p) => p.folder_id && desc.has(p.folder_id)).length;
  };

  const visiblePackages = packages.filter((pkg) => {
    if (activeFolderFilter === 'all') return true;
    if (activeFolderFilter === 'uncategorized') return !pkg.folder_id;
    const desc = getFolderDescendantIds(folders, activeFolderFilter);
    desc.add(activeFolderFilter);
    return Boolean(pkg.folder_id && desc.has(pkg.folder_id));
  });

  const handleOpenCreateForm = (parentId = '') => {
    setCreatingParentId(parentId);
    setCreatingFolder(true);
    if (parentId) {
      setExpandedFolders((prev) => ({ ...prev, [parentId]: true }));
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    onCreateFolder(trimmed, newFolderAccent, newFolderIcon, creatingParentId);
    setNewFolderName('');
    setCreatingParentId('');
    setCreatingFolder(false);
  };

  // HTML5 Drag-and-Drop handlers for both Videos and Folders
  const handleDropOnTarget = (e: React.DragEvent, targetFolderId: string) => {
    e.preventDefault();
    setDragOverTarget(null);
    const dragType = e.dataTransfer.getData('application/x-shotscript-type');
    const dragId = e.dataTransfer.getData('application/x-shotscript-id');
    if (!dragId) return;

    if (dragType === 'package') {
      onMovePackageToFolder(dragId, targetFolderId);
    } else if (dragType === 'folder') {
      if (canMoveFolder(folders, dragId, targetFolderId)) {
        onMoveFolder(dragId, targetFolderId);
        if (targetFolderId) {
          setExpandedFolders((prev) => ({ ...prev, [targetFolderId]: true }));
        }
      }
    }
  };

  const renderFolderTree = (parentId: string, depth = 0): React.ReactNode => {
    const children = folders.filter((f) => (f.parent_id || '') === parentId);
    if (children.length === 0) return null;

    return children.map((folder) => {
      const hasSubfolders = folders.some((f) => f.parent_id === folder.id);
      const isExpanded = expandedFolders[folder.id] ?? true;
      const count = countFolderPackages(folder.id);
      const active = activeFolderFilter === folder.id;
      const isDropHover = dragOverTarget === folder.id;
      const IconComp = FOLDER_ICON_MAP[folder.icon] ?? Folder;

      return (
        <div key={folder.id}>
          <div
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/x-shotscript-type', 'folder');
              e.dataTransfer.setData('application/x-shotscript-id', folder.id);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverTarget(folder.id);
            }}
            onDragLeave={() => {
              if (dragOverTarget === folder.id) setDragOverTarget(null);
            }}
            onDrop={(e) => handleDropOnTarget(e, folder.id)}
            style={{ paddingLeft: `${8 + depth * 14}px` }}
            className={`group flex items-center justify-between rounded-md pr-2 py-1.5 text-xs transition-colors ${
              isDropHover
                ? 'bg-amber-500/20 ring-1 ring-amber-400 text-amber-200'
                : active
                  ? 'bg-slate-800/80 text-slate-100 font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center gap-1 min-w-0 flex-1">
              {hasSubfolders ? (
                <button
                  type="button"
                  onClick={() => toggleExpand(folder.id)}
                  aria-label={isExpanded ? 'Collapse subfolders' : 'Expand subfolders'}
                  className="p-0.5 text-slate-500 hover:text-slate-200 shrink-0"
                >
                  {isExpanded ? (
                    <ChevronDown className="h-3 w-3" />
                  ) : (
                    <ChevronRight className="h-3 w-3" />
                  )}
                </button>
              ) : (
                <span className="w-4 shrink-0" />
              )}

              <button
                type="button"
                onClick={() => onSelectFolderFilter(folder.id)}
                className="flex-1 flex items-center gap-1.5 min-w-0 text-left"
              >
                <IconComp
                  className={`h-3.5 w-3.5 shrink-0 ${ACCENT_TEXT[folder.accent] ?? 'text-amber-400'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{folder.name}</span>
              </button>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <span className="font-mono text-[10px] tabular-nums text-slate-500">{count}</span>
              <button
                type="button"
                onClick={() => handleOpenCreateForm(folder.id)}
                aria-label={`Add subfolder inside ${folder.name}`}
                title="Add subfolder"
                className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-0.5 text-slate-500 hover:text-amber-300 transition-opacity"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteFolder(folder.id)}
                aria-label={`Delete folder ${folder.name}`}
                title="Delete folder"
                className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-0.5 text-slate-500 hover:text-rose-400 transition-opacity"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>

          {hasSubfolders && isExpanded && renderFolderTree(folder.id, depth + 1)}
        </div>
      );
    });
  };

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    analysis: true,
    libraries: true,
    production: true,
    assets: true,
  });

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  type NavEntry = {
    id: StudioView;
    label: string;
    icon: typeof Film;
    count?: number;
  };

  const workspaceGroups: Array<{
    id: string;
    label: string;
    accent: string;
    items: NavEntry[];
  }> = [
    {
      id: 'analysis',
      label: 'A. Film Analysis',
      accent: 'text-amber-400',
      items: [
        { id: 'analyze', label: 'Analyze New Video', icon: PlusCircle },
        { id: 'shots', label: 'Shot Breakdown', icon: Film, count: shotCount },
        { id: 'style_guide', label: 'Style Guide & Bible', icon: Layers },
        { id: 'stitch', label: 'Stitch Notes', icon: GitMerge, count: highRiskCount },
      ],
    },
    {
      id: 'libraries',
      label: 'B. Knowledge Libraries',
      accent: 'text-sky-400',
      items: [
        { id: 'cinematography', label: 'Cinematography Guide', icon: Camera },
        { id: 'audio_library', label: 'Audio Design Library', icon: Headphones },
        { id: 'lighting_library', label: 'Lighting Design Library', icon: Lightbulb },
        { id: 'color_grading_library', label: 'Color Grading Library', icon: Palette },
        { id: 'camera_movement_library', label: 'Camera Movement Library', icon: Move },
        { id: 'editing_library', label: 'Editing & Transitions', icon: Scissors },
      ],
    },
    {
      id: 'production',
      label: 'C. Original Film Production',
      accent: 'text-emerald-400',
      items: [
        { id: 'story_studio', label: 'Story Development', icon: PenTool },
        { id: 'storyboard_studio', label: 'Storyboard & Previs', icon: Clapperboard },
        { id: 'character_continuity_studio', label: 'Character & Continuity', icon: ShieldCheck },
        { id: 'production_planning_studio', label: 'Production Planning', icon: ClipboardList },
        { id: 'ai_model_prompt_studio', label: 'AI Model Prompt Studio', icon: Sparkles },
        { id: 'film_assembly_studio', label: 'Film Assembly & Export', icon: Package },
      ],
    },
    {
      id: 'assets',
      label: 'D. Assets, Projects & Docs',
      accent: 'text-violet-400',
      items: [
        { id: 'asset_library', label: 'Visual Reference & Assets', icon: Images },
        { id: 'prompt_builder', label: 'Visual Prompt Builder', icon: Wand2 },
        { id: 'favorites', label: 'Favorites Vault', icon: Star, count: favoritesCount },
        { id: 'project_management', label: 'Project Management', icon: FolderKanban },
        { id: 'json', label: 'JSON Import / Export', icon: FileJson },
        { id: 'docs', label: 'Learn & Docs (36 Ch)', icon: GraduationCap },
      ],
    },
  ];

  const navItems: NavEntry[] = workspaceGroups.flatMap((g) => g.items);

  const parentFolderName = creatingParentId
    ? folders.find((f) => f.id === creatingParentId)?.name
    : null;

  const sidebarContent = (
    <aside className="w-[274px] shrink-0 h-full bg-[#0F172A] border-r border-slate-800/90 flex flex-col">
      {/* Brand header */}
      <div className="h-14 px-4 border-b border-slate-800/90 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-7 w-7 rounded-md bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
            <BookOpen className="h-4 w-4 text-amber-400" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-100 leading-none truncate">
              ShotScript Studio
            </p>
            <p className="text-[11px] text-slate-400 mt-1 leading-none truncate">
              AI Film Learning &amp; Production
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label="Collapse navigation sidebar"
          title="Collapse sidebar to icon rail"
          className="hidden lg:inline-flex p-1.5 rounded-md text-slate-400 hover:text-amber-300 hover:bg-slate-800/60 transition-colors shrink-0"
        >
          <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 shrink-0"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Global Search button */}
      <div className="px-3 pt-3 pb-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenGlobalSearch();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-[#0B1120] border border-slate-800 hover:border-slate-700 text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          <span className="inline-flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <span className="truncate">Search all videos...</span>
          </span>
          <kbd className="font-mono text-[10px] text-slate-500 border border-slate-700/80 rounded px-1.5 py-0.5 shrink-0">
            /
          </kbd>
        </button>
      </div>

      {/* Scrollable middle: 4 Expandable Workspaces + Nested Folders + Visual Video Packages */}
      <div className="flex-1 min-h-0 overflow-y-auto studio-scroll px-3 py-2 space-y-4">
        {/* 4 Expandable Workspace Groups */}
        <nav className="space-y-3" aria-label="Studio workspace views">
          {workspaceGroups.map((group) => {
            const isOpen = openGroups[group.id] ?? true;
            return (
              <div key={group.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="w-full px-2 py-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <span className={group.accent}>{group.label}</span>
                  {isOpen ? (
                    <ChevronDown className="h-3 w-3 text-slate-500" />
                  ) : (
                    <ChevronRight className="h-3 w-3 text-slate-500" />
                  )}
                </button>
                {isOpen && (
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeView === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onSelectView(item.id);
                            onCloseMobile();
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                            active
                              ? 'bg-slate-800/90 text-amber-300'
                              : 'text-slate-300 hover:bg-slate-800/45 hover:text-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`h-3.5 w-3.5 shrink-0 ${
                                active ? 'text-amber-400' : 'text-slate-400'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {typeof item.count === 'number' && item.count > 0 && (
                            <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">
                              {item.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Nested Repository Folders (Drag & Drop + Icons + Subfolders) */}
        <div>
          <div className="px-2 pb-1.5 flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
              Repository Folders
            </p>
            <button
              type="button"
              onClick={() =>
                creatingFolder ? setCreatingFolder(false) : handleOpenCreateForm('')
              }
              aria-label="Create new folder"
              className="text-slate-400 hover:text-amber-300 transition-colors"
              title="New root folder"
            >
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {creatingFolder && (
            <form
              onSubmit={handleCreateSubmit}
              className="mb-2.5 p-2.5 rounded-lg bg-[#0B1120] border border-slate-700 space-y-2.5"
            >
              <p className="text-[10px] font-mono text-amber-400">
                {parentFolderName ? `Subfolder inside "${parentFolderName}"` : 'New Root Folder'}
              </p>
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="e.g. Sci-Fi Shorts"
                maxLength={60}
                autoFocus
                className="w-full rounded bg-[#111827] border border-slate-700 px-2 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/70"
              />

              {/* Icon Picker */}
              <div>
                <p className="text-[10px] text-slate-400 mb-1">Choose Folder Icon:</p>
                <div className="grid grid-cols-5 gap-1">
                  {FOLDER_ICON_KEYS.map((iconKey) => {
                    const IconComp = FOLDER_ICON_MAP[iconKey];
                    const selected = newFolderIcon === iconKey;
                    return (
                      <button
                        key={iconKey}
                        type="button"
                        onClick={() => setNewFolderIcon(iconKey)}
                        aria-label={`Folder icon ${iconKey}`}
                        className={`p-1.5 rounded flex items-center justify-center border transition-colors ${
                          selected
                            ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                            : 'bg-[#111827] border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <IconComp className="h-3.5 w-3.5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color Accent + Submit */}
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-1.5">
                  {(['amber', 'teal', 'sky', 'rose', 'violet'] as FolderAccent[]).map((acc) => (
                    <button
                      key={acc}
                      type="button"
                      onClick={() => setNewFolderAccent(acc)}
                      aria-label={`Folder color ${acc}`}
                      className={`h-3.5 w-3.5 rounded-full ${ACCENT_DOT[acc]} ${
                        newFolderAccent === acc
                          ? 'ring-2 ring-white ring-offset-1 ring-offset-[#0B1120]'
                          : 'opacity-60'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCreatingFolder(false)}
                    className="px-2 py-1 text-[11px] text-slate-400 hover:text-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-semibold"
                  >
                    Add
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="space-y-0.5">
            {/* Root / All Videos Drop Target */}
            <button
              type="button"
              onClick={() => onSelectFolderFilter('all')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverTarget('__root__');
              }}
              onDragLeave={() => {
                if (dragOverTarget === '__root__') setDragOverTarget(null);
              }}
              onDrop={(e) => handleDropOnTarget(e, '')}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                dragOverTarget === '__root__'
                  ? 'bg-amber-500/20 ring-1 ring-amber-400 text-amber-200'
                  : activeFolderFilter === 'all'
                    ? 'bg-slate-800/80 text-slate-100 font-medium'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Folder className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span className="truncate">All Videos (Root)</span>
              </span>
              <span className="font-mono text-[10px] tabular-nums text-slate-500">
                {packages.length}
              </span>
            </button>

            {renderFolderTree('', 0)}

            {folders.length > 0 && (
              <p className="px-2 pt-1 text-[10px] text-slate-500">
                Tip: Drag videos or folders onto any folder to organize.
              </p>
            )}
          </div>
        </div>

        {/* Video Repository List WITH COVER IMAGE THUMBNAILS + DRAGGABLE */}
        <div>
          <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
            Video Packages ({visiblePackages.length})
          </p>
          <div className="space-y-1.5">
            {visiblePackages.length === 0 ? (
              <p className="px-2.5 py-2 text-[11px] text-slate-500">
                No videos in this folder yet. Drag a video here!
              </p>
            ) : (
              visiblePackages.map((pkg) => {
                const isSelected = pkg.id === activePackageId;
                const coverUrl = getPackageCoverUrl(pkg) || STUDIO_PLATES.lockerStudyImg;
                const editingCover = coverEditPkgId === pkg.id;

                return (
                  <div
                    key={pkg.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/x-shotscript-type', 'package');
                      e.dataTransfer.setData('application/x-shotscript-id', pkg.id);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    className={`rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-[#111827] border-amber-500/45'
                        : 'bg-[#0B1120]/40 border-slate-800/70 hover:bg-slate-800/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPackage(pkg.id);
                        onCloseMobile();
                      }}
                      className="w-full text-left p-2 flex items-center gap-2.5"
                    >
                      <GripVertical
                        className="h-3.5 w-3.5 text-slate-600 shrink-0 cursor-grab"
                        aria-hidden="true"
                      />
                      <div className="w-12 h-8 rounded overflow-hidden border border-slate-800 bg-slate-950 shrink-0">
                        <img
                          src={coverUrl}
                          alt={pkg.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-xs font-medium truncate ${
                            isSelected ? 'text-slate-100' : 'text-slate-300'
                          }`}
                        >
                          {pkg.title}
                        </p>
                        <p className="text-[10px] font-mono tabular-nums text-slate-500 mt-0.5">
                          {pkg.shots.length} shots · {pkg.total_runtime_label}
                        </p>
                      </div>
                    </button>

                    {isSelected && (
                      <div className="px-2.5 pb-2 pt-1.5 border-t border-slate-800/80 space-y-2">
                        <div className="flex items-center justify-between gap-1.5">
                          <select
                            aria-label="Assign video to folder"
                            value={pkg.folder_id ?? ''}
                            onChange={(e) => onMovePackageToFolder(pkg.id, e.target.value)}
                            className="flex-1 min-w-0 rounded bg-[#0B1120] border border-slate-800 px-1.5 py-1 text-[11px] text-slate-300 focus:outline-none focus:border-amber-500/60"
                          >
                            <option value="">Root / No Folder</option>
                            {folders.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.parent_id ? `↳ ${f.name}` : f.name}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setCoverEditPkgId(editingCover ? null : pkg.id);
                              setCoverUrlInput(pkg.thumbnail_url ?? '');
                            }}
                            title="Set custom video cover image"
                            aria-label="Set video cover image"
                            className="p-1 rounded text-slate-400 hover:text-amber-300 hover:bg-slate-800/70 shrink-0"
                          >
                            <ImagePlus className="h-3.5 w-3.5" />
                          </button>
                          {packages.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onDeletePackage(pkg.id)}
                              aria-label={`Delete ${pkg.title}`}
                              title="Delete package"
                              className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800/70 shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>

                        {editingCover && (
                          <div className="space-y-1.5 p-2 rounded bg-[#0B1120] border border-slate-800">
                            <input
                              type="url"
                              value={coverUrlInput}
                              onChange={(e) => setCoverUrlInput(e.target.value)}
                              placeholder="Paste cover image URL..."
                              className="w-full rounded bg-[#111827] border border-slate-700 px-2 py-1 text-[11px] text-slate-200"
                            />
                            <div className="flex items-center justify-between gap-1.5">
                              <label className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-200 cursor-pointer">
                                Upload Cover
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    try {
                                      const dataUrl = await compressCoverFile(file);
                                      onUpdatePackageThumbnail(pkg.id, dataUrl);
                                      setCoverEditPkgId(null);
                                    } catch {
                                      // ignore
                                    }
                                  }}
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdatePackageThumbnail(pkg.id, coverUrlInput.trim());
                                  setCoverEditPkgId(null);
                                }}
                                className="px-2 py-1 rounded bg-amber-500 text-slate-950 text-[10px] font-semibold"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {isModified && (
            <button
              type="button"
              onClick={onResetCurrent}
              className="mt-2 w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-800 hover:border-slate-700 text-[11px] text-slate-400 hover:text-slate-200 transition-colors"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset Locker edits</span>
            </button>
          )}
        </div>
      </div>

      {/* Cloud Sync / Google Sign-In Footer */}
      <div className="p-3 border-t border-slate-800/90 bg-[#0B1120]/70 shrink-0 space-y-2">
        {user ? (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-100 truncate">
                {user.displayName || user.email}
              </p>
              <p className="text-[11px] text-emerald-400 flex items-center gap-1 mt-0.5">
                <Cloud className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{syncStatus === 'syncing' ? 'Syncing cloud...' : 'Cloud repo synced'}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800 shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <CloudOff className="h-3 w-3 text-slate-500 shrink-0" aria-hidden="true" />
              <span>Local browser mode</span>
            </p>
            <button
              type="button"
              disabled={authLoading}
              onClick={onSignIn}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-100 transition-colors disabled:opacity-60"
            >
              <LogIn className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>{authLoading ? 'Signing in...' : 'Sign in for Cloud Sync'}</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );

  const compactRailContent = (
    <aside
      aria-label="Compact navigation rail"
      className="w-[64px] shrink-0 h-full bg-[#0F172A] border-r border-slate-800/90 flex flex-col items-center"
    >
      {/* Expand button header */}
      <div className="h-14 w-full border-b border-slate-800/90 flex items-center justify-center shrink-0">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label="Expand navigation sidebar"
          title="Expand sidebar"
          className="h-9 w-9 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-300 hover:bg-amber-500/25 flex items-center justify-center transition-colors"
        >
          <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Search icon */}
      <div className="pt-3 pb-2 shrink-0">
        <button
          type="button"
          onClick={onOpenGlobalSearch}
          aria-label="Search all videos"
          title="Search all videos (/)"
          className="h-9 w-9 rounded-lg bg-[#0B1120] border border-slate-800 hover:border-slate-600 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Compact workspace icons */}
      <nav
        aria-label="Studio workspace views"
        className="flex-1 min-h-0 w-full overflow-y-auto studio-scroll px-2 py-2 flex flex-col items-center gap-1"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              title={
                typeof item.count === 'number' && item.count > 0
                  ? `${item.label} (${item.count})`
                  : item.label
              }
              className={`relative h-10 w-10 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
                active
                  ? 'bg-amber-500/20 border border-amber-500/45 text-amber-300'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {typeof item.count === 'number' && item.count > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-slate-800 border border-slate-700 font-mono text-[9px] font-semibold text-slate-200 flex items-center justify-center tabular-nums">
                  {item.count > 99 ? '99+' : item.count}
                </span>
              )}
            </button>
          );
        })}

        <div className="w-7 h-px bg-slate-800 my-1.5 shrink-0" aria-hidden="true" />

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label="Expand folders and video packages"
          title={`Folders & Videos (${packages.length}) — click to expand`}
          className="h-10 w-10 rounded-lg text-slate-400 hover:bg-slate-800/60 hover:text-amber-300 flex items-center justify-center transition-colors shrink-0"
        >
          <Folder className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>

      {/* Bottom compact cloud / auth footer */}
      <div className="w-full py-3 border-t border-slate-800/90 bg-[#0B1120]/70 flex flex-col items-center gap-2 shrink-0">
        {user ? (
          <>
            <span
              title={syncStatus === 'syncing' ? 'Syncing cloud...' : 'Cloud repo synced'}
              className="h-8 w-8 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 flex items-center justify-center"
            >
              <Cloud className="h-4 w-4" aria-hidden="true" />
            </span>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              title={`Sign out (${user.displayName || user.email || 'Account'})`}
              className="h-8 w-8 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 flex items-center justify-center"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={authLoading}
            onClick={onSignIn}
            aria-label="Sign in for Cloud Sync"
            title="Local browser mode — click to Sign in for Cloud Sync"
            className="h-9 w-9 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-400 flex items-center justify-center transition-colors disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop docked push-layout sidebar (never overlaps workspace) */}
      <div
        className={`hidden lg:flex h-full shrink-0 transition-[width] duration-200 ease-out overflow-hidden ${
          collapsed ? 'w-[64px]' : 'w-[274px]'
        }`}
      >
        {collapsed ? compactRailContent : sidebarContent}
      </div>

      {/* Narrow viewport slide-over drawer with backdrop click + Escape close */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
