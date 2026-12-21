import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioWaveform,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Compass,
  FolderHeart,
  Grid,
  Headphones,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';
import type {
  AudioCategoryId,
  AudioExplorerFilter,
  AudioLibraryTab,
  AudioPrompt,
  AudioReference,
  PersonalAudioAsset,
  ShotAudioAttachment,
  UploadedSampleOverride,
} from '../../types/audioLibrary';
import type { FavoriteSnippet, ShotItem, ShotPackage } from '../../types/shotPackage';
import { AUDIO_CATEGORIES } from '../../data/audioCategories';
import { AUDIO_REFERENCES } from '../../data/audioReferences';
import { AUDIO_PROMPTS } from '../../data/audioPrompts';
import {
  computeAssetCoverage,
  DEFAULT_AUDIO_FILTER,
  detectVideoAudio,
  filterAudioReferences,
  getRelatedReferences,
  hasEffectiveSample,
} from '../../utils/audioLibraryLogic';
import {
  deletePersonalAudioAsset,
  deleteSampleOverride,
  loadAllPersonalAudioAssets,
  loadAllSampleOverrides,
  savePersonalAudioAsset,
  saveSampleOverride,
  updatePersonalAudioAssetMeta,
} from '../../utils/audioAssetDb';
import { AudioCategoryCard } from './AudioCategoryCard';
import { AudioFilters } from './AudioFilters';
import { AudioReferenceCard } from './AudioReferenceCard';
import { AudioReferenceDetail } from './AudioReferenceDetail';
import { AudioTerminologyView } from './AudioTerminologyView';
import { AudioPromptLibrary } from './AudioPromptLibrary';
import { AudioSceneMappingView } from './AudioSceneMappingView';
import { AudioLayeringWorkspace } from './AudioLayeringWorkspace';
import { PersonalAudioAssetsView } from './PersonalAudioAssetsView';
import { AudioInThisVideoView } from './AudioInThisVideoView';
import { DimensionUsedInVideoPanel } from '../libraries/DimensionUsedInVideoPanel';
import type { FindingCorrection, VideoAnalysisPackage } from '../../types/studioEcosystem';

const STORAGE_AUDIO_FAV_REFS = 'shotscript-audio-fav-refs-v1';
const STORAGE_AUDIO_FAV_PROMPTS = 'shotscript-audio-fav-prompts-v1';
const STORAGE_AUDIO_RECENT = 'shotscript-audio-recent-v1';

interface AudioDesignLibraryViewProps {
  activePackage: ShotPackage;
  allPackages?: ShotPackage[];
  unifiedAnalysis?: VideoAnalysisPackage;
  activeShot?: ShotItem;
  copiedKey: string | null;
  initialTab?: AudioLibraryTab;
  onSelectPackage?: (packageId: string) => void;
  onSaveFindingCorrection?: (videoId: string, correction: FindingCorrection) => void;
  onCopyText: (key: string, text: string, label: string) => void;
  onSaveFavorite: (snippet: Omit<FavoriteSnippet, 'id' | 'created_at'>) => void;
  onAttachAudioToActiveShot: (attachment: Omit<ShotAudioAttachment, 'id' | 'attachedAt'>) => void;
  onJumpToShot: (shotNumber: number) => void;
  onNotify: (message: string) => void;
}

function loadStringArray(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function AudioDesignLibraryView({
  activePackage,
  allPackages,
  unifiedAnalysis,
  activeShot,
  copiedKey,
  initialTab = 'overview',
  onSelectPackage,
  onSaveFindingCorrection,
  onCopyText,
  onSaveFavorite,
  onAttachAudioToActiveShot,
  onJumpToShot,
  onNotify,
}: AudioDesignLibraryViewProps) {
  const [activeTab, setActiveTab] = useState<AudioLibraryTab>(initialTab);
  const [filter, setFilter] = useState<AudioExplorerFilter>(DEFAULT_AUDIO_FILTER);
  const [selectedRefId, setSelectedRefId] = useState<string | null>(null);
  const [coverageOpen, setCoverageOpen] = useState(true);

  const [favRefIds, setFavRefIds] = useState<string[]>(() => loadStringArray(STORAGE_AUDIO_FAV_REFS));
  const [favPromptIds, setFavPromptIds] = useState<string[]>(() =>
    loadStringArray(STORAGE_AUDIO_FAV_PROMPTS),
  );
  const [recentRefIds, setRecentRefIds] = useState<string[]>(() =>
    loadStringArray(STORAGE_AUDIO_RECENT),
  );

  // Real IndexedDB-backed user sample overrides & personal audio clips
  const [uploadedOverrides, setUploadedOverrides] = useState<
    Record<string, UploadedSampleOverride>
  >({});
  const [uploadedUrls, setUploadedUrls] = useState<Record<string, string>>({});
  const [personalAssets, setPersonalAssets] = useState<PersonalAudioAsset[]>([]);
  const [personalAssetUrls, setPersonalAssetUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    let cancelled = false;
    loadAllSampleOverrides().then(({ metas, urls }) => {
      if (cancelled) return;
      setUploadedOverrides(metas);
      setUploadedUrls(urls);
    });
    loadAllPersonalAudioAssets().then(({ assets, urls }) => {
      if (cancelled) return;
      setPersonalAssets(assets);
      setPersonalAssetUrls(urls);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_AUDIO_FAV_REFS, JSON.stringify(favRefIds));
    } catch {
      // ignore
    }
  }, [favRefIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_AUDIO_FAV_PROMPTS, JSON.stringify(favPromptIds));
    } catch {
      // ignore
    }
  }, [favPromptIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_AUDIO_RECENT, JSON.stringify(recentRefIds));
    } catch {
      // ignore
    }
  }, [recentRefIds]);

  const favRefSet = useMemo(() => new Set(favRefIds), [favRefIds]);
  const favPromptSet = useMemo(() => new Set(favPromptIds), [favPromptIds]);

  const categoryOrderMap = useMemo(() => {
    const map: Record<string, number> = {};
    AUDIO_CATEGORIES.forEach((c, idx) => {
      map[c.id] = idx;
    });
    return map;
  }, []);

  const categoryNameById = useMemo(
    () => new Map(AUDIO_CATEGORIES.map((c) => [c.id, c.name])),
    [],
  );

  const coverage = useMemo(
    () => computeAssetCoverage(AUDIO_REFERENCES, uploadedOverrides),
    [uploadedOverrides],
  );

  const filteredReferences = useMemo(
    () =>
      filterAudioReferences(
        AUDIO_REFERENCES,
        filter,
        favRefSet,
        uploadedOverrides,
        categoryOrderMap,
      ),
    [filter, favRefSet, uploadedOverrides, categoryOrderMap],
  );

  const selectedRef = useMemo(
    () => AUDIO_REFERENCES.find((r) => r.id === selectedRefId) ?? null,
    [selectedRefId],
  );

  const relatedForSelected = useMemo(
    () => (selectedRef ? getRelatedReferences(selectedRef, AUDIO_REFERENCES) : []),
    [selectedRef],
  );

  const recentReferences = useMemo(() => {
    const byId = new Map(AUDIO_REFERENCES.map((r) => [r.id, r]));
    return recentRefIds
      .map((id) => byId.get(id))
      .filter((r): r is AudioReference => Boolean(r))
      .slice(0, 6);
  }, [recentRefIds]);

  const totalFavouritesCount =
    favRefIds.length + favPromptIds.length + personalAssets.filter((a) => a.favorite).length;

  const detectedInVideo = useMemo(
    () => detectVideoAudio(activePackage, AUDIO_REFERENCES),
    [activePackage],
  );

  const activeShotLabel = activeShot
    ? `Shot ${String(activeShot.shot_number).padStart(2, '0')}`
    : undefined;

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const handleOpenDetail = (ref: AudioReference) => {
    setSelectedRefId(ref.id);
    setRecentRefIds((prev) => [ref.id, ...prev.filter((id) => id !== ref.id)].slice(0, 12));
  };

  const handleExploreCategory = (categoryId: AudioCategoryId) => {
    setFilter({ ...DEFAULT_AUDIO_FILTER, categoryId });
    setActiveTab('explorer');
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavRef = (ref: AudioReference) => {
    const already = favRefSet.has(ref.id);
    setFavRefIds((prev) => (already ? prev.filter((id) => id !== ref.id) : [ref.id, ...prev]));
    if (!already) {
      onSaveFavorite({
        category: 'style',
        title: `Audio: ${ref.name}`,
        content: ref.aiPrompt,
        source_video_title: 'Audio Design Library',
        shot_number: activeShot?.shot_number ?? 1,
      });
    } else {
      onNotify(`Removed "${ref.name}" from Audio Favourites.`);
    }
  };

  const handleToggleFavPrompt = (prompt: AudioPrompt) => {
    const already = favPromptSet.has(prompt.id);
    setFavPromptIds((prev) =>
      already ? prev.filter((id) => id !== prompt.id) : [prompt.id, ...prev],
    );
    if (!already) {
      onSaveFavorite({
        category: 'prompt',
        title: `Audio Prompt: ${prompt.title}`,
        content: prompt.prompt,
        source_video_title: 'Audio Design Library',
        shot_number: activeShot?.shot_number ?? 1,
      });
    } else {
      onNotify(`Removed "${prompt.title}" from saved prompts.`);
    }
  };

  const handleUploadSample = async (referenceId: string, file: File) => {
    const { meta, objectUrl } = await saveSampleOverride(referenceId, file);
    setUploadedOverrides((prev) => ({ ...prev, [referenceId]: meta }));
    setUploadedUrls((prev) => ({ ...prev, [referenceId]: objectUrl }));
    onNotify(`Uploaded "${file.name}" as playable sample.`);
  };

  const handleRemoveUpload = async (referenceId: string) => {
    await deleteSampleOverride(referenceId);
    setUploadedOverrides((prev) => {
      const next = { ...prev };
      delete next[referenceId];
      return next;
    });
    setUploadedUrls((prev) => {
      const next = { ...prev };
      delete next[referenceId];
      return next;
    });
    onNotify('Removed uploaded sample override.');
  };

  const handleUploadPersonalAsset = async (
    file: File,
    details: {
      name: string;
      categoryId: PersonalAudioAsset['categoryId'];
      tags: string[];
      notes: string;
    },
  ) => {
    const { asset, objectUrl } = await savePersonalAudioAsset(file, details);
    setPersonalAssets((prev) => [asset, ...prev]);
    setPersonalAssetUrls((prev) => ({ ...prev, [asset.id]: objectUrl }));
    onNotify(`Saved "${asset.name}" to Personal Audio Assets.`);
  };

  const handleToggleFavPersonal = async (asset: PersonalAudioAsset) => {
    const updated = { ...asset, favorite: !asset.favorite };
    setPersonalAssets((prev) => prev.map((a) => (a.id === asset.id ? updated : a)));
    await updatePersonalAudioAssetMeta(updated);
  };

  const handleDeletePersonal = async (assetId: string) => {
    await deletePersonalAudioAsset(assetId);
    setPersonalAssets((prev) => prev.filter((a) => a.id !== assetId));
    setPersonalAssetUrls((prev) => {
      const next = { ...prev };
      delete next[assetId];
      return next;
    });
    onNotify('Deleted personal audio asset.');
  };

  const handleAttachRef = (ref: AudioReference) => {
    onAttachAudioToActiveShot({
      kind: 'reference',
      sourceId: ref.id,
      title: ref.name,
      categoryLabel: categoryNameById.get(ref.categoryId) ?? ref.subcategory,
      promptText: ref.aiPrompt,
      sampleUrl: uploadedUrls[ref.id] ?? ref.sampleUrl,
      notes: `${ref.mood} · ${ref.intensity} intensity`,
    });
  };

  const handleAttachPrompt = (prompt: AudioPrompt) => {
    onAttachAudioToActiveShot({
      kind: 'prompt',
      sourceId: prompt.id,
      title: prompt.title,
      categoryLabel: prompt.category,
      promptText: prompt.prompt,
      notes: `${prompt.mood} · ${prompt.compatibleTools.join(', ')}`,
    });
  };

  const handleAttachPersonal = (asset: PersonalAudioAsset, url?: string) => {
    onAttachAudioToActiveShot({
      kind: 'personal_asset',
      sourceId: asset.id,
      title: asset.name,
      categoryLabel: 'Personal Audio Upload',
      sampleUrl: url,
      notes: asset.notes || undefined,
    });
  };

  const tabs: Array<{ id: AudioLibraryTab; label: string; icon: typeof Grid; count?: number }> = [
    { id: 'overview', label: 'Categories', icon: Grid, count: AUDIO_CATEGORIES.length },
    {
      id: 'in_this_video',
      label: `Used in This Video (${detectedInVideo.length} detected)`,
      icon: Clapperboard,
    },
    { id: 'explorer', label: 'Audio Explorer', icon: Search, count: AUDIO_REFERENCES.length },
    { id: 'terminology', label: 'Terminology', icon: BookOpen },
    { id: 'prompts', label: 'Prompt Library', icon: Sparkles, count: AUDIO_PROMPTS.length },
    { id: 'scene_mapping', label: 'Scene Mapping', icon: Compass, count: 9 },
    { id: 'layering', label: 'Layering Studio', icon: Layers, count: 6 },
    { id: 'my_assets', label: 'My Audio Assets', icon: FolderHeart, count: personalAssets.length },
  ];

  return (
    <div
      ref={scrollContainerRef}
      className="h-full overflow-y-auto overflow-x-hidden studio-scroll px-4 sm:px-6 lg:px-8 py-6"
    >
      <div className="max-w-7xl mx-auto min-w-0 space-y-6 pb-24">
        {/* Main Header */}
        <header className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-amber-400">
                <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ShotScript Studio · Cinematic Sound Workspace</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
                Audio Design Library
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Explore cinematic sound design, Foley, music, ambience, dialogue and audio
                processing techniques for professional AI filmmaking.
              </p>
            </div>

            {activeShotLabel && (
              <div className="rounded-lg bg-[#0B1120] border border-slate-800 px-3.5 py-2 text-xs shrink-0 max-w-full sm:max-w-[290px]">
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Active Target Shot
                </p>
                <div className="flex items-center gap-2 mt-1 min-w-0">
                  <span className="text-slate-100 font-medium truncate flex-1">
                    {activePackage.title}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 font-mono text-[10px] font-semibold text-amber-300 shrink-0">
                    {activeShotLabel}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 4 Summary KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#0B1120] border border-slate-800 px-4 py-3">
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                Audio Categories
              </p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-100 mt-1">
                {AUDIO_CATEGORIES.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Score to 3D Spatial</p>
            </div>

            <div className="rounded-xl bg-[#0B1120] border border-slate-800 px-4 py-3">
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                Audio References
              </p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-100 mt-1">
                {coverage.totalReferences}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">Visual &amp; prompt backed</p>
            </div>

            <div className="rounded-xl bg-[#0B1120] border border-slate-800 px-4 py-3">
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                Playable Sample Clips
              </p>
              <p className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
                {coverage.withPlayableAudio}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {coverage.missingAudioSamples} vocal takes ready for upload
              </p>
            </div>

            <div className="rounded-xl bg-[#0B1120] border border-slate-800 px-4 py-3">
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                Saved Favourites
              </p>
              <p className="text-2xl font-bold font-mono tabular-nums text-amber-400 mt-1">
                {totalFavouritesCount}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {AUDIO_PROMPTS.length} AI prompts ready
              </p>
            </div>
          </div>

          {/* Live Asset Coverage Report */}
          <div className="rounded-xl bg-[#0B1120] border border-slate-800/90 overflow-hidden">
            <button
              type="button"
              onClick={() => setCoverageOpen((o) => !o)}
              aria-expanded={coverageOpen}
              className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-800/30 transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold text-slate-200 truncate">
                  Live Asset Coverage Report
                </span>
                <span className="font-mono text-[11px] text-slate-500 hidden sm:inline">
                  · Updates immediately when you upload samples
                </span>
              </div>
              {coverageOpen ? (
                <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              )}
            </button>

            {coverageOpen && (
              <div className="px-4 pb-3.5 pt-1 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
                {[
                  { label: 'Total References', val: coverage.totalReferences, tone: 'text-slate-100' },
                  { label: 'With Images', val: coverage.withImages, tone: 'text-emerald-400' },
                  { label: 'Playable Audio', val: coverage.withPlayableAudio, tone: 'text-emerald-400' },
                  { label: 'With AI Prompts', val: coverage.withGenerationPrompts, tone: 'text-emerald-400' },
                  { label: 'Missing Images', val: coverage.missingImages, tone: coverage.missingImages === 0 ? 'text-slate-500' : 'text-amber-400' },
                  { label: 'Missing Audio', val: coverage.missingAudioSamples, tone: coverage.missingAudioSamples === 0 ? 'text-slate-500' : 'text-amber-400' },
                  { label: 'Missing Prompts', val: coverage.missingPrompts, tone: coverage.missingPrompts === 0 ? 'text-slate-500' : 'text-amber-400' },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-lg bg-[#0F172A] border border-slate-800/90 px-2.5 py-2"
                  >
                    <p className="text-[10px] text-slate-500 truncate">{metric.label}</p>
                    <p className={`font-mono text-sm font-bold tabular-nums mt-0.5 ${metric.tone}`}>
                      {metric.val}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Module Workspace Tabs */}
        <nav
          aria-label="Audio Design Library sections"
          className="flex flex-wrap items-center gap-1.5 border-b border-slate-800 pb-3"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                    : 'bg-[#0F172A] border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      active ? 'text-slate-900' : 'text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* TAB 1: OVERVIEW / 11 VISUAL CATEGORY CARDS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {recentReferences.length > 0 && (
              <section className="rounded-xl bg-[#0F172A] border border-slate-800 p-4 space-y-2.5">
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Recently Viewed Audio References
                </p>
                <div className="flex flex-wrap gap-2">
                  {recentReferences.map((ref) => (
                    <button
                      key={ref.id}
                      type="button"
                      onClick={() => handleOpenDetail(ref)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0B1120] hover:bg-slate-800 border border-slate-800 hover:border-amber-500/45 text-xs text-slate-200 transition-colors"
                    >
                      <AudioWaveform className="h-3 w-3 text-amber-400" aria-hidden="true" />
                      <span>{ref.name}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {AUDIO_CATEGORIES.map((cat) => {
                const catRefs = AUDIO_REFERENCES.filter((r) => r.categoryId === cat.id);
                const playableCount = catRefs.filter((r) =>
                  hasEffectiveSample(r, uploadedOverrides),
                ).length;
                return (
                  <AudioCategoryCard
                    key={cat.id}
                    category={cat}
                    totalCount={catRefs.length}
                    playableCount={playableCount}
                    onExplore={handleExploreCategory}
                  />
                );
              })}
            </section>
          </div>
        )}

        {/* TAB 2: USED IN THIS VIDEO (UNIFIED AUDIO FINDINGS + AUTO-DETECTED AUDIT) */}
        {activeTab === 'in_this_video' && (
          <div className="space-y-6">
            {unifiedAnalysis && allPackages && onSelectPackage && onSaveFindingCorrection && (
              <DimensionUsedInVideoPanel
                dimension="audio"
                dimensionLabel="Audio Design"
                analysis={unifiedAnalysis}
                allPackages={allPackages}
                onSelectPackage={onSelectPackage}
                onJumpToShot={onJumpToShot}
                onOpenLearningRef={(refId) => {
                  const found = AUDIO_REFERENCES.find((r) => r.id === refId);
                  if (found) {
                    handleOpenDetail(found);
                  } else {
                    setActiveTab('explorer');
                  }
                }}
                onCopyText={onCopyText}
                copiedKey={copiedKey}
                onSaveFindingCorrection={onSaveFindingCorrection}
              />
            )}
            <AudioInThisVideoView
              pkg={activePackage}
              categories={AUDIO_CATEGORIES}
              detected={detectedInVideo}
              copiedKey={copiedKey}
              uploadedOverrides={uploadedOverrides}
              uploadedUrls={uploadedUrls}
              onJumpToShot={onJumpToShot}
              onOpenDetail={handleOpenDetail}
              onCopyPrompt={(item) =>
                onCopyText(`audio-ref-${item.id}`, item.aiPrompt, `${item.name} prompt`)
              }
              onUploadSample={handleUploadSample}
              onRemoveUpload={handleRemoveUpload}
            />
          </div>
        )}

        {/* TAB 3: INTERACTIVE AUDIO EXPLORER */}
        {activeTab === 'explorer' && (
          <div className="space-y-5">
            <AudioFilters
              categories={AUDIO_CATEGORIES}
              filter={filter}
              totalCount={AUDIO_REFERENCES.length}
              filteredCount={filteredReferences.length}
              onChange={setFilter}
            />

            {filteredReferences.length === 0 ? (
              <div className="rounded-xl bg-[#0F172A] border border-slate-800 p-10 text-center space-y-2">
                <p className="text-sm font-medium text-slate-200">
                  No audio references match your current filters.
                </p>
                <p className="text-xs text-slate-400">
                  Try clearing your search query or resetting category/mood filters.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredReferences.map((ref) => (
                  <AudioReferenceCard
                    key={ref.id}
                    reference={ref}
                    categoryName={categoryNameById.get(ref.categoryId) ?? ref.subcategory}
                    isFavourite={favRefSet.has(ref.id)}
                    copiedKey={copiedKey}
                    activeShotLabel={activeShotLabel}
                    uploadedOverride={uploadedOverrides[ref.id]}
                    uploadedObjectUrl={uploadedUrls[ref.id]}
                    onToggleFavourite={handleToggleFavRef}
                    onCopyPrompt={(item) =>
                      onCopyText(`audio-ref-${item.id}`, item.aiPrompt, `${item.name} prompt`)
                    }
                    onOpenDetail={handleOpenDetail}
                    onAttachToShot={activeShot ? handleAttachRef : undefined}
                    onUploadSample={handleUploadSample}
                    onRemoveUpload={handleRemoveUpload}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TERMINOLOGY LEARNING GUIDE */}
        {activeTab === 'terminology' && (
          <AudioTerminologyView
            categories={AUDIO_CATEGORIES}
            references={AUDIO_REFERENCES}
            uploadedOverrides={uploadedOverrides}
            uploadedUrls={uploadedUrls}
            onOpenDetail={handleOpenDetail}
            onUploadSample={handleUploadSample}
            onRemoveUpload={handleRemoveUpload}
          />
        )}

        {/* TAB 4: AI AUDIO PROMPT LIBRARY */}
        {activeTab === 'prompts' && (
          <AudioPromptLibrary
            favouritePromptIds={favPromptSet}
            copiedKey={copiedKey}
            activeShotLabel={activeShotLabel}
            onToggleFavouritePrompt={handleToggleFavPrompt}
            onCopyPrompt={(item) =>
              onCopyText(`audio-prompt-${item.id}`, item.prompt, `${item.title} prompt`)
            }
            onAttachPromptToShot={activeShot ? handleAttachPrompt : undefined}
          />
        )}

        {/* TAB 5: SOUND-TO-SCENE MAPPING */}
        {activeTab === 'scene_mapping' && (
          <AudioSceneMappingView
            references={AUDIO_REFERENCES}
            onOpenReference={handleOpenDetail}
          />
        )}

        {/* TAB 6: INTERACTIVE AUDIO LAYERING STUDIO */}
        {activeTab === 'layering' && <AudioLayeringWorkspace />}

        {/* TAB 7: PERSONAL AUDIO ASSETS VAULT */}
        {activeTab === 'my_assets' && (
          <PersonalAudioAssetsView
            categories={AUDIO_CATEGORIES}
            assets={personalAssets}
            assetUrls={personalAssetUrls}
            activeShotLabel={activeShotLabel}
            onUploadPersonalAsset={handleUploadPersonalAsset}
            onToggleFavoriteAsset={handleToggleFavPersonal}
            onDeleteAsset={handleDeletePersonal}
            onAttachAssetToShot={activeShot ? handleAttachPersonal : undefined}
          />
        )}
      </div>

      {/* Reference Detail Modal */}
      <AudioReferenceDetail
        reference={selectedRef}
        categoryName={selectedRef ? categoryNameById.get(selectedRef.categoryId) ?? '' : ''}
        relatedReferences={relatedForSelected}
        isFavourite={selectedRef ? favRefSet.has(selectedRef.id) : false}
        copiedKey={copiedKey}
        activeShotLabel={activeShotLabel}
        uploadedOverride={selectedRef ? uploadedOverrides[selectedRef.id] : undefined}
        uploadedObjectUrl={selectedRef ? uploadedUrls[selectedRef.id] : undefined}
        onClose={() => setSelectedRefId(null)}
        onSelectRelated={handleOpenDetail}
        onToggleFavourite={handleToggleFavRef}
        onCopyPrompt={(item) =>
          onCopyText(`audio-ref-${item.id}`, item.aiPrompt, `${item.name} prompt`)
        }
        onAttachToShot={activeShot ? handleAttachRef : undefined}
        onUploadSample={handleUploadSample}
        onRemoveUpload={handleRemoveUpload}
      />
    </div>
  );
}
