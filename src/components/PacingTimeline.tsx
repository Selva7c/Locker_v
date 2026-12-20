import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import type { ShotItem, ShotPackage } from '../types/shotPackage';
import { getShotStatus } from '../utils/shotLogic';

interface PacingTimelineProps {
  pkg: ShotPackage;
  selectedShotNumber: number;
  approvedCount: number;
  regenCount: number;
  onSelectShot: (shotNumber: number) => void;
}

type ZoomLevel = 1 | 2 | 4;

export function PacingTimeline({
  pkg,
  selectedShotNumber,
  approvedCount,
  regenCount,
  onSelectShot,
}: PacingTimelineProps) {
  const [zoom, setZoom] = useState<ZoomLevel>(2);
  const [hoveredShot, setHoveredShot] = useState<ShotItem | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const activeBtnRef = useRef<HTMLButtonElement | null>(null);

  const selectedIndex = pkg.shots.findIndex((s) => s.shot_number === selectedShotNumber);
  const activeShot =
    pkg.shots[selectedIndex >= 0 ? selectedIndex : 0] ?? pkg.shots[0];

  useEffect(() => {
    if (activeBtnRef.current) {
      activeBtnRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [selectedShotNumber, zoom]);

  const handleStep = (delta: number) => {
    if (pkg.shots.length === 0) return;
    const baseIdx = selectedIndex >= 0 ? selectedIndex : 0;
    const nextIdx = Math.min(pkg.shots.length - 1, Math.max(0, baseIdx + delta));
    onSelectShot(pkg.shots[nextIdx].shot_number);
  };

  const previewShot = hoveredShot ?? activeShot;

  // Compute comfortable clickable pixel widths per zoom level
  const getBlockWidthPx = (shot: ShotItem): number => {
    const baseMin = zoom === 1 ? 34 : zoom === 2 ? 52 : 76;
    const pxPerSec = zoom === 1 ? 3.5 : zoom === 2 ? 8 : 16;
    return Math.round(Math.min(260, Math.max(baseMin, shot.duration_s * pxPerSec)));
  };

  return (
    <div className="shrink-0 px-4 sm:px-6 pt-3 pb-3 border-b border-slate-800/90 bg-[#0F172A]/85 space-y-2.5 no-print">
      {/* Header Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-2.5 text-slate-300">
          <span className="font-semibold uppercase tracking-[0.06em] text-amber-400">
            Filmstrip Timeline
          </span>
          <span className="font-mono tabular-nums text-slate-400">
            {pkg.shots.length} shots · {pkg.total_runtime_label}
          </span>
          {previewShot && (
            <span className="hidden lg:inline-flex items-center gap-1.5 rounded bg-slate-900/90 border border-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-200">
              <span className="text-amber-400 font-semibold">
                Shot {String(previewShot.shot_number).padStart(2, '0')}
              </span>
              <span className="text-slate-500">·</span>
              <span>
                {previewShot.start_time}–{previewShot.end_time} ({previewShot.duration_s}s)
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-400 max-w-[260px] truncate">{previewShot.cut_type}</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status Legend */}
          <div className="hidden md:flex items-center gap-3 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-emerald-400" aria-hidden="true" />
              Approved ({approvedCount})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-rose-400" aria-hidden="true" />
              Regen ({regenCount})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-amber-400" aria-hidden="true" />
              High Risk
            </span>
          </div>

          {/* Prev / Next Stepper */}
          <div className="inline-flex items-center rounded-md border border-slate-800 bg-[#0B1120]">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              disabled={selectedIndex <= 0}
              aria-label="Previous shot"
              className="px-2 py-1 text-slate-300 hover:text-amber-300 disabled:opacity-35 transition-colors"
              title="Previous shot (K)"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 font-mono text-[11px] text-slate-200 border-x border-slate-800 tabular-nums">
              {String(selectedShotNumber).padStart(2, '0')} / {pkg.shots.length}
            </span>
            <button
              type="button"
              onClick={() => handleStep(1)}
              disabled={selectedIndex >= pkg.shots.length - 1}
              aria-label="Next shot"
              className="px-2 py-1 text-slate-300 hover:text-amber-300 disabled:opacity-35 transition-colors"
              title="Next shot (J)"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Zoom Controls */}
          <div
            className="inline-flex items-center rounded-md border border-slate-800 bg-[#0B1120] p-0.5"
            role="group"
            aria-label="Timeline zoom"
          >
            <ZoomOut className="h-3 w-3 text-slate-500 mx-1.5" aria-hidden="true" />
            {([1, 2, 4] as ZoomLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setZoom(lvl)}
                className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors ${
                  zoom === lvl
                    ? 'bg-amber-500/20 text-amber-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lvl}x
              </button>
            ))}
            <ZoomIn className="h-3 w-3 text-slate-500 mx-1.5" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Spacious Scrollable Filmstrip Blocks (44px tall, min 34-76px wide) */}
      <div
        ref={scrollRef}
        className="w-full overflow-x-auto pb-1.5"
        role="list"
        aria-label="Interactive filmstrip shot timeline"
      >
        <div className="flex items-stretch gap-1.5 min-w-max">
          {pkg.shots.map((shot) => {
            const status = getShotStatus(shot);
            const isSelected = selectedShotNumber === shot.shot_number;
            const widthPx = getBlockWidthPx(shot);

            let topStripClass = 'bg-slate-600';
            if (status === 'approved') topStripClass = 'bg-emerald-400';
            else if (status === 'needs_regen') topStripClass = 'bg-rose-400';
            else if (shot.high_risk_continuity) topStripClass = 'bg-amber-400';

            return (
              <button
                key={shot.shot_number}
                ref={isSelected ? activeBtnRef : null}
                type="button"
                role="listitem"
                onClick={() => onSelectShot(shot.shot_number)}
                onMouseEnter={() => setHoveredShot(shot)}
                onMouseLeave={() => setHoveredShot(null)}
                style={{ width: `${widthPx}px` }}
                aria-label={`Select Shot ${shot.shot_number} (${shot.start_time} to ${shot.end_time})`}
                title={`Shot ${shot.shot_number} · ${shot.start_time}–${shot.end_time} (${shot.duration_s}s) · ${shot.cut_type}`}
                className={`group relative h-11 rounded-md border overflow-hidden flex flex-col justify-between text-left transition-all shrink-0 ${
                  isSelected
                    ? 'bg-amber-500/18 border-amber-400 ring-1 ring-amber-400/70 shadow-sm shadow-amber-500/20'
                    : 'bg-[#0B1120] border-slate-800 hover:border-slate-600 hover:bg-slate-900/90'
                }`}
              >
                {/* Top color-coded status rail */}
                <span className={`block w-full h-1 ${topStripClass}`} aria-hidden="true" />

                <div className="px-1.5 pb-1.5 pt-0.5 flex flex-col justify-center leading-tight">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-mono text-[11px] font-semibold tabular-nums ${
                        isSelected ? 'text-amber-300' : 'text-slate-200 group-hover:text-white'
                      }`}
                    >
                      {String(shot.shot_number).padStart(2, '0')}
                    </span>
                    {widthPx >= 52 && (
                      <span className="font-mono text-[9px] text-slate-500 tabular-nums">
                        {shot.duration_s}s
                      </span>
                    )}
                  </div>
                  {widthPx >= 72 && (
                    <span className="text-[9px] text-slate-400 truncate mt-0.5">
                      {shot.cut_type}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
