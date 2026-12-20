import { useMemo, useState } from 'react';
import { Check, Copy, Link2, Search, Sparkles, Star } from 'lucide-react';
import type {
  AudioPrompt,
  AudioPromptCategory,
  AudioToolTarget,
} from '../../types/audioLibrary';
import {
  AUDIO_PROMPTS,
  AUDIO_PROMPT_CATEGORIES,
  AUDIO_TOOL_GUIDES,
} from '../../data/audioPrompts';
import { filterAudioPrompts } from '../../utils/audioLibraryLogic';

interface AudioPromptLibraryProps {
  favouritePromptIds: Set<string>;
  copiedKey: string | null;
  activeShotLabel?: string;
  onToggleFavouritePrompt: (prompt: AudioPrompt) => void;
  onCopyPrompt: (prompt: AudioPrompt) => void;
  onAttachPromptToShot?: (prompt: AudioPrompt) => void;
}

const TOOL_ORDER: AudioToolTarget[] = [
  'ElevenLabs',
  'Stable Audio',
  'Suno',
  'Udio',
  'Flow Omni',
];

export function AudioPromptLibrary({
  favouritePromptIds,
  copiedKey,
  activeShotLabel,
  onToggleFavouritePrompt,
  onCopyPrompt,
  onAttachPromptToShot,
}: AudioPromptLibraryProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<AudioPromptCategory | 'all'>('all');
  const [tool, setTool] = useState<AudioToolTarget | 'all'>('all');
  const [favouritesOnly, setFavouritesOnly] = useState(false);

  const filtered = useMemo(
    () =>
      filterAudioPrompts(
        AUDIO_PROMPTS,
        { query, category, tool, favouritesOnly },
        favouritePromptIds,
      ),
    [query, category, tool, favouritesOnly, favouritePromptIds],
  );

  const activeToolMeta = tool !== 'all' ? AUDIO_TOOL_GUIDES[tool] : null;

  return (
    <div className="space-y-5">
      {/* AI Audio Tool Compatibility Strip */}
      <section className="rounded-xl bg-[#0F172A] border border-slate-800 p-4 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AI Audio Prompt Library · {AUDIO_PROMPTS.length} Production Prompts</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Copy-ready sound design, score, foley, ambience, voice, and spatial audio prompts
              tailored for ElevenLabs, Stable Audio, Suno, Udio, and Google Flow Omni.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-400 shrink-0">
            Showing <strong className="text-slate-100">{filtered.length}</strong> of{' '}
            {AUDIO_PROMPTS.length}
          </span>
        </div>

        {/* Tool selector buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTool('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              tool === 'all'
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            All AI Audio Tools
          </button>
          {TOOL_ORDER.map((t) => {
            const active = tool === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTool(t)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-[#0B1120] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>

        {activeToolMeta && (
          <div className="rounded-lg bg-[#0B1120] border border-amber-500/25 px-3.5 py-2.5 text-xs">
            <p className="text-amber-300 font-medium">
              {activeToolMeta.name} — Best for: {activeToolMeta.bestFor}
            </p>
            <p className="text-slate-400 mt-0.5">{activeToolMeta.tip}</p>
          </div>
        )}

        {/* Search + Category + Favourites */}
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
              placeholder="Search prompts by mood, instrument, scene, or keyword..."
              aria-label="Search audio generation prompts"
              className="w-full rounded-md bg-[#0B1120] border border-slate-800 focus:border-amber-500/70 pl-8 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter prompts by category"
            value={category}
            onChange={(e) => setCategory(e.target.value as AudioPromptCategory | 'all')}
            className="sm:col-span-4 rounded-md bg-[#0B1120] border border-slate-800 focus:border-amber-500/70 px-2.5 py-2 text-xs text-slate-200 focus:outline-none"
          >
            <option value="all">All 9 Prompt Categories</option>
            {AUDIO_PROMPT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setFavouritesOnly((v) => !v)}
            aria-pressed={favouritesOnly}
            className={`sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
              favouritesOnly
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-[#0B1120] border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${favouritesOnly ? 'fill-amber-400 text-amber-400' : ''}`}
              aria-hidden="true"
            />
            <span>Saved</span>
          </button>
        </div>
      </section>

      {/* Prompt Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl bg-[#0F172A] border border-slate-800 p-8 text-center">
          <p className="text-sm font-medium text-slate-200">No audio prompts match your filters.</p>
          <p className="text-xs text-slate-400 mt-1">
            Try clearing your search or switching back to All AI Audio Tools.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const isFav = favouritePromptIds.has(item.id);
            const isCopied = copiedKey === `audio-prompt-${item.id}`;
            return (
              <article
                key={item.id}
                className="rounded-xl bg-[#0F172A] border border-slate-800 hover:border-slate-700 p-4 flex flex-col justify-between gap-3.5 transition-colors"
              >
                <div className="space-y-3">
                  {/* Top Title & Save */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
                        {item.category}
                      </p>
                      <h3 className="text-sm font-semibold text-slate-100 mt-0.5 leading-snug">
                        {item.title}
                      </h3>
                      <p className="font-mono text-[11px] text-slate-400 mt-1">
                        {item.mood} · {item.intensity} · {item.duration}
                        {item.tempo ? ` · ${item.tempo}` : ''}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleFavouritePrompt(item)}
                      aria-label={isFav ? `Remove ${item.title} from favourites` : `Save ${item.title} to favourites`}
                      aria-pressed={isFav}
                      className={`h-8 w-8 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                        isFav
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                          : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-amber-300'
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${isFav ? 'fill-amber-400' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Purpose & Scene Context */}
                  <div className="text-xs text-slate-400 space-y-1 leading-relaxed">
                    <p>
                      <span className="text-slate-200 font-medium">Purpose: </span>
                      {item.purpose}
                    </p>
                    <p>
                      <span className="text-slate-200 font-medium">Scene: </span>
                      {item.sceneContext}
                    </p>
                  </div>

                  {/* Full Ready-to-Use Prompt Box */}
                  <div className="rounded-lg bg-[#070B14] border border-slate-800 p-3 space-y-2">
                    <p className="font-mono text-xs text-slate-100 leading-relaxed">
                      {item.prompt}
                    </p>
                    <p className="text-[11px] text-rose-300/80 leading-snug">
                      <span className="font-mono uppercase text-[10px] text-rose-400">Avoid: </span>
                      {item.negativeAvoid}
                    </p>
                  </div>

                  {/* Layering, Instruments & Tool Guidance */}
                  <div className="text-[11px] text-slate-400 space-y-1 leading-relaxed">
                    {item.instruments && (
                      <p>
                        <span className="text-slate-300 font-medium">Instruments: </span>
                        {item.instruments}
                      </p>
                    )}
                    <p>
                      <span className="text-slate-300 font-medium">Layering: </span>
                      {item.recommendedLayering}
                    </p>
                    <p>
                      <span className="text-amber-300/90 font-medium">Tools ({item.compatibleTools.join(' · ')}): </span>
                      {item.toolGuidance}
                    </p>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onCopyPrompt(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors"
                  >
                    {isCopied ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{isCopied ? 'Copied Prompt' : 'Copy Full Prompt'}</span>
                  </button>

                  {onAttachPromptToShot && (
                    <button
                      type="button"
                      onClick={() => onAttachPromptToShot(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0B1120] hover:bg-slate-800 border border-slate-700 text-xs font-medium text-emerald-300 transition-colors"
                    >
                      <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {activeShotLabel ? `Attach to ${activeShotLabel}` : 'Attach to Shot'}
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
