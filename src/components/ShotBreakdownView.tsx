import { useMemo } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Search,
  X,
} from 'lucide-react';
import type {
  QuickFilter,
  ShotFilterState,
  ShotItem,
  ShotPackage,
} from '../types/shotPackage';
import {
  buildExportFilename,
  calculatePackageStats,
  getCutTypes,
  serializeSingleShot,
} from '../utils/shotLogic';

interface ShotBreakdownViewProps {
  pkg: ShotPackage;
  filteredShots: ShotItem[];
  filter: ShotFilterState;
  selectedShotNumber: number;
  copiedKey: string | null;
  onChangeFilter: (next: ShotFilterState) => void;
  onSelectShot: (shotNumber: number) => void;
  onUpdateShot: (shotNumber: number, patch: Partial<ShotItem>) => void;
  onCopyText: (key: string, text: string, label: string) => void;
  onDownloadShot: (filename: string, content: string, label: string) => void;
}

export function ShotBreakdownView({
  pkg,
  filteredShots,
  filter,
  selectedShotNumber,
  copiedKey,
  onChangeFilter,
  onSelectShot,
  onUpdateShot,
  onCopyText,
  onDownloadShot,
}: ShotBreakdownViewProps) {
  const stats = useMemo(() => calculatePackageStats(pkg), [pkg]);
  const cutTypes = useMemo(() => getCutTypes(pkg.shots), [pkg.shots]);

  const selectedShot =
    filteredShots.find((s) => s.shot_number === selectedShotNumber) ??
    pkg.shots.find((s) => s.shot_number === selectedShotNumber) ??
    filteredShots[0] ??
    null;

  const currentIdx = selectedShot
    ? filteredShots.findIndex((s) => s.shot_number === selectedShot.shot_number)
    : -1;

  const hasActiveFilters =
    filter.query.trim().length > 0 ||
    filter.quickFilter !== 'all' ||
    filter.cutType !== 'all';

  const quickFilterOptions: Array<{ id: QuickFilter; label: string; count: number }> = [
    { id: 'all', label: 'All Shots', count: stats.totalShots },
    { id: 'high_risk', label: 'High-Risk', count: stats.highRiskCount },
    { id: 'uncertain', label: 'Uncertain', count: stats.uncertainCount },
  ];

  return (
    <div className="flex flex-col h-full min-h-0 overflow-y-auto xl:overflow-hidden">
      {/* Compact studio summary & filter toolbar */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-800/90 bg-[#0D1424] space-y-3.5 shrink-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-lg font-semibold text-slate-50 tracking-normal">
              Shot-by-Shot Breakdown
            </h1>
            <p className="mt-1 text-xs text-slate-400 font-mono tabular-nums leading-relaxed">
              {stats.totalShots} shots · {pkg.total_runtime_label} runtime ·{' '}
              {pkg.aspect_ratio} · avg {stats.averageDurationS}s / shot ·{' '}
              {pkg.target_generator_syntax}
            </p>
          </div>
          <div className="text-xs text-slate-400 font-mono tabular-nums">
            Showing {filteredShots.length} of {stats.totalShots}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <label htmlFor="shot-search" className="sr-only">
              Search shots by prompt, dialogue, wardrobe, or lens
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
            <input
              id="shot-search"
              type="text"
              value={filter.query}
              onChange={(e) =>
                onChangeFilter({ ...filter, query: e.target.value })
              }
              placeholder="Search dialogue, props, lenses, or prompts..."
              className="w-full h-9 pl-9 pr-8 rounded-md bg-[#111827] border border-slate-700/80 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
            />
            {filter.query && (
              <button
                type="button"
                onClick={() => onChangeFilter({ ...filter, query: '' })}
                aria-label="Clear search query"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            className="inline-flex items-center p-0.5 rounded-md bg-[#111827] border border-slate-800"
            role="group"
            aria-label="Filter shots by continuity status"
          >
            {quickFilterOptions.map((opt) => {
              const active = filter.quickFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onChangeFilter({ ...filter, quickFilter: opt.id })
                  }
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    active
                      ? 'bg-slate-800 text-slate-50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.label}{' '}
                  <span className="font-mono tabular-nums text-slate-400 ml-0.5">
                    {opt.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="cut-type-filter" className="text-xs text-slate-400 whitespace-nowrap">
              Cut type
            </label>
            <select
              id="cut-type-filter"
              value={filter.cutType}
              onChange={(e) =>
                onChangeFilter({ ...filter, cutType: e.target.value })
              }
              className="h-9 px-2.5 rounded-md bg-[#111827] border border-slate-700/80 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
            >
              <option value="all">All cuts</option>
              {cutTypes.map((ct) => (
                <option key={ct} value={ct}>
                  {ct}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() =>
                onChangeFilter({ query: '', quickFilter: 'all', cutType: 'all' })
              }
              className="text-xs font-medium text-amber-400 hover:text-amber-300 px-2 py-1.5 whitespace-nowrap shrink-0"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Master-detail split workspace */}
      <div className="xl:flex-1 xl:min-h-0 grid grid-cols-1 xl:grid-cols-12">
        {/* Left: Dense scannable shot table */}
        <div className="xl:col-span-6 border-b xl:border-b-0 xl:border-r border-slate-800/90 overflow-y-auto max-h-[340px] xl:max-h-none">
          {filteredShots.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center px-6 py-16">
              <p className="text-sm font-medium text-slate-200">
                No shots match your current filter.
              </p>
              <p className="mt-1 text-xs text-slate-400 max-w-sm">
                Try clearing your search term or switching back to all shots to inspect the full 55-shot timeline.
              </p>
              <button
                type="button"
                onClick={() =>
                  onChangeFilter({ query: '', quickFilter: 'all', cutType: 'all' })
                }
                className="mt-4 px-4 py-2 text-xs font-medium rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 transition-colors whitespace-nowrap"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/70" role="list" aria-label="Shot list">
              {filteredShots.map((shot) => {
                const isSelected = selectedShot?.shot_number === shot.shot_number;
                return (
                  <button
                    key={shot.shot_number}
                    type="button"
                    onClick={() => onSelectShot(shot.shot_number)}
                    aria-pressed={isSelected}
                    className={`w-full text-left px-5 py-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400 ${
                      isSelected
                        ? 'bg-slate-800/80'
                        : 'hover:bg-slate-900/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                        <span
                          className={`font-semibold ${
                            isSelected ? 'text-amber-400' : 'text-slate-200'
                          }`}
                        >
                          Shot {String(shot.shot_number).padStart(2, '0')}
                        </span>
                        <span className="text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-400">
                          {shot.start_time}–{shot.end_time}
                        </span>
                        <span className="text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-400">{shot.cut_type}</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs font-mono tabular-nums shrink-0">
                        {shot.high_risk_continuity && (
                          <span className="text-amber-400 font-sans font-medium">
                            High-risk
                          </span>
                        )}
                        {shot.uncertain_flags.length > 0 && (
                          <span className="text-sky-400 font-sans font-medium">
                            Uncertain
                          </span>
                        )}
                        <span className="text-slate-300">
                          {shot.duration_s.toFixed(1)}s
                        </span>
                      </div>
                    </div>

                    <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300 line-clamp-2">
                      {shot.observation}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Inline Shot Inspector & Prompt Editor */}
        <div className="xl:col-span-6 xl:overflow-y-auto bg-[#0B1120] p-4 sm:p-6">
          {!selectedShot ? (
            <div className="py-16 text-center text-sm text-slate-400">
              Select a shot from the list to inspect or edit its JSON fields.
            </div>
          ) : (
            <div className="max-w-2xl space-y-5">
              {/* Shot header & quick actions */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800/90">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-400">
                    <span className="text-amber-400 font-semibold">
                      Shot {String(selectedShot.shot_number).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {selectedShot.start_time} – {selectedShot.end_time}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedShot.duration_s.toFixed(1)}s</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedShot.cut_type}</span>
                  </div>
                  <h2 className="mt-1 text-base font-semibold text-slate-50">
                    Shot {selectedShot.shot_number} Inspector &amp; Editor
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentIdx <= 0}
                    onClick={() => {
                      if (currentIdx > 0) {
                        onSelectShot(filteredShots[currentIdx - 1].shot_number);
                      }
                    }}
                    aria-label="Previous shot"
                    className="p-2 rounded-md border border-slate-800 bg-[#111827] text-slate-300 hover:text-slate-50 hover:border-slate-700 disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={
                      currentIdx < 0 || currentIdx >= filteredShots.length - 1
                    }
                    onClick={() => {
                      if (currentIdx >= 0 && currentIdx < filteredShots.length - 1) {
                        onSelectShot(filteredShots[currentIdx + 1].shot_number);
                      }
                    }}
                    aria-label="Next shot"
                    className="p-2 rounded-md border border-slate-800 bg-[#111827] text-slate-300 hover:text-slate-50 hover:border-slate-700 disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onCopyText(
                        `prompt-${selectedShot.shot_number}`,
                        selectedShot.ai_video_prompt,
                        `Shot ${selectedShot.shot_number} prompt`,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-700/80 bg-[#111827] text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedKey === `prompt-${selectedShot.shot_number}` ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    )}
                    <span>Copy Prompt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onDownloadShot(
                        buildExportFilename(
                          pkg,
                          'structured',
                          selectedShot.shot_number,
                        ),
                        serializeSingleShot(pkg, selectedShot),
                        `Shot ${selectedShot.shot_number} JSON`,
                      )
                    }
                    aria-label={`Download Shot ${selectedShot.shot_number} JSON`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-700/80 bg-[#111827] text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    <span>Shot JSON</span>
                  </button>
                </div>
              </div>

              {/* Continuity / uncertainty notices */}
              {(selectedShot.high_risk_continuity ||
                selectedShot.uncertain_flags.length > 0) && (
                <div className="px-4 py-3 rounded-md bg-[#111827] border border-slate-800 text-xs space-y-1.5">
                  {selectedShot.high_risk_continuity && (
                    <div className="flex items-center gap-2 text-amber-400 font-medium">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>High-risk continuity shot — prioritize first-frame/last-frame locking.</span>
                    </div>
                  )}
                  {selectedShot.uncertain_flags.length > 0 && (
                    <div className="text-sky-300">
                      Uncertain segment note: {selectedShot.uncertain_flags.join('; ')}
                    </div>
                  )}
                </div>
              )}

              {/* Primary AI Video Prompt editor */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="edit-ai-prompt"
                    className="text-xs font-semibold text-slate-200"
                  >
                    AI Video Prompt
                  </label>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {selectedShot.ai_video_prompt.length} chars
                  </span>
                </div>
                <textarea
                  id="edit-ai-prompt"
                  rows={5}
                  value={selectedShot.ai_video_prompt}
                  onChange={(e) =>
                    onUpdateShot(selectedShot.shot_number, {
                      ai_video_prompt: e.target.value,
                    })
                  }
                  className="w-full rounded-md bg-[#111827] border border-slate-700/80 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                />
              </div>

              {/* Observation */}
              <div>
                <label
                  htmlFor="edit-observation"
                  className="block text-xs font-semibold text-slate-200 mb-1.5"
                >
                  Observation &amp; Audio Cues
                </label>
                <textarea
                  id="edit-observation"
                  rows={3}
                  value={selectedShot.observation}
                  onChange={(e) =>
                    onUpdateShot(selectedShot.shot_number, {
                      observation: e.target.value,
                    })
                  }
                  className="w-full rounded-md bg-[#111827] border border-slate-700/80 px-3.5 py-2 text-sm leading-relaxed text-slate-200 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                />
              </div>

              {/* Technical spec grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="edit-framing"
                    className="block text-xs font-semibold text-slate-200 mb-1.5"
                  >
                    Framing &amp; Lens
                  </label>
                  <input
                    id="edit-framing"
                    type="text"
                    value={selectedShot.framing_and_lens}
                    onChange={(e) =>
                      onUpdateShot(selectedShot.shot_number, {
                        framing_and_lens: e.target.value,
                      })
                    }
                    className="w-full h-9 rounded-md bg-[#111827] border border-slate-700/80 px-3 text-sm text-slate-200 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-camera-motion"
                    className="block text-xs font-semibold text-slate-200 mb-1.5"
                  >
                    Camera Motion
                  </label>
                  <input
                    id="edit-camera-motion"
                    type="text"
                    value={selectedShot.camera_motion}
                    onChange={(e) =>
                      onUpdateShot(selectedShot.shot_number, {
                        camera_motion: e.target.value,
                      })
                    }
                    className="w-full h-9 rounded-md bg-[#111827] border border-slate-700/80 px-3 text-sm text-slate-200 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Subject Action & Physics */}
              <div>
                <label
                  htmlFor="edit-physics"
                  className="block text-xs font-semibold text-slate-200 mb-1.5"
                >
                  Subject Action &amp; Physics
                </label>
                <textarea
                  id="edit-physics"
                  rows={2}
                  value={selectedShot.subject_action_and_physics}
                  onChange={(e) =>
                    onUpdateShot(selectedShot.shot_number, {
                      subject_action_and_physics: e.target.value,
                    })
                  }
                  className="w-full rounded-md bg-[#111827] border border-slate-700/80 px-3.5 py-2 text-sm leading-relaxed text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Negative & Keyframe */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="edit-negative"
                    className="block text-xs font-semibold text-slate-200 mb-1.5"
                  >
                    Negative / Avoid
                  </label>
                  <textarea
                    id="edit-negative"
                    rows={2}
                    value={selectedShot.negative_avoid}
                    onChange={(e) =>
                      onUpdateShot(selectedShot.shot_number, {
                        negative_avoid: e.target.value,
                      })
                    }
                    className="w-full rounded-md bg-[#111827] border border-slate-700/80 px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-keyframe"
                    className="block text-xs font-semibold text-slate-200 mb-1.5"
                  >
                    Keyframe Note
                  </label>
                  <textarea
                    id="edit-keyframe"
                    rows={2}
                    value={selectedShot.keyframe_note}
                    onChange={(e) =>
                      onUpdateShot(selectedShot.shot_number, {
                        keyframe_note: e.target.value,
                      })
                    }
                    className="w-full rounded-md bg-[#111827] border border-slate-700/80 px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Risk flag checkbox */}
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-4">
                <label className="inline-flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedShot.high_risk_continuity}
                    onChange={(e) =>
                      onUpdateShot(selectedShot.shot_number, {
                        high_risk_continuity: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-amber-400 focus:ring-amber-400"
                  />
                  <span>Mark as high-risk continuity shot</span>
                </label>
                <span className="text-xs text-slate-500">
                  Changes sync live to JSON export
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
