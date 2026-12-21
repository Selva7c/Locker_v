import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Film,
  GitBranch,
  Lock,
  Sparkles,
} from 'lucide-react';
import type { MasterStitchNotes, ShotPackage } from '../types/shotPackage';
import type { ContinuityReportItem, FilmProject } from '../types/studioEcosystem';
import { getShotVisualKeys } from '../utils/shotLogic';
import { VISUAL_BY_ID } from '../data/cinemaVisuals';
import { VideoClipPreview } from './VideoClipPreview';
import { VisualCropImage } from './VisualTile';

interface StitchNotesViewProps {
  pkg: ShotPackage;
  allPackages?: ShotPackage[];
  notes: MasterStitchNotes;
  activeFilmProject?: FilmProject;
  onSelectPackage?: (packageId: string) => void;
  onUpdateSummary: (summary: string) => void;
  onJumpToShot: (shotNumber: number) => void;
  onUpdateFilmProject?: (project: FilmProject) => void;
}

const CONTINUITY_PILLARS = [
  'Shot-to-shot',
  'Character',
  'Props',
  'Location',
  'Lighting',
  'Color',
  'Screen direction',
  'Movement',
  'Audio',
  'Transition logic',
  'Pacing',
  'Scene rhythm',
];

export function StitchNotesView({
  pkg,
  allPackages,
  notes,
  activeFilmProject,
  onSelectPackage,
  onUpdateSummary,
  onJumpToShot,
  onUpdateFilmProject,
}: StitchNotesViewProps) {
  const [domainTab, setDomainTab] = useState<'reference' | 'original'>('reference');
  const [approvedPairs, setApprovedPairs] = useState<Record<string, boolean>>({});

  // Build adjacent shot-to-shot continuity relationships for the selected reference video
  const adjacentPairs = useMemo(() => {
    const pairs = [];
    for (let i = 0; i < Math.min(pkg.shots.length - 1, 24); i++) {
      const a = pkg.shots[i];
      const b = pkg.shots[i + 1];
      const pacingDelta = Number((b.duration_s - a.duration_s).toFixed(1));
      const needsAnchor = a.high_risk_continuity || b.high_risk_continuity;
      pairs.push({
        id: `${pkg.id}-pair-${a.shot_number}-${b.shot_number}`,
        from: a,
        to: b,
        cut: b.cut_type || 'Hard cut',
        pacingDelta,
        needsAnchor,
        recommendation: needsAnchor
          ? `Lock end-frame of Shot ${a.shot_number} and feed as start-frame anchor into Shot ${b.shot_number} to prevent identity/lighting drift.`
          : `Maintain screen direction & audio room-tone bridge across ${b.cut_type.toLowerCase()} into Shot ${b.shot_number}.`,
      });
    }
    return pairs;
  }, [pkg]);

  const handleUpdateOrigContinuityStatus = (
    reportId: string,
    status: ContinuityReportItem['approvalStatus'],
  ) => {
    if (!activeFilmProject || !onUpdateFilmProject) return;
    onUpdateFilmProject({
      ...activeFilmProject,
      continuityReports: activeFilmProject.continuityReports.map((r) =>
        r.id === reportId ? { ...r, approvalStatus: status } : r,
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="h-full overflow-y-auto px-5 sm:px-8 py-6 studio-scroll">
      <div className="max-w-5xl mx-auto space-y-7 pb-14">
        <div className="pb-4 border-b border-slate-800/90 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-400">
                Advanced Continuity &amp; Editing Workspace
              </p>
              <h1 className="mt-1 text-xl font-semibold text-slate-50 tracking-normal">
                Master Stitch Notes
              </h1>
              <p className="mt-1.5 text-sm text-slate-400 max-w-3xl leading-relaxed">
                Audit shot-to-shot continuity, adjacent transitions, pacing rhythm, and high-risk
                anchors. Reference-video continuity stays cleanly separated from original-film
                production continuity.
              </p>
            </div>

            {domainTab === 'reference' && allPackages && allPackages.length > 1 && onSelectPackage && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400">Reference Video:</span>
                <select
                  value={pkg.id}
                  onChange={(e) => onSelectPackage(e.target.value)}
                  className="rounded-md bg-[#111827] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100"
                >
                  {allPackages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CONTINUITY_PILLARS.map((pillar) => (
              <span
                key={pillar}
                className="px-2 py-0.5 rounded bg-[#111827] border border-slate-800 text-[10px] font-mono text-slate-400"
              >
                {pillar}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-1 border-b border-slate-800 -mb-4">
            <button
              type="button"
              onClick={() => setDomainTab('reference')}
              className={`px-4 py-2 text-xs font-medium border-b-2 -mb-px transition-colors ${
                domainTab === 'reference'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Reference Video Continuity ({pkg.title})
            </button>
            {activeFilmProject && (
              <button
                type="button"
                onClick={() => setDomainTab('original')}
                className={`px-4 py-2 text-xs font-medium border-b-2 -mb-px transition-colors ${
                  domainTab === 'original'
                    ? 'border-emerald-400 text-emerald-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Original Film Continuity ({activeFilmProject.title} ·{' '}
                {activeFilmProject.continuityReports.length})
              </button>
            )}
          </div>
        </div>

        {domainTab === 'original' && activeFilmProject ? (
          <div className="space-y-4">
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 text-xs text-emerald-200">
              Showing original-film production continuity for{' '}
              <strong>{activeFilmProject.title}</strong>. These decisions are isolated from
              imported reference videos.
            </div>
            {activeFilmProject.continuityReports.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                No continuity reports logged yet. Run automated continuity checks inside Character
                &amp; Continuity Studio.
              </p>
            ) : (
              <div className="space-y-3">
                {activeFilmProject.continuityReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-slate-800 font-mono text-[10px] uppercase text-amber-300">
                          {rep.category.replace('_', ' ')}
                        </span>
                        <span className="text-sm font-semibold text-slate-100">{rep.title}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {(['open', 'approved', 'resolved'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleUpdateOrigContinuityStatus(rep.id, st)}
                            className={`px-2 py-1 rounded text-[11px] capitalize border ${
                              rep.approvalStatus === st
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                                : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-300">{rep.detail}</p>
                    <p className="text-xs text-sky-300">
                      <strong>Recommendation: </strong>
                      {rep.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Beginner Visual Guide: How First-Frame + End-Frame Anchoring Works */}
            <section className="rounded-xl bg-[#111827] border border-slate-800/90 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  Visual Guide: How to Stitch High-Risk Shots Cleanly
                </h2>
                <span className="text-[11px] text-slate-400">
                  Works in Google Flow Omni, Seedance 2.5, Muse 2, Veo &amp; Runway
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                    <Lock className="h-3.5 w-3.5" />
                    <span>1. Lock First Frame</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Generate or grab a crisp still image of how the shot starts (exact face, clothes,
                    room lights) and upload it as your start keyframe.
                  </p>
                </div>

                <div className="rounded-lg bg-[#0B1120] border border-amber-500/30 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-amber-400">
                    <span className="inline-flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>2. Generate 5–8s Action</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 hidden md:block text-slate-500" />
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Split shots longer than 10 seconds into two 5–8s clips so AI physics, hands, text,
                    and magic dissolves stay sharp instead of melting.
                  </p>
                </div>

                <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
                    <Film className="h-3.5 w-3.5" />
                    <span>3. Lock End Frame &amp; Cut</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Feed an end-frame image (e.g., empty jacket or swapped outfit) so the generator lands
                    precisely on the pose needed for the next cut.
                  </p>
                </div>
              </div>
            </section>

            {/* Pacing Summary */}
            <section className="space-y-2">
              <label
                htmlFor="stitch-pacing-summary"
                className="block text-sm font-semibold text-slate-200"
              >
                Transitions &amp; Pacing Summary (Editable)
              </label>
              <textarea
                id="stitch-pacing-summary"
                rows={4}
                value={notes.transitions_and_pacing_summary}
                onChange={(e) => onUpdateSummary(e.target.value)}
                className="w-full rounded-lg bg-[#111827] border border-slate-800 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </section>

            {/* Adjacent Shot-to-Shot Continuity Matrix */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-sky-400" />
                  <span>Adjacent Shot-to-Shot Transition &amp; Rhythm Chain</span>
                </h2>
                <span className="text-xs text-slate-400">
                  Showing {adjacentPairs.length} adjacent transitions in {pkg.title}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {adjacentPairs.map((pair) => {
                  const approved = Boolean(approvedPairs[pair.id]);
                  return (
                    <div
                      key={pair.id}
                      className={`rounded-lg border p-3.5 space-y-2 ${
                        pair.needsAnchor
                          ? 'bg-amber-500/5 border-amber-500/35'
                          : 'bg-[#111827] border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5 font-mono">
                          <button
                            type="button"
                            onClick={() => onJumpToShot(pair.from.shot_number)}
                            className="text-amber-300 hover:underline"
                          >
                            S{String(pair.from.shot_number).padStart(2, '0')}
                          </button>
                          <ArrowRight className="h-3 w-3 text-slate-500" />
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-sky-300">
                            {pair.cut}
                          </span>
                          <ArrowRight className="h-3 w-3 text-slate-500" />
                          <button
                            type="button"
                            onClick={() => onJumpToShot(pair.to.shot_number)}
                            className="text-amber-300 hover:underline"
                          >
                            S{String(pair.to.shot_number).padStart(2, '0')}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setApprovedPairs((prev) => ({ ...prev, [pair.id]: !prev[pair.id] }))
                          }
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border ${
                            approved
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                              : 'bg-[#0B1120] border-slate-700 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          <span>{approved ? 'Approved' : 'Approve Cut'}</span>
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        {pair.recommendation}
                      </p>
                      <p className="text-[10px] font-mono text-slate-500">
                        Pacing shift: {pair.from.duration_s}s → {pair.to.duration_s}s (
                        {pair.pacingDelta >= 0 ? `+${pair.pacingDelta}s` : `${pair.pacingDelta}s`})
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Highest-Risk Continuity Priorities WITH VIDEO CLIPS & VISUAL CUES */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  <span>
                    Highest-Risk Continuity Priorities ({notes.highest_risk_continuity_shots.length})
                  </span>
                </h2>
                <span className="text-xs text-slate-400">
                  Click Play on any card to watch that exact moment in the source video
                </span>
              </div>

              <div className="space-y-4">
                {notes.highest_risk_continuity_shots.map((item, idx) => {
                  const primaryShotNum = item.shot_numbers[0] ?? 1;
                  const matchedShot = pkg.shots.find((s) => s.shot_number === primaryShotNum);
                  const visualKeys = matchedShot ? getShotVisualKeys(matchedShot) : null;
                  const framingVisual = visualKeys ? VISUAL_BY_ID[visualKeys.shotSizeId] : null;
                  const lightingVisual = visualKeys ? VISUAL_BY_ID[visualKeys.lightingId] : null;

                  return (
                    <article
                      key={`${item.title}-${idx}`}
                      className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
                    >
                      {/* Video Frame + Exact Clip Player */}
                      <div className="lg:col-span-5 p-4 bg-[#0B1120] border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col justify-center">
                        <VideoClipPreview
                          pkg={pkg}
                          shotNumber={primaryShotNum}
                          startTime={matchedShot?.start_time ?? '00:00'}
                          endTime={matchedShot?.end_time ?? '00:05'}
                          durationS={matchedShot?.duration_s}
                          caption={matchedShot?.observation || item.title}
                          compact
                        />
                      </div>

                      {/* Explanation + Visual Framing/Lighting Pills + Jump CTA */}
                      <div className="lg:col-span-7 p-5 flex flex-col justify-between gap-4">
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-amber-400">
                              <span>0{idx + 1}.</span>
                              <span>
                                Shot{' '}
                                {item.shot_numbers
                                  .map((n) => String(n).padStart(2, '0'))
                                  .join(' & ')}
                              </span>
                              {matchedShot && (
                                <span className="text-slate-400">
                                  · {matchedShot.start_time}–{matchedShot.end_time} ({matchedShot.duration_s}s)
                                </span>
                              )}
                            </div>
                            <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] font-semibold text-amber-300">
                              HIGH CONTINUITY RISK
                            </span>
                          </div>

                          <h3 className="text-base font-semibold text-slate-100">{item.title}</h3>
                          <p className="text-sm leading-relaxed text-slate-300">{item.reason}</p>

                          {matchedShot?.keyframe_note && (
                            <div className="rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-300">
                              <span className="font-semibold text-amber-400">Anchor Strategy: </span>
                              {matchedShot.keyframe_note}
                            </div>
                          )}

                          {/* Visual Framing & Lighting Mini-Previews */}
                          {(framingVisual || lightingVisual) && (
                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                              {framingVisual && (
                                <div className="inline-flex items-center gap-2 pr-2.5 rounded-md bg-[#0B1120] border border-slate-800 overflow-hidden">
                                  <div className="w-14 h-9 shrink-0">
                                    <VisualCropImage
                                      src={framingVisual.imageSrc}
                                      alt={framingVisual.name}
                                      quadrant={framingVisual.quadrant}
                                      className="w-full h-full"
                                    />
                                  </div>
                                  <div className="text-[11px]">
                                    <p className="font-mono text-[9px] text-amber-400">FRAMING</p>
                                    <p className="text-slate-200 font-medium leading-tight">
                                      {framingVisual.name}
                                    </p>
                                  </div>
                                </div>
                              )}
                              {lightingVisual && (
                                <div className="inline-flex items-center gap-2 pr-2.5 rounded-md bg-[#0B1120] border border-slate-800 overflow-hidden">
                                  <div className="w-14 h-9 shrink-0">
                                    <VisualCropImage
                                      src={lightingVisual.imageSrc}
                                      alt={lightingVisual.name}
                                      quadrant={lightingVisual.quadrant}
                                      className="w-full h-full"
                                    />
                                  </div>
                                  <div className="text-[11px]">
                                    <p className="font-mono text-[9px] text-sky-400">LIGHTING</p>
                                    <p className="text-slate-200 font-medium leading-tight">
                                      {lightingVisual.name}
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/70">
                          {item.shot_numbers.map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => onJumpToShot(num)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-700/80 bg-[#0B1120] text-slate-200 hover:border-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap"
                            >
                              <span>Inspect Shot {num} &amp; Prompt</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
