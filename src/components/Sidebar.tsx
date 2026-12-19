import {
  BookOpen,
  Code2,
  Film,
  ListVideo,
  Plus,
  RotateCcw,
  Scissors,
  X,
} from 'lucide-react';
import type { ShotPackage, StudioView } from '../types/shotPackage';

interface SidebarProps {
  packages: ShotPackage[];
  activePackageId: string;
  activeView: StudioView;
  shotCount: number;
  highRiskCount: number;
  isModified: boolean;
  mobileOpen: boolean;
  onSelectPackage: (id: string) => void;
  onSelectView: (view: StudioView) => void;
  onResetCurrent: () => void;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: StudioView;
  label: string;
  icon: typeof ListVideo;
}> = [
  { id: 'shots', label: 'Shot Breakdown', icon: ListVideo },
  { id: 'bible', label: 'Continuity Bible', icon: BookOpen },
  { id: 'stitch', label: 'Stitch Notes', icon: Scissors },
  { id: 'json', label: 'JSON Output', icon: Code2 },
  { id: 'analyze', label: 'Analyze New Video', icon: Plus },
];

export function Sidebar({
  packages,
  activePackageId,
  activeView,
  shotCount,
  highRiskCount,
  isModified,
  mobileOpen,
  onSelectPackage,
  onSelectView,
  onResetCurrent,
  onCloseMobile,
}: SidebarProps) {
  const sidebarBody = (
    <div className="flex h-full flex-col bg-[#0F172A] border-r border-slate-800/90 text-slate-200">
      <div className="flex h-14 items-center justify-between px-5 border-b border-slate-800/90">
        <div className="flex items-center gap-2.5 min-w-0">
          <Film className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
          <span className="font-semibold tracking-tight text-slate-50 text-[15px] whitespace-nowrap shrink-0">
            ShotScript Studio
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 -mr-2 text-slate-400 hover:text-slate-100 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-7">
        <div>
          <p className="px-2.5 mb-2 text-xs font-medium text-slate-400">
            Workspace
          </p>
          <nav aria-label="Primary studio sections" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectView(item.id);
                    onCloseMobile();
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    active
                      ? 'bg-slate-800/90 text-slate-50'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-amber-400' : 'text-slate-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'shots' && (
                    <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                      {shotCount}
                    </span>
                  )}
                  {item.id === 'stitch' && highRiskCount > 0 && (
                    <span className="text-xs font-mono tabular-nums text-amber-400 shrink-0">
                      {highRiskCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-5 border-t border-slate-800/80">
          <p className="px-2.5 mb-2 text-xs font-medium text-slate-400">
            Loaded Packages
          </p>
          <div className="space-y-1">
            {packages.map((pkg) => {
              const selected = pkg.id === activePackageId;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => {
                    onSelectPackage(pkg.id);
                    onCloseMobile();
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    selected
                      ? 'bg-slate-800/80 text-slate-100'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="text-sm font-medium truncate">{pkg.title}</div>
                  <div className="mt-0.5 text-xs text-slate-400 font-mono tabular-nums flex items-center gap-1.5">
                    <span>{pkg.shots.length} shots</span>
                    <span aria-hidden="true">·</span>
                    <span>{pkg.total_runtime_label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {isModified && (
        <div className="p-3 border-t border-slate-800/90">
          <button
            type="button"
            onClick={onResetCurrent}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-slate-50 bg-slate-800/60 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Reset to Original</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-full">
        {sidebarBody}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
