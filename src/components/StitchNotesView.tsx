import { ArrowUpRight } from 'lucide-react';
import type { MasterStitchNotes } from '../types/shotPackage';

interface StitchNotesViewProps {
  notes: MasterStitchNotes;
  onUpdateSummary: (summary: string) => void;
  onJumpToShot: (shotNumber: number) => void;
}

export function StitchNotesView({
  notes,
  onUpdateSummary,
  onJumpToShot,
}: StitchNotesViewProps) {
  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="max-w-4xl space-y-8">
        <div className="pb-4 border-b border-slate-800/90">
          <h1 className="text-lg font-semibold text-slate-50 tracking-normal">
            Master Stitch Notes
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Pacing guidance and highest-risk continuity shots to lock and regenerate first before stitching the timeline.
          </p>
        </div>

        <section className="space-y-2">
          <label
            htmlFor="stitch-pacing-summary"
            className="block text-sm font-semibold text-slate-200"
          >
            Transitions &amp; Pacing Summary
          </label>
          <textarea
            id="stitch-pacing-summary"
            rows={4}
            value={notes.transitions_and_pacing_summary}
            onChange={(e) => onUpdateSummary(e.target.value)}
            className="w-full rounded-md bg-[#111827] border border-slate-800 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 focus:outline-none focus:border-amber-400"
          />
        </section>

        <section className="pt-4 border-t border-slate-800/80 space-y-4">
          <h2 className="text-sm font-semibold text-slate-200">
            Highest-Risk Continuity Priorities
          </h2>
          <div className="divide-y divide-slate-800/80 border border-slate-800 rounded-md bg-[#111827]">
            {notes.highest_risk_continuity_shots.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-amber-400">
                    <span>0{idx + 1}.</span>
                    <span>
                      Shot{' '}
                      {item.shot_numbers
                        .map((n) => String(n).padStart(2, '0'))
                        .join(' & ')}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-100">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-400">
                    {item.reason}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.shot_numbers.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => onJumpToShot(num)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-700/80 bg-[#0B1120] text-slate-200 hover:border-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap"
                    >
                      <span>Inspect Shot {num}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
