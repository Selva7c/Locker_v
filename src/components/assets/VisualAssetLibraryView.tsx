import { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Cloud,
  Eye,
  FileText,
  Film,
  HardDrive,
  Image as ImageIcon,
  Music,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { ShotPackage } from '../../types/shotPackage';
import type { FilmProject, StudioAsset, StudioAssetType } from '../../types/studioEcosystem';
import {
  deleteStudioAssetBlob,
  loadStudioAssetBlobUrls,
  revokeObjectUrls,
  saveStudioAssetBlob,
} from '../../utils/studioAssetDb';
import {
  deleteFirebaseStorageObject,
  isFirebaseStorageConfigured,
  uploadUserFileToFirebaseStorage,
} from '../../services/firebaseStorage';

interface VisualAssetLibraryViewProps {
  assets: StudioAsset[];
  projects: FilmProject[];
  packages: ShotPackage[];
  activeProjectId: string;
  activePackageId: string;
  user: User | null;
  onAddAsset: (asset: StudioAsset) => void;
  onUpdateAsset: (assetId: string, patch: Partial<StudioAsset>) => void;
  onDeleteAsset: (assetId: string) => void;
  onNotify: (msg: string) => void;
}

const ASSET_TYPES: Array<{ id: StudioAssetType; label: string; category: string }> = [
  { id: 'image', label: 'Reference Image', category: 'Visuals' },
  { id: 'video_reference', label: 'Video Reference', category: 'Video' },
  { id: 'audio', label: 'Audio Track', category: 'Audio' },
  { id: 'foley', label: 'Foley Clip', category: 'Audio' },
  { id: 'music', label: 'Music Cue', category: 'Audio' },
  { id: 'lut', label: 'Color LUT (.cube)', category: 'Color' },
  { id: 'character_reference', label: 'Character Reference', category: 'Production Bible' },
  { id: 'environment_reference', label: 'Environment Reference', category: 'Production Bible' },
  { id: 'prop_reference', label: 'Prop Reference', category: 'Production Bible' },
  { id: 'storyboard_image', label: 'Storyboard Frame', category: 'Storyboard' },
  { id: 'keyframe', label: 'Keyframe Anchor', category: 'Storyboard' },
  { id: 'prompt_template', label: 'Prompt Template', category: 'Prompts' },
  { id: 'production_document', label: 'Production Document', category: 'Documents' },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function VisualAssetLibraryView({
  assets,
  projects,
  packages,
  activeProjectId,
  activePackageId,
  user,
  onAddAsset,
  onUpdateAsset,
  onDeleteAsset,
  onNotify,
}: VisualAssetLibraryViewProps) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<StudioAssetType | 'all'>('all');
  const [favOnly, setFavOnly] = useState(false);
  const [uploadType, setUploadType] = useState<StudioAssetType>('character_reference');
  const [uploadTags, setUploadTags] = useState('');
  const [uploadSource, setUploadSource] = useState('Original Production Upload');
  const [uploadLicense, setUploadLicense] = useState('Creator Owned');
  const [linkProjectId, setLinkProjectId] = useState(activeProjectId);
  const [linkVideoId, setLinkVideoId] = useState('');
  const [useCloudStorage, setUseCloudStorage] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [previewAsset, setPreviewAsset] = useState<StudioAsset | null>(null);
  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    let loaded: Record<string, string> = {};
    loadStudioAssetBlobUrls(assets).then((urls) => {
      if (!active) {
        revokeObjectUrls(urls);
        return;
      }
      loaded = urls;
      setBlobUrls(urls);
    });
    return () => {
      active = false;
      revokeObjectUrls(loaded);
    };
  }, [assets]);

  const filteredAssets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter((a) => {
      if (typeFilter !== 'all' && a.type !== typeFilter) return false;
      if (favOnly && !a.isFavorite) return false;
      if (!q) return true;
      return [a.name, a.category, a.type, a.source, a.license, a.notes, ...a.tags]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [assets, query, typeFilter, favOnly]);

  const handleUploadFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      onNotify('Keep individual studio assets under 50 MB.');
      return;
    }
    const id = `ast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const typeMeta = ASSET_TYPES.find((t) => t.id === uploadType) ?? ASSET_TYPES[0];
    const tags = uploadTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    let storageBackend: StudioAsset['storageBackend'] = 'indexeddb';
    let storagePath: string | undefined;
    let externalUrl: string | undefined;

    if (useCloudStorage && user && user.emailVerified && isFirebaseStorageConfigured()) {
      try {
        setUploadPct(1);
        const handle = uploadUserFileToFirebaseStorage(user.uid, 'assets', id, file, (pct) =>
          setUploadPct(pct),
        );
        const res = await handle.promise;
        storageBackend = 'firebase_storage';
        storagePath = res.storagePath;
        externalUrl = res.downloadUrl;
      } catch (err) {
        onNotify(
          `Firebase Storage upload unavailable (${err instanceof Error ? err.message : 'check Storage rules'}). Saved locally in IndexedDB instead.`,
        );
        await saveStudioAssetBlob(id, file);
      } finally {
        setUploadPct(null);
      }
    } else {
      await saveStudioAssetBlob(id, file);
    }

    const asset: StudioAsset = {
      id,
      name: file.name,
      type: uploadType,
      category: typeMeta.category,
      tags,
      isFavorite: false,
      projectId: linkProjectId || undefined,
      videoId: linkVideoId || undefined,
      mimeType: file.type || 'application/octet-stream',
      fileSizeBytes: file.size,
      source: uploadSource.trim() || 'User Upload',
      license: uploadLicense.trim() || 'Private',
      notes: '',
      storageBackend,
      storagePath,
      externalUrl,
      createdAt: new Date().toISOString(),
    };
    onAddAsset(asset);
    setUploadTags('');
    onNotify(`Added "${asset.name}" to Visual Reference & Asset Library.`);
  };

  const handleDelete = async (asset: StudioAsset) => {
    if (asset.storageBackend === 'indexeddb') {
      await deleteStudioAssetBlob(asset.id);
    } else if (asset.storageBackend === 'firebase_storage' && asset.storagePath) {
      await deleteFirebaseStorageObject(asset.storagePath).catch(() => {});
    }
    onDeleteAsset(asset.id);
    if (previewAsset?.id === asset.id) setPreviewAsset(null);
  };

  const renderAssetIcon = (asset: StudioAsset) => {
    if (asset.mimeType.startsWith('image/')) return <ImageIcon className="h-4 w-4 text-amber-400" />;
    if (asset.mimeType.startsWith('video/')) return <Film className="h-4 w-4 text-sky-400" />;
    if (asset.mimeType.startsWith('audio/')) return <Music className="h-4 w-4 text-teal-400" />;
    return <FileText className="h-4 w-4 text-slate-400" />;
  };

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 studio-scroll">
      <div className="max-w-7xl mx-auto space-y-6 pb-20">
        {/* Header */}
        <div className="border-b border-slate-800/90 pb-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-400">
              Assets, Projects &amp; Learning · Object Storage Architecture
            </p>
            <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-100">
              Visual Reference &amp; Asset Library
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-3xl">
              Manage images, video references, audio, Foley, music, LUTs, character/environment/prop
              sheets, storyboard frames, keyframes, and production documents. Large binaries are
              stored in IndexedDB or Firebase Storage—never inside Firestore documents.
            </p>
          </div>
          <div className="rounded-lg bg-[#111827] border border-slate-800 px-3 py-2 text-xs text-slate-300 font-mono">
            {assets.length} asset(s) ·{' '}
            {formatBytes(assets.reduce((acc, a) => acc + a.fileSizeBytes, 0))}
          </div>
        </div>

        {/* Upload Dropzone & Metadata Form */}
        <section className="rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Asset Type</label>
              <select
                value={uploadType}
                onChange={(e) => setUploadType(e.target.value as StudioAssetType)}
                className="w-full rounded bg-[#0B1120] border border-slate-700 px-2.5 py-1.5 text-slate-100"
              >
                {ASSET_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label} ({t.category})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Link to Film Project</label>
              <select
                value={linkProjectId}
                onChange={(e) => setLinkProjectId(e.target.value)}
                className="w-full rounded bg-[#0B1120] border border-slate-700 px-2.5 py-1.5 text-slate-100"
              >
                <option value="">Global / Shared Asset</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Link to Reference Video</label>
              <select
                value={linkVideoId}
                onChange={(e) => setLinkVideoId(e.target.value)}
                className="w-full rounded bg-[#0B1120] border border-slate-700 px-2.5 py-1.5 text-slate-100"
              >
                <option value="">None</option>
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} {p.id === activePackageId ? '(Active)' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Tags (comma separated)</label>
              <input
                type="text"
                value={uploadTags}
                onChange={(e) => setUploadTags(e.target.value)}
                placeholder="monsoon, meera, 2700k..."
                className="w-full rounded bg-[#0B1120] border border-slate-700 px-2.5 py-1.5 text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs items-end">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Source Attribution</label>
              <input
                type="text"
                value={uploadSource}
                onChange={(e) => setUploadSource(e.target.value)}
                className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-200"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">License</label>
              <input
                type="text"
                value={uploadLicense}
                onChange={(e) => setUploadLicense(e.target.value)}
                className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-200"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {user && user.emailVerified && isFirebaseStorageConfigured() && (
                <label className="inline-flex items-center gap-1.5 text-[11px] text-sky-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useCloudStorage}
                    onChange={(e) => setUseCloudStorage(e.target.checked)}
                    className="accent-sky-400"
                  />
                  <span>Upload to Firebase Storage</span>
                </label>
              )}
              <input
                ref={fileRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  void handleUploadFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold ml-auto"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadPct !== null ? `Uploading ${uploadPct}%...` : 'Upload Asset File'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Search & Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search asset name, tags, license, category..."
              className="w-full rounded-lg bg-[#111827] border border-slate-800 pl-9 pr-3 py-2 text-xs text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as StudioAssetType | 'all')}
              className="rounded bg-[#111827] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200"
            >
              <option value="all">All Asset Types ({assets.length})</option>
              {ASSET_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setFavOnly((v) => !v)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs border ${
                favOnly
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-[#111827] border-slate-800 text-slate-400'
              }`}
            >
              <Star className="h-3.5 w-3.5" />
              <span>Favorites</span>
            </button>
          </div>
        </div>

        {/* Asset Grid */}
        {filteredAssets.length === 0 ? (
          <div className="rounded-xl bg-[#111827] border border-slate-800 p-10 text-center space-y-2">
            <HardDrive className="h-6 w-6 text-slate-500 mx-auto" />
            <p className="text-sm font-medium text-slate-200">No production assets match yet.</p>
            <p className="text-xs text-slate-400">
              Upload character turnaround sheets, environment plates, LUT files, Foley clips, or
              storyboard frames above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAssets.map((asset) => {
              const url = blobUrls[asset.id];
              const isImg = asset.mimeType.startsWith('image/');
              return (
                <article
                  key={asset.id}
                  className="rounded-xl bg-[#111827] border border-slate-800 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="h-36 bg-[#080D19] border-b border-slate-800 flex items-center justify-center relative overflow-hidden">
                      {isImg && url ? (
                        <img
                          src={url}
                          alt={asset.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center space-y-1">
                          <div className="mx-auto w-fit p-2.5 rounded-full bg-slate-900 border border-slate-800">
                            {renderAssetIcon(asset)}
                          </div>
                          <p className="text-[10px] font-mono text-slate-500">{asset.mimeType}</p>
                        </div>
                      )}
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/85 border border-slate-700 font-mono text-[10px] text-amber-300">
                        {asset.type.replace('_', ' ')}
                      </span>
                      <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-slate-950/85 text-[10px] font-mono text-slate-300 inline-flex items-center gap-1">
                        {asset.storageBackend === 'firebase_storage' ? (
                          <Cloud className="h-3 w-3 text-sky-400" />
                        ) : (
                          <HardDrive className="h-3 w-3 text-emerald-400" />
                        )}
                        {formatBytes(asset.fileSizeBytes)}
                      </span>
                    </div>

                    <div className="p-3.5 space-y-1.5">
                      <p className="text-xs font-semibold text-slate-100 truncate">{asset.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {asset.source} · {asset.license} · {asset.createdAt.slice(0, 10)}
                      </p>
                      {asset.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {asset.tags.map((t) => (
                            <span
                              key={t}
                              className="px-1.5 py-0.5 rounded bg-[#0B1120] border border-slate-800 text-[10px] text-slate-400"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-3.5 py-2.5 border-t border-slate-800 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setPreviewAsset(asset)}
                      className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateAsset(asset.id, { isFavorite: !asset.isFavorite })
                        }
                        className={`p-1 rounded ${
                          asset.isFavorite ? 'text-amber-400' : 'text-slate-500 hover:text-slate-200'
                        }`}
                      >
                        <Star className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(asset)}
                        className="p-1 rounded text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Preview Modal */}
        {previewAsset && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="max-w-2xl w-full rounded-xl bg-[#111827] border border-slate-700 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-100 truncate">{previewAsset.name}</p>
                <button
                  type="button"
                  onClick={() => setPreviewAsset(null)}
                  className="p-1 text-slate-400 hover:text-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-4 space-y-3">
                {blobUrls[previewAsset.id] && previewAsset.mimeType.startsWith('image/') && (
                  <img
                    src={blobUrls[previewAsset.id]}
                    alt={previewAsset.name}
                    className="max-h-96 mx-auto rounded-lg"
                  />
                )}
                {blobUrls[previewAsset.id] && previewAsset.mimeType.startsWith('video/') && (
                  <video
                    src={blobUrls[previewAsset.id]}
                    controls
                    className="w-full max-h-96 rounded-lg"
                  />
                )}
                {blobUrls[previewAsset.id] && previewAsset.mimeType.startsWith('audio/') && (
                  <audio src={blobUrls[previewAsset.id]} controls className="w-full" />
                )}
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 bg-[#0B1120] p-3 rounded-lg">
                  <p>Type: {previewAsset.type}</p>
                  <p>Size: {formatBytes(previewAsset.fileSizeBytes)}</p>
                  <p>Source: {previewAsset.source}</p>
                  <p>License: {previewAsset.license}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
