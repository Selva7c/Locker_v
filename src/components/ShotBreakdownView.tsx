import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Camera,
  Check,
  Columns2,
  Copy,
  Download,
  Eye,
  FileJson,
  Headphones,
  History,
  LayoutGrid,
  List,
  Mic,
  Printer,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Star,
  Trash2,
  Volume2,
} from 'lucide-react';
import type {
  FavoriteSnippet,
  GeneratorTarget,
  PackageRevision,
  QuickFilter,
  ShotFilterState,
  ShotItem,
  ShotPackage,
  ShotStatus,
} from '../types/shotPackage';
import {
  buildExportFilename,
  computeShotAnalytics,
  convertPromptForGenerator,
  extractShotAudioBreakdown,
  GENERATOR_OPTIONS,
  getCutTypes,
  getPackageCoverUrl,
  getShotStatus,
  getShotVisualKeys,
  serializeSingleShot,
} from '../utils/shotLogic';
import { STUDIO_PLATES, VISUAL_BY_ID } from '../data/cinemaVisuals';
import { playAudioSample, speakStudioVoice } from '../utils/audioSynth';
import { VisualCropImage, VisualTile } from './VisualTile';
import { VideoClipPreview } from './VideoClipPreview';
import { PacingTimeline } from './PacingTimeline';
import { MotionVisualBadge } from './MotionVisualBadge';
import {
  BeforeAfterCompare,
  KeyframeGrabber,
  StoryboardPrintModal,
} from './ShotStudioTools';
import { AudioSamplePlayer } from './audio/AudioSamplePlayer';
import { removeAudioFromShotPatch } from '../utils/audioLibraryLogic';
import type { AudioLibraryTab } from '../types/audioLibrary';
import type { StudioView } from '../types/shotPackage';
import {
  FILMMAKING_DIMENSIONS,
  type FilmmakingDimension,
  type VideoAnalysisPackage,
} from '../types/studioEcosystem';

interface ShotBreakdownViewProps {
  pkg: ShotPackage;
  filteredShots: ShotItem[];
  filter: ShotFilterState;
  selectedShotNumber: number;
  copiedKey: string | null;
  revisions: PackageRevision[];
  unifiedAnalysis?: VideoAnalysisPackage;
  onChangeFilter: (next: ShotFilterState) => void;
  onSelectShot: (shotNumber: number) => void;
  onUpdateShot: (shotNumber: number, patch: Partial<ShotItem>) => void;
  onCopyText: (key: string, text: string, label: string) => void;
  onDownloadShot: (filename: string, content: string, label?: string) => void;
  onSaveFavorite: (snippet: Omit<FavoriteSnippet, 'id' | 'created_at'>) => void;
  onCreateRevision: (label: string) => void;
  onRestoreRevision: (revision: PackageRevision) => void;
  onDeleteRevision: (revisionId: string) => void;
  onOpenAudioLibrary?: (tab?: AudioLibraryTab) => void;
  onNavigateView?: (view: StudioView) => void;
}

const DIMENSION_TO_VIEW: Record<FilmmakingDimension, StudioView> = {
  cinematography: 'cinematography',
  audio: 'audio_library',
  lighting: 'lighting_library',
  color_grading: 'color_grading_library',
  camera_movement: 'camera_movement_library',
  editing: 'editing_library',
};

const STATUS_META: Record<ShotStatus, { label: string; dot: string; text: string }> = {
  draft: { label: 'Draft', dot: 'bg-slate-500', text: 'text-slate-300' },
  needs_regen: { label: 'Needs Regen', dot: 'bg-rose-400', text: 'text-rose-300' },
  approved: { label: 'Approved', dot: 'bg-emerald-400', text: 'text-emerald-300' },
};

export function ShotBreakdownView({
  pkg,
  filteredShots,
  filter,
  selectedShotNumber,
  copiedKey,
  revisions,
  unifiedAnalysis,
  onChangeFilter,
  onSelectShot,
  onUpdateShot,
  onCopyText,
  onDownloadShot,
  onSaveFavorite,
  onCreateRevision,
  onRestoreRevision,
  onDeleteRevision,
  onOpenAudioLibrary,
  onNavigateView,
}: ShotBreakdownViewProps) {
  const [layoutMode, setLayoutMode] = useState<'split' | 'storyboard'>('split');
  const [inspectorTab, setInspectorTab] = useState<'clip' | 'compare' | 'keyframe'>('clip');
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showRevisions, setShowRevisions] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showSparseAttrs, setShowSparseAttrs] = useState(false);
  const [playingAudioKey, setPlayingAudioKey] = useState<string | null>(null);
  const [revisionLabel, setRevisionLabel] = useState('');
  const [targetGen, setTargetGen] = useState<GeneratorTarget>('flow_omni');
  const [includeStyleGuide, setIncludeStyleGuide] = useState(true);

  const cutTypes = useMemo(() => getCutTypes(pkg.shots), [pkg.shots]);
  const analytics = useMemo(() => computeShotAnalytics(pkg), [pkg]);
  const coverUrl = getPackageCoverUrl(pkg) || STUDIO_PLATES.lockerStudyImg;

  const selectedShot =
    pkg.shots.find((s) => s.shot_number === selectedShotNumber) ??
    filteredShots[0] ??
    pkg.shots[0];

  const activeGenOption =
    GENERATOR_OPTIONS.find((g) => g.id === targetGen) ?? GENERATOR_OPTIONS[0];

  const convertedPrompt = useMemo(() => {
    if (!selectedShot) return '';
    return convertPromptForGenerator(pkg, selectedShot, targetGen, includeStyleGuide);
  }, [pkg, selectedShot, targetGen, includeStyleGuide]);

  const shotVisuals = useMemo(() => {
    if (!selectedShot) return null;
    const keys = getShotVisualKeys(selectedShot);
    return {
      shotSize: VISUAL_BY_ID[keys.shotSizeId],
      angle: VISUAL_BY_ID[keys.angleId],
      motion: VISUAL_BY_ID[keys.motionId],
      lighting: VISUAL_BY_ID[keys.lightingId],
      lens: VISUAL_BY_ID[keys.lensId],
      cut: VISUAL_BY_ID[keys.cutId],
    };
  }, [selectedShot]);

  const shotAudio = useMemo(() => {
    if (!selectedShot) return null;
    return extractShotAudioBreakdown(selectedShot);
  }, [selectedShot]);

  const handleSaveRevision = (e: React.FormEvent) => {
    e.preventDefault();
    const label = revisionLabel.trim() || `Snapshot (${new Date().toLocaleTimeString()})`;
    onCreateRevision(label);
    setRevisionLabel('');
  };

  return (
    <div className="h-full flex flex-col min-h-0">
      {/* Redesigned Spacious Zoomable Filmstrip Timeline */}
      <PacingTimeline
        pkg={pkg}
        selectedShotNumber={selectedShot?.shot_number ?? selectedShotNumber}
        approvedCount={analytics.statusBreakdown.approved}
        regenCount={analytics.statusBreakdown.needs_regen}
        onSelectShot={onSelectShot}
      />

      {/* Filter & View Mode Toolbar */}
      <div className="shrink-0 px-4 sm:px-6 py-2.5 border-b border-slate-800/90 bg-[#0B1120] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search
              className="h-3.5 w-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filter.query}
              onChange={(e) => onChangeFilter({ ...filter, query: e.target.value })}
              placeholder="Filter shots, lens, dialogue..."
              className="w-full rounded-md bg-[#111827] border border-slate-800 pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/70"
            />
          </div>

          <select
            aria-label="Filter by status or risk"
            value={filter.quickFilter}
            onChange={(e) =>
              onChangeFilter({ ...filter, quickFilter: e.target.value as QuickFilter })
            }
            className="rounded-md bg-[#111827] border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500/70"
          >
            <option value="all">All Shots ({pkg.shots.length})</option>
            <option value="high_risk">High Continuity Risk</option>
            <option value="uncertain">Uncertain Flags</option>
            <option value="draft">Status: Draft</option>
            <option value="needs_regen">Status: Needs Regen</option>
            <option value="approved">Status: Approved</option>
          </select>

          <select
            aria-label="Filter by cut type"
            value={filter.cutType}
            onChange={(e) => onChangeFilter({ ...filter, cutType: e.target.value })}
            className="rounded-md bg-[#111827] border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500/70"
          >
            <option value="all">All Cut Types</option>
            {cutTypes.map((ct) => (
              <option key={ct} value={ct}>
                {ct}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowAnalytics((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap ${
              showAnalytics
                ? 'border-amber-500/60 bg-amber-500/10 text-amber-300'
                : 'border-slate-800 bg-[#111827] text-slate-300 hover:border-slate-700'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Analytics</span>
          </button>

          <button
            type="button"
            onClick={() => setShowRevisions((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap ${
              showRevisions
                ? 'border-amber-500/60 bg-amber-500/10 text-amber-300'
                : 'border-slate-800 bg-[#111827] text-slate-300 hover:border-slate-700'
            }`}
          >
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Revisions ({revisions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPrintModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-800 hover:border-amber-500/60 bg-[#111827] text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
            title="Open printable visual storyboard PDF sheet"
          >
            <Printer className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            <span className="hidden sm:inline">Print PDF</span>
          </button>

          <div
            className="inline-flex rounded-md border border-slate-800 bg-[#111827] p-0.5"
            role="group"
            aria-label="Layout mode"
          >
            <button
              type="button"
              onClick={() => setLayoutMode('split')}
              aria-label="List split view"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
                layoutMode === 'split'
                  ? 'bg-slate-800 text-slate-100 font-medium'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">List</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('storyboard')}
              aria-label="Storyboard grid view"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
                layoutMode === 'storyboard'
                  ? 'bg-slate-800 text-slate-100 font-medium'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Storyboard</span>
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Shot Analytics & Charts Panel */}
      {showAnalytics && (
        <div className="shrink-0 px-4 sm:px-6 py-4 border-b border-slate-800/90 bg-[#0F172A] grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-400">
              Shot Length Pacing
            </p>
            <div className="space-y-1.5">
              {analytics.pacingBuckets.map((bucket) => (
                <div key={bucket.label} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-300">{bucket.label}</span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {bucket.count} ({bucket.percentage}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full"
                      style={{ width: `${bucket.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-400">
              Cut &amp; Transition Mix
            </p>
            <div className="space-y-1.5">
              {analytics.cutDistribution.slice(0, 4).map((cut) => (
                <div key={cut.label} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-300">{cut.label}</span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {cut.count} ({cut.percentage}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-teal-400 rounded-full"
                      style={{ width: `${cut.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-400">
              Production Readiness
            </p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-md bg-[#111827] border border-slate-800 p-2">
                <p className="font-mono text-base font-semibold text-emerald-400 tabular-nums">
                  {analytics.statusBreakdown.approved}
                </p>
                <p className="text-[10px] text-slate-400">Approved</p>
              </div>
              <div className="rounded-md bg-[#111827] border border-slate-800 p-2">
                <p className="font-mono text-base font-semibold text-rose-400 tabular-nums">
                  {analytics.statusBreakdown.needs_regen}
                </p>
                <p className="text-[10px] text-slate-400">Regen</p>
              </div>
              <div className="rounded-md bg-[#111827] border border-slate-800 p-2">
                <p className="font-mono text-base font-semibold text-slate-300 tabular-nums">
                  {analytics.statusBreakdown.draft}
                </p>
                <p className="text-[10px] text-slate-400">Draft</p>
              </div>
            </div>
            {analytics.shortestShot && analytics.longestShot && (
              <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                Fastest: Shot {analytics.shortestShot.shotNumber} ({analytics.shortestShot.durationS}s) ·
                Longest: Shot {analytics.longestShot.shotNumber} ({analytics.longestShot.durationS}s)
              </p>
            )}
          </div>
        </div>
      )}

      {/* Collapsible Revision History Panel */}
      {showRevisions && (
        <div className="shrink-0 px-4 sm:px-6 py-3.5 border-b border-slate-800/90 bg-[#0F172A] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-100">Package Revision Snapshots</p>
              <p className="text-[11px] text-slate-400">
                Save named checkpoints before major prompt rewrites so you can restore anytime.
              </p>
            </div>
            <form onSubmit={handleSaveRevision} className="flex items-center gap-2">
              <input
                type="text"
                value={revisionLabel}
                onChange={(e) => setRevisionLabel(e.target.value)}
                placeholder="Snapshot name (e.g. Flow Omni Pass)"
                className="w-56 rounded-md bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/70"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-100 whitespace-nowrap"
              >
                <Save className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Save Snapshot</span>
              </button>
            </form>
          </div>

          {revisions.length === 0 ? (
            <p className="text-xs text-slate-500">
              No snapshots saved for this video package yet.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {revisions.map((rev) => (
                <div
                  key={rev.id}
                  className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-md bg-[#111827] border border-slate-800 text-xs"
                >
                  <div>
                    <p className="font-medium text-slate-200">{rev.label}</p>
                    <p className="text-[10px] font-mono text-slate-500">
                      {rev.shot_count} shots · {new Date(rev.created_at).toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestoreRevision(rev)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-amber-300"
                    title="Restore this snapshot"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Restore</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRevision(rev.id)}
                    aria-label={`Delete snapshot ${rev.label}`}
                    className="p-1 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Content Area: Storyboard Grid OR Master-Detail Split */}
      {layoutMode === 'storyboard' ? (
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-5">
          {filteredShots.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-12">
              No shots match the current search or filter.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-8">
              {filteredShots.map((shot) => {
                const status = getShotStatus(shot);
                const selected = selectedShot?.shot_number === shot.shot_number;
                const keys = getShotVisualKeys(shot);
                const framingVisual = VISUAL_BY_ID[keys.shotSizeId];
                return (
                  <article
                    key={shot.shot_number}
                    onClick={() => {
                      onSelectShot(shot.shot_number);
                      setLayoutMode('split');
                    }}
                    className={`cursor-pointer rounded-xl bg-[#111827] border overflow-hidden transition-colors flex flex-col ${
                      selected
                        ? 'border-amber-500/70'
                        : 'border-slate-800/90 hover:border-slate-700'
                    }`}
                  >
                    {/* Visual Framing Reference + Video Thumbnail */}
                    <div className="relative aspect-video bg-slate-950 overflow-hidden">
                      {framingVisual ? (
                        <VisualCropImage
                          src={framingVisual.imageSrc}
                          alt={framingVisual.name}
                          quadrant={framingVisual.quadrant}
                          className="w-full h-full"
                        />
                      ) : (
                        <img src={coverUrl} alt="" className="w-full h-full object-cover" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-slate-950/30" />
                      <div className="absolute top-2 inset-x-2.5 flex items-center justify-between text-[10px] font-mono">
                        <span className="px-1.5 py-0.5 rounded bg-slate-950/85 text-amber-400 font-semibold">
                          SHOT {String(shot.shot_number).padStart(2, '0')}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-950/85 text-slate-200 tabular-nums">
                          {shot.start_time}–{shot.end_time} ({shot.duration_s}s)
                        </span>
                      </div>
                      <div className="absolute bottom-2 inset-x-2.5 flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-white truncate">
                          {framingVisual?.code} · {framingVisual?.name}
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0 text-[10px] text-slate-200 bg-slate-950/80 px-1.5 py-0.5 rounded">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${STATUS_META[status].dot}`}
                            aria-hidden="true"
                          />
                          {STATUS_META[status].label}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                        {shot.observation}
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/70 text-[11px] text-slate-500">
                        <span>{shot.cut_type}</span>
                        {shot.high_risk_continuity && (
                          <span className="text-amber-400 font-medium">High Risk</span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden">
          {/* Left Shot List — Preserves mobile overflow-y-auto fix */}
          <div className="w-full md:w-[310px] lg:w-[340px] shrink-0 border-b md:border-b-0 md:border-r border-slate-800/90 bg-[#0B1120] overflow-y-auto max-h-[32vh] md:max-h-none divide-y divide-slate-800/60">
            {filteredShots.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No shots match your filters.
              </div>
            ) : (
              filteredShots.map((shot) => {
                const isSelected = selectedShot?.shot_number === shot.shot_number;
                const status = getShotStatus(shot);
                const keys = getShotVisualKeys(shot);
                const sizeEntry = VISUAL_BY_ID[keys.shotSizeId];
                return (
                  <button
                    key={shot.shot_number}
                    type="button"
                    onClick={() => onSelectShot(shot.shot_number)}
                    className={`w-full text-left px-3.5 py-3 transition-colors flex gap-3 items-start ${
                      isSelected
                        ? 'bg-[#111827] ring-1 ring-inset ring-amber-500/40'
                        : 'hover:bg-slate-800/35'
                    }`}
                  >
                    {/* Mini visual framing cue thumbnail */}
                    {sizeEntry && (
                      <div className="w-12 h-9 rounded overflow-hidden border border-slate-800 shrink-0 mt-0.5 relative">
                        <VisualCropImage
                          src={sizeEntry.imageSrc}
                          alt={sizeEntry.code}
                          quadrant={sizeEntry.quadrant}
                          className="w-full h-full"
                        />
                        <span className="absolute bottom-0 inset-x-0 bg-slate-950/85 text-[8px] font-mono text-amber-400 text-center leading-tight">
                          {sizeEntry.code}
                        </span>
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className={`h-2 w-2 rounded-full ${STATUS_META[status].dot}`}
                            title={STATUS_META[status].label}
                          />
                          <span className={isSelected ? 'text-amber-300 font-semibold' : 'text-slate-200'}>
                            Shot {String(shot.shot_number).padStart(2, '0')}
                          </span>
                        </span>
                        <span className="text-slate-500">
                          {shot.start_time}–{shot.end_time}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300 line-clamp-2 leading-relaxed">
                        {shot.observation}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-500">
                        <span className="truncate">{shot.cut_type} · {shot.duration_s}s</span>
                        {shot.high_risk_continuity && (
                          <span className="text-amber-400 font-medium">· High Risk</span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Shot Inspector */}
          <div className="flex-1 min-w-0 md:overflow-y-auto px-5 sm:px-7 py-5">
            {selectedShot ? (
              <div className="max-w-4xl space-y-6 pb-24">
                {/* Shot Header & Production Status */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/90 pb-4">
                  <div>
                    <p className="font-mono text-xs text-amber-400 tabular-nums">
                      SHOT {String(selectedShot.shot_number).padStart(2, '0')} · {selectedShot.start_time}–
                      {selectedShot.end_time} · {selectedShot.duration_s}s · {selectedShot.cut_type}
                    </p>
                    <h2 className="mt-1 text-base font-semibold text-slate-100">
                      Visual Shot Inspector &amp; Prompt Director
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      className="inline-flex rounded-md border border-slate-800 bg-[#111827] p-0.5"
                      role="group"
                      aria-label="Shot production status"
                    >
                      {(['draft', 'needs_regen', 'approved'] as ShotStatus[]).map((st) => {
                        const active = getShotStatus(selectedShot) === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => onUpdateShot(selectedShot.shot_number, { status: st })}
                            className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                              active
                                ? 'bg-slate-800 text-slate-100'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {STATUS_META[st].label}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onDownloadShot(
                          buildExportFilename(pkg, 'structured', selectedShot.shot_number),
                          serializeSingleShot(pkg, selectedShot),
                          `Shot ${selectedShot.shot_number} JSON`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-800 hover:border-slate-700 bg-[#111827] text-xs text-slate-200 transition-colors whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      <span>Shot JSON</span>
                    </button>
                  </div>
                </div>

                {/* INSPECTOR STUDIO TABS: CLIP & VISUALS | BEFORE/AFTER COMPARE | 1-CLICK KEYFRAME GRABBER */}
                <div className="space-y-3">
                  <div
                    className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0F172A] p-1"
                    role="tablist"
                    aria-label="Shot visual tools"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={inspectorTab === 'clip'}
                      onClick={() => setInspectorTab('clip')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        inspectorTab === 'clip'
                          ? 'bg-amber-500/18 text-amber-300 border border-amber-500/40'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Clip &amp; Visual Guide</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={inspectorTab === 'compare'}
                      onClick={() => setInspectorTab('compare')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        inspectorTab === 'compare'
                          ? 'bg-amber-500/18 text-amber-300 border border-amber-500/40'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Columns2 className="h-3.5 w-3.5" />
                      <span>Before / After Take</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={inspectorTab === 'keyframe'}
                      onClick={() => setInspectorTab('keyframe')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        inspectorTab === 'keyframe'
                          ? 'bg-amber-500/18 text-amber-300 border border-amber-500/40'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>1-Click Keyframe Grabber</span>
                    </button>
                  </div>

                  {inspectorTab === 'compare' ? (
                    <BeforeAfterCompare pkg={pkg} shot={selectedShot} />
                  ) : inspectorTab === 'keyframe' ? (
                    <KeyframeGrabber
                      shot={selectedShot}
                      onAttachKeyframe={(dataUrl) =>
                        onUpdateShot(selectedShot.shot_number, { keyframe_image_url: dataUrl })
                      }
                    />
                  ) : (
                    <section className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                      <div className="xl:col-span-5 space-y-2">
                        <div className="flex items-center justify-between gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          <span className="inline-flex items-center gap-1.5">
                            <Eye className="h-3.5 w-3.5 text-amber-400" />
                            <span>Video Frame &amp; Live Shot Clip</span>
                          </span>
                          {selectedShot.keyframe_image_url && (
                            <span className="text-[10px] text-emerald-400 font-mono">
                              Custom Keyframe Saved
                            </span>
                          )}
                        </div>
                        <VideoClipPreview
                          pkg={pkg}
                          shotNumber={selectedShot.shot_number}
                          startTime={selectedShot.start_time}
                          endTime={selectedShot.end_time}
                          durationS={selectedShot.duration_s}
                          caption={selectedShot.observation}
                          customKeyframeUrl={selectedShot.keyframe_image_url}
                          fallbackPlateSrc={shotVisuals?.shotSize?.imageSrc ?? STUDIO_PLATES.lockerStudyImg}
                          fallbackPlateQuadrant={shotVisuals?.shotSize?.quadrant ?? 'full'}
                        />
                        {selectedShot.keyframe_image_url && (
                          <div className="rounded-lg border border-emerald-500/30 bg-[#0B1120] p-2 flex items-center gap-2.5">
                            <img
                              src={selectedShot.keyframe_image_url}
                              alt={`Grabbed keyframe for Shot ${selectedShot.shot_number}`}
                              className="w-16 h-10 rounded object-cover border border-slate-700"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-medium text-emerald-300">
                                Attached Keyframe Anchor
                              </p>
                              <p className="text-[10px] text-slate-400">
                                Saved directly to Shot {selectedShot.shot_number}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {shotVisuals && (
                        <div className="xl:col-span-7 space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            <span>Visual Guide for Shot {String(selectedShot.shot_number).padStart(2, '0')}</span>
                            <span className="font-mono text-[10px] text-amber-400 normal-case">
                              Auto-detected visuals + plain-English tips
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            {shotVisuals.shotSize && (
                              <VisualTile
                                entry={shotVisuals.shotSize}
                                variant="compact"
                                roleLabel="Framing"
                              />
                            )}
                            {shotVisuals.angle && (
                              <VisualTile
                                entry={shotVisuals.angle}
                                variant="compact"
                                roleLabel="Angle"
                              />
                            )}
                            {shotVisuals.motion && (
                              <VisualTile
                                entry={shotVisuals.motion}
                                variant="compact"
                                roleLabel="Motion"
                              />
                            )}
                            {shotVisuals.lighting && (
                              <VisualTile
                                entry={shotVisuals.lighting}
                                variant="compact"
                                roleLabel="Lighting"
                              />
                            )}
                          </div>
                        </div>
                      )}
                    </section>
                  )}
                </div>

                {/* High-Risk / Uncertain Callouts */}
                {(selectedShot.high_risk_continuity || selectedShot.uncertain_flags.length > 0) && (
                  <div className="rounded-lg bg-amber-500/8 border border-amber-500/30 px-4 py-3 text-xs text-amber-200 space-y-1">
                    {selectedShot.high_risk_continuity && (
                      <p className="flex items-center gap-2 font-medium">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                        <span>High Continuity Risk — lock both first &amp; end reference frames before generating.</span>
                      </p>
                    )}
                    {selectedShot.uncertain_flags.map((flag, idx) => (
                      <p key={idx} className="text-amber-300/90 pl-5">
                        Verification note: {flag}
                      </p>
                    ))}
                  </div>
                )}

                {/* Generator Syntax Converter — ALL 8 GENERATORS */}
                <section className="rounded-xl bg-[#111827] border border-slate-800/90 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                      <span className="text-xs font-semibold text-slate-100">
                        AI Video Generator Prompt Formatter (8 Engines)
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {activeGenOption.tip}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {GENERATOR_OPTIONS.map((gen) => (
                      <button
                        key={gen.id}
                        type="button"
                        onClick={() => setTargetGen(gen.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                          targetGen === gen.id
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/50'
                            : 'bg-[#0B1120] text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700'
                        }`}
                      >
                        <span>{gen.label}</span>
                        <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-slate-800/90 text-slate-300">
                          {gen.badge}
                        </span>
                      </button>
                    ))}
                  </div>

                  <pre className="rounded-md bg-[#0B1120] border border-slate-800/90 p-3.5 text-xs font-mono text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
                    {convertedPrompt}
                  </pre>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeStyleGuide}
                        onChange={(e) => setIncludeStyleGuide(e.target.checked)}
                        className="rounded border-slate-700 bg-[#0B1120] text-amber-500 focus:ring-amber-400"
                      />
                      <span>Include Style Guide locks</span>
                    </label>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onSaveFavorite({
                            category: 'prompt',
                            title: `Shot ${String(selectedShot.shot_number).padStart(2, '0')} (${activeGenOption.label})`,
                            content: convertedPrompt,
                            source_video_title: pkg.title,
                            shot_number: selectedShot.shot_number,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-700 hover:border-amber-500/50 text-xs text-slate-300 hover:text-amber-300 transition-colors whitespace-nowrap"
                      >
                        <Star className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                        <span>Star Prompt</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onCopyText(
                            `conv-${selectedShot.shot_number}-${targetGen}`,
                            convertedPrompt,
                            `${activeGenOption.label} prompt for Shot ${selectedShot.shot_number}`,
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-xs font-semibold text-slate-950 transition-colors whitespace-nowrap"
                      >
                        {copiedKey === `conv-${selectedShot.shot_number}-${targetGen}` ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy for {activeGenOption.shortLabel}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </section>

                {/* Inline Editable Prompt & Technical Metadata — WITH LIVE ANIMATED VISUAL DEMOS & SPACIOUS TEXTAREAS */}
                <section className="rounded-xl studio-card p-5 space-y-5">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="shot-ai-prompt"
                        className="text-[11px] font-semibold uppercase tracking-[0.06em] text-amber-400"
                      >
                        Base AI Video Prompt (Editable)
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          onCopyText(
                            `base-prompt-${selectedShot.shot_number}`,
                            selectedShot.ai_video_prompt,
                            `Shot ${selectedShot.shot_number} base prompt`,
                          )
                        }
                        className="text-[11px] text-slate-400 hover:text-amber-300"
                      >
                        {copiedKey === `base-prompt-${selectedShot.shot_number}`
                          ? 'Copied'
                          : 'Copy base prompt'}
                      </button>
                    </div>
                    <textarea
                      id="shot-ai-prompt"
                      rows={5}
                      value={selectedShot.ai_video_prompt}
                      onChange={(e) =>
                        onUpdateShot(selectedShot.shot_number, { ai_video_prompt: e.target.value })
                      }
                      className="w-full rounded-lg studio-input px-3.5 py-3 text-sm leading-relaxed"
                    />
                  </div>

                  {/* Visual Animated Motion & Lens Strip */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label
                        htmlFor="shot-framing"
                        className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-300"
                      >
                        Framing &amp; Lens (Visual FOV)
                      </label>
                      <MotionVisualBadge
                        mode="framing_lens"
                        text={selectedShot.framing_and_lens}
                      />
                      <textarea
                        id="shot-framing"
                        rows={3}
                        value={selectedShot.framing_and_lens}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.shot_number, {
                            framing_and_lens: e.target.value,
                          })
                        }
                        className="w-full rounded-lg studio-input px-3.5 py-2.5 text-sm leading-relaxed"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="shot-camera"
                          className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-300"
                        >
                          Camera Motion (Live Animated Demo)
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            onSaveFavorite({
                              category: 'camera',
                              title: `Camera Move — Shot ${selectedShot.shot_number}`,
                              content: `${selectedShot.framing_and_lens} | Motion: ${selectedShot.camera_motion}`,
                              source_video_title: pkg.title,
                              shot_number: selectedShot.shot_number,
                            })
                          }
                          className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-amber-300"
                        >
                          <Star className="h-3 w-3" aria-hidden="true" />
                          <span>Star</span>
                        </button>
                      </div>
                      <MotionVisualBadge
                        mode="camera_motion"
                        text={selectedShot.camera_motion}
                      />
                      <textarea
                        id="shot-camera"
                        rows={3}
                        value={selectedShot.camera_motion}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.shot_number, { camera_motion: e.target.value })
                        }
                        className="w-full rounded-lg studio-input px-3.5 py-2.5 text-sm leading-relaxed"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="shot-action"
                      className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-300"
                    >
                      Subject Action &amp; Physics (Animated Physics Loop)
                    </label>
                    <MotionVisualBadge
                      mode="subject_action"
                      text={selectedShot.subject_action_and_physics}
                    />
                    <textarea
                      id="shot-action"
                      rows={3}
                      value={selectedShot.subject_action_and_physics}
                      onChange={(e) =>
                        onUpdateShot(selectedShot.shot_number, {
                          subject_action_and_physics: e.target.value,
                        })
                      }
                      className="w-full rounded-lg studio-input px-3.5 py-2.5 text-sm leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="shot-negative"
                        className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-300 mb-1.5"
                      >
                        Negative / Avoid
                      </label>
                      <textarea
                        id="shot-negative"
                        rows={3}
                        value={selectedShot.negative_avoid}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.shot_number, { negative_avoid: e.target.value })
                        }
                        className="w-full rounded-lg studio-input px-3.5 py-2.5 text-sm leading-relaxed"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="shot-keyframe"
                        className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-300 mb-1.5"
                      >
                        Keyframe &amp; Anchor Note
                      </label>
                      <textarea
                        id="shot-keyframe"
                        rows={3}
                        value={selectedShot.keyframe_note}
                        onChange={(e) =>
                          onUpdateShot(selectedShot.shot_number, { keyframe_note: e.target.value })
                        }
                        className="w-full rounded-lg studio-input px-3.5 py-2.5 text-sm leading-relaxed"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="shot-observation"
                      className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-300 mb-1.5"
                    >
                      Scene Observation
                    </label>
                    <textarea
                      id="shot-observation"
                      rows={3}
                      value={selectedShot.observation}
                      onChange={(e) =>
                        onUpdateShot(selectedShot.shot_number, { observation: e.target.value })
                      }
                      className="w-full rounded-lg studio-input px-3.5 py-2.5 text-sm leading-relaxed"
                    />
                  </div>
                </section>

                {/* EXTRACTED SHOT AUDIO, DIALOGUE & ELEVENLABS CUE CARD */}
                {shotAudio && (
                  <section className="rounded-xl studio-card p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Volume2 className="h-4 w-4 text-teal-400" />
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-100">
                          Shot Audio, Dialogue &amp; ElevenLabs Cue Sheet
                        </h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {onOpenAudioLibrary && (
                          <button
                            type="button"
                            onClick={() => onOpenAudioLibrary('explorer')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-medium text-amber-300 transition-colors"
                          >
                            <Headphones className="h-3.5 w-3.5" />
                            <span>Audio Design Library</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const key = `shot-sfx-${selectedShot.shot_number}`;
                            setPlayingAudioKey(key);
                            playAudioSample(shotAudio.recommendedPreset, () =>
                              setPlayingAudioKey(null),
                            );
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/40 text-xs font-medium text-teal-300 transition-colors"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>
                            {playingAudioKey === `shot-sfx-${selectedShot.shot_number}`
                              ? 'Playing Sound Preview...'
                              : 'Play Shot Audio Sample'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {shotAudio.dialogueLines.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                          Extracted Dialogue (Playable Voice Preview)
                        </p>
                        <div className="space-y-2">
                          {shotAudio.dialogueLines.map((line, idx) => {
                            const key = `dlg-${selectedShot.shot_number}-${idx}`;
                            return (
                              <div
                                key={key}
                                className="rounded-lg bg-[#090e1a] border border-slate-800 p-3 flex flex-wrap items-center justify-between gap-3"
                              >
                                <div className="space-y-0.5 min-w-0 flex-1">
                                  <p className="text-xs font-semibold text-amber-300">
                                    {line.speaker}{' '}
                                    <span className="font-normal text-slate-400">
                                      · {line.delivery ?? 'conversational'}
                                    </span>
                                  </p>
                                  <p className="text-sm text-slate-100">
                                    &ldquo;{line.text}&rdquo;
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPlayingAudioKey(key);
                                      void speakStudioVoice(
                                        line.text,
                                        'en',
                                        line.speaker.toLowerCase().includes('guard')
                                          ? 'Charon'
                                          : 'Kore',
                                        line.delivery ?? 'expressive dialogue',
                                        () => setPlayingAudioKey(null),
                                      );
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[11px] font-medium text-amber-300"
                                  >
                                    <Mic className="h-3 w-3" />
                                    <span>{playingAudioKey === key ? 'Speaking...' : 'Hear Line'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onCopyText(
                                        `copy-${key}`,
                                        `[${line.speaker} · ${line.delivery ?? 'natural'}]: "${line.text}"`,
                                        'Dialogue cue for ElevenLabs',
                                      )
                                    }
                                    className="px-2.5 py-1.5 rounded border border-slate-700 hover:border-slate-500 text-[11px] text-slate-300"
                                  >
                                    Copy Line
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div className="rounded-lg bg-[#090e1a] border border-slate-800 p-3 space-y-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Sound Effects (Foley)
                        </p>
                        {shotAudio.sfxCues.length > 0 ? (
                          <ul className="space-y-1 text-slate-200 list-disc list-inside">
                            {shotAudio.sfxCues.map((cue) => (
                              <li key={cue}>{cue}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-slate-500">Subtle movement / room tone only</p>
                        )}
                      </div>

                      <div className="rounded-lg bg-[#090e1a] border border-slate-800 p-3 space-y-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Music &amp; Score Layer
                        </p>
                        {shotAudio.musicCues.length > 0 ? (
                          <ul className="space-y-1 text-slate-200 list-disc list-inside">
                            {shotAudio.musicCues.map((cue) => (
                              <li key={cue}>{cue}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-slate-500">No heavy score cue — let foley breathe</p>
                        )}
                      </div>

                      <div className="rounded-lg bg-[#090e1a] border border-slate-800 p-3 space-y-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Ambience Bed (-22 dB)
                        </p>
                        <p className="text-slate-200 leading-relaxed">
                          {shotAudio.ambienceCues[0] ?? 'Natural interior room tone'}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-mono uppercase text-teal-400">
                          ElevenLabs Sound Effects Prompt (Ready to Paste)
                        </p>
                        <p className="font-mono text-slate-200 mt-0.5 break-words">
                          {shotAudio.elevenLabsSfxPrompt}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onCopyText(
                            `el-sfx-${selectedShot.shot_number}`,
                            shotAudio.elevenLabsSfxPrompt,
                            'ElevenLabs SFX prompt',
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 shrink-0"
                      >
                        <Copy className="h-3.5 w-3.5 text-teal-400" />
                        <span>Copy for ElevenLabs</span>
                      </button>
                    </div>

                    {selectedShot.attached_audio && selectedShot.attached_audio.length > 0 && (
                      <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                            Attached Audio Design Library Cues ({selectedShot.attached_audio.length})
                          </p>
                          {onOpenAudioLibrary && (
                            <button
                              type="button"
                              onClick={() => onOpenAudioLibrary('explorer')}
                              className="text-[11px] text-amber-300 hover:text-amber-200 underline underline-offset-2"
                            >
                              Add more
                            </button>
                          )}
                        </div>
                        <div className="space-y-2">
                          {selectedShot.attached_audio.map((item) => (
                            <div
                              key={item.id}
                              className="rounded-lg bg-[#090e1a] border border-slate-800 p-3 space-y-2"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-xs font-semibold text-slate-100">
                                      {item.title}
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono uppercase text-slate-300">
                                      {item.kind.replace('_', ' ')}
                                    </span>
                                    <span className="text-[10px] font-mono text-amber-400">
                                      {item.categoryLabel}
                                    </span>
                                  </div>
                                  {item.promptText && (
                                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                                      {item.promptText}
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {item.promptText && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onCopyText(
                                          `attached-audio-${item.id}`,
                                          item.promptText ?? '',
                                          `Audio prompt for ${item.title}`,
                                        )
                                      }
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200"
                                    >
                                      <Copy className="h-3 w-3 text-amber-400" />
                                      <span>
                                        {copiedKey === `attached-audio-${item.id}`
                                          ? 'Copied'
                                          : 'Copy Prompt'}
                                      </span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdateShot(
                                        selectedShot.shot_number,
                                        removeAudioFromShotPatch(selectedShot, item.id),
                                      )
                                    }
                                    aria-label={`Remove ${item.title} from shot`}
                                    className="p-1.5 rounded border border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-300"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                              {item.sampleUrl && (
                                <AudioSamplePlayer
                                  sampleTitle={item.title}
                                  sampleUrl={item.sampleUrl}
                                  sampleAvailable={true}
                                  compact
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </section>
                )}

                {/* UNIFIED SIX-DIMENSION ANALYSIS & CROSS-LIBRARY LINKS */}
                {unifiedAnalysis && (() => {
                  const unifiedShot = unifiedAnalysis.shots.find(
                    (s) => s.shotNumber === selectedShot.shot_number,
                  );
                  if (!unifiedShot) return null;
                  return (
                    <section className="rounded-xl studio-card p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                        <div>
                          <p className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                            Unified 6-Dimension Analysis · {unifiedShot.sceneId} · {unifiedShot.shotId}
                          </p>
                          <h3 className="text-xs font-semibold text-slate-100 mt-0.5">
                            Cross-Library Filmmaking Findings for Shot{' '}
                            {String(selectedShot.shot_number).padStart(2, '0')}
                          </h3>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400">
                          {unifiedShot.learningRefIds.length} linked learning guides
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {FILMMAKING_DIMENSIONS.map((dim) => {
                          const dimFindings = unifiedShot.findingsByDimension[dim.id] ?? [];
                          return (
                            <div
                              key={dim.id}
                              className="rounded-lg bg-[#090e1a] border border-slate-800 p-3 flex flex-col justify-between gap-2"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[10px] font-mono uppercase text-amber-400">
                                    {dim.label}
                                  </span>
                                  <span className="text-[10px] font-mono text-slate-500">
                                    {dimFindings.length} found
                                  </span>
                                </div>
                                {dimFindings.length > 0 ? (
                                  <div className="space-y-1">
                                    {dimFindings.slice(0, 2).map((f) => (
                                      <div key={f.id} className="text-[11px]">
                                        <p className="text-slate-100 font-medium leading-snug">
                                          {f.techniqueName}
                                        </p>
                                        <p className="text-[10px] font-mono text-slate-400">
                                          {f.classification} · {Math.round(f.confidenceScore * 100)}%
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-[11px] text-slate-500">
                                    No specific cue flagged on this shot.
                                  </p>
                                )}
                              </div>

                              {onNavigateView && (
                                <button
                                  type="button"
                                  onClick={() => onNavigateView(DIMENSION_TO_VIEW[dim.id])}
                                  className="text-left text-[11px] font-medium text-sky-400 hover:text-sky-300"
                                >
                                  Open {dim.shortLabel} Library →
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })()}

                {/* COLLAPSIBLE SPARSE VIDEO_ATTRIBUTES.JSON (V21) INSPECTOR */}
                <section className="rounded-xl studio-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowSparseAttrs((v) => !v)}
                    className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-800/30 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <FileJson className="h-4 w-4 text-sky-400" />
                      <span className="text-xs font-semibold text-slate-100">
                        Structured Attributes (video_attributes.json v21 · Sparse Only)
                      </span>
                      <span className="font-mono text-[10px] text-sky-400">
                        {selectedShot.attributes?.evidence_classification ?? 'observed'}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      {showSparseAttrs ? 'Hide' : 'Inspect attributes'}
                    </span>
                  </button>

                  {showSparseAttrs && (
                    <div className="px-5 pb-4 pt-1 border-t border-slate-800/80 space-y-3 text-xs">
                      <p className="text-[11px] text-slate-400">
                        Only attributes present in Shot {String(selectedShot.shot_number).padStart(2, '0')} are populated—missing/irrelevant sections are omitted cleanly per your v21 schema.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {selectedShot.attributes?.scene_title && (
                          <div className="rounded bg-[#090e1a] border border-slate-800 p-2.5">
                            <p className="text-[10px] font-mono text-slate-500">SCENE &amp; TIME</p>
                            <p className="text-slate-200 font-medium mt-0.5">
                              {selectedShot.attributes.scene_title} · {selectedShot.attributes.time_of_day ?? 'Unspecified'}
                            </p>
                          </div>
                        )}
                        {selectedShot.attributes?.lighting?.colour_temperature_k && (
                          <div className="rounded bg-[#090e1a] border border-slate-800 p-2.5">
                            <p className="text-[10px] font-mono text-slate-500">LIGHTING KELVIN</p>
                            <p className="text-amber-300 font-mono font-medium mt-0.5">
                              {selectedShot.attributes.lighting.colour_temperature_k}K ·{' '}
                              {selectedShot.attributes.lighting.lighting_type ?? 'Practical'}
                            </p>
                          </div>
                        )}
                        {selectedShot.attributes?.props && selectedShot.attributes.props.length > 0 && (
                          <div className="rounded bg-[#090e1a] border border-slate-800 p-2.5">
                            <p className="text-[10px] font-mono text-slate-500">OBSERVED PROPS</p>
                            <p className="text-slate-200 mt-0.5">
                              {selectedShot.attributes.props.join(', ')}
                            </p>
                          </div>
                        )}
                        {selectedShot.attributes?.detected_text &&
                          selectedShot.attributes.detected_text.length > 0 && (
                            <div className="rounded bg-[#090e1a] border border-slate-800 p-2.5">
                              <p className="text-[10px] font-mono text-slate-500">ON-SCREEN TEXT</p>
                              <p className="text-emerald-300 font-mono mt-0.5">
                                {selectedShot.attributes.detected_text
                                  .map((t) => `"${t.text}" (${t.position ?? 'frame'})`)
                                  .join(' · ')}
                              </p>
                            </div>
                          )}
                      </div>
                      <pre className="rounded-lg bg-[#070b14] border border-slate-800 p-3 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-56">
                        {JSON.stringify(
                          selectedShot.attributes ?? {
                            evidence_classification: 'observed',
                            camera: {
                              framing_and_lens: selectedShot.framing_and_lens,
                              camera_motion: selectedShot.camera_motion,
                            },
                            editing: { in_transition: selectedShot.cut_type },
                          },
                          null,
                          2,
                        )}
                      </pre>
                    </div>
                  )}
                </section>
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-slate-500">
                Select a shot from the list or filmstrip timeline to inspect and edit.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Printable Visual Storyboard Sheet Modal */}
      {showPrintModal && (
        <StoryboardPrintModal
          pkg={pkg}
          shots={filteredShots.length > 0 ? filteredShots : pkg.shots}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
}
