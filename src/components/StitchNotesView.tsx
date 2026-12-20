import { AlertTriangle, ArrowRight, ArrowUpRight, Film, Lock, Sparkles } from 'lucide-react';
import type { MasterStitchNotes, ShotPackage } from '../types/shotPackage';
import { getShotVisualKeys } from '../utils/shotLogic';
import { VISUAL_BY_ID } from '../data/cinemaVisuals';
import { VideoClipPreview } from './VideoClipPreview';
import { VisualCropImage } from './VisualTile';

interface StitchNotesViewProps {
  pkg: ShotPackage;
  notes: MasterStitchNotes;
  onUpdateSummary: (summary: string) => void;
  onJumpToShot: (shotNumber: number) => void;
}

export function StitchNotesView({
  pkg,
  notes,
  onUpdateSummary,
  onJumpToShot,
}: StitchNotesViewProps) {
  return (
    <div className="h-full overflow-y-auto px-5 sm:px-8 py-6">
      <div className="max-w-5xl mx-auto space-y-7 pb-14">
        <div className="pb-4 border-b border-slate-800/90">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-400">
            Visual Continuity &amp; Editing Playbook
          </p>
          <h1 className="mt-1 text-xl font-semibold text-slate-50 tracking-normal">
            Master Stitch Notes
          </h1>
          <p className="mt-1.5 text-sm text-slate-400 max-w-3xl leading-relaxed">
            Watch the exact high-risk video clips below before generating. Lock your first frame and
            end frame on tricky VFX or costume-swap moments so characters never morph mid-shot.
          </p>
        </div>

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
      </div>
    </div>
  );
}
