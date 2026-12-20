import { Check, Copy, Expand, Link2, Star } from 'lucide-react';
import type { AudioReference, UploadedSampleOverride } from '../../types/audioLibrary';
import { AudioVisualImage } from './AudioVisualImage';
import { AudioSamplePlayer } from './AudioSamplePlayer';

interface AudioReferenceCardProps {
  reference: AudioReference;
  categoryName: string;
  isFavourite: boolean;
  copiedKey: string | null;
  activeShotLabel?: string;
  uploadedOverride?: UploadedSampleOverride;
  uploadedObjectUrl?: string;
  onToggleFavourite: (ref: AudioReference) => void;
  onCopyPrompt: (ref: AudioReference) => void;
  onOpenDetail: (ref: AudioReference) => void;
  onAttachToShot?: (ref: AudioReference) => void;
  onUploadSample: (referenceId: string, file: File) => Promise<void>;
  onRemoveUpload: (referenceId: string) => Promise<void>;
}

export function AudioReferenceCard({
  reference,
  categoryName,
  isFavourite,
  copiedKey,
  activeShotLabel,
  uploadedOverride,
  uploadedObjectUrl,
  onToggleFavourite,
  onCopyPrompt,
  onOpenDetail,
  onAttachToShot,
  onUploadSample,
  onRemoveUpload,
}: AudioReferenceCardProps) {
  const effectivePlayable = Boolean(
    (reference.sampleAvailable && reference.sampleUrl) || uploadedObjectUrl,
  );
  const effectiveUrl = uploadedObjectUrl ?? reference.sampleUrl;
  const effectiveDuration = uploadedOverride?.durationSec ?? reference.sampleDurationSec;
  const isCopied = copiedKey === `audio-ref-${reference.id}`;

  return (
    <article className="rounded-xl overflow-hidden bg-[#0F172A] border border-slate-800 hover:border-slate-700 transition-colors flex flex-col">
      {/* Large visual representation */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950 border-b border-slate-800/80">
        <AudioVisualImage visual={reference.visual} className="w-full h-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/15 to-transparent" />

        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
          <span className="px-2 py-0.5 rounded bg-slate-950/85 border border-slate-700/80 font-mono text-[10px] uppercase tracking-wider text-amber-300 truncate max-w-[75%]">
            {reference.subcategory}
          </span>

          <button
            type="button"
            onClick={() => onToggleFavourite(reference)}
            aria-label={isFavourite ? `Remove ${reference.name} from favourites` : `Save ${reference.name} to favourites`}
            aria-pressed={isFavourite}
            className={`h-7 w-7 rounded-md flex items-center justify-center backdrop-blur-sm border transition-colors shrink-0 ${
              isFavourite
                ? 'bg-amber-500/25 border-amber-400 text-amber-300'
                : 'bg-slate-950/80 border-slate-700/80 text-slate-300 hover:text-amber-300'
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${isFavourite ? 'fill-amber-400' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="absolute bottom-2.5 left-3 right-3">
          <p className="text-[10px] font-mono text-slate-300/90 truncate">{categoryName}</p>
          <h3 className="text-sm font-semibold text-white leading-snug truncate">
            {reference.name}
          </h3>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2.5">
          {/* Plain-English explanation & cinematic metadata */}
          <p className="text-xs text-slate-300 leading-relaxed">{reference.simpleExplanation}</p>

          <p className="text-[11px] font-mono text-slate-400 leading-snug">
            {reference.mood} · {reference.intensity} intensity · {reference.typicalDuration}
          </p>

          <div className="text-[11px] text-slate-400 space-y-1 leading-relaxed">
            <p>
              <span className="text-slate-200 font-medium">Use case: </span>
              {reference.cinematographyUseCase}
            </p>
            <p className="line-clamp-2">
              <span className="text-slate-200 font-medium">Scene: </span>
              {reference.exampleScene}
            </p>
          </div>

          {/* Genuine Sample Player (or honest Sample not added + Upload) */}
          <AudioSamplePlayer
            sampleAvailable={effectivePlayable}
            sampleUrl={effectiveUrl}
            sampleTitle={reference.name}
            sampleDurationSec={effectiveDuration}
            peaks={uploadedObjectUrl ? undefined : reference.samplePeaks}
            sourceLabel={reference.sampleSource}
            licenseLabel={reference.sampleLicense}
            isUserUpload={Boolean(uploadedOverride)}
            uploadedFileName={uploadedOverride?.fileName}
            compact
            onUploadFile={(file) => onUploadSample(reference.id, file)}
            onRemoveUpload={() => onRemoveUpload(reference.id)}
          />
        </div>

        {/* AI Generation Prompt Snippet & Actions */}
        <div className="pt-2.5 border-t border-slate-800/80 space-y-2.5">
          <div className="rounded-md bg-[#070B14] border border-slate-800/90 px-2.5 py-2">
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1">
              AI Audio Prompt ({reference.recommendedTools.slice(0, 2).join(' · ')})
            </p>
            <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-2">
              {reference.aiPrompt}
            </p>
          </div>

          <div className="flex items-center justify-between gap-1.5 flex-wrap">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onCopyPrompt(reference)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[11px] font-medium text-amber-300 transition-colors"
              >
                {isCopied ? (
                  <Check className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Copy className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{isCopied ? 'Copied' : 'Copy Prompt'}</span>
              </button>

              {onAttachToShot && (
                <button
                  type="button"
                  onClick={() => onAttachToShot(reference)}
                  title={activeShotLabel ? `Attach to ${activeShotLabel}` : 'Attach to active shot'}
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md bg-[#0B1120] hover:bg-slate-800 border border-slate-800 hover:border-slate-600 text-[11px] text-slate-300 transition-colors"
                >
                  <Link2 className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  <span>Attach</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenDetail(reference)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-800/80 hover:bg-slate-700 text-[11px] font-medium text-slate-200 transition-colors"
            >
              <Expand className="h-3 w-3" aria-hidden="true" />
              <span>Details</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
