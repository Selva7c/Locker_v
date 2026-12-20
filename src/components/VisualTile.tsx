import React, { useEffect, useState } from 'react';
import { Check, Copy, Play, Square, Volume2 } from 'lucide-react';
import type { CinemaVisualEntry, VisualQuadrant } from '../data/cinemaVisuals';
import {
  playAudioSample,
  stopAllStudioAudio,
  subscribeActiveAudioPreset,
} from '../utils/audioSynth';
import { MotionVisualBadge } from './MotionVisualBadge';

interface VisualCropImageProps {
  src: string;
  alt: string;
  quadrant: VisualQuadrant;
  className?: string;
}

export const VisualCropImage: React.FC<VisualCropImageProps> = ({
  src,
  alt,
  quadrant,
  className = '',
}) => {
  const posClass =
    quadrant === 'tl'
      ? 'w-[200%] h-[200%] max-w-none left-0 top-0'
      : quadrant === 'tr'
        ? 'w-[200%] h-[200%] max-w-none -left-full top-0'
        : quadrant === 'bl'
          ? 'w-[200%] h-[200%] max-w-none left-0 -top-full'
          : quadrant === 'br'
            ? 'w-[200%] h-[200%] max-w-none -left-full -top-full'
            : 'w-full h-full left-0 top-0';

  return (
    <div className={`relative overflow-hidden bg-slate-950 ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`absolute object-cover select-none ${posClass}`}
      />
    </div>
  );
};

interface VisualTileProps {
  entry: CinemaVisualEntry;
  variant?: 'card' | 'compact';
  roleLabel?: string;
  onCopyKeyword?: (keyword: string) => void;
  showMotionLoop?: boolean;
}

export const VisualTile: React.FC<VisualTileProps> = ({
  entry,
  variant = 'card',
  roleLabel,
  onCopyKeyword,
  showMotionLoop = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedEleven, setCopiedEleven] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  useEffect(() => {
    if (!entry.audioPreset) return;
    return subscribeActiveAudioPreset((preset) => {
      setActivePreset(preset);
    });
  }, [entry.audioPreset]);

  const isPlaying = Boolean(entry.audioPreset && activePreset === entry.audioPreset);

  const handleCopy = () => {
    if (onCopyKeyword) {
      onCopyKeyword(entry.promptKeyword);
    } else {
      navigator.clipboard?.writeText(entry.promptKeyword).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleCopyElevenLabs = () => {
    if (!entry.elevenLabsTip) return;
    navigator.clipboard?.writeText(entry.elevenLabsTip).catch(() => {});
    setCopiedEleven(true);
    setTimeout(() => setCopiedEleven(false), 1600);
  };

  const handleToggleAudio = () => {
    if (!entry.audioPreset) return;
    if (isPlaying) {
      stopAllStudioAudio();
      return;
    }
    playAudioSample(entry.audioPreset);
  };

  // Compact variant used inside Shot Inspector Visual Guide — big unobstructed image on top, clean text below
  if (variant === 'compact') {
    return (
      <div className="group rounded-xl overflow-hidden border border-slate-800 bg-[#0d1424] flex flex-col min-w-0 hover:border-amber-500/40 transition-colors">
        <div className="relative aspect-[16/10] w-full shrink-0 bg-slate-950 border-b border-slate-800/80">
          <VisualCropImage
            src={entry.imageSrc}
            alt={`${entry.code} — ${entry.name}`}
            quadrant={entry.quadrant}
            className="w-full h-full"
          />
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/90 border border-slate-700/80 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300 backdrop-blur-sm">
            {roleLabel ? `${roleLabel} · ${entry.code}` : entry.code}
          </span>
        </div>
        <div className="px-3 py-2.5 flex-1 min-w-0 space-y-1">
          <p className="text-xs font-semibold text-white leading-snug">{entry.name}</p>
          <p className="text-[11px] text-slate-300 leading-relaxed">{entry.beginnerExplain}</p>
        </div>
      </div>
    );
  }

  // Primary Masterclass Visual Card — BIG, BRIGHT unobstructed image on top + docked text explanation below
  return (
    <article className="group rounded-xl overflow-hidden border border-slate-800/90 bg-[#0F172A] flex flex-col min-w-0 hover:border-amber-500/50 transition-all shadow-lg shadow-slate-950/40">
      {/* TOP: Big, unobstructed visual frame (zero text covering the artwork!) */}
      <div className="relative aspect-[16/10] w-full shrink-0 bg-slate-950 border-b border-slate-800/90 overflow-hidden">
        <VisualCropImage
          src={entry.imageSrc}
          alt={`${entry.code} — ${entry.name}`}
          quadrant={entry.quadrant}
          className="w-full h-full transition-transform duration-300 group-hover:scale-[1.02]"
        />
        {/* Subtle top vignette only behind corner pills so artwork stays bright & vivid */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-slate-950/75 to-transparent" />

        {/* Top-left code badge */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 max-w-[62%]">
          <span className="px-2 py-0.5 rounded-md bg-slate-950/90 border border-amber-500/40 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300 truncate backdrop-blur-sm">
            {entry.code}
          </span>
          {entry.mixDb && (
            <span className="px-1.5 py-0.5 rounded-md bg-teal-950/90 border border-teal-500/40 font-mono text-[10px] font-semibold text-teal-300 shrink-0 backdrop-blur-sm">
              {entry.mixDb}
            </span>
          )}
        </div>

        {/* Top-right Prompt Tag Copy button */}
        <button
          type="button"
          onClick={handleCopy}
          title="Copy prompt wording for Flow Omni, Seedance 2.5, Muse 2, Happywon, Maggi, Veo, Kling & Runway"
          className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-950/90 border border-slate-700/90 text-[10px] font-medium text-slate-100 hover:border-amber-400 hover:text-amber-300 transition-colors backdrop-blur-sm"
        >
          {copied ? (
            <Check className="w-3 h-3 text-emerald-400 shrink-0" />
          ) : (
            <Copy className="w-3 h-3 shrink-0" />
          )}
          <span>{copied ? 'Copied' : 'Prompt tag'}</span>
        </button>

        {/* Bottom-right floating Play/Stop button on Audio cards for instant 1-click preview */}
        {entry.audioPreset && (
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={isPlaying ? `Stop ${entry.name}` : `Play ${entry.name} audio sample`}
            className={`absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border shadow-lg transition-all backdrop-blur-sm ${
              isPlaying
                ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                : 'bg-slate-950/90 border-teal-400/70 text-teal-200 hover:bg-teal-500 hover:text-slate-950'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="w-3 h-3 fill-current" />
                <span>Stop</span>
                <span className="inline-flex items-end gap-[2px] h-3 ml-0.5" aria-hidden="true">
                  <span className="w-[2px] h-full bg-slate-950 rounded-full anim-eq-1" />
                  <span className="w-[2px] h-full bg-slate-950 rounded-full anim-eq-2" />
                  <span className="w-[2px] h-full bg-slate-950 rounded-full anim-eq-3" />
                </span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3 fill-current" />
                <span>Play Sample</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* BOTTOM: Clean docked text explanation panel — NEVER clipped, NEVER overlaps the image */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3 min-w-0 bg-[#0D1424]">
        <div className="space-y-1.5 min-w-0">
          <h4 className="text-[15px] font-semibold text-white leading-snug break-words">
            {entry.name}
          </h4>
          <p className="text-xs font-medium text-amber-300/95 leading-snug">
            {entry.framingSummary}
          </p>
          <p className="text-xs text-slate-300 leading-relaxed pt-0.5">
            {entry.beginnerExplain}
          </p>
        </div>

        {/* Live Animated Motion Loop for Section 3 Camera Movements */}
        {showMotionLoop && (
          <div className="pt-1">
            <MotionVisualBadge
              mode="camera_motion"
              text={`${entry.name} ${entry.promptKeyword}`}
              compact
            />
          </div>
        )}

        {/* Audio Play Bar + ElevenLabs Tip for Section 8 Audio & Sound */}
        {entry.audioPreset && (
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleToggleAudio}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-semibold border transition-colors ${
                  isPlaying
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-teal-500/15 border-teal-500/45 text-teal-200 hover:bg-teal-500/25'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Square className="w-3 h-3 fill-current" />
                    <span>Stop Preview</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Hear Sample</span>
                  </>
                )}
              </button>
              {entry.mixDb && (
                <span className="text-[10px] font-mono text-slate-400">
                  Target Mix: <strong className="text-teal-300">{entry.mixDb}</strong>
                </span>
              )}
            </div>

            {entry.elevenLabsTip && (
              <div className="rounded-lg bg-[#080E1B] border border-teal-500/25 p-2.5 flex items-start justify-between gap-2">
                <p className="text-[10px] font-mono text-teal-300/95 leading-relaxed break-words min-w-0 flex-1">
                  {entry.elevenLabsTip}
                </p>
                <button
                  type="button"
                  onClick={handleCopyElevenLabs}
                  title="Copy ElevenLabs prompt/setting"
                  className="p-1 rounded text-slate-400 hover:text-teal-300 hover:bg-slate-800 shrink-0"
                >
                  {copiedEleven ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
