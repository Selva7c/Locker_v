import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  Film,
  Flag,
  Info,
  Sparkles,
} from 'lucide-react';
import type { ShotPackage } from '../../types/shotPackage';
import type {
  FilmmakingDimension,
  FindingApprovalStatus,
  FindingCorrection,
  TechnicalFinding,
  VideoAnalysisPackage,
} from '../../types/studioEcosystem';
import { groupFindingsForDimension } from '../../utils/unifiedVideoAnalysis';

interface DimensionUsedInVideoPanelProps {
  dimension: FilmmakingDimension;
  dimensionLabel: string;
  analysis: VideoAnalysisPackage;
  allPackages: ShotPackage[];
  onSelectPackage: (packageId: string) => void;
  onJumpToShot: (shotNumber: number) => void;
  onOpenLearningRef: (learningRefId: string) => void;
  onCopyText: (key: string, text: string, label: string) => void;
  copiedKey: string | null;
  onSaveFindingCorrection: (videoId: string, correction: FindingCorrection) => void;
}

const CLASSIFICATION_STYLE: Record<
  TechnicalFinding['classification'],
  { label: string; cls: string }
> = {
  observed: {
    label: 'Observed',
    cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  },
  inferred: {
    label: 'Inferred',
    cls: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
  },
  unknown: {
    label: 'Unknown',
    cls: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  },
};

export function DimensionUsedInVideoPanel({
  dimension,
  dimensionLabel,
  analysis,
  allPackages,
  onSelectPackage,
  onJumpToShot,
  onOpenLearningRef,
  onCopyText,
  copiedKey,
  onSaveFindingCorrection,
}: DimensionUsedInVideoPanelProps) {
  const [editingFindingId, setEditingFindingId] = useState<string | null>(null);
  const [draftTechName, setDraftTechName] = useState('');
  const [draftNote, setDraftNote] = useState('');
  const [classificationFilter, setClassificationFilter] = useState<'all' | 'observed' | 'inferred' | 'unknown'>('all');

  const grouped = useMemo(
    () => groupFindingsForDimension(analysis, dimension),
    [analysis, dimension],
  );

  const rawFindings = useMemo(() => {
    const list = analysis.findingsByDimension[dimension] ?? [];
    if (classificationFilter === 'all') return list;
    return list.filter((f) => f.classification === classificationFilter);
  }, [analysis, dimension, classificationFilter]);

  const startEdit = (f: TechnicalFinding) => {
    setEditingFindingId(f.id);
    setDraftTechName(f.techniqueName);
    setDraftNote(f.userCorrection ?? '');
  };

  const commitCorrection = (f: TechnicalFinding, status: FindingApprovalStatus) => {
    onSaveFindingCorrection(analysis.videoId, {
      findingId: f.id,
      videoId: analysis.videoId,
      correctedTechniqueName:
        editingFindingId === f.id ? draftTechName.trim() || f.techniqueName : f.techniqueName,
      userNote: editingFindingId === f.id ? draftNote.trim() : f.userCorrection,
      approvalStatus: status,
      updatedAt: new Date().toISOString(),
    });
    if (editingFindingId === f.id) {
      setEditingFindingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Active Video Context Selector Banner */}
      <div className="rounded-xl bg-[#111827] border border-amber-500/35 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-amber-400">
            <Film className="h-3.5 w-3.5 shrink-0" />
            <span>Unified Video Analysis · Video-Specific Findings</span>
          </div>
          <p className="text-sm font-semibold text-slate-100 truncate">
            {analysis.title}{' '}
            <span className="font-mono text-xs font-normal text-slate-400">
              ({analysis.shots.length} shots · {analysis.scenes.length} scenes · {analysis.runtimeLabel})
            </span>
          </p>
          <p className="text-xs text-slate-400">
            Consumes the shared cached analysis package for this video—switching videos updates all
            six libraries instantly without re-running AI or modifying Global Learning guides.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="text-[11px] text-slate-400" htmlFor={`video-switch-${dimension}`}>
            Active Video:
          </label>
          <select
            id={`video-switch-${dimension}`}
            value={analysis.videoId}
            onChange={(e) => onSelectPackage(e.target.value)}
            className="rounded-md bg-[#0B1120] border border-slate-700 px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400 max-w-[240px]"
          >
            {allPackages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.shots.length} shots)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Honest Evidence & Limitations Notice */}
      <div className="rounded-lg bg-[#0F172A] border border-slate-800 px-4 py-3 flex items-start gap-2.5 text-xs text-slate-400">
        <Info className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-slate-200 font-medium">
            Evidence Integrity ({dimensionLabel}): Observed vs. Inferred vs. Unknown
          </p>
          <p>
            Exact camera bodies, lens serials, physical lighting fixtures, LUT filenames, and DAW
            plugins are never fabricated from compressed video frames. Corrections and approvals
            saved below stay strictly attached to <strong className="text-slate-200">{analysis.title}</strong>.
          </p>
        </div>
      </div>

      {/* Grouped Technique Distribution */}
      {grouped.length === 0 ? (
        <div className="rounded-xl bg-[#111827] border border-slate-800 p-8 text-center space-y-2">
          <AlertTriangle className="h-6 w-6 text-amber-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-200">
            No confident {dimensionLabel.toLowerCase()} findings identified in this video yet.
          </p>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Try switching to another analyzed video above or enrich shot observations in Shot
            Breakdown. All general educational content in the Learn tab remains fully available.
          </p>
        </div>
      ) : (
        <>
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-100">
                Detected {dimensionLabel} Patterns ({grouped.length} techniques across{' '}
                {analysis.findingsByDimension[dimension].length} shot occurrences)
              </h2>
              <div className="flex items-center gap-1.5">
                {(['all', 'observed', 'inferred', 'unknown'] as const).map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setClassificationFilter(cls)}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium border capitalize transition-colors ${
                      classificationFilter === cls
                        ? 'bg-amber-500/15 border-amber-400 text-amber-300'
                        : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cls}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {grouped.map((grp) => {
                const badge = CLASSIFICATION_STYLE[grp.classification];
                const uniqueShots = Array.from(
                  new Set(grp.findings.map((f) => f.shotNumber)),
                ).sort((a, b) => a - b);

                return (
                  <article
                    key={`${grp.learningRefId}-${grp.techniqueName}`}
                    className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-100">
                            {grp.techniqueName}
                          </h3>
                          <span
                            className={`px-1.5 py-0.5 rounded border text-[10px] font-mono ${badge.cls}`}
                          >
                            {badge.label} · {Math.round(grp.avgConfidence * 100)}%
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{grp.description}</p>
                      </div>
                      <span className="font-mono text-xs text-amber-300 shrink-0 tabular-nums">
                        {grp.count} shots ({grp.percentageOfShots}%)
                      </span>
                    </div>

                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full"
                        style={{ width: `${Math.max(4, grp.percentageOfShots)}%` }}
                      />
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong className="text-slate-200">Why used: </strong>
                      {grp.whyUsed} <span className="text-slate-400">({grp.emotionalEffect})</span>
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {uniqueShots.slice(0, 12).map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => onJumpToShot(num)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0B1120] border border-slate-700/80 hover:border-amber-400 text-[11px] font-mono text-slate-200 hover:text-amber-300 transition-colors"
                        >
                          <span>Shot {String(num).padStart(2, '0')}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      ))}
                      {uniqueShots.length > 12 && (
                        <span className="text-[11px] text-slate-500">
                          +{uniqueShots.length - 12} more
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                      <button
                        type="button"
                        onClick={() => onOpenLearningRef(grp.learningRefId)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Open Global Learning Guide</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onCopyText(
                            `used-${grp.learningRefId}`,
                            grp.aiRecreationPrompt,
                            `${grp.techniqueName} recreation prompt`,
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0B1120] border border-slate-700 hover:border-amber-400 text-[11px] text-slate-200"
                      >
                        {copiedKey === `used-${grp.learningRefId}` ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        <span>Copy AI Prompt</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Shot-by-Shot Evidence, Timecodes & Independent Human Review Controls */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Shot-by-Shot Evidence &amp; Human Review ({rawFindings.length} findings)
            </h2>

            <div className="space-y-2.5">
              {rawFindings.slice(0, 40).map((f) => {
                const clsBadge = CLASSIFICATION_STYLE[f.classification];
                const isEditing = editingFindingId === f.id;
                return (
                  <div
                    key={f.id}
                    className="rounded-lg bg-[#111827] border border-slate-800 p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onJumpToShot(f.shotNumber)}
                          className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 font-mono text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
                        >
                          Shot {String(f.shotNumber).padStart(2, '0')}
                        </button>
                        <span className="font-mono text-[11px] text-slate-400">
                          {f.sceneId} · {f.timecode}
                        </span>
                        <span className="text-xs font-semibold text-slate-100">
                          {f.techniqueName}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded border text-[10px] font-mono ${clsBadge.cls}`}
                        >
                          {clsBadge.label} ({Math.round(f.confidenceScore * 100)}%)
                        </span>
                        {f.approvalStatus !== 'pending' && (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono uppercase ${
                              f.approvalStatus === 'approved'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : f.approvalStatus === 'corrected'
                                  ? 'bg-sky-500/20 text-sky-300'
                                  : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {f.approvalStatus}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => commitCorrection(f, 'approved')}
                          title="Approve this finding"
                          className="p-1.5 rounded bg-[#0B1120] border border-slate-800 hover:border-emerald-500 text-slate-400 hover:text-emerald-300"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(f)}
                          title="Add human correction"
                          className="p-1.5 rounded bg-[#0B1120] border border-slate-800 hover:border-sky-400 text-slate-400 hover:text-sky-300"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => commitCorrection(f, 'flagged')}
                          title="Flag inaccurate finding"
                          className="p-1.5 rounded bg-[#0B1120] border border-slate-800 hover:border-rose-400 text-slate-400 hover:text-rose-300"
                        >
                          <Flag className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400">
                      <span className="text-slate-300 font-medium">Evidence: </span>
                      {f.evidence}
                    </p>

                    {f.userCorrection && !isEditing && (
                      <p className="text-xs text-sky-300 bg-sky-500/10 border border-sky-500/25 rounded px-2.5 py-1.5">
                        <strong>Director Note ({analysis.title}): </strong>
                        {f.userCorrection}
                      </p>
                    )}

                    {isEditing && (
                      <div className="rounded-md bg-[#0B1120] border border-slate-700 p-3 space-y-2">
                        <input
                          type="text"
                          value={draftTechName}
                          onChange={(e) => setDraftTechName(e.target.value)}
                          placeholder="Corrected technique label..."
                          className="w-full rounded bg-[#111827] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100"
                        />
                        <textarea
                          rows={2}
                          value={draftNote}
                          onChange={(e) => setDraftNote(e.target.value)}
                          placeholder="Add correction note for this video..."
                          className="w-full rounded bg-[#111827] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingFindingId(null)}
                            className="px-2.5 py-1 text-xs text-slate-400 hover:text-slate-200"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => commitCorrection(f, 'corrected')}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold"
                          >
                            <Sparkles className="h-3 w-3" />
                            <span>Save Correction</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              {rawFindings.length > 40 && (
                <p className="text-xs text-slate-500 text-center py-2">
                  Showing first 40 of {rawFindings.length} shot findings. Filter by classification
                  above or jump directly via the technique summary cards.
                </p>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
