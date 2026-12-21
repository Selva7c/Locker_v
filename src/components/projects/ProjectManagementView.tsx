import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clapperboard,
  Download,
  Film,
  FolderKanban,
  Plus,
  Trash2,
} from 'lucide-react';
import type { ShotPackage, StudioView } from '../../types/shotPackage';
import {
  STUDIO_SCHEMA_VERSION,
  type FilmProject,
  type StudioAsset,
  type StudioWorkspaceBundleV3,
  type VideoCorrectionsMap,
} from '../../types/studioEcosystem';
import { getGlobalCatalogueCounts } from '../../data/globalLearningCatalogue';
import { triggerJsonDownload } from '../../utils/downloadJson';

interface ProjectManagementViewProps {
  projects: FilmProject[];
  activeProjectId: string;
  packages: ShotPackage[];
  activePackageId: string;
  videoCorrections: VideoCorrectionsMap;
  assets: StudioAsset[];
  onSelectProject: (projectId: string) => void;
  onCreateProject: (title: string) => void;
  onDeleteProject: (projectId: string) => void;
  onSelectPackage: (packageId: string) => void;
  onNavigateView: (view: StudioView) => void;
  onNotify: (msg: string) => void;
}

export function ProjectManagementView({
  projects,
  activeProjectId,
  packages,
  activePackageId,
  videoCorrections,
  assets,
  onSelectProject,
  onCreateProject,
  onDeleteProject,
  onSelectPackage,
  onNavigateView,
  onNotify,
}: ProjectManagementViewProps) {
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const catalogueCounts = getGlobalCatalogueCounts();
  const totalLearningRefs = Object.values(catalogueCounts).reduce((a, b) => a + b, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newProjectTitle.trim();
    if (!trimmed) return;
    onCreateProject(trimmed);
    setNewProjectTitle('');
  };

  const handleFullEcosystemBackup = () => {
    const bundle: StudioWorkspaceBundleV3 = {
      type: 'shotscript_studio_ecosystem_v3',
      schemaVersion: STUDIO_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      referencePackages: packages,
      filmProjects: projects,
      videoCorrections,
      assetsMetadata: assets,
    };
    triggerJsonDownload(
      `shotscript-studio-full-backup-v3.json`,
      JSON.stringify(bundle, null, 2),
    );
    onNotify('Downloaded complete v3 ShotScript Studio ecosystem backup.');
  };

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 studio-scroll">
      <div className="max-w-6xl mx-auto space-y-6 pb-20">
        {/* Header */}
        <div className="border-b border-slate-800/90 pb-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-400">
              Workspace Control Center · Three-Domain Architecture
            </p>
            <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-100 flex items-center gap-2.5">
              <FolderKanban className="h-5 w-5 text-amber-400" />
              <span>Project &amp; Multi-Video Management</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-3xl">
              Manage independent Reference Video Analyses and Original Film Production Projects
              cleanly atop one shared permanent Global Learning Catalogue.
            </p>
          </div>
          <button
            type="button"
            onClick={handleFullEcosystemBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Full v3 Studio Backup</span>
          </button>
        </div>

        {/* 3-Domain Architecture Live Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-[#111827] border border-sky-500/30 p-4 space-y-1.5">
            <p className="text-[10px] font-mono uppercase text-sky-400 flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Domain 1 · Global Learning Catalogue</span>
            </p>
            <p className="text-xl font-bold text-slate-100 font-mono">
              {totalLearningRefs} Guides
            </p>
            <p className="text-xs text-slate-400">
              Shared permanently across all 6 libraries. Never duplicated inside projects or altered
              when switching videos.
            </p>
          </div>

          <div className="rounded-xl bg-[#111827] border border-amber-500/30 p-4 space-y-1.5">
            <p className="text-[10px] font-mono uppercase text-amber-400 flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              <span>Domain 2 · Reference Video Analyses</span>
            </p>
            <p className="text-xl font-bold text-slate-100 font-mono">
              {packages.length} Video(s)
            </p>
            <p className="text-xs text-slate-400">
              Each video holds independent scenes, shots, 6-dimension findings, corrections, and
              revisions.
            </p>
          </div>

          <div className="rounded-xl bg-[#111827] border border-emerald-500/30 p-4 space-y-1.5">
            <p className="text-[10px] font-mono uppercase text-emerald-400 flex items-center gap-1.5">
              <Clapperboard className="h-3.5 w-3.5" />
              <span>Domain 3 · Original Film Production</span>
            </p>
            <p className="text-xl font-bold text-slate-100 font-mono">
              {projects.length} Project(s)
            </p>
            <p className="text-xs text-slate-400">
              Original stories, storyboards, characters, environments, props, production plans, and
              exports.
            </p>
          </div>
        </div>

        {/* Original Film Projects Section */}
        <section className="rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-emerald-300">
              Original Film Production Projects ({projects.length})
            </h2>
            <form onSubmit={handleCreate} className="flex items-center gap-2">
              <input
                type="text"
                value={newProjectTitle}
                onChange={(e) => setNewProjectTitle(e.target.value)}
                placeholder="New original film title..."
                className="rounded bg-[#0B1120] border border-slate-700 px-3 py-1.5 text-xs text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create Film Project</span>
              </button>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {projects.map((proj) => {
              const active = proj.id === activeProjectId;
              return (
                <div
                  key={proj.id}
                  className={`rounded-lg border p-4 space-y-2.5 ${
                    active
                      ? 'bg-emerald-500/10 border-emerald-400'
                      : 'bg-[#0B1120] border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                        <span>{proj.title}</span>
                        {active && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/20 text-[10px] font-mono text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" /> ACTIVE
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {proj.loglineSummary || proj.story.logline || 'No logline yet.'}
                      </p>
                    </div>
                    {projects.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteProject(proj.id)}
                        className="p-1 text-slate-500 hover:text-rose-400"
                        title="Delete project"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] font-mono text-slate-500">
                    {proj.story.scenes.length} scenes · {proj.originalShots.length} storyboard shots
                    · {proj.characters.length} characters · {proj.environments.length} sets
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {!active && (
                      <button
                        type="button"
                        onClick={() => onSelectProject(proj.id)}
                        className="px-2.5 py-1 rounded bg-emerald-500 text-slate-950 text-xs font-semibold"
                      >
                        Set Active Project
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProject(proj.id);
                        onNavigateView('story_studio');
                      }}
                      className="px-2.5 py-1 rounded bg-slate-800 text-xs text-slate-200 hover:text-emerald-300"
                    >
                      Story Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProject(proj.id);
                        onNavigateView('storyboard_studio');
                      }}
                      className="px-2.5 py-1 rounded bg-slate-800 text-xs text-slate-200 hover:text-amber-300"
                    >
                      Storyboard
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Independent Reference Video Analysis Packages */}
        <section className="rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-amber-300">
              Analyzed Reference Videos ({packages.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigateView('analyze')}
              className="px-3 py-1.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-medium"
            >
              + Analyze New Video
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {packages.map((pkg) => {
              const active = pkg.id === activePackageId;
              const corrCount = Object.keys(videoCorrections[pkg.id] ?? {}).length;
              return (
                <div
                  key={pkg.id}
                  className={`rounded-lg border p-4 space-y-2 ${
                    active ? 'bg-amber-500/10 border-amber-400' : 'bg-[#0B1120] border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-100 truncate">{pkg.title}</p>
                    {active && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-[10px] font-mono text-amber-300">
                        ACTIVE VIDEO
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-mono text-slate-400">
                    {pkg.shots.length} shots · {pkg.total_runtime_label} · {pkg.aspect_ratio} ·{' '}
                    {corrCount} human review override(s)
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {!active && (
                      <button
                        type="button"
                        onClick={() => onSelectPackage(pkg.id)}
                        className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 text-xs font-semibold"
                      >
                        Switch Active Video
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPackage(pkg.id);
                        onNavigateView('shots');
                      }}
                      className="px-2.5 py-1 rounded bg-slate-800 text-xs text-slate-200"
                    >
                      Shot Breakdown
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
