import { useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Film,
  Info,
  Package,
} from 'lucide-react';
import type { FilmProject, StudioAsset } from '../../types/studioEcosystem';
import { triggerJsonDownload } from '../../utils/downloadJson';
import { DEFAULT_AI_MODEL_REGISTRY, buildContextFromOriginalShot, generatePromptForModel } from '../../data/aiModelRegistry';

interface FilmAssemblyExportStudioViewProps {
  project: FilmProject;
  assets: StudioAsset[];
  onNotify: (msg: string) => void;
}

export function FilmAssemblyExportStudioView({
  project,
  assets,
  onNotify,
}: FilmAssemblyExportStudioViewProps) {
  const orderedShots = useMemo(
    () => [...project.originalShots].sort((a, b) => a.orderIndex - b.orderIndex),
    [project.originalShots],
  );

  const totalDurationS = useMemo(
    () => orderedShots.reduce((acc, s) => acc + (s.durationS || 0), 0),
    [orderedShots],
  );

  const approvedCount = useMemo(
    () => orderedShots.filter((s) => s.status === 'approved' || s.status === 'finalised').length,
    [orderedShots],
  );

  const completionPct =
    orderedShots.length > 0 ? Math.round((approvedCount / orderedShots.length) * 100) : 0;

  // Real automated assembly diagnostics
  const warnings = useMemo(() => {
    const continuityWarnings: string[] = [];
    const missingAssetWarnings: string[] = [];
    const missingShotWarnings: string[] = [];

    for (const sc of project.story.scenes) {
      const hasShot = orderedShots.some((s) => s.sceneId === sc.id);
      if (!hasShot) {
        missingShotWarnings.push(
          `Scene ${sc.sceneNumber} (${sc.slugline}) has zero storyboard shots planned yet.`,
        );
      }
    }

    for (const sh of orderedShots) {
      if (!sh.keyframeImageUrl && sh.visualReferenceAssetIds.length === 0) {
        missingAssetWarnings.push(
          `Shot ${String(sh.shotNumber).padStart(2, '0')} (${sh.title}) has no keyframe image or linked visual asset yet.`,
        );
      }
      if (!sh.environmentId) {
        continuityWarnings.push(
          `Shot ${String(sh.shotNumber).padStart(2, '0')} is not linked to a locked Environment Profile.`,
        );
      }
    }

    for (const rep of project.continuityReports) {
      if (rep.approvalStatus === 'open') {
        continuityWarnings.push(`[${rep.category}] ${rep.title}`);
      }
    }

    const projectAssets = assets.filter((a) => a.projectId === project.id);
    if (projectAssets.length === 0) {
      missingAssetWarnings.push(
        `No uploaded assets are linked to "${project.title}" in the Visual Reference & Asset Library yet.`,
      );
    }

    return { continuityWarnings, missingAssetWarnings, missingShotWarnings };
  }, [project, orderedShots, assets]);

  const slug = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'film-project';

  const exportFile = (suffix: string, data: unknown, label: string) => {
    triggerJsonDownload(`${slug}-${suffix}.json`, JSON.stringify(data, null, 2));
    onNotify(`Exported ${label}.`);
  };

  const exportsList = [
    {
      label: 'Shot List',
      desc: `${orderedShots.length} chronological shots with framing, camera, duration, and status.`,
      run: () =>
        exportFile(
          'shot-list',
          {
            project: project.title,
            total_duration_s: totalDurationS,
            shots: orderedShots.map((s) => ({
              shot_number: s.shotNumber,
              scene_id: s.sceneId,
              title: s.title,
              shot_size: s.shotSize,
              camera_angle: s.cameraAngle,
              camera_movement: s.cameraMovement,
              lens: s.lensChoice,
              duration_s: s.durationS,
              transition_in: s.transitionIn,
              transition_out: s.transitionOut,
              status: s.status,
            })),
          },
          'Shot List JSON',
        ),
    },
    {
      label: 'Storyboard Package',
      desc: 'Full storyboard cards with descriptions, visual references, and keyframe notes.',
      run: () =>
        exportFile(
          'storyboard',
          { project: project.title, scenes: project.story.scenes, storyboard: orderedShots },
          'Storyboard JSON',
        ),
    },
    {
      label: 'Production Plan',
      desc: 'Schedule blocks, department specs, and task completion statuses.',
      run: () =>
        exportFile(
          'production-plan',
          { project: project.title, production_plan: project.productionPlan },
          'Production Plan JSON',
        ),
    },
    {
      label: 'Character Bible',
      desc: `${project.characters.length} character profile(s) with wardrobe & voice locks.`,
      run: () =>
        exportFile(
          'character-bible',
          { project: project.title, characters: project.characters },
          'Character Bible JSON',
        ),
    },
    {
      label: 'Environment Bible',
      desc: `${project.environments.length} environment & ${project.props.length} prop profile(s).`,
      run: () =>
        exportFile(
          'environment-bible',
          { project: project.title, environments: project.environments, props: project.props },
          'Environment Bible JSON',
        ),
    },
    {
      label: 'AI Prompts Pack',
      desc: 'Formatted Veo & Flow prompts generated for every original shot.',
      run: () => {
        const veo = DEFAULT_AI_MODEL_REGISTRY[0];
        const flow = DEFAULT_AI_MODEL_REGISTRY[1];
        exportFile(
          'ai-prompts',
          {
            project: project.title,
            prompts: orderedShots.map((s) => {
              const ctx = buildContextFromOriginalShot(project, s);
              return {
                shot_number: s.shotNumber,
                title: s.title,
                image_prompt: s.imagePrompt,
                veo_prompt: generatePromptForModel(veo, ctx).formattedPrompt,
                flow_prompt: generatePromptForModel(flow, ctx).formattedPrompt,
              };
            }),
          },
          'AI Prompts Pack JSON',
        );
      },
    },
    {
      label: 'Audio Design Plan',
      desc: 'Global audio identity, dialogue cues, and per-shot sound requirements.',
      run: () =>
        exportFile(
          'audio-plan',
          {
            project: project.title,
            audio_identity: project.styleGuide.audioIdentity,
            department_audio: project.productionPlan.audioRequirements,
            shots: orderedShots.map((s) => ({
              shot_number: s.shotNumber,
              dialogue: s.dialogue,
              audio_requirements: s.audioRequirements,
            })),
          },
          'Audio Design Plan JSON',
        ),
    },
    {
      label: 'Lighting Plan',
      desc: 'Master lighting language and per-shot lighting rigs.',
      run: () =>
        exportFile(
          'lighting-plan',
          {
            project: project.title,
            lighting_language: project.styleGuide.lightingLanguage,
            shots: orderedShots.map((s) => ({
              shot_number: s.shotNumber,
              lighting: s.lighting,
              environment: s.environmentSummary,
            })),
          },
          'Lighting Plan JSON',
        ),
    },
    {
      label: 'Color Grading Plan',
      desc: 'Master color palette and shot-level color mood specifications.',
      run: () =>
        exportFile(
          'color-grading-plan',
          {
            project: project.title,
            color_palette: project.styleGuide.colorPalette,
            shots: orderedShots.map((s) => ({
              shot_number: s.shotNumber,
              color_mood: s.colorMood,
            })),
          },
          'Color Grading Plan JSON',
        ),
    },
    {
      label: 'Complete JSON Project Package',
      desc: 'Full versioned FilmProject archive including story, storyboard, bible, and plan.',
      run: () => exportFile('complete-project', project, 'Complete Film Project JSON'),
    },
  ];

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 studio-scroll">
      <div className="max-w-7xl mx-auto space-y-6 pb-20">
        {/* Header */}
        <div className="border-b border-slate-800/90 pb-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-400">
              Original Film Production · Stage 6: Assembly &amp; Deliverables
            </p>
            <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-100 flex items-center gap-2.5">
              <Package className="h-5 w-5 text-emerald-400" />
              <span>Film Assembly &amp; Export Studio</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-3xl">
              Review the chronological shot assembly, continuity diagnostics, missing assets, and
              export all 10 production deliverables for{' '}
              <strong className="text-slate-200">{project.title}</strong>.
            </p>
          </div>
          <div className="rounded-lg bg-[#111827] border border-emerald-500/35 px-4 py-2 text-right">
            <p className="font-mono text-lg font-bold text-emerald-300 tabular-nums">
              {completionPct}% Ready
            </p>
            <p className="text-[11px] text-slate-400">
              {approvedCount}/{orderedShots.length} shots approved · {totalDurationS}s runtime
            </p>
          </div>
        </div>

        {/* Honest Assembly Plan vs Video Rendering Distinction */}
        <div className="rounded-lg bg-[#0F172A] border border-sky-500/30 px-4 py-3 flex items-start gap-2.5 text-xs text-slate-300">
          <Info className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-sky-300">Production Assembly Plan vs. Rendered Film:</strong>{' '}
            This workspace assembles and validates your structured{' '}
            <strong>Production Assembly Plan</strong> and exports all 10 production documents.
            Actual MP4 video rendering/encoding is intentionally not simulated here because no
            server-side FFmpeg or cloud rendering pipeline is attached.
          </div>
        </div>

        {/* Production Completion & Diagnostics Report */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2">
            <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Continuity Warnings ({warnings.continuityWarnings.length})</span>
            </p>
            {warnings.continuityWarnings.length === 0 ? (
              <p className="text-xs text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> Zero open continuity warnings.
              </p>
            ) : (
              <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                {warnings.continuityWarnings.slice(0, 6).map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2">
            <p className="text-xs font-semibold text-rose-300 flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Missing Asset Warnings ({warnings.missingAssetWarnings.length})</span>
            </p>
            {warnings.missingAssetWarnings.length === 0 ? (
              <p className="text-xs text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> All shots have linked visual assets.
              </p>
            ) : (
              <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                {warnings.missingAssetWarnings.slice(0, 6).map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2">
            <p className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5" />
              <span>Missing Shot Warnings ({warnings.missingShotWarnings.length})</span>
            </p>
            {warnings.missingShotWarnings.length === 0 ? (
              <p className="text-xs text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> Every screenplay scene has shots planned.
              </p>
            ) : (
              <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                {warnings.missingShotWarnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Chronological Assembly Sequence Grouped by Scene */}
        <section className="rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">
              Chronological Assembly Sequence ({orderedShots.length} Shots · {totalDurationS}s)
            </h2>
            <span className="font-mono text-xs text-slate-400">
              {project.story.scenes.length} Scenes
            </span>
          </div>

          <div className="space-y-2.5">
            {orderedShots.map((sh) => {
              const sc = project.story.scenes.find((x) => x.id === sh.sceneId);
              return (
                <div
                  key={sh.id}
                  className="rounded-lg bg-[#0B1120] border border-slate-800 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-amber-300">
                        SHOT {String(sh.shotNumber).padStart(2, '0')}
                      </span>
                      {sc && (
                        <span className="font-mono text-[10px] text-emerald-400">
                          SC {sc.sceneNumber} · {sc.location}
                        </span>
                      )}
                      <span className="font-semibold text-slate-100">{sh.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      {sh.shotSize} · {sh.cameraMovement} · Transition: {sh.transitionIn} →{' '}
                      {sh.transitionOut}
                    </p>
                    <p className="text-[11px] text-sky-300/90">
                      Audio: {sh.audioRequirements || 'Standard scene bed'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs text-slate-300">{sh.durationS}s</span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 font-mono text-[10px] uppercase text-slate-200">
                      {sh.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 10 Production Document Exports */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-100">
            Production Export Deliverables (10 Structured Formats)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {exportsList.map((exp) => (
              <div
                key={exp.label}
                className="rounded-xl bg-[#111827] border border-slate-800 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <h3 className="text-xs font-semibold text-slate-100">{exp.label}</h3>
                  <p className="text-[11px] text-slate-400 mt-1">{exp.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={exp.run}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-amber-500/15 border border-amber-500/40 hover:bg-amber-500 hover:text-slate-950 text-amber-300 text-xs font-semibold transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export {exp.label}</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
