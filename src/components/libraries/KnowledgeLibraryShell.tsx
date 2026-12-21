import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Clapperboard,
  Copy,
  Lightbulb,
  Move,
  Palette,
  Scissors,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import type { FavoriteSnippet, ShotPackage } from '../../types/shotPackage';
import type {
  FilmmakingDimension,
  FindingCorrection,
  LearningReference,
  VideoAnalysisPackage,
} from '../../types/studioEcosystem';
import { LEARNING_REF_BY_ID } from '../../data/globalLearningCatalogue';
import { LIGHTING_LEARNING_REFS } from '../../data/lightingLibrary';
import { COLOR_GRADING_LEARNING_REFS } from '../../data/colorGradingLibrary';
import { CAMERA_MOVEMENT_LEARNING_REFS } from '../../data/cameraMovementLibrary';
import { EDITING_LEARNING_REFS } from '../../data/editingLibrary';
import {
  CameraMotionDiagramSvg,
  ColorBeforeAfterCard,
  EditingTimelineDiagramSvg,
  LightingDiagramSvg,
} from './FilmmakingDiagrams';
import { DimensionUsedInVideoPanel } from './DimensionUsedInVideoPanel';

export interface KnowledgeLibraryCommonProps {
  analysis: VideoAnalysisPackage;
  allPackages: ShotPackage[];
  copiedKey: string | null;
  onSelectPackage: (packageId: string) => void;
  onJumpToShot: (shotNumber: number) => void;
  onCopyText: (key: string, text: string, label: string) => void;
  onSaveFavorite: (snippet: Omit<FavoriteSnippet, 'id' | 'created_at'>) => void;
  onSaveFindingCorrection: (videoId: string, correction: FindingCorrection) => void;
}

interface KnowledgeLibraryShellProps extends KnowledgeLibraryCommonProps {
  dimension: FilmmakingDimension;
  eyebrow: string;
  title: string;
  subtitle: string;
  learnTabLabel: string;
  references: LearningReference[];
  favoriteCategory: FavoriteSnippet['category'];
}

const DIM_ICON: Record<FilmmakingDimension, typeof Lightbulb> = {
  cinematography: Clapperboard,
  audio: Clapperboard,
  lighting: Lightbulb,
  color_grading: Palette,
  camera_movement: Move,
  editing: Scissors,
};

function KnowledgeLibraryShell({
  dimension,
  eyebrow,
  title,
  subtitle,
  learnTabLabel,
  references,
  favoriteCategory,
  analysis,
  allPackages,
  copiedKey,
  onSelectPackage,
  onJumpToShot,
  onCopyText,
  onSaveFavorite,
  onSaveFindingCorrection,
}: KnowledgeLibraryShellProps) {
  const [tab, setTab] = useState<'learn' | 'used'>('learn');
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRefId, setSelectedRefId] = useState<string>(references[0]?.id ?? '');

  const Icon = DIM_ICON[dimension];

  const categories = useMemo(
    () => Array.from(new Set(references.map((r) => r.category))),
    [references],
  );

  const filteredRefs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return references.filter((ref) => {
      if (selectedCategory !== 'all' && ref.category !== selectedCategory) return false;
      if (!q) return true;
      const hay = [
        ref.name,
        ref.code ?? '',
        ref.category,
        ref.definition,
        ref.simpleExplanation,
        ref.professionalExplanation,
        ref.whenToUse,
        ref.example,
        ref.aiRecreationPrompt,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [references, selectedCategory, query]);

  const activeRef =
    references.find((r) => r.id === selectedRefId) ?? filteredRefs[0] ?? references[0];

  const videoFindingsCount = analysis.findingsByDimension[dimension]?.length ?? 0;

  const handleOpenLearningRef = (refId: string) => {
    const found = references.find((r) => r.id === refId);
    if (found) {
      setSelectedRefId(found.id);
      setSelectedCategory('all');
      setQuery('');
    }
    setTab('learn');
  };

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden px-4 sm:px-6 lg:px-8 py-6 studio-scroll">
      <div className="max-w-7xl mx-auto space-y-6 pb-20 min-w-0">
        {/* Header */}
        <div className="border-b border-slate-800/90 pb-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 max-w-3xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-400">
                {eyebrow}
              </p>
              <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-100 tracking-tight flex items-center gap-2.5">
                <Icon className="h-5 w-5 text-amber-400 shrink-0" />
                <span>{title}</span>
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed">
                {subtitle}
              </p>
            </div>
            <div className="rounded-lg bg-[#111827] border border-slate-800 px-3 py-2 text-[11px] text-slate-400">
              <span className="text-emerald-400 font-semibold">Global Learning Catalogue</span> ·{' '}
              {references.length} permanent guides (unchanged across videos)
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 border-b border-slate-800/80 -mb-4">
            <button
              type="button"
              onClick={() => setTab('learn')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors ${
                tab === 'learn'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>
                {learnTabLabel} ({references.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTab('used')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors ${
                tab === 'used'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Clapperboard className="h-3.5 w-3.5" />
              <span>
                Used in This Video ({videoFindingsCount} findings · {analysis.title})
              </span>
            </button>
          </div>
        </div>

        {tab === 'used' ? (
          <DimensionUsedInVideoPanel
            dimension={dimension}
            dimensionLabel={title}
            analysis={analysis}
            allPackages={allPackages}
            onSelectPackage={onSelectPackage}
            onJumpToShot={onJumpToShot}
            onOpenLearningRef={handleOpenLearningRef}
            onCopyText={onCopyText}
            copiedKey={copiedKey}
            onSaveFindingCorrection={onSaveFindingCorrection}
          />
        ) : (
          <div className="space-y-5">
            {/* Search & Category Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${title.toLowerCase()} techniques, prompts, terms...`}
                  className="w-full rounded-lg bg-[#111827] border border-slate-800 pl-9 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                    selectedCategory === 'all'
                      ? 'bg-amber-500/15 border-amber-500/60 text-amber-300'
                      : 'bg-[#111827] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  All ({references.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                      selectedCategory === cat
                        ? 'bg-amber-500/15 border-amber-500/60 text-amber-300'
                        : 'bg-[#111827] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Split Master-Detail Learning Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Topic List */}
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 max-h-[720px] overflow-y-auto pr-1 studio-scroll">
                {filteredRefs.map((ref) => {
                  const isActive = activeRef?.id === ref.id;
                  return (
                    <button
                      key={ref.id}
                      type="button"
                      onClick={() => setSelectedRefId(ref.id)}
                      className={`text-left rounded-xl p-3.5 border transition-all space-y-1 ${
                        isActive
                          ? 'bg-[#111827] border-amber-400/70 ring-1 ring-amber-400/25'
                          : 'bg-[#0F172A]/80 border-slate-800/90 hover:border-slate-700 hover:bg-[#111827]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-100">{ref.name}</span>
                        {ref.code && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[10px] text-amber-300 shrink-0">
                            {ref.code}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                        {ref.simpleExplanation}
                      </p>
                      <p className="text-[10px] font-mono text-slate-500">{ref.category}</p>
                    </button>
                  );
                })}
                {filteredRefs.length === 0 && (
                  <p className="text-xs text-slate-500 p-4">No matching techniques found.</p>
                )}
              </div>

              {/* Right Deep Educational Inspector */}
              {activeRef && (
                <div className="lg:col-span-7 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <p className="text-[11px] font-mono uppercase text-amber-400">
                        {activeRef.category} · ID: {activeRef.id}
                      </p>
                      <h2 className="text-lg font-semibold text-slate-100 mt-0.5">
                        {activeRef.name}
                      </h2>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {activeRef.definition}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveFavorite({
                          category: favoriteCategory,
                          title: `${activeRef.name} (${title})`,
                          content: `${activeRef.definition}\n\nAI Prompt: ${activeRef.aiRecreationPrompt}`,
                          source_video_title: 'Global Learning Catalogue',
                          shot_number: 0,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0B1120] border border-slate-700 hover:border-amber-400 text-xs text-slate-200"
                    >
                      <Star className="h-3.5 w-3.5 text-amber-400" />
                      <span>Save Favorite</span>
                    </button>
                  </div>

                  {/* Interactive Visual Demonstration */}
                  {activeRef.lightingMeta && (
                    <div className="space-y-3">
                      <LightingDiagramSvg
                        diagramType={activeRef.lightingMeta.diagramType}
                        label={activeRef.name}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3">
                          <p className="text-[10px] font-mono uppercase text-amber-400">Source Direction</p>
                          <p className="text-slate-200 mt-1">{activeRef.lightingMeta.sourceDirection}</p>
                        </div>
                        <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3">
                          <p className="text-[10px] font-mono uppercase text-sky-400">Key / Fill / Back Ratio</p>
                          <p className="text-slate-200 mt-1">{activeRef.lightingMeta.keyFillBackRatio}</p>
                        </div>
                        <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3">
                          <p className="text-[10px] font-mono uppercase text-violet-400">Shadow Characteristics</p>
                          <p className="text-slate-200 mt-1">{activeRef.lightingMeta.shadowCharacteristics}</p>
                        </div>
                        <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3">
                          <p className="text-[10px] font-mono uppercase text-emerald-400">Color Temperature</p>
                          <p className="text-slate-200 mt-1">{activeRef.lightingMeta.colorTemperatureK}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeRef.colorMeta && (
                    <div className="space-y-3">
                      <ColorBeforeAfterCard
                        beforeFilterCss={activeRef.colorMeta.beforeFilterCss}
                        afterFilterCss={activeRef.colorMeta.afterFilterCss}
                        paletteHexes={activeRef.colorMeta.paletteHexes}
                        title={activeRef.name}
                      />
                      <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3 space-y-1.5">
                        <p className="text-[10px] font-mono uppercase text-rose-400">
                          Grading Workflow Steps · {activeRef.colorMeta.contrastProfile}
                        </p>
                        <ol className="list-decimal list-inside text-xs text-slate-300 space-y-1">
                          {activeRef.colorMeta.workflowSteps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}

                  {activeRef.movementMeta && (
                    <div className="space-y-3">
                      <CameraMotionDiagramSvg
                        motionType={activeRef.movementMeta.motionDiagramType}
                        label={activeRef.name}
                      />
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-2.5">
                          <p className="text-[10px] font-mono text-sky-400">DIRECTION</p>
                          <p className="text-slate-200 mt-0.5">{activeRef.movementMeta.direction}</p>
                        </div>
                        <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-2.5">
                          <p className="text-[10px] font-mono text-teal-400">SPEED</p>
                          <p className="text-slate-200 mt-0.5">{activeRef.movementMeta.speed}</p>
                        </div>
                        <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-2.5">
                          <p className="text-[10px] font-mono text-amber-400">INTENSITY</p>
                          <p className="text-slate-200 mt-0.5">{activeRef.movementMeta.intensity}</p>
                        </div>
                        <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-2.5">
                          <p className="text-[10px] font-mono text-violet-400">HOW PERFORMED</p>
                          <p className="text-slate-200 mt-0.5 line-clamp-2">{activeRef.movementMeta.howPerformed}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3">
                          <p className="text-[10px] font-mono uppercase text-emerald-400">Visual Effect</p>
                          <p className="text-slate-300 mt-1">{activeRef.movementMeta.visualEffect}</p>
                        </div>
                        <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3">
                          <p className="text-[10px] font-mono uppercase text-rose-400">Emotional Effect</p>
                          <p className="text-slate-300 mt-1">{activeRef.movementMeta.emotionalEffect}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeRef.editingMeta && (
                    <div className="space-y-3">
                      <EditingTimelineDiagramSvg
                        diagramType={activeRef.editingMeta.timelineDiagramType}
                        label={activeRef.name}
                      />
                      <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3 text-xs space-y-1">
                        <p className="text-emerald-400 font-mono text-[10px] uppercase">
                          Pacing &amp; Rhythm Effect
                        </p>
                        <p className="text-slate-200">{activeRef.editingMeta.pacingEffect}</p>
                        {activeRef.editingMeta.audioBridgeTip && (
                          <p className="text-slate-400 pt-1">
                            <strong className="text-sky-400">Audio Bridge Tip: </strong>
                            {activeRef.editingMeta.audioBridgeTip}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Beginner vs Pro Explanations */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3.5 space-y-1">
                      <p className="font-mono text-[10px] uppercase text-emerald-400">
                        Simple Explanation
                      </p>
                      <p className="text-slate-200 leading-relaxed">{activeRef.simpleExplanation}</p>
                    </div>
                    <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3.5 space-y-1">
                      <p className="font-mono text-[10px] uppercase text-sky-400">
                        Professional Craft
                      </p>
                      <p className="text-slate-300 leading-relaxed">{activeRef.professionalExplanation}</p>
                    </div>
                  </div>

                  {/* Use Cases & Example */}
                  <div className="space-y-2 text-xs text-slate-300">
                    <p>
                      <strong className="text-slate-100">When to use: </strong>
                      {activeRef.whenToUse}
                    </p>
                    {activeRef.whenNotToUse && (
                      <p>
                        <strong className="text-rose-300">When NOT to use: </strong>
                        {activeRef.whenNotToUse}
                      </p>
                    )}
                    <p>
                      <strong className="text-slate-100">Why filmmakers use it: </strong>
                      {activeRef.whyFilmmakersUseIt}
                    </p>
                    <p>
                      <strong className="text-amber-300">Practical Example: </strong>
                      {activeRef.example}
                    </p>
                  </div>

                  {/* Common Mistakes */}
                  <div className="rounded-lg bg-rose-500/5 border border-rose-500/20 p-3.5 space-y-1.5">
                    <p className="text-[11px] font-semibold text-rose-300 flex items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>Common Mistakes to Avoid</span>
                    </p>
                    <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                      {activeRef.commonMistakes.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>

                  {/* AI Recreation Prompt */}
                  <div className="rounded-lg bg-[#0B1120] border border-amber-500/35 p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>AI Recreation Prompt</span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onCopyText(
                            `lib-${activeRef.id}`,
                            activeRef.aiRecreationPrompt,
                            `${activeRef.name} AI prompt`,
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-semibold"
                      >
                        {copiedKey === `lib-${activeRef.id}` ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        <span>Copy Prompt</span>
                      </button>
                    </div>
                    <p className="font-mono text-xs text-slate-200 leading-relaxed">
                      {activeRef.aiRecreationPrompt}
                    </p>
                  </div>

                  {/* Related Techniques */}
                  {activeRef.relatedReferenceIds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-[11px] text-slate-500">Related:</span>
                      {activeRef.relatedReferenceIds.map((rid) => {
                        const rel = LEARNING_REF_BY_ID[rid];
                        if (!rel) return null;
                        const sameDim = rel.dimension === dimension;
                        return (
                          <button
                            key={rid}
                            type="button"
                            onClick={() => {
                              if (sameDim) setSelectedRefId(rel.id);
                            }}
                            className={`px-2.5 py-1 rounded-full text-[11px] border ${
                              sameDim
                                ? 'bg-[#0B1120] border-slate-700 hover:border-amber-400 text-slate-200'
                                : 'bg-slate-900/60 border-slate-800 text-slate-400 cursor-default'
                            }`}
                          >
                            {rel.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function LightingLibraryView(props: KnowledgeLibraryCommonProps) {
  return (
    <KnowledgeLibraryShell
      {...props}
      dimension="lighting"
      eyebrow="Filmmaking Knowledge Library · Lighting Craft"
      title="Lighting Design Library"
      subtitle="Master three-point rigs, portrait sculpting patterns (Rembrandt, Split, Butterfly, Chiaroscuro), Kelvin temperatures, shaping/negative fill, and inspect lighting observations extracted from your selected video."
      learnTabLabel="Learn Lighting"
      references={LIGHTING_LEARNING_REFS}
      favoriteCategory="lighting"
    />
  );
}

export function ColorGradingLibraryView(props: KnowledgeLibraryCommonProps) {
  return (
    <KnowledgeLibraryShell
      {...props}
      dimension="color_grading"
      eyebrow="Filmmaking Knowledge Library · Digital Intermediate & Look"
      title="Color Grading Library"
      subtitle="Explore interactive before/after visual grades, color theory, Lift/Gamma/Gain, Curves, HSL, skin tone protection, and genre palettes—paired with honest color analysis for your active video."
      learnTabLabel="Learn Color Grading"
      references={COLOR_GRADING_LEARNING_REFS}
      favoriteCategory="style"
    />
  );
}

export function CameraMovementLibraryView(props: KnowledgeLibraryCommonProps) {
  return (
    <KnowledgeLibraryShell
      {...props}
      dimension="camera_movement"
      eyebrow="Filmmaking Knowledge Library · Camera Choreography"
      title="Camera Movement Library"
      subtitle="Study camera motion trajectories, dolly vs zoom parallax, Steadicam/handheld feel, reveals, and rack focus—plus actual camera movement findings from your selected video."
      learnTabLabel="Learn Camera Movement"
      references={CAMERA_MOVEMENT_LEARNING_REFS}
      favoriteCategory="camera"
    />
  );
}

export function EditingLibraryView(props: KnowledgeLibraryCommonProps) {
  return (
    <KnowledgeLibraryShell
      {...props}
      dimension="editing"
      eyebrow="Filmmaking Knowledge Library · Editorial Rhythm & Transitions"
      title="Editing & Transitions Library"
      subtitle="Understand hard cuts, match cuts, J-cuts & L-cuts, cross-cutting, montages, speed ramps, and emotional pacing—paired with actual transition timecodes from your active video."
      learnTabLabel="Learn Editing & Transitions"
      references={EDITING_LEARNING_REFS}
      favoriteCategory="prompt"
    />
  );
}
