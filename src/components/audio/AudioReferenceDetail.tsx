import { useEffect } from 'react';
import { Check, Copy, Link2, Star, X } from 'lucide-react';
import type { AudioReference, UploadedSampleOverride } from '../../types/audioLibrary';
import { AudioVisualImage } from './AudioVisualImage';
import { AudioSamplePlayer } from './AudioSamplePlayer';

interface AudioReferenceDetailProps {
  reference: AudioReference | null;
  categoryName: string;
  relatedReferences: AudioReference[];
  isFavourite: boolean;
  copiedKey: string | null;
  activeShotLabel?: string;
  uploadedOverride?: UploadedSampleOverride;
  uploadedObjectUrl?: string;
  onClose: () => void;
  onSelectRelated: (ref: AudioReference) => void;
  onToggleFavourite: (ref: AudioReference) => void;
  onCopyPrompt: (ref: AudioReference) => void;
  onAttachToShot?: (ref: AudioReference) => void;
  onUploadSample: (referenceId: string, file: File) => Promise<void>;
  onRemoveUpload: (referenceId: string) => Promise<void>;
}

export function AudioReferenceDetail({
  reference,
  categoryName,
  relatedReferences,
  isFavourite,
  copiedKey,
  activeShotLabel,
  uploadedOverride,
  uploadedObjectUrl,
  onClose,
  onSelectRelated,
  onToggleFavourite,
  onCopyPrompt,
  onAttachToShot,
  onUploadSample,
  onRemoveUpload,
}: AudioReferenceDetailProps) {
  useEffect(() => {
    if (!reference) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reference, onClose]);

  if (!reference) return null;

  const effectivePlayable = Boolean(
    (reference.sampleAvailable && reference.sampleUrl) || uploadedObjectUrl,
  );
  const effectiveUrl = uploadedObjectUrl ?? reference.sampleUrl;
  const effectiveDuration = uploadedOverride?.durationSec ?? reference.sampleDurationSec;
  const isCopied = copiedKey === `audio-ref-${reference.id}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${reference.name} audio reference details`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto studio-scroll rounded-2xl bg-[#0F172A] border border-slate-700/90 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Hero Visual */}
        <div className="relative aspect-[21/9] w-full overflow-hidden bg-slate-950 border-b border-slate-800">
          <AudioVisualImage visual={reference.visual} className="w-full h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-slate-950/30 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close audio detail modal"
            className="absolute top-3 right-3 h-8 w-8 rounded-lg bg-slate-950/85 border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
                {categoryName} · {reference.subcategory}
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                {reference.name}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">{reference.terminology}</p>
            </div>
          </div>
        </div>

        {/* Detail Content */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Action Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800">
            <p className="font-mono text-xs text-slate-400">
              {reference.mood} · {reference.intensity} intensity · {reference.typicalDuration} ·{' '}
              {reference.texture}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFavourite(reference)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  isFavourite
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-[#0B1120] border-slate-700 text-slate-300 hover:border-amber-500/50'
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${isFavourite ? 'fill-amber-400 text-amber-400' : ''}`}
                  aria-hidden="true"
                />
                <span>{isFavourite ? 'Saved' : 'Favourite'}</span>
              </button>

              {onAttachToShot && (
                <button
                  type="button"
                  onClick={() => onAttachToShot(reference)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-xs font-semibold text-emerald-300 transition-colors"
                >
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{activeShotLabel ? `Attach to ${activeShotLabel}` : 'Attach to Active Shot'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Genuine Audio Sample Player */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Audio Sample Preview
            </h3>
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
              onUploadFile={(file) => onUploadSample(reference.id, file)}
              onRemoveUpload={() => onRemoveUpload(reference.id)}
            />
          </div>

          {/* Structured Filmmaking Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#0B1120] border border-slate-800 p-4 space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                Simple English Explanation
              </p>
              <p className="text-xs text-slate-200 leading-relaxed">{reference.simpleExplanation}</p>
            </div>

            <div className="rounded-xl bg-[#0B1120] border border-slate-800 p-4 space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                Cinematography Use Case
              </p>
              <p className="text-xs text-slate-200 leading-relaxed">
                {reference.cinematographyUseCase}
              </p>
            </div>

            <div className="rounded-xl bg-[#0B1120] border border-slate-800 p-4 space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                Practical Film Scene Example
              </p>
              <p className="text-xs text-slate-200 leading-relaxed">{reference.exampleScene}</p>
            </div>

            {reference.differenceFromSimilar && (
              <div className="rounded-xl bg-[#0B1120] border border-slate-800 p-4 space-y-2">
                <p className="text-[10px] font-mono uppercase tracking-wider text-sky-400">
                  Difference From Similar Terms
                </p>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {reference.differenceFromSimilar}
                </p>
              </div>
            )}
          </div>

          {/* Ready-to-Use AI Generation Prompt */}
          <div className="rounded-xl bg-[#070B14] border border-amber-500/35 p-4 space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                  AI Audio Generation Prompt
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Best with: {reference.recommendedTools.join(' · ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onCopyPrompt(reference)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors"
              >
                {isCopied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{isCopied ? 'Copied!' : 'Copy Prompt'}</span>
              </button>
            </div>
            <p className="text-xs font-mono text-slate-200 leading-relaxed">{reference.aiPrompt}</p>
            <p className="text-[11px] text-slate-500">
              Tags: {reference.tags.join(' · ')}
            </p>
          </div>

          {/* Related Audio References */}
          {relatedReferences.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Related Audio Techniques
              </h3>
              <div className="flex flex-wrap gap-2">
                {relatedReferences.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectRelated(rel)}
                    className="px-3 py-1.5 rounded-md bg-[#0B1120] hover:bg-slate-800 border border-slate-800 hover:border-amber-500/45 text-xs text-slate-200 transition-colors"
                  >
                    {rel.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
