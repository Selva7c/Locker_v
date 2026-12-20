import { ArrowRight } from 'lucide-react';
import type { AudioCategory } from '../../types/audioLibrary';
import { AudioVisualImage } from './AudioVisualImage';

interface AudioCategoryCardProps {
  category: AudioCategory;
  totalCount: number;
  playableCount: number;
  onExplore: (categoryId: AudioCategory['id']) => void;
}

export function AudioCategoryCard({
  category,
  totalCount,
  playableCount,
  onExplore,
}: AudioCategoryCardProps) {
  return (
    <article className="group rounded-xl overflow-hidden bg-[#0F172A] border border-slate-800 hover:border-amber-500/45 transition-all flex flex-col">
      {/* Large visual plate */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950 border-b border-slate-800/80">
        <AudioVisualImage
          visual={category.visual}
          className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-200 bg-slate-950/80 border border-slate-700/80 px-2 py-0.5 rounded tabular-nums">
            {totalCount} references · {playableCount} playable
          </span>
        </div>
      </div>

      {/* Text body docked cleanly below visual */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold text-slate-100 leading-snug">{category.name}</h3>
          <p className="text-xs text-slate-400 leading-relaxed">{category.description}</p>
          <p className="text-[11px] text-slate-500 pt-1 leading-snug">
            <span className={`font-medium ${category.accentClass}`}>Role: </span>
            {category.cinematicRole}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onExplore(category.id)}
          className="w-full inline-flex items-center justify-between px-3 py-2 rounded-md bg-[#0B1120] hover:bg-amber-500/15 border border-slate-800 hover:border-amber-500/45 text-xs font-medium text-slate-200 hover:text-amber-300 transition-colors"
        >
          <span>Explore {category.shortName}</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
