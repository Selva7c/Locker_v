import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Menu } from 'lucide-react';
import { LOCKER_SHOT_PACKAGE } from './data/lockerPackage';
import type {
  ExportFormat,
  ShotFilterState,
  ShotItem,
  ShotPackage,
  StudioView,
  StyleAndContinuityBible,
} from './types/shotPackage';
import {
  buildExportFilename,
  calculatePackageStats,
  filterShots,
  serializePackage,
  updateShotInPackage,
} from './utils/shotLogic';
import { copyTextToClipboard, triggerJsonDownload } from './utils/downloadJson';
import { Sidebar } from './components/Sidebar';
import { ShotBreakdownView } from './components/ShotBreakdownView';
import { ContinuityBibleView } from './components/ContinuityBibleView';
import { StitchNotesView } from './components/StitchNotesView';
import { JsonExportView } from './components/JsonExportView';
import { AnalyzeVideoView } from './components/AnalyzeVideoView';

const STORAGE_KEY = 'shotscript-studio-packages-v1';

function loadInitialPackages(): ShotPackage[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [LOCKER_SHOT_PACKAGE];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.shots) {
      return parsed as ShotPackage[];
    }
  } catch {
    // Fall back to default dataset
  }
  return [LOCKER_SHOT_PACKAGE];
}

const VIEW_LABELS: Record<StudioView, string> = {
  shots: 'Shot Breakdown',
  bible: 'Continuity Bible',
  stitch: 'Stitch Notes',
  json: 'JSON Output',
  analyze: 'Analyze New Video',
};

export default function App() {
  const [packages, setPackages] = useState<ShotPackage[]>(loadInitialPackages);
  const [activePackageId, setActivePackageId] = useState<string>(
    () => loadInitialPackages()[0]?.id ?? LOCKER_SHOT_PACKAGE.id,
  );
  const [activeView, setActiveView] = useState<StudioView>('shots');
  const [selectedShotNumber, setSelectedShotNumber] = useState<number>(1);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('structured');
  const [filter, setFilter] = useState<ShotFilterState>({
    query: '',
    quickFilter: 'all',
    cutType: 'all',
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(packages));
    } catch {
      // Ignore storage quota issues
    }
  }, [packages]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const activePackage =
    packages.find((p) => p.id === activePackageId) ?? packages[0] ?? LOCKER_SHOT_PACKAGE;

  const filteredShots = useMemo(
    () => filterShots(activePackage.shots, filter),
    [activePackage.shots, filter],
  );

  const stats = useMemo(
    () => calculatePackageStats(activePackage),
    [activePackage],
  );

  const isLockerModified = useMemo(() => {
    if (activePackage.id !== LOCKER_SHOT_PACKAGE.id) return false;
    return JSON.stringify(activePackage) !== JSON.stringify(LOCKER_SHOT_PACKAGE);
  }, [activePackage]);

  const updateActivePackage = (updater: (pkg: ShotPackage) => ShotPackage) => {
    setPackages((prev) =>
      prev.map((pkg) => (pkg.id === activePackage.id ? updater(pkg) : pkg)),
    );
  };

  const handleUpdateShot = (shotNumber: number, patch: Partial<ShotItem>) => {
    updateActivePackage((pkg) => updateShotInPackage(pkg, shotNumber, patch));
  };

  const handleUpdateBible = (nextBible: StyleAndContinuityBible) => {
    updateActivePackage((pkg) => ({
      ...pkg,
      style_and_continuity_bible: nextBible,
    }));
  };

  const handleUpdateStitchSummary = (summary: string) => {
    updateActivePackage((pkg) => ({
      ...pkg,
      master_stitch_notes: {
        ...pkg.master_stitch_notes,
        transitions_and_pacing_summary: summary,
      },
    }));
  };

  const handleResetLocker = () => {
    updateActivePackage(() => LOCKER_SHOT_PACKAGE);
    showToast('Restored original 55-shot Locker package.');
  };

  const handleCopyText = async (key: string, text: string, label: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
      showToast(`Copied ${label} to clipboard.`);
    } else {
      showToast('Clipboard copy failed — select text in JSON Output instead.');
    }
  };

  const handleDownloadPrimaryJson = () => {
    const jsonContent = serializePackage(activePackage, {
      format: exportFormat,
    });
    const filename = buildExportFilename(activePackage, exportFormat);
    triggerJsonDownload(filename, jsonContent);
    showToast(`Downloaded ${filename}`);
  };

  const handleDownloadCustomJson = (
    filename: string,
    content: string,
    label?: string,
  ) => {
    triggerJsonDownload(filename, content);
    showToast(`Downloaded ${label ?? filename}`);
  };

  const handlePackageCreated = (created: ShotPackage) => {
    setPackages((prev) => {
      const withoutDup = prev.filter((p) => p.id !== created.id);
      return [created, ...withoutDup];
    });
    setActivePackageId(created.id);
    setSelectedShotNumber(created.shots[0]?.shot_number ?? 1);
    setFilter({ query: '', quickFilter: 'all', cutType: 'all' });
    setActiveView('shots');
    showToast(`Loaded ${created.shots.length}-shot package for ${created.title}`);
  };

  const handleSelectPackage = (id: string) => {
    setActivePackageId(id);
    setSelectedShotNumber(1);
    setFilter({ query: '', quickFilter: 'all', cutType: 'all' });
    if (activeView === 'analyze') {
      setActiveView('shots');
    }
  };

  const handleJumpToShot = (shotNumber: number) => {
    setFilter({ query: '', quickFilter: 'all', cutType: 'all' });
    setSelectedShotNumber(shotNumber);
    setActiveView('shots');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0B1120] text-slate-100">
      <Sidebar
        packages={packages}
        activePackageId={activePackage.id}
        activeView={activeView}
        shotCount={stats.totalShots}
        highRiskCount={stats.highRiskCount}
        isModified={isLockerModified}
        mobileOpen={mobileNavOpen}
        onSelectPackage={handleSelectPackage}
        onSelectView={setActiveView}
        onResetCurrent={handleResetLocker}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Top bar: single-row breadcrumb + 1 primary CTA */}
        <header className="h-14 shrink-0 px-4 sm:px-6 border-b border-slate-800/90 bg-[#0F172A] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-sm min-w-0"
            >
              <span className="text-slate-400 whitespace-nowrap hidden sm:inline">
                Packages
              </span>
              <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-100 truncate max-w-[180px] sm:max-w-[300px]">
                {activePackage.title}
              </span>
              <span className="text-slate-600 hidden md:inline" aria-hidden="true">
                /
              </span>
              <span className="text-slate-400 whitespace-nowrap hidden md:inline">
                {VIEW_LABELS[activeView]}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={handleDownloadPrimaryJson}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A]"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Download JSON</span>
          </button>
        </header>

        {/* Main viewport */}
        <main className="flex-1 min-h-0 overflow-hidden">
          {activeView === 'shots' && (
            <ShotBreakdownView
              pkg={activePackage}
              filteredShots={filteredShots}
              filter={filter}
              selectedShotNumber={selectedShotNumber}
              copiedKey={copiedKey}
              onChangeFilter={setFilter}
              onSelectShot={setSelectedShotNumber}
              onUpdateShot={handleUpdateShot}
              onCopyText={handleCopyText}
              onDownloadShot={handleDownloadCustomJson}
            />
          )}

          {activeView === 'bible' && (
            <ContinuityBibleView
              bible={activePackage.style_and_continuity_bible}
              onUpdateBible={handleUpdateBible}
            />
          )}

          {activeView === 'stitch' && (
            <StitchNotesView
              notes={activePackage.master_stitch_notes}
              onUpdateSummary={handleUpdateStitchSummary}
              onJumpToShot={handleJumpToShot}
            />
          )}

          {activeView === 'json' && (
            <JsonExportView
              pkg={activePackage}
              filteredShots={filteredShots}
              exportFormat={exportFormat}
              copiedKey={copiedKey}
              onChangeFormat={setExportFormat}
              onCopyJson={(content) =>
                handleCopyText('full-json', content, 'full JSON package')
              }
              onDownloadJson={(filename, content) =>
                handleDownloadCustomJson(filename, content)
              }
            />
          )}

          {activeView === 'analyze' && (
            <AnalyzeVideoView onPackageCreated={handlePackageCreated} />
          )}
        </main>
      </div>

      {/* Confirmation toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#111827] border border-slate-700 text-xs font-medium text-slate-100 shadow-lg"
        >
          <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
