import { useMemo, useState } from 'react';
import { Check, Copy, Star, Trash2 } from 'lucide-react';
import type { FavoriteCategory, FavoriteSnippet } from '../types/shotPackage';

interface FavoritesViewProps {
  favorites: FavoriteSnippet[];
  copiedKey: string | null;
  onCopyText: (key: string, text: string, label: string) => void;
  onDeleteFavorite: (id: string) => void;
}

const CATEGORY_LABELS: Record<'all' | FavoriteCategory, string> = {
  all: 'All Saved',
  prompt: 'Shot Prompts',
  camera: 'Camera Moves',
  lighting: 'Lighting Rigs',
  style: 'Style Looks',
};

export function FavoritesView({
  favorites,
  copiedKey,
  onCopyText,
  onDeleteFavorite,
}: FavoritesViewProps) {
  const [category, setCategory] = useState<'all' | FavoriteCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return favorites.filter((fav) => {
      if (category !== 'all' && fav.category !== category) return false;
      if (!q) return true;
      return (
        fav.title.toLowerCase().includes(q) ||
        fav.content.toLowerCase().includes(q) ||
        fav.source_video_title.toLowerCase().includes(q)
      );
    });
  }, [favorites, category, query]);

  return (
    <div className="h-full overflow-y-auto px-5 sm:px-8 py-6">
      <div className="max-w-5xl mx-auto space-y-6 pb-10">
        <div className="border-b border-slate-800/90 pb-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-400">
            Reusable Director Vault
          </p>
          <h1 className="mt-1 text-xl font-semibold text-slate-100 tracking-normal">
            Saved Favorites Library
          </h1>
          <p className="mt-1.5 text-sm text-slate-400 max-w-2xl leading-relaxed">
            Star your favorite shot prompts, camera moves, and lighting rigs from any analyzed video
            so you can copy and reuse them on future projects.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 border-b border-slate-800/80">
            {(['all', 'prompt', 'camera', 'lighting', 'style'] as const).map((tab) => {
              const active = category === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCategory(tab)}
                  className={`px-3 py-2 text-xs font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${
                    active
                      ? 'border-amber-400 text-amber-300'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {CATEGORY_LABELS[tab]}
                </button>
              );
            })}
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter saved snippets..."
            className="w-full sm:w-64 rounded-md bg-[#111827] border border-slate-800 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/70"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-lg bg-[#111827] border border-slate-800/90 p-10 text-center space-y-2">
            <Star className="h-6 w-6 text-slate-600 mx-auto" aria-hidden="true" />
            <p className="text-sm font-medium text-slate-200">
              {favorites.length === 0
                ? 'No saved snippets yet'
                : 'No snippets match your current filter'}
            </p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Open any shot in Shot Breakdown or any Style Guide section and click the Star button to
              bookmark reusable prompts, camera movements, or lighting setups here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((fav) => {
              const copyId = `fav-${fav.id}`;
              const isCopied = copiedKey === copyId;
              return (
                <article
                  key={fav.id}
                  className="rounded-lg bg-[#111827] border border-slate-800/90 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-amber-400">
                          {CATEGORY_LABELS[fav.category]}
                          {fav.shot_number > 0 ? ` · Shot ${String(fav.shot_number).padStart(2, '0')}` : ''}
                        </p>
                        <h2 className="text-sm font-semibold text-slate-100 truncate mt-0.5">
                          {fav.title}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteFavorite(fav.id)}
                        aria-label={`Delete ${fav.title}`}
                        className="p-1.5 rounded-md text-slate-500 hover:text-rose-400 hover:bg-slate-800/60 transition-colors shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-mono bg-[#0B1120] rounded-md border border-slate-800/80 p-3">
                      {fav.content}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px] text-slate-500">
                    <span className="truncate max-w-[200px]">{fav.source_video_title}</span>
                    <button
                      type="button"
                      onClick={() => onCopyText(copyId, fav.content, fav.title)}
                      className="inline-flex items-center gap-1.5 text-slate-200 hover:text-amber-300 font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
