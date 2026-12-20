import { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import type {
  AudioCategory,
  AudioCategoryId,
  AudioReference,
  UploadedSampleOverride,
} from '../../types/audioLibrary';
import { getRelatedReferences } from '../../utils/audioLibraryLogic';
import { AudioVisualImage } from './AudioVisualImage';
import { AudioSamplePlayer } from './AudioSamplePlayer';

interface AudioTerminologyViewProps {
  categories: AudioCategory[];
  references: AudioReference[];
  uploadedOverrides: Record<string, UploadedSampleOverride>;
  uploadedUrls: Record<string, string>;
  onOpenDetail: (ref: AudioReference) => void;
  onUploadSample: (referenceId: string, file: File) => Promise<void>;
  onRemoveUpload: (referenceId: string) => Promise<void>;
}

export function AudioTerminologyView({
  categories,
  references,
  uploadedOverrides,
  uploadedUrls,
  onOpenDetail,
  onUploadSample,
  onRemoveUpload,
}: AudioTerminologyViewProps) {
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<AudioCategoryId | 'all'>('all');
  const [onlyComparisons, setOnlyComparisons] = useState(false);

  const categoryNameById = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return references.filter((ref) => {
      if (catFilter !== 'all' && ref.categoryId !== catFilter) return false;
      if (onlyComparisons && !ref.differenceFromSimilar) return false;
      if (!q) return true;
      const hay = [
        ref.name,
        ref.terminology,
        ref.simpleExplanation,
        ref.cinematographyUseCase,
        ref.differenceFromSimilar ?? '',
        ...ref.tags,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [references, query, catFilter, onlyComparisons]);

  return (
    <div className="space-y-5">
      {/* Intro & Search Bar */}
      <div className="rounded-xl bg-[#0F172A] border border-slate-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive Audio Terminology Guide</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Learn every cinema sound term in plain English — with visual context, real audio demos,
              and clear comparisons between easily confused techniques (like J-Cut vs L-Cut, LPF vs
              HPF, Reverb vs Echo, Tremolo vs Vibrato).
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
            {filtered.length} terms
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="relative sm:col-span-6">
            <Search
              className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search terminology (e.g. J-Cut, LPF, Binaural, Ostinato, Foley)..."
              aria-label="Search audio terminology"
              className="w-full rounded-md bg-[#0B1120] border border-slate-800 focus:border-amber-500/70 pl-8 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter terminology by category"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as AudioCategoryId | 'all')}
            className="sm:col-span-4 rounded-md bg-[#0B1120] border border-slate-800 focus:border-amber-500/70 px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
          >
            <option value="all">All 11 Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyComparisons((v) => !v)}
            aria-pressed={onlyComparisons}
            className={`sm:col-span-2 px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
              onlyComparisons
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-[#0B1120] border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            Vs. Comparisons
          </button>
        </div>
      </div>

      {/* Terminology Editorial Cards */}
      <div className="space-y-3">
        {filtered.map((ref) => {
          const override = uploadedOverrides[ref.id];
          const objectUrl = uploadedUrls[ref.id];
          const effectivePlayable = Boolean((ref.sampleAvailable && ref.sampleUrl) || objectUrl);
          const related = getRelatedReferences(ref, references);

          return (
            <article
              key={ref.id}
              className="rounded-xl overflow-hidden bg-[#0F172A] border border-slate-800 grid grid-cols-1 lg:grid-cols-12"
            >
              {/* Left Reference Visual */}
              <div className="lg:col-span-3 relative min-h-[150px] bg-slate-950 border-b lg:border-b-0 lg:border-r border-slate-800">
                <AudioVisualImage visual={ref.visual} className="w-full h-full" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300 truncate">
                    {categoryNameById.get(ref.categoryId)}
                  </p>
                  <h3 className="text-sm font-semibold text-white leading-snug">{ref.name}</h3>
                </div>
              </div>

              {/* Right Structured Learning Breakdown */}
              <div className="lg:col-span-9 p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] text-amber-300/90">{ref.terminology}</p>
                    <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                      {ref.simpleExplanation}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDetail(ref)}
                    className="px-2.5 py-1 rounded-md bg-[#0B1120] hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 shrink-0"
                  >
                    Open Full Reference
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                  <div className="rounded-lg bg-[#0B1120] border border-slate-800/80 p-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      Cinematography Use Case
                    </p>
                    <p className="text-slate-300 mt-1 leading-relaxed">
                      {ref.cinematographyUseCase}
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#0B1120] border border-slate-800/80 p-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-400/90">
                      Practical Scene Example
                    </p>
                    <p className="text-slate-300 mt-1 leading-relaxed">{ref.exampleScene}</p>
                  </div>

                  <div className="rounded-lg bg-[#0B1120] border border-slate-800/80 p-2.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-sky-400/90">
                      Difference From Similar Terms
                    </p>
                    <p className="text-slate-300 mt-1 leading-relaxed">
                      {ref.differenceFromSimilar ??
                        'Distinct sonic signature defined by its acoustic texture and mix role.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  <div className="md:col-span-7">
                    <AudioSamplePlayer
                      sampleAvailable={effectivePlayable}
                      sampleUrl={objectUrl ?? ref.sampleUrl}
                      sampleTitle={ref.name}
                      sampleDurationSec={override?.durationSec ?? ref.sampleDurationSec}
                      peaks={objectUrl ? undefined : ref.samplePeaks}
                      sourceLabel={ref.sampleSource}
                      licenseLabel={ref.sampleLicense}
                      isUserUpload={Boolean(override)}
                      uploadedFileName={override?.fileName}
                      compact
                      onUploadFile={(file) => onUploadSample(ref.id, file)}
                      onRemoveUpload={() => onRemoveUpload(ref.id)}
                    />
                  </div>

                  <div className="md:col-span-5 flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mr-1">
                      Related:
                    </span>
                    {related.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => onOpenDetail(rel)}
                        className="px-2 py-1 rounded bg-[#0B1120] hover:bg-slate-800 border border-slate-800 hover:border-amber-500/45 text-[11px] text-slate-300 transition-colors"
                      >
                        {rel.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
