import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Film, Search, X } from 'lucide-react';
import type { ShotPackage } from '../types/shotPackage';
import { searchAcrossPackages, type GlobalSearchMatch } from '../utils/shotLogic';

interface GlobalSearchModalProps {
  open: boolean;
  packages: ShotPackage[];
  onClose: () => void;
  onSelectMatch: (match: GlobalSearchMatch) => void;
}

export function GlobalSearchModal({
  open,
  packages,
  onClose,
  onSelectMatch,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const matches = useMemo(
    () => searchAcrossPackages(packages, query),
    [packages, query],
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-start justify-center pt-[10vh] px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global repository search"
    >
      <div
        className="w-full max-w-2xl rounded-lg bg-[#111827] border border-slate-700/90 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
          <Search className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search shots, camera moves, lenses, dialogue, or Style Guide across all videos..."
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close global search"
            className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-800/80">
          {!query.trim() ? (
            <div className="px-5 py-8 text-center space-y-1.5">
              <p className="text-xs font-medium text-slate-300">
                Searching across {packages.length} saved video{' '}
                {packages.length === 1 ? 'package' : 'packages'}
              </p>
              <p className="text-xs text-slate-500">
                Try keywords like <span className="font-mono text-slate-300">whip pan</span>,{' '}
                <span className="font-mono text-slate-300">85mm</span>,{' '}
                <span className="font-mono text-slate-300">fluorescent</span>, or{' '}
                <span className="font-mono text-slate-300">thermos</span>.
              </p>
            </div>
          ) : matches.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <p className="text-xs text-slate-400">
                No matching shots or Style Guide entries found for &ldquo;{query}&rdquo;.
              </p>
            </div>
          ) : (
            matches.map((match) => (
              <button
                key={match.id}
                type="button"
                onClick={() => {
                  onSelectMatch(match);
                  onClose();
                }}
                className="w-full text-left px-4 py-3 hover:bg-slate-800/60 transition-colors flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    {match.matchType === 'shot' ? (
                      <Film className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <BookOpen className="h-3.5 w-3.5 text-teal-400 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate font-medium text-slate-300">
                      {match.packageTitle}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="font-mono text-amber-300 shrink-0">{match.title}</span>
                    {match.timecode && (
                      <>
                        <span className="text-slate-600">·</span>
                        <span className="font-mono tabular-nums text-slate-500 shrink-0">
                          {match.timecode}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {match.excerpt}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-600 shrink-0 mt-1" aria-hidden="true" />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 bg-[#0F172A] border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span>Click any result to jump straight to that video and shot</span>
          <span className="font-mono">ESC to close</span>
        </div>
      </div>
    </div>
  );
}
