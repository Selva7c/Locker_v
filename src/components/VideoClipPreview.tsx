import React, { useEffect, useState } from 'react';
import { ExternalLink, Film, Play, RotateCcw, X } from 'lucide-react';
import type { ShotPackage } from '../types/shotPackage';
import {
  getPackageCoverUrl,
  getYoutubeClipEmbedUrl,
  parseTimecodeToSeconds,
} from '../utils/shotLogic';
import { STUDIO_PLATES, type VisualQuadrant } from '../data/cinemaVisuals';
import { VisualCropImage } from './VisualTile';

interface VideoClipPreviewProps {
  pkg: ShotPackage;
  shotNumber: number;
  startTime: string;
  endTime: string;
  durationS?: number;
  caption?: string;
  compact?: boolean;
  customKeyframeUrl?: string;
  fallbackPlateSrc?: string;
  fallbackPlateQuadrant?: VisualQuadrant;
}

export const VideoClipPreview: React.FC<VideoClipPreviewProps> = ({
  pkg,
  shotNumber,
  startTime,
  endTime,
  durationS,
  caption,
  customKeyframeUrl,
  fallbackPlateSrc,
  fallbackPlateQuadrant = 'full',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  // Reset active playback & image fallback state when switching shots
  useEffect(() => {
    setIsPlaying(false);
    setImgFailed(false);
  }, [pkg.id, shotNumber, startTime, endTime, customKeyframeUrl]);

  const primaryImageUrl = customKeyframeUrl?.trim() || getPackageCoverUrl(pkg) || '';
  const useFallbackPlate = !primaryImageUrl || imgFailed;
  const plateSrc = fallbackPlateSrc || STUDIO_PLATES.lockerStudyImg;

  const embedUrl = getYoutubeClipEmbedUrl(pkg.source_url, startTime, endTime);
  const startSec = parseTimecodeToSeconds(startTime);
  const directWatchUrl =
    pkg.source_url.startsWith('http')
      ? `${pkg.source_url}${pkg.source_url.includes('?') ? '&' : '?'}t=${startSec}s`
      : '';

  return (
    <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
      <div className="relative w-full aspect-video bg-slate-950 overflow-hidden">
        {isPlaying && embedUrl ? (
          <div className="relative w-full h-full">
            <iframe
              src={embedUrl}
              title={`Shot ${shotNumber} clip (${startTime}–${endTime})`}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <button
              type="button"
              onClick={() => setIsPlaying(false)}
              className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-950/90 border border-slate-700 text-[11px] text-slate-200 hover:text-white"
            >
              <X className="w-3 h-3" />
              Close Clip
            </button>
          </div>
        ) : (
          <div className="relative w-full h-full group">
            {useFallbackPlate ? (
              <VisualCropImage
                src={plateSrc}
                alt={`Reference visual plate for Shot ${shotNumber}`}
                quadrant={fallbackPlateSrc ? fallbackPlateQuadrant : 'full'}
                className="w-full h-full"
              />
            ) : (
              <img
                src={primaryImageUrl}
                alt={`Video preview for Shot ${shotNumber}`}
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-slate-950/35" />

            {/* Top bar: Shot number & exact timecode */}
            <div className="absolute top-2 inset-x-2 flex items-center justify-between gap-1.5 min-w-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-950/90 border border-slate-700/80 font-mono text-[10px] text-amber-400 truncate min-w-0">
                <Film className="w-3 h-3 shrink-0" />
                <span className="truncate">
                  S{String(shotNumber).padStart(2, '0')} · {startTime}–{endTime}
                  {typeof durationS === 'number' ? ` (${durationS}s)` : ''}
                </span>
              </span>
              {directWatchUrl && (
                <a
                  href={directWatchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-950/90 border border-slate-700/80 text-[10px] text-slate-200 hover:text-white whitespace-nowrap shrink-0"
                >
                  YouTube
                  <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                </a>
              )}
            </div>

            {/* Center Play Clip CTA */}
            {embedUrl ? (
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                className="absolute inset-0 m-auto w-fit max-w-[92%] h-fit inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-[11px] whitespace-nowrap shadow-lg transition-transform group-hover:scale-[1.03]"
              >
                <Play className="w-3.5 h-3.5 fill-slate-950 shrink-0" />
                <span>Play Shot Clip ({startTime}–{endTime})</span>
              </button>
            ) : (
              <div className="absolute inset-0 m-auto w-fit h-fit px-3 py-1.5 rounded-lg bg-slate-950/85 border border-slate-700 text-xs text-slate-200 backdrop-blur-sm">
                Visual Reference Frame · {startTime}–{endTime}
              </div>
            )}

            {/* Bottom caption */}
            <div className="absolute bottom-2 inset-x-3 flex items-center justify-between gap-2">
              <p className="text-[11px] text-slate-100 truncate">
                {caption || pkg.title}
              </p>
              <span className="text-[10px] font-mono text-emerald-400 shrink-0">
                {customKeyframeUrl ? 'Captured keyframe' : '0 KB cloud stream'}
              </span>
            </div>
          </div>
        )}
      </div>
      {isPlaying && embedUrl && (
        <div className="px-3 py-1.5 bg-[#0c1322] border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>
            Streaming exact window <span className="font-mono text-amber-400">{startTime}–{endTime}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setTimeout(() => setIsPlaying(true), 40);
            }}
            className="inline-flex items-center gap-1 text-slate-300 hover:text-amber-300"
          >
            <RotateCcw className="w-3 h-3" />
            Replay
          </button>
        </div>
      )}
    </div>
  );
};
