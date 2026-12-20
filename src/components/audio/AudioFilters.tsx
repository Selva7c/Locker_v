import { RotateCcw, Search, Star } from 'lucide-react';
import type {
  AudioCategory,
  AudioExplorerFilter,
  AudioIntensity,
  AudioMood,
} from '../../types/audioLibrary';
import { DEFAULT_AUDIO_FILTER } from '../../utils/audioLibraryLogic';

interface AudioFiltersProps {
  categories: AudioCategory[];
  filter: AudioExplorerFilter;
  totalCount: number;
  filteredCount: number;
  onChange: (next: AudioExplorerFilter) => void;
}

const MOODS: AudioMood[] = [
  'Epic',
  'Emotional',
  'Tense',
  'Horror',
  'Spiritual',
  'Calm',
  'Energetic',
  'Mysterious',
  'Warm',
  'Dramatic',
  'Neutral',
];

const INTENSITIES: AudioIntensity[] = ['Low', 'Medium', 'High', 'Dynamic'];

export function AudioFilters({
  categories,
  filter,
  totalCount,
  filteredCount,
  onChange,
}: AudioFiltersProps) {
  const isFiltered =
    filter.query.trim() !== '' ||
    filter.categoryId !== 'all' ||
    filter.mood !== 'all' ||
    filter.intensity !== 'all' ||
    filter.availability !== 'all' ||
    filter.favouritesOnly;

  return (
    <div className="rounded-xl bg-[#0F172A] border border-slate-800 p-4 space-y-3">
      {/* Row 1: Search + Primary Dropdown Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
        <div className="relative lg:col-span-4">
          <Search
            className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filter.query}
            onChange={(e) => onChange({ ...filter, query: e.target.value })}
            placeholder="Search sounds, terms, instruments, tags..."
            aria-label="Search audio references"
            className="w-full rounded-md bg-[#0B1120] border border-slate-800 focus:border-amber-500/70 pl-8 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by audio category"
          value={filter.categoryId}
          onChange={(e) =>
            onChange({
              ...filter,
              categoryId: e.target.value as AudioExplorerFilter['categoryId'],
            })
          }
          className="lg:col-span-3 rounded-md bg-[#0B1120] border border-slate-800 focus:border-amber-500/70 px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
        >
          <option value="all">All 11 Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by mood"
          value={filter.mood}
          onChange={(e) =>
            onChange({ ...filter, mood: e.target.value as AudioExplorerFilter['mood'] })
          }
          className="lg:col-span-2 rounded-md bg-[#0B1120] border border-slate-800 focus:border-amber-500/70 px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
        >
          <option value="all">All Moods</option>
          {MOODS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by intensity"
          value={filter.intensity}
          onChange={(e) =>
            onChange({
              ...filter,
              intensity: e.target.value as AudioExplorerFilter['intensity'],
            })
          }
          className="lg:col-span-1 rounded-md bg-[#0B1120] border border-slate-800 focus:border-amber-500/70 px-2 py-2 text-xs text-slate-200 focus:outline-none"
        >
          <option value="all">Intensity</option>
          {INTENSITIES.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort audio references"
          value={filter.sortBy}
          onChange={(e) =>
            onChange({ ...filter, sortBy: e.target.value as AudioExplorerFilter['sortBy'] })
          }
          className="lg:col-span-2 rounded-md bg-[#0B1120] border border-slate-800 focus:border-amber-500/70 px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
        >
          <option value="category">Sort: Category</option>
          <option value="az">Sort: A – Z</option>
          <option value="za">Sort: Z – A</option>
        </select>
      </div>

      {/* Row 2: Audio availability + Favourites + Result Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['all', 'All References'],
              ['playable', 'Playable Samples'],
              ['missing', 'Sample Needed'],
            ] as const
          ).map(([val, label]) => {
            const active = filter.availability === val;
            return (
              <button
                key={val}
                type="button"
                onClick={() => onChange({ ...filter, availability: val })}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                  active
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onChange({ ...filter, favouritesOnly: !filter.favouritesOnly })}
            aria-pressed={filter.favouritesOnly}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
              filter.favouritesOnly
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Star
              className={`h-3 w-3 ${filter.favouritesOnly ? 'fill-amber-400 text-amber-400' : ''}`}
              aria-hidden="true"
            />
            <span>Favourites Only</span>
          </button>
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          <span className="font-mono tabular-nums text-slate-400">
            Showing <strong className="text-slate-100">{filteredCount}</strong> of {totalCount}
          </span>
          {isFiltered && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_AUDIO_FILTER)}
              className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 font-medium"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
