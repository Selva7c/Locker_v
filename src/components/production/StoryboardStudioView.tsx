import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clapperboard,
  Copy,
  Film,
  LayoutGrid,
  List,
  Plus,
  Trash2,
  Wand2,
  XCircle,
} from 'lucide-react';
import type {
  FilmProject,
  OriginalShot,
  ProductionStatus,
} from '../../types/studioEcosystem';

interface StoryboardStudioViewProps {
  project: FilmProject;
  onUpdateProject: (next: FilmProject) => void;
  onOpenAiPromptStudio: () => void;
  onNotify: (msg: string) => void;
}

const SHOT_SIZES = [
  'Extreme Close-Up (ECU)',
  'Close-Up (CU)',
  'Medium Close-Up (MCU)',
  'Medium Shot (MS)',
  'Medium Long Shot (MLS)',
  'Wide Shot (WS)',
  'Extreme Wide Shot (EWS)',
  'Two-Shot',
  'Over-the-Shoulder (OTS)',
  'Point-of-View (POV)',
];

const CAMERA_ANGLES = ['Eye-Level', 'Low-Angle', 'High-Angle', "Bird's-Eye", "Worm's-Eye", 'Dutch Tilt'];

const CAMERA_MOVEMENTS = [
  'Static Lock-Off',
  'Slow Dolly Push-In',
  'Dolly Pull-Out',
  'Lateral Tracking Shot',
  'Pan',
  'Tilt',
  'Whip Pan',
  'Handheld Organic Sway',
  'Steadicam Glide',
  'Crane / Jib Sweep',
  'Orbit Arc',
  'Rack Focus',
];

const STATUS_LIST: ProductionStatus[] = [
  'planned',
  'in_progress',
  'generated',
  'review_required',
  'approved',
  'rejected',
  'finalised',
];

const STATUS_BADGE: Record<ProductionStatus, string> = {
  planned: 'bg-slate-800 text-slate-300 border-slate-700',
  in_progress: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
  generated: 'bg-violet-500/15 text-violet-300 border-violet-500/35',
  review_required: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  approved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  rejected: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
  finalised: 'bg-teal-500/20 text-teal-200 border-teal-400/50',
};

export function StoryboardStudioView({
  project,
  onUpdateProject,
  onOpenAiPromptStudio,
  onNotify,
}: StoryboardStudioViewProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'timeline'>('grid');
  const [sceneFilter, setSceneFilter] = useState<string>('all');
  const [selectedShotId, setSelectedShotId] = useState<string>(project.originalShots[0]?.id ?? '');

  const sortedShots = useMemo(
    () =>
      [...project.originalShots]
        .sort((a, b) => a.orderIndex - b.orderIndex)
        .filter((s) => sceneFilter === 'all' || s.sceneId === sceneFilter),
    [project.originalShots, sceneFilter],
  );

  const selectedShot =
    project.originalShots.find((s) => s.id === selectedShotId) ?? sortedShots[0] ?? null;

  const totalDurationS = useMemo(
    () => project.originalShots.reduce((acc, s) => acc + (s.durationS || 0), 0),
    [project.originalShots],
  );

  const commitShots = (nextShots: OriginalShot[]) => {
    const reindexed = nextShots.map((s, idx) => ({
      ...s,
      orderIndex: idx,
      shotNumber: idx + 1,
    }));
    const totalDur = reindexed.reduce((acc, s) => acc + s.durationS, 0);
    onUpdateProject({
      ...project,
      originalShots: reindexed,
      productionPlan: {
        ...project.productionPlan,
        estimatedTotalDurationS: totalDur,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddShot = () => {
    const now = new Date().toISOString();
    const num = project.originalShots.length + 1;
    const defaultSceneId =
      sceneFilter !== 'all' ? sceneFilter : project.story.scenes[0]?.id ?? '';
    const created: OriginalShot = {
      id: `orig_shot_${Date.now()}`,
      origin: 'original_film',
      sceneId: defaultSceneId,
      shotNumber: num,
      orderIndex: project.originalShots.length,
      title: `Original Shot ${String(num).padStart(2, '0')}`,
      description: 'Visual description of what unfolds in this shot.',
      shotSize: 'Medium Shot (MS)',
      cameraAngle: 'Eye-Level',
      cameraMovement: 'Static Lock-Off',
      lensChoice: '35mm',
      lighting: project.styleGuide.lightingLanguage,
      colorMood: project.styleGuide.colorPalette,
      characterIds: project.characters.filter((c) => c.lockedForPrompts).map((c) => c.id),
      characterPositions: '',
      environmentId: project.environments[0]?.id,
      environmentSummary: project.environments[0]?.name ?? '',
      propIds: [],
      propsSummary: '',
      dialogue: '',
      audioRequirements: project.styleGuide.audioIdentity,
      transitionIn: 'Hard cut',
      transitionOut: 'Hard cut',
      durationS: 5,
      visualReferenceAssetIds: [],
      keyframeNote: '',
      imagePrompt: '',
      videoPrompt: '',
      negativePrompt: 'Identity drift, extra fingers, flickering geometry.',
      status: 'planned',
      continuityNotes: '',
      linkedLearningRefIds: [],
      updatedAt: now,
    };
    commitShots([...project.originalShots, created]);
    setSelectedShotId(created.id);
    onNotify(`Added Original Film Shot ${String(num).padStart(2, '0')}.`);
  };

  const handleDuplicateShot = (shot: OriginalShot) => {
    const copy: OriginalShot = {
      ...shot,
      id: `orig_shot_${Date.now()}`,
      title: `${shot.title} (Copy)`,
      status: 'planned',
      updatedAt: new Date().toISOString(),
    };
    const idx = project.originalShots.findIndex((s) => s.id === shot.id);
    const next = [...project.originalShots];
    next.splice(idx + 1, 0, copy);
    commitShots(next);
    setSelectedShotId(copy.id);
    onNotify(`Duplicated "${shot.title}".`);
  };

  const handleDeleteShot = (shotId: string) => {
    const next = project.originalShots.filter((s) => s.id !== shotId);
    commitShots(next);
    if (selectedShotId === shotId) {
      setSelectedShotId(next[0]?.id ?? '');
    }
    onNotify('Removed original storyboard shot.');
  };

  const handleMoveShot = (shotId: string, delta: -1 | 1) => {
    const ordered = [...project.originalShots].sort((a, b) => a.orderIndex - b.orderIndex);
    const idx = ordered.findIndex((s) => s.id === shotId);
    const targetIdx = idx + delta;
    if (idx < 0 || targetIdx < 0 || targetIdx >= ordered.length) return;
    const [moved] = ordered.splice(idx, 1);
    ordered.splice(targetIdx, 0, moved);
    commitShots(ordered);
  };

  const handleUpdateShot = (shotId: string, patch: Partial<OriginalShot>) => {
    commitShots(
      project.originalShots.map((s) =>
        s.id === shotId ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s,
      ),
    );
  };

  const toggleCharacterOnShot = (shot: OriginalShot, charId: string) => {
    const has = shot.characterIds.includes(charId);
    const nextIds = has
      ? shot.characterIds.filter((id) => id !== charId)
      : [...shot.characterIds, charId];
    handleUpdateShot(shot.id, { characterIds: nextIds });
  };

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 studio-scroll">
      <div className="max-w-7xl mx-auto space-y-6 pb-20">
        {/* Header */}
        <div className="border-b border-slate-800/90 pb-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-400">
              Original Film Production · Stage 2: Visual Shot Planning
            </p>
            <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-100 flex items-center gap-2.5">
              <Clapperboard className="h-5 w-5 text-emerald-400" />
              <span>Storyboard &amp; Previsualization Studio</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-3xl">
              Plan every shot of <strong className="text-slate-200">{project.title}</strong> in Grid
              or Chronological Timeline views. Original shots stay cleanly distinguishable from
              imported reference-video analyses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1.5 rounded bg-[#111827] border border-slate-800 font-mono text-xs text-slate-300">
              {project.originalShots.length} original shots · {totalDurationS}s total
            </span>
            <button
              type="button"
              onClick={onOpenAiPromptStudio}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#111827] border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 text-xs font-medium"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>AI Prompt Studio</span>
            </button>
            <button
              type="button"
              onClick={handleAddShot}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Original Shot</span>
            </button>
          </div>
        </div>

        {/* Filter & View Switcher Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter storyboard by scene"
              value={sceneFilter}
              onChange={(e) => setSceneFilter(e.target.value)}
              className="rounded-md bg-[#111827] border border-slate-700 px-3 py-1.5 text-xs text-slate-100"
            >
              <option value="all">All Scenes ({project.story.scenes.length})</option>
              {project.story.scenes.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  Scene {sc.sceneNumber}: {sc.location}
                </option>
              ))}
            </select>
            <span className="px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 font-mono text-[10px] text-emerald-300">
              ORIGIN: ORIGINAL FILM PRODUCTION
            </span>
          </div>

          <div className="inline-flex rounded-md border border-slate-800 bg-[#111827] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium ${
                viewMode === 'grid' ? 'bg-slate-800 text-amber-300' : 'text-slate-400'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Storyboard Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium ${
                viewMode === 'timeline' ? 'bg-slate-800 text-amber-300' : 'text-slate-400'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Chronological Timeline</span>
            </button>
          </div>
        </div>

        {/* Chronological Timeline Strip */}
        {viewMode === 'timeline' && (
          <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3 overflow-x-auto">
            <p className="text-[11px] font-mono uppercase text-amber-400">
              Chronological Previsualization Timeline ({totalDurationS}s)
            </p>
            <div className="flex items-stretch gap-2 min-w-max pb-2">
              {sortedShots.map((shot) => {
                const isSelected = selectedShot?.id === shot.id;
                const widthPx = Math.max(130, Math.min(280, shot.durationS * 28));
                return (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => setSelectedShotId(shot.id)}
                    style={{ width: `${widthPx}px` }}
                    className={`text-left rounded-lg p-3 border transition-all flex flex-col justify-between gap-2 ${
                      isSelected
                        ? 'bg-emerald-500/15 border-emerald-400'
                        : 'bg-[#0B1120] border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] font-mono">
                      <span className="text-amber-300 font-bold">
                        S{String(shot.shotNumber).padStart(2, '0')}
                      </span>
                      <span className="text-slate-400">{shot.durationS}s</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-100 line-clamp-2">{shot.title}</p>
                    <div className="text-[10px] text-slate-400 truncate">
                      {shot.shotSize} · {shot.cameraMovement}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Workspace: Storyboard Cards + Deep Shot Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Cards Column */}
          <div
            className={`${
              viewMode === 'grid'
                ? 'lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3'
                : 'lg:col-span-5 space-y-2.5'
            }`}
          >
            {sortedShots.map((shot, idx) => {
              const isSelected = selectedShot?.id === shot.id;
              const scene = project.story.scenes.find((s) => s.id === shot.sceneId);
              return (
                <article
                  key={shot.id}
                  onClick={() => setSelectedShotId(shot.id)}
                  className={`rounded-xl border p-3.5 cursor-pointer transition-all space-y-2.5 ${
                    isSelected
                      ? 'bg-[#111827] border-emerald-400 ring-1 ring-emerald-400/25'
                      : 'bg-[#0F172A] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Visual Frame Header */}
                  <div className="rounded-lg bg-[#080D19] border border-slate-800/90 p-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Film className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span className="font-mono text-xs font-bold text-amber-300">
                        SHOT {String(shot.shotNumber).padStart(2, '0')}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {shot.durationS}s
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded border text-[10px] font-mono uppercase ${STATUS_BADGE[shot.status]}`}
                    >
                      {shot.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-100">{shot.title}</p>
                    {scene && (
                      <p className="text-[10px] font-mono text-slate-500 mt-0.5">
                        Scene {scene.sceneNumber} · {scene.location}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                      {shot.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1 text-[10px] font-mono text-slate-300">
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
                      {shot.shotSize}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
                      {shot.cameraAngle}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800">
                      {shot.cameraMovement}
                    </span>
                  </div>

                  {/* Quick Card Controls */}
                  <div
                    className="flex items-center justify-between pt-2 border-t border-slate-800/80"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveShot(shot.id, -1)}
                        title="Move earlier"
                        className="p-1 rounded bg-[#0B1120] border border-slate-800 text-slate-400 hover:text-slate-100 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sortedShots.length - 1}
                        onClick={() => handleMoveShot(shot.id, 1)}
                        title="Move later"
                        className="p-1 rounded bg-[#0B1120] border border-slate-800 text-slate-400 hover:text-slate-100 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateShot(shot)}
                        title="Duplicate shot"
                        className="p-1 rounded bg-[#0B1120] border border-slate-800 text-slate-400 hover:text-amber-300"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleUpdateShot(shot.id, { status: 'approved' })}
                        title="Approve shot"
                        className="p-1 rounded bg-[#0B1120] border border-slate-800 text-slate-400 hover:text-emerald-400"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateShot(shot.id, { status: 'rejected' })}
                        title="Reject shot"
                        className="p-1 rounded bg-[#0B1120] border border-slate-800 text-slate-400 hover:text-rose-400"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteShot(shot.id)}
                        title="Delete shot"
                        className="p-1 rounded bg-[#0B1120] border border-slate-800 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right Detailed Storyboard Shot Editor */}
          {selectedShot && (
            <div
              className={`${
                viewMode === 'grid' ? 'lg:col-span-6' : 'lg:col-span-7'
              } rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-4`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <p className="font-mono text-[10px] uppercase text-emerald-400">
                    Editing Original Shot {String(selectedShot.shotNumber).padStart(2, '0')}
                  </p>
                  <input
                    type="text"
                    value={selectedShot.title}
                    onChange={(e) => handleUpdateShot(selectedShot.id, { title: e.target.value })}
                    className="mt-1 bg-transparent text-base font-semibold text-slate-100 focus:outline-none border-b border-transparent focus:border-emerald-400"
                  />
                </div>
                <select
                  aria-label="Shot production status"
                  value={selectedShot.status}
                  onChange={(e) =>
                    handleUpdateShot(selectedShot.id, {
                      status: e.target.value as ProductionStatus,
                    })
                  }
                  className="rounded bg-[#0B1120] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100"
                >
                  {STATUS_LIST.map((st) => (
                    <option key={st} value={st}>
                      Status: {st.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Scene</label>
                  <select
                    value={selectedShot.sceneId}
                    onChange={(e) => handleUpdateShot(selectedShot.id, { sceneId: e.target.value })}
                    className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-100"
                  >
                    <option value="">Unassigned Scene</option>
                    {project.story.scenes.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        Scene {sc.sceneNumber}: {sc.location}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Duration (seconds)</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={selectedShot.durationS}
                    onChange={(e) =>
                      handleUpdateShot(selectedShot.id, {
                        durationS: Math.max(1, Number(e.target.value) || 4),
                      })
                    }
                    className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Lens Choice</label>
                  <input
                    type="text"
                    value={selectedShot.lensChoice}
                    onChange={(e) =>
                      handleUpdateShot(selectedShot.id, { lensChoice: e.target.value })
                    }
                    className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Shot Size</label>
                  <select
                    value={selectedShot.shotSize}
                    onChange={(e) => handleUpdateShot(selectedShot.id, { shotSize: e.target.value })}
                    className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-100"
                  >
                    {SHOT_SIZES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Camera Angle</label>
                  <select
                    value={selectedShot.cameraAngle}
                    onChange={(e) =>
                      handleUpdateShot(selectedShot.id, { cameraAngle: e.target.value })
                    }
                    className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-100"
                  >
                    {CAMERA_ANGLES.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Camera Movement</label>
                  <select
                    value={selectedShot.cameraMovement}
                    onChange={(e) =>
                      handleUpdateShot(selectedShot.id, { cameraMovement: e.target.value })
                    }
                    className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-100"
                  >
                    {CAMERA_MOVEMENTS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Linked Characters & Environment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3 space-y-2">
                  <p className="text-[10px] font-mono uppercase text-amber-400">
                    Characters in Shot
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {project.characters.map((c) => {
                      const active = selectedShot.characterIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleCharacterOnShot(selectedShot, c.id)}
                          className={`px-2 py-1 rounded text-[11px] border ${
                            active
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                              : 'bg-slate-900 border-slate-800 text-slate-400'
                          }`}
                        >
                          {c.name}
                        </button>
                      );
                    })}
                    {project.characters.length === 0 && (
                      <span className="text-slate-500">Create characters in Character Studio.</span>
                    )}
                  </div>
                </div>
                <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3 space-y-2">
                  <p className="text-[10px] font-mono uppercase text-sky-400">Environment Lock</p>
                  <select
                    value={selectedShot.environmentId ?? ''}
                    onChange={(e) => {
                      const env = project.environments.find((x) => x.id === e.target.value);
                      handleUpdateShot(selectedShot.id, {
                        environmentId: e.target.value || undefined,
                        environmentSummary: env?.name ?? selectedShot.environmentSummary,
                      });
                    }}
                    className="w-full rounded bg-[#111827] border border-slate-700 px-2 py-1 text-xs text-slate-200"
                  >
                    <option value="">Select Environment Profile</option>
                    {project.environments.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Visual Description &amp; Character Blocking
                  </label>
                  <textarea
                    rows={2}
                    value={selectedShot.description}
                    onChange={(e) =>
                      handleUpdateShot(selectedShot.id, { description: e.target.value })
                    }
                    className="w-full rounded bg-[#0B1120] border border-slate-800 px-3 py-2 text-slate-100"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Lighting Setup</label>
                    <textarea
                      rows={2}
                      value={selectedShot.lighting}
                      onChange={(e) =>
                        handleUpdateShot(selectedShot.id, { lighting: e.target.value })
                      }
                      className="w-full rounded bg-[#0B1120] border border-slate-800 px-3 py-2 text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      Dialogue &amp; Audio Requirements
                    </label>
                    <textarea
                      rows={2}
                      value={selectedShot.audioRequirements}
                      onChange={(e) =>
                        handleUpdateShot(selectedShot.id, { audioRequirements: e.target.value })
                      }
                      className="w-full rounded bg-[#0B1120] border border-slate-800 px-3 py-2 text-slate-100"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-amber-300 font-medium mb-1">
                    AI Image Keyframe Prompt
                  </label>
                  <textarea
                    rows={2}
                    value={selectedShot.imagePrompt}
                    onChange={(e) =>
                      handleUpdateShot(selectedShot.id, { imagePrompt: e.target.value })
                    }
                    className="w-full rounded bg-[#0B1120] border border-slate-800 px-3 py-2 font-mono text-[11px] text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-emerald-300 font-medium mb-1">
                    AI Video Generation Prompt
                  </label>
                  <textarea
                    rows={3}
                    value={selectedShot.videoPrompt}
                    onChange={(e) =>
                      handleUpdateShot(selectedShot.id, { videoPrompt: e.target.value })
                    }
                    className="w-full rounded bg-[#0B1120] border border-slate-800 px-3 py-2 font-mono text-[11px] text-slate-100"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Keyframe Note</label>
                    <input
                      type="text"
                      value={selectedShot.keyframeNote}
                      onChange={(e) =>
                        handleUpdateShot(selectedShot.id, { keyframeNote: e.target.value })
                      }
                      className="w-full rounded bg-[#0B1120] border border-slate-800 px-3 py-1.5 text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Continuity Note</label>
                    <input
                      type="text"
                      value={selectedShot.continuityNotes}
                      onChange={(e) =>
                        handleUpdateShot(selectedShot.id, { continuityNotes: e.target.value })
                      }
                      className="w-full rounded bg-[#0B1120] border border-slate-800 px-3 py-1.5 text-slate-100"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
