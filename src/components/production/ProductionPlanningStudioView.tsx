import { useMemo, useState } from 'react';
import {
  Calendar,
  ClipboardList,
  Download,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  FilmProject,
  ProductionPlan,
  ProductionStatus,
  ProductionTask,
  ScheduleDay,
} from '../../types/studioEcosystem';
import { triggerJsonDownload } from '../../utils/downloadJson';

interface ProductionPlanningStudioViewProps {
  project: FilmProject;
  onUpdateProject: (next: FilmProject) => void;
  onNotify: (msg: string) => void;
}

const DEPARTMENTS: ProductionTask['department'][] = [
  'Direction',
  'Camera',
  'Lighting',
  'Audio',
  'Art & Props',
  'Wardrobe',
  'VFX',
  'AI Generation',
  'Editing',
];

const STATUS_OPTIONS: ProductionStatus[] = [
  'planned',
  'in_progress',
  'generated',
  'review_required',
  'approved',
  'rejected',
  'finalised',
];

export function ProductionPlanningStudioView({
  project,
  onUpdateProject,
  onNotify,
}: ProductionPlanningStudioViewProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDept, setNewTaskDept] = useState<ProductionTask['department']>('AI Generation');
  const [newDayLabel, setNewDayLabel] = useState('');
  const [newDayLocation, setNewDayLocation] = useState('');

  const plan = project.productionPlan;

  const estimatedDurationS = useMemo(
    () => project.originalShots.reduce((acc, s) => acc + (s.durationS || 0), 0),
    [project.originalShots],
  );

  const statusCounts = useMemo(() => {
    const counts: Record<ProductionStatus, number> = {
      planned: 0,
      in_progress: 0,
      generated: 0,
      review_required: 0,
      approved: 0,
      rejected: 0,
      finalised: 0,
    };
    for (const sh of project.originalShots) {
      counts[sh.status] = (counts[sh.status] ?? 0) + 1;
    }
    return counts;
  }, [project.originalShots]);

  const updatePlan = (patch: Partial<ProductionPlan>) => {
    onUpdateProject({
      ...project,
      productionPlan: {
        ...plan,
        ...patch,
        estimatedTotalDurationS: estimatedDurationS,
        updatedAt: new Date().toISOString(),
      },
      updatedAt: new Date().toISOString(),
    });
  };

  const addTask = () => {
    if (!newTaskTitle.trim()) return;
    const task: ProductionTask = {
      id: `task_${Date.now()}`,
      title: newTaskTitle.trim(),
      department: newTaskDept,
      status: 'planned',
      linkedShotIds: [],
      notes: '',
    };
    updatePlan({ tasks: [task, ...plan.tasks] });
    setNewTaskTitle('');
    onNotify(`Added production task "${task.title}".`);
  };

  const updateTaskStatus = (taskId: string, status: ProductionStatus) => {
    updatePlan({
      tasks: plan.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    });
  };

  const deleteTask = (taskId: string) => {
    updatePlan({ tasks: plan.tasks.filter((t) => t.id !== taskId) });
  };

  const addScheduleDay = () => {
    if (!newDayLabel.trim()) return;
    const day: ScheduleDay = {
      id: `day_${Date.now()}`,
      dayNumber: plan.scheduleDays.length + 1,
      label: newDayLabel.trim(),
      location: newDayLocation.trim() || project.environments[0]?.name || 'Primary Set',
      sceneIds: [],
      callNotes: '',
    };
    updatePlan({ scheduleDays: [...plan.scheduleDays, day] });
    setNewDayLabel('');
    setNewDayLocation('');
    onNotify(`Added Schedule Day ${day.dayNumber}.`);
  };

  const handleExportProductionDoc = () => {
    const md = [
      `# Production Plan — ${project.title}`,
      '',
      `**Status:** ${project.status} | **Format:** ${plan.targetReleaseFormat} | **Aspect Ratio:** ${plan.aspectRatio}`,
      `**Scenes:** ${project.story.scenes.length} | **Shots:** ${project.originalShots.length} | **Est. Runtime:** ${estimatedDurationS}s`,
      '',
      '## Overview',
      plan.overview,
      '',
      '## Department Requirements',
      `- **Locations:** ${project.environments.map((e) => e.name).join(', ') || 'TBD'}`,
      `- **Characters:** ${project.characters.map((c) => c.name).join(', ') || 'TBD'}`,
      `- **Props:** ${project.props.map((p) => p.name).join(', ') || 'TBD'}`,
      `- **Wardrobe:** ${plan.wardrobeRequirements}`,
      `- **Lighting:** ${plan.lightingRequirements}`,
      `- **Camera:** ${plan.cameraRequirements}`,
      `- **Audio:** ${plan.audioRequirements}`,
      `- **VFX:** ${plan.vfxRequirements}`,
      '',
      '## Schedule',
      ...plan.scheduleDays.map((d) => `- **Day ${d.dayNumber}: ${d.label}** (${d.location}) — ${d.callNotes}`),
      '',
      '## Tasks',
      ...plan.tasks.map((t) => `- [${t.status}] (${t.department}) ${t.title}`),
    ].join('\n');
    triggerJsonDownload(
      `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-production-plan.md`,
      md,
    );
    onNotify('Downloaded Production Plan Markdown document.');
  };

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 studio-scroll">
      <div className="max-w-6xl mx-auto space-y-6 pb-20">
        <div className="border-b border-slate-800/90 pb-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-400">
              Original Film Production · Stage 4: Department &amp; Schedule Management
            </p>
            <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-100 flex items-center gap-2.5">
              <ClipboardList className="h-5 w-5 text-emerald-400" />
              <span>Production Planning Studio</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-3xl">
              Manage production schedule, department specs (wardrobe, lighting, camera, audio, VFX),
              shot completion statuses, and exportable production sheets for{' '}
              <strong className="text-slate-200">{project.title}</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportProductionDoc}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Production Plan (.md)</span>
          </button>
        </div>

        {/* Status Pipeline Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {STATUS_OPTIONS.map((st) => (
            <div
              key={st}
              className="rounded-lg bg-[#111827] border border-slate-800 p-3 text-center"
            >
              <p className="font-mono text-lg font-bold text-slate-100 tabular-nums">
                {statusCounts[st]}
              </p>
              <p className="text-[10px] font-mono uppercase text-slate-400 mt-0.5">
                {st.replace('_', ' ')}
              </p>
            </div>
          ))}
        </div>

        {/* Overview & Department Breakdowns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3 text-xs">
            <p className="font-semibold text-amber-300">Project Overview &amp; Technical Specs</p>
            <textarea
              rows={2}
              value={plan.overview}
              onChange={(e) => updatePlan({ overview: e.target.value })}
              className="w-full rounded bg-[#0B1120] border border-slate-800 px-3 py-2 text-slate-100"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] text-slate-400">Release Format</label>
                <input
                  type="text"
                  value={plan.targetReleaseFormat}
                  onChange={(e) => updatePlan({ targetReleaseFormat: e.target.value })}
                  className="mt-1 w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-100"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400">Aspect Ratio</label>
                <input
                  type="text"
                  value={plan.aspectRatio}
                  onChange={(e) => updatePlan({ aspectRatio: e.target.value })}
                  className="mt-1 w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-100"
                />
              </div>
            </div>
            <div className="rounded bg-[#0B1120] border border-slate-800 p-3 space-y-1 text-[11px] text-slate-300">
              <p>
                <strong>Estimated Duration:</strong> {estimatedDurationS}s across{' '}
                {project.originalShots.length} shots &amp; {project.story.scenes.length} scenes
              </p>
              <p>
                <strong>Locations:</strong>{' '}
                {project.environments.map((e) => e.name).join(', ') || 'None added'}
              </p>
              <p>
                <strong>Cast:</strong>{' '}
                {project.characters.map((c) => c.name).join(', ') || 'None added'}
              </p>
              <p>
                <strong>Props:</strong>{' '}
                {project.props.map((p) => p.name).join(', ') || 'None added'}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2.5 text-xs">
            <p className="font-semibold text-emerald-300">Department Requirements</p>
            {(
              [
                ['Wardrobe', 'wardrobeRequirements'],
                ['Lighting', 'lightingRequirements'],
                ['Camera', 'cameraRequirements'],
                ['Audio', 'audioRequirements'],
                ['VFX & Assets', 'vfxRequirements'],
              ] as Array<[string, keyof ProductionPlan]>
            ).map(([label, key]) => (
              <div key={key}>
                <label className="block text-[11px] text-slate-400 mb-1">{label}</label>
                <input
                  type="text"
                  value={String(plan[key] ?? '')}
                  onChange={(e) => updatePlan({ [key]: e.target.value })}
                  className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-100"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Schedule & Tasks */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Shoot / Generation Schedule */}
          <section className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3">
            <p className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <span>Production Schedule ({plan.scheduleDays.length} blocks)</span>
            </p>
            <div className="space-y-2">
              {plan.scheduleDays.map((day) => (
                <div
                  key={day.id}
                  className="rounded-lg bg-[#0B1120] border border-slate-800 p-3 flex items-start justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-100">
                      Day {day.dayNumber}: {day.label}
                    </p>
                    <p className="text-[11px] text-amber-300">{day.location}</p>
                    {day.callNotes && <p className="text-[11px] text-slate-400 mt-1">{day.callNotes}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updatePlan({
                        scheduleDays: plan.scheduleDays.filter((d) => d.id !== day.id),
                      })
                    }
                    className="text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <input
                type="text"
                value={newDayLabel}
                onChange={(e) => setNewDayLabel(e.target.value)}
                placeholder="Block title..."
                className="flex-1 min-w-[140px] rounded bg-[#0B1120] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100"
              />
              <input
                type="text"
                value={newDayLocation}
                onChange={(e) => setNewDayLocation(e.target.value)}
                placeholder="Location..."
                className="flex-1 min-w-[120px] rounded bg-[#0B1120] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100"
              />
              <button
                type="button"
                onClick={addScheduleDay}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-sky-500 text-slate-950 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
          </section>

          {/* Task Tracker */}
          <section className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3">
            <p className="text-xs font-semibold text-amber-300">
              Production Tasks ({plan.tasks.length})
            </p>
            <div className="space-y-2 max-h-72 overflow-y-auto studio-scroll">
              {plan.tasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg bg-[#0B1120] border border-slate-800 p-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="text-slate-100 font-medium truncate">{task.title}</p>
                    <p className="text-[10px] font-mono text-slate-500">{task.department}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        updateTaskStatus(task.id, e.target.value as ProductionStatus)
                      }
                      className="rounded bg-[#111827] border border-slate-700 px-2 py-1 text-[11px] text-slate-200"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st.replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <select
                value={newTaskDept}
                onChange={(e) => setNewTaskDept(e.target.value as ProductionTask['department'])}
                className="rounded bg-[#0B1120] border border-slate-700 px-2 py-1.5 text-xs text-slate-200"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTask();
                  }
                }}
                placeholder="New production task..."
                className="flex-1 min-w-[150px] rounded bg-[#0B1120] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100"
              />
              <button
                type="button"
                onClick={addTask}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-emerald-500 text-slate-950 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
