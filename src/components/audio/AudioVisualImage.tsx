import { useState } from 'react';
import { AudioWaveform } from 'lucide-react';
import type { AudioVisualRef } from '../../types/audioLibrary';
import { AUDIO_VISUAL_PLATES } from '../../data/audioVisualPlates';

interface AudioVisualImageProps {
  visual: AudioVisualRef;
  className?: string;
}

/**
 * Renders a quadrant-cropped bespoke cinema visual plate with zero border bleed
 * and a clean dark-studio fallback if an image ever fails to decode.
 */
export function AudioVisualImage({ visual, className = 'w-full h-full' }: AudioVisualImageProps) {
  const [failed, setFailed] = useState(false);
  const plateAsset = AUDIO_VISUAL_PLATES[visual.plate];

  if (!plateAsset || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#111827] to-[#0B1120] text-slate-500 ${className}`}
      >
        <AudioWaveform className="h-7 w-7 text-amber-400/70 mb-1.5" aria-hidden="true" />
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 px-3 text-center">
          Audio Reference Plate
        </span>
      </div>
    );
  }

  const { src, tightQuadCrop } = plateAsset;

  if (visual.quadrant === 'full') {
    return (
      <img
        src={src}
        alt={visual.alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`object-cover ${className}`}
      />
    );
  }

  // Tight crop omits the thin white divider present on ambience_quad while keeping framing crisp
  const insetPct = tightQuadCrop ? 3.5 : 0;
  const posStyle =
    visual.quadrant === 'tl'
      ? { top: `-${insetPct}%`, left: `-${insetPct}%` }
      : visual.quadrant === 'tr'
        ? { top: `-${insetPct}%`, left: `-${100 + insetPct}%` }
        : visual.quadrant === 'bl'
          ? { top: `-${100 + insetPct}%`, left: `-${insetPct}%` }
          : { top: `-${100 + insetPct}%`, left: `-${100 + insetPct}%` };

  const sizePct = tightQuadCrop ? '207%' : '200%';

  return (
    <div className={`relative overflow-hidden bg-slate-950 ${className}`}>
      <img
        src={src}
        alt={visual.alt}
        loading="lazy"
        onError={() => setFailed(true)}
        style={{
          position: 'absolute',
          width: sizePct,
          height: sizePct,
          maxWidth: 'none',
          maxHeight: 'none',
          objectFit: 'cover',
          ...posStyle,
        }}
      />
    </div>
  );
}
