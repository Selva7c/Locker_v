import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Check, Clapperboard, Copy, Maximize2, Volume2 } from 'lucide-react';
import type { ShotPackage } from '../../types/shotPackage';
import type {
  AudioCategory,
  AudioCategoryId,
  AudioReference,
  DetectedAudioReference,
  UploadedSampleOverride,
} from '../../types/audioLibrary';
import { getPackageCoverUrl } from '../../utils/shotLogic';
import { STUDIO_PLATES } from '../../data/cinemaVisuals';
import { AudioVisualImage } from './AudioVisualImage';
import { AudioSamplePlayer } from './AudioSamplePlayer';

interface AudioInThisVideoViewProps {
  pkg: ShotPackage;
  categories: AudioCategory[];
  detected: DetectedAudioReference[];
  copiedKey: string | null;
  uploadedOverrides: Record<string, UploadedSampleOverride>;
  uploadedUrls: Record<string, string>;
  onJumpToShot: (shotNumber: number) => void;
  onOpenDetail: (ref: AudioReference) => void;
  onCopyPrompt: (ref: AudioReference) => void;
  onUploadSample: (referenceId: string, file: File) => Promise<void>;
  onRemoveUpload: (referenceId: string) => Promise<void>;
}

const CATEGORY_BAR_COLOR: Record<AudioCategoryId, string> = {
  music_score: 'bg-amber-400',
  cinematic_sfx: 'bg-orange-400',
  foley: 'bg-teal-400',
  ambience: 'bg-emerald-400',
  dialogue_voice: 'bg-sky-400',
  horror_supernatural: 'bg-rose-400',
  spiritual_divine: 'bg-yellow-400',
  audio_transitions: 'bg-violet-400',
  audio_processing: 'bg-indigo-400',
  audio_dynamics: 'bg-cyan-400',
  spatial_audio: 'bg-fuchsia-400',
};

export function AudioInThisVideoView({
  pkg,
  categories,
  detected,
  copiedKey,
  uploadedOverrides,
  uploadedUrls,
  onJumpToShot,
  onOpenDetail,
  onCopyPrompt,
  onUploadSample,
  onRemoveUpload,
}: AudioInThisVideoViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<AudioCategoryId | 'all'>('all');
  const [expandedShotsFor, setExpandedShotsFor] = useState<Record<string, boolean>>({});
  const [coverError, setCoverError] = useState(false);

  const rawCoverUrl = getPackageCoverUrl(pkg);
  const coverUrl = !coverError && rawCoverUrl ? rawCoverUrl : STUDIO_PLATES.lockerStudyImg;

  useEffect(() => {
    setCoverError(false);
  }, [pkg.id, rawCoverUrl]);

  const groupedByCategory = useMemo(() => {
    return categories
      .map((cat) => ({
        category: cat,
        items: detected.filter((d) => d.reference.categoryId === cat.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, detected]);

  const visibleGroups = useMemo(() => {
    if (selectedCategory === 'all') return groupedByCategory;
    return groupedByCategory.filter((g) => g.category.id === selectedCategory);
  }, [groupedByCategory, selectedCategory]);

  const playableDetectedCount = useMemo(
    () =>
      detected.filter(
        (d) =>
          (d.reference.sampleAvailable && Boolean(d.reference.sampleUrl)) ||
          Boolean(uploadedOverrides[d.reference.id]),
      ).length,
    [detected, uploadedOverrides],
  );

  return (
    <div className="space-y-6 min-w-0">
      {/* Active Video Visual Sound Audit Banner */}
      <section className="rounded-xl bg-[#0F172A] border border-slate-800/90 overflow-hidden grid grid-cols-1 lg:grid-cols-5">
        <div className="lg:col-span-2 bg-[#0B1120] relative min-h-[200px]">
          <img
            src={coverUrl}
            alt={`Visual cover frame for ${pkg.title}`}
            onError={() => setCoverError(true)}
            className="w-full h-full object-cover block"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-3.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
              Active Video Sound Audit
            </span>
            <p className="text-xs font-medium text-white truncate">{pkg.title}</p>
          </div>
        </div>

        <div className="lg:col-span-3 p-5 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-amber-400">
              <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Sound Design Audit · {pkg.shots.length} Shots Scanned · {detected.length} Audio
                Techniques Detected
              </span>
            </div>
            <span className="font-mono text-[11px] text-emerald-400">
              {playableDetectedCount}/{detected.length} playable clips
            </span>
          </div>

          <h2 className="text-base font-semibold text-slate-100">{pkg.title}</h2>

          <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3 space-y-1">
            <p className="font-mono text-[10px] uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
              <Volume2 className="h-3 w-3" aria-hidden="true" />
              <span>Film-Wide Audio, Score &amp; SFX Baseline (Style Guide)</span>
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              {pkg.style_guide.audio_score_sfx_baseline ||
                'No audio baseline documented yet in Style Guide.'}
            </p>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Every sound cue below was automatically detected across your active video&apos;s shots,
            dialogue, transitions, Style Guide baseline, and attached shot audio cues. Play each
            sample directly or click any <span className="font-mono text-amber-300">S01 ↗</span>{' '}
            badge to jump straight to that exact shot.
          </p>
        </div>
      </section>

      {/* Category Quick Filter Strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            selectedCategory === 'all'
              ? 'bg-amber-500/15 border-amber-500/60 text-amber-300'
              : 'bg-[#0F172A] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
          }`}
        >
          All Detected ({detected.length})
        </button>
        {groupedByCategory.map((group) => {
          const active = selectedCategory === group.category.id;
          return (
            <button
              key={group.category.id}
              type="button"
              onClick={() => setSelectedCategory(group.category.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                active
                  ? 'bg-amber-500/15 border-amber-500/60 text-amber-300'
                  : 'bg-[#0F172A] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              {group.category.shortName} ({group.items.length})
            </button>
          );
        })}
      </div>

      {/* Grouped Detected Audio Techniques */}
      {visibleGroups.length === 0 ? (
        <div className="rounded-xl bg-[#0F172A] border border-slate-800 p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-200">
            No audio cues detected in this category yet.
          </p>
          <p className="text-xs text-slate-400">
            Attach cues from Audio Explorer or describe sounds in your shot observations to see them
            audited here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleGroups.map(({ category, items }) => {
            const barColor = CATEGORY_BAR_COLOR[category.id] ?? 'bg-amber-400';
            return (
              <section
                key={category.id}
                className="rounded-xl bg-[#0F172A] border border-slate-800/90 p-5 space-y-4 min-w-0"
              >
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5 gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-100 truncate">
                      {category.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 truncate">{category.cinematicRole}</p>
                  </div>
                  <span className="font-mono text-[11px] text-amber-400 shrink-0">
                    {items.length} detected
                  </span>
                </div>

                <div className="space-y-4">
                  {items.map((entry) => {
                    const { reference, shotNumbers, percentage, matchedCues, detectionSource } =
                      entry;
                    const override = uploadedOverrides[reference.id];
                    const effectiveUrl = uploadedUrls[reference.id] ?? reference.sampleUrl;
                    const effectiveAvailable = Boolean(
                      override || (reference.sampleAvailable && reference.sampleUrl),
                    );
                    const isCopied = copiedKey === `audio-ref-${reference.id}`;
                    const showAllShots = Boolean(expandedShotsFor[reference.id]);
                    const visibleShots = showAllShots ? shotNumbers : shotNumbers.slice(0, 8);

                    return (
                      <article
                        key={reference.id}
                        className="rounded-lg bg-[#0B1120] border border-slate-800/90 p-3.5 space-y-3 min-w-0"
                      >
                        <div className="flex flex-col sm:flex-row gap-3 min-w-0">
                          <div className="w-full sm:w-28 shrink-0 rounded-md overflow-hidden border border-slate-800 aspect-video sm:aspect-[16/10] self-start">
                            <AudioVisualImage
                              visual={reference.visual}
                              className="w-full h-full"
                            />
                          </div>

                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-start justify-between gap-2 text-xs">
                              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                <span className="font-semibold text-slate-100">
                                  {reference.name}
                                </span>
                                {detectionSource !== 'detected' && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 font-mono text-[9px] uppercase text-emerald-300">
                                    {detectionSource === 'both' ? 'Detected + Attached' : 'Attached'}
                                  </span>
                                )}
                              </div>
                              <span className="font-mono tabular-nums text-amber-400 shrink-0">
                                {shotNumbers.length} ({percentage}%)
                              </span>
                            </div>

                            <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${barColor}`}
                                style={{ width: `${Math.max(4, percentage)}%` }}
                              />
                            </div>

                            <p className="text-[11px] text-slate-300 leading-relaxed">
                              {reference.simpleExplanation}
                            </p>

                            <p className="text-[11px] text-slate-500 leading-snug">
                              <span className="text-slate-400 font-medium">Detected cues: </span>
                              {matchedCues.join(' · ')}
                            </p>
                          </div>
                        </div>

                        {/* Genuine Playable Audio Sample (or Honest Missing-Sample Upload) */}
                        <AudioSamplePlayer
                          sampleAvailable={effectiveAvailable}
                          sampleUrl={effectiveUrl}
                          sampleTitle={reference.name}
                          sampleDurationSec={override?.durationSec ?? reference.sampleDurationSec}
                          peaks={override ? undefined : reference.samplePeaks}
                          isUserUpload={Boolean(override)}
                          uploadedFileName={override?.fileName}
                          compact
                          onUploadFile={(file) => onUploadSample(reference.id, file)}
                          onRemoveUpload={
                            override ? () => onRemoveUpload(reference.id) : undefined
                          }
                        />

                        {/* Clickable Shot Jump Badges + Quick Actions */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                          <div className="flex flex-wrap items-center gap-1">
                            {visibleShots.map((num) => (
                              <button
                                key={num}
                                type="button"
                                onClick={() => onJumpToShot(num)}
                                className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-[#0F172A] border border-slate-800 hover:border-amber-500/60 font-mono text-[10px] text-slate-300 hover:text-amber-300 transition-colors"
                              >
                                <span>S{String(num).padStart(2, '0')}</span>
                                <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
                              </button>
                            ))}
                            {shotNumbers.length > 8 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedShotsFor((prev) => ({
                                    ...prev,
                                    [reference.id]: !prev[reference.id],
                                  }))
                                }
                                className="px-1.5 py-0.5 font-mono text-[10px] text-amber-400 hover:text-amber-300"
                              >
                                {showAllShots
                                  ? 'Show less'
                                  : `+${shotNumbers.length - 8} more`}
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onCopyPrompt(reference)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0F172A] hover:bg-slate-800 border border-slate-800 text-[10px] font-medium text-slate-200 transition-colors"
                            >
                              {isCopied ? (
                                <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                              ) : (
                                <Copy className="h-3 w-3 text-amber-400" aria-hidden="true" />
                              )}
                              <span>{isCopied ? 'Copied' : 'Prompt'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenDetail(reference)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0F172A] hover:bg-slate-800 border border-slate-800 text-[10px] font-medium text-slate-300 hover:text-white transition-colors"
                            >
                              <Maximize2 className="h-3 w-3" aria-hidden="true" />
                              <span>Details</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
