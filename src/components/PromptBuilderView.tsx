import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  Copy,
  Film,
  Headphones,
  Lightbulb,
  Move,
  Palette,
  RotateCcw,
  Sparkles,
  Square,
  Star,
  Volume2,
  Wand2,
} from 'lucide-react';
import type {
  FavoriteSnippet,
  GeneratorTarget,
  ShotItem,
  ShotPackage,
} from '../types/shotPackage';
import type { AudioLibraryTab } from '../types/audioLibrary';
import type { FilmProject } from '../types/studioEcosystem';
import {
  assembleVisualPrompt,
  GENERATOR_OPTIONS,
} from '../utils/shotLogic';
import {
  AUDIO_SUBCATEGORIES,
  getVisualsByCategory,
  type AudioSubcategory,
  type CinemaVisualEntry,
} from '../data/cinemaVisuals';
import {
  getActiveAudioPreset,
  playAudioSample,
  stopAllStudioAudio,
  subscribeActiveAudioPreset,
} from '../utils/audioSynth';
import { VisualCropImage } from './VisualTile';
import { MotionVisualBadge } from './MotionVisualBadge';

interface PromptBuilderViewProps {
  activePackage: ShotPackage;
  activeFilmProject?: FilmProject;
  activeShot: ShotItem | undefined;
  copiedKey: string | null;
  onCopyText: (key: string, text: string, label: string) => void;
  onApplyToActiveShot: (patch: Partial<ShotItem>) => void;
  onSaveFavorite: (snippet: Omit<FavoriteSnippet, 'id' | 'created_at'>) => void;
  onOpenAudioLibrary?: (tab?: AudioLibraryTab) => void;
}

const ASPECT_RATIOS = ['16:9', '9:16', '2.39:1', '1:1', '4:3'];

export function PromptBuilderView({
  activePackage,
  activeFilmProject,
  activeShot,
  copiedKey,
  onCopyText,
  onApplyToActiveShot,
  onSaveFavorite,
  onOpenAudioLibrary,
}: PromptBuilderViewProps) {
  const shotSizes = useMemo(() => getVisualsByCategory('shot_size').slice(0, 8), []);
  const cameraAngles = useMemo(() => getVisualsByCategory('camera_angle'), []);
  const cameraMotions = useMemo(() => getVisualsByCategory('camera_motion'), []);
  const lightings = useMemo(() => getVisualsByCategory('lighting'), []);
  const filmStyles = useMemo(() => getVisualsByCategory('cinema_style'), []);
  const audioMoods = useMemo(() => getVisualsByCategory('audio_sound'), []);

  const [promptMode, setPromptMode] = useState<'recreation' | 'original'>('original');
  const [selectedCharId, setSelectedCharId] = useState<string>('');
  const [selectedEnvId, setSelectedEnvId] = useState<string>('');
  const [subject, setSubject] = useState(
    'Lanky young cook wearing taped gold-rimmed glasses and a white apron',
  );
  const [location, setLocation] = useState(
    'dimly lit damp basement locker room with wet tiles and flickering tubes',
  );
  const [action, setAction] = useState(
    'slowly pulls open metal locker #13 as warm golden light spills across his amazed face',
  );
  const [durationS, setDurationS] = useState<number>(5);
  const [aspectRatio, setAspectRatio] = useState<string>(activePackage.aspect_ratio || '16:9');
  const [target, setTarget] = useState<GeneratorTarget>('flow_omni');

  const [selectedSizeId, setSelectedSizeId] = useState(shotSizes[2]?.id ?? 'size-mcu');
  const [selectedAngleId, setSelectedAngleId] = useState(cameraAngles[1]?.id ?? 'angle-low');
  const [selectedMotionId, setSelectedMotionId] = useState(cameraMotions[1]?.id ?? 'move-push');
  const [selectedLightId, setSelectedLightId] = useState(lightings[0]?.id ?? 'light-fluorescent');
  const [selectedStyleId, setSelectedStyleId] = useState(filmStyles[0]?.id ?? 'style-pixar3d');
  const [selectedAudioId, setSelectedAudioId] = useState(audioMoods[2]?.id ?? 'audio-wish-chime');
  const [audioSubFilter, setAudioSubFilter] = useState<'all' | AudioSubcategory>('all');
  const [activeAudioPreset, setActiveAudioPreset] = useState<string | null>(getActiveAudioPreset);

  useEffect(() => {
    return subscribeActiveAudioPreset((preset) => setActiveAudioPreset(preset));
  }, []);

  const visibleAudioMoods = useMemo(() => {
    if (audioSubFilter === 'all') return audioMoods;
    return audioMoods.filter((a) => a.audioSubcategory === audioSubFilter);
  }, [audioMoods, audioSubFilter]);

  const selectedSize = shotSizes.find((v) => v.id === selectedSizeId) ?? shotSizes[0];
  const selectedAngle = cameraAngles.find((v) => v.id === selectedAngleId) ?? cameraAngles[0];
  const selectedMotion = cameraMotions.find((v) => v.id === selectedMotionId) ?? cameraMotions[0];
  const selectedLight = lightings.find((v) => v.id === selectedLightId) ?? lightings[0];
  const selectedStyle = filmStyles.find((v) => v.id === selectedStyleId) ?? filmStyles[0];
  const selectedAudio = audioMoods.find((v) => v.id === selectedAudioId) ?? audioMoods[0];

  const assembledPrompt = useMemo(() => {
    const modeHeader =
      promptMode === 'original'
        ? `[ORIGINAL CREATIVE PROMPT${activeFilmProject ? ` · ${activeFilmProject.title}` : ''}]`
        : `[REFERENCE RECREATION PROMPT · ${activePackage.title}]`;
    const body = assembleVisualPrompt(
      {
        subject,
        location,
        action,
        shotSizeKeyword: selectedSize?.promptKeyword ?? 'Medium close-up',
        angleKeyword: selectedAngle?.promptKeyword ?? 'Eye-level angle',
        motionKeyword: selectedMotion?.promptKeyword ?? 'Slow dolly push-in',
        lightingKeyword: selectedLight?.promptKeyword ?? 'Warm practical key lighting',
        styleKeyword: selectedStyle?.promptKeyword ?? 'Stylized 3D cinema animation',
        audioKeyword: selectedAudio?.promptKeyword ?? 'Ambient room tone and crisp foley',
        durationS,
        aspectRatio,
      },
      target,
    );
    return `${modeHeader}\n${body}`;
  }, [
    promptMode,
    activeFilmProject,
    activePackage.title,
    subject,
    location,
    action,
    selectedSize,
    selectedAngle,
    selectedMotion,
    selectedLight,
    selectedStyle,
    selectedAudio,
    durationS,
    aspectRatio,
    target,
  ]);

  const activeEngineMeta =
    GENERATOR_OPTIONS.find((g) => g.id === target) ?? GENERATOR_OPTIONS[0];

  const handleLoadFromActiveShot = () => {
    if (!activeShot) return;
    setPromptMode('recreation');
    setSubject(activeShot.observation || subject);
    setAction(activeShot.subject_action_and_physics || action);
    setDurationS(Math.max(1, Math.min(20, Math.round(activeShot.duration_s || 5))));
  };

  const handleApplyProjectCharacter = (charId: string) => {
    setSelectedCharId(charId);
    const ch = activeFilmProject?.characters.find((c) => c.id === charId);
    if (!ch) return;
    setPromptMode('original');
    setSubject(
      [ch.name, ch.appearance, ch.hair ? `Hair: ${ch.hair}` : '', ch.clothing ? `Wearing: ${ch.clothing}` : '']
        .filter(Boolean)
        .join(', '),
    );
  };

  const handleApplyProjectEnvironment = (envId: string) => {
    setSelectedEnvId(envId);
    const env = activeFilmProject?.environments.find((e) => e.id === envId);
    if (!env) return;
    setPromptMode('original');
    setLocation([env.name, env.architecture, env.timeOfDay].filter(Boolean).join(', '));
  };

  const handleApplyToShot = () => {
    if (!activeShot) return;
    onApplyToActiveShot({
      ai_video_prompt: assembledPrompt,
      framing_and_lens: `${selectedSize?.name ?? 'Medium Close-Up'}, ${selectedAngle?.name ?? 'Eye-Level'} (${selectedSize?.promptKeyword ?? ''})`,
      camera_motion: selectedMotion?.promptKeyword ?? activeShot.camera_motion,
      subject_action_and_physics: action.trim() || activeShot.subject_action_and_physics,
    });
  };

  const renderVisualPicker = (
    items: CinemaVisualEntry[],
    selectedId: string,
    onSelect: (id: string) => void,
    options?: { isMotion?: boolean; isAudio?: boolean },
  ) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      {items.map((item) => {
        const isSelected = item.id === selectedId;
        const isPlaying = Boolean(item.audioPreset && activeAudioPreset === item.audioPreset);
        return (
          <div
            key={item.id}
            role="button"
            tabIndex={0}
            onClick={() => onSelect(item.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(item.id);
              }
            }}
            className={`group rounded-xl overflow-hidden border text-left transition-all cursor-pointer flex flex-col ${
              isSelected
                ? 'bg-[#111827] border-amber-400 ring-2 ring-amber-400/30 shadow-lg shadow-amber-500/10'
                : 'bg-[#0F172A] border-slate-800 hover:border-slate-600'
            }`}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950 border-b border-slate-800/80">
              <VisualCropImage
                src={item.imageSrc}
                quadrant={item.quadrant}
                alt={item.name}
                className="w-full h-full"
              />
              <div className="absolute top-2 left-2 flex items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold tracking-wider uppercase backdrop-blur-sm ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-950/85 border border-slate-700 text-amber-300'
                  }`}
                >
                  {item.code}
                </span>
              </div>
              {isSelected && (
                <span className="absolute top-2 right-2 h-5 w-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow">
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
              )}
              {options?.isAudio && item.audioPreset && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isPlaying) {
                      stopAllStudioAudio();
                    } else {
                      playAudioSample(item.audioPreset!);
                    }
                  }}
                  className={`absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-semibold backdrop-blur-sm border transition-colors ${
                    isPlaying
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                      : 'bg-slate-950/85 text-amber-300 border-slate-700 hover:border-amber-400'
                  }`}
                >
                  {isPlaying ? (
                    <Square className="h-3 w-3 fill-current" />
                  ) : (
                    <Volume2 className="h-3 w-3" />
                  )}
                  <span>{isPlaying ? 'Stop' : 'Hear'}</span>
                </button>
              )}
            </div>

            {options?.isMotion && (
              <div className="px-2.5 pt-2">
                <MotionVisualBadge
                  mode="camera_motion"
                  text={item.promptKeyword}
                  compact
                />
              </div>
            )}

            <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
              <div>
                <p className="text-xs font-semibold text-slate-100 leading-snug">{item.name}</p>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed line-clamp-2">
                  {item.beginnerExplain}
                </p>
              </div>
              <p className="text-[10px] font-mono text-amber-300/85 truncate pt-1 border-t border-slate-800/80">
                {item.promptKeyword}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden studio-scroll px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-7xl mx-auto min-w-0 space-y-8 pb-24">
        {/* Header Hero */}
        <section className="studio-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-amber-400">
              <Wand2 className="h-3.5 w-3.5" />
              <span>Beginner Visual Prompt Builder Wizard</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
              Build a Pro AI Video Prompt by Clicking Pictures
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              No need to memorize film jargon. Pick a visual card for your shot size, camera angle,
              animated motion, lighting, film style, and audio mood—then export a ready-to-run prompt
              for Google Flow Omni, Seedance 2.5, Muse 2, Happywon, Maggi, Veo, Kling, or Runway.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg border border-slate-800 bg-[#0B1120] p-0.5">
              <button
                type="button"
                onClick={() => setPromptMode('original')}
                className={`px-2.5 py-1.5 rounded text-xs font-medium ${
                  promptMode === 'original'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Original Creative
              </button>
              <button
                type="button"
                onClick={() => setPromptMode('recreation')}
                className={`px-2.5 py-1.5 rounded text-xs font-medium ${
                  promptMode === 'recreation'
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Reference Recreation
              </button>
            </div>
            {activeShot && (
              <button
                type="button"
                onClick={handleLoadFromActiveShot}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B1120] border border-slate-700 hover:border-amber-500/60 text-xs font-medium text-slate-200 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5 text-amber-400" />
                <span>Seed from Shot {String(activeShot.shot_number).padStart(2, '0')}</span>
              </button>
            )}
          </div>
        </section>

        {/* Connected Project Character & Environment Lock Pickers */}
        {activeFilmProject && (
          <section className="rounded-xl bg-[#111827] border border-emerald-500/25 p-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-medium text-emerald-300 mb-1">
                Inject Locked Character ({activeFilmProject.title})
              </label>
              <select
                value={selectedCharId}
                onChange={(e) => handleApplyProjectCharacter(e.target.value)}
                className="w-full rounded bg-[#0B1120] border border-slate-700 px-3 py-1.5 text-slate-100"
              >
                <option value="">Choose character profile...</option>
                {activeFilmProject.characters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.role})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-sky-300 mb-1">
                Inject Locked Environment ({activeFilmProject.title})
              </label>
              <select
                value={selectedEnvId}
                onChange={(e) => handleApplyProjectEnvironment(e.target.value)}
                className="w-full rounded bg-[#0B1120] border border-slate-700 px-3 py-1.5 text-slate-100"
              >
                <option value="">Choose environment profile...</option>
                {activeFilmProject.environments.map((env) => (
                  <option key={env.id} value={env.id}>
                    {env.name} ({env.timeOfDay})
                  </option>
                ))}
              </select>
            </div>
          </section>
        )}

        {/* Live Assembled Prompt Sticky Workbench */}
        <section className="rounded-2xl bg-gradient-to-br from-[#111827] via-[#0F172A] to-[#0B1120] border border-amber-500/35 p-5 shadow-xl shadow-slate-950/50 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-amber-300 flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                <span>Live Assembled Director Prompt ({activeEngineMeta.label})</span>
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">{activeEngineMeta.tip}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onCopyText('wizard-prompt', assembledPrompt, `${activeEngineMeta.label} prompt`)
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors"
              >
                {copiedKey === 'wizard-prompt' ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedKey === 'wizard-prompt' ? 'Copied!' : 'Copy Prompt'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onSaveFavorite({
                    category: 'prompt',
                    title: `${activeEngineMeta.shortLabel}: ${selectedSize?.code ?? 'Shot'} · ${selectedMotion?.name ?? 'Motion'}`,
                    content: assembledPrompt,
                    source_video_title: activePackage.title,
                    shot_number: activeShot?.shot_number ?? 1,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition-colors"
              >
                <Star className="h-3.5 w-3.5 text-amber-400" />
                <span>Star</span>
              </button>

              {activeShot && (
                <button
                  type="button"
                  onClick={handleApplyToShot}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/45 text-emerald-300 text-xs font-semibold transition-colors"
                >
                  <span>Apply to Shot {String(activeShot.shot_number).padStart(2, '0')}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Target AI Engine Selector */}
          <div className="flex flex-wrap gap-1.5">
            {GENERATOR_OPTIONS.map((gen) => {
              const active = gen.id === target;
              return (
                <button
                  key={gen.id}
                  type="button"
                  onClick={() => setTarget(gen.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
                    active
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <span>{gen.shortLabel}</span>
                  <span className="ml-1.5 font-mono text-[9px] text-amber-400/80">
                    {gen.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Prompt Preview Box */}
          <pre className="w-full rounded-xl bg-[#070B14] border border-slate-800 p-4 text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed">
            {assembledPrompt}
          </pre>

          {/* Active Recipe Visual Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-[11px]">
            {[
              { label: 'Shot Size', value: selectedSize?.name ?? '-' },
              { label: 'Angle', value: selectedAngle?.name ?? '-' },
              { label: 'Motion', value: selectedMotion?.name ?? '-' },
              { label: 'Lighting', value: selectedLight?.name ?? '-' },
              { label: 'Film Style', value: selectedStyle?.name ?? '-' },
              { label: 'Audio Mood', value: selectedAudio?.name ?? '-' },
            ].map((pill) => (
              <div
                key={pill.label}
                className="rounded-lg bg-[#0B1120] border border-slate-800 px-2.5 py-1.5"
              >
                <p className="text-[9px] font-mono uppercase tracking-wider text-slate-500">
                  {pill.label}
                </p>
                <p className="text-slate-200 font-medium truncate mt-0.5">{pill.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Step 1: Story Beat Details */}
        <section className="studio-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 font-mono text-[10px] text-amber-300 font-bold">
              STEP 1
            </span>
            <h2 className="text-sm font-semibold text-slate-100">
              Describe Who, Where &amp; What Happens
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Character / Subject
              </span>
              <textarea
                rows={3}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Who or what is in frame?"
                className="studio-input w-full text-xs leading-relaxed"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Location / Set
              </span>
              <textarea
                rows={3}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Where does this scene happen?"
                className="studio-input w-full text-xs leading-relaxed"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Subject Action &amp; Physics
              </span>
              <textarea
                rows={3}
                value={action}
                onChange={(e) => setAction(e.target.value)}
                placeholder="What physical motion occurs?"
                className="studio-input w-full text-xs leading-relaxed"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <span className="text-[11px] font-mono uppercase text-slate-400">Duration:</span>
              <input
                type="range"
                min={2}
                max={15}
                value={durationS}
                onChange={(e) => setDurationS(Number(e.target.value))}
                className="accent-amber-400 w-28"
              />
              <span className="font-mono text-amber-300 w-8">{durationS}s</span>
            </label>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-mono uppercase text-slate-400 mr-1">
                Aspect Ratio:
              </span>
              {ASPECT_RATIOS.map((ar) => (
                <button
                  key={ar}
                  type="button"
                  onClick={() => setAspectRatio(ar)}
                  className={`px-2 py-1 rounded text-[11px] font-mono border transition-colors ${
                    aspectRatio === ar
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {ar}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Step 2: Visual Shot Size Picker */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 font-mono text-[10px] text-amber-300 font-bold">
              STEP 2
            </span>
            <Film className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">Pick Shot Size (Framing)</h2>
          </div>
          {renderVisualPicker(shotSizes, selectedSizeId, setSelectedSizeId)}
        </section>

        {/* Step 3: Camera Angle Picker */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 font-mono text-[10px] text-amber-300 font-bold">
              STEP 3
            </span>
            <Camera className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">Pick Camera Angle</h2>
          </div>
          {renderVisualPicker(cameraAngles, selectedAngleId, setSelectedAngleId)}
        </section>

        {/* Step 4: Animated Camera Movement Picker */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 font-mono text-[10px] text-amber-300 font-bold">
              STEP 4
            </span>
            <Move className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Pick Camera Motion (with Live Motion Loop)
            </h2>
          </div>
          {renderVisualPicker(cameraMotions, selectedMotionId, setSelectedMotionId, {
            isMotion: true,
          })}
        </section>

        {/* Step 5: Lighting Setup Picker */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 font-mono text-[10px] text-amber-300 font-bold">
              STEP 5
            </span>
            <Lightbulb className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">Pick Lighting Mood</h2>
          </div>
          {renderVisualPicker(lightings, selectedLightId, setSelectedLightId)}
        </section>

        {/* Step 6: Film Style Picker */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 font-mono text-[10px] text-amber-300 font-bold">
              STEP 6
            </span>
            <Palette className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">Pick Visual Film Style</h2>
          </div>
          {renderVisualPicker(filmStyles, selectedStyleId, setSelectedStyleId)}
        </section>

        {/* Step 7: Audio & Sound Mood Picker (24 Playable Samples) */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 font-mono text-[10px] text-amber-300 font-bold">
                STEP 7
              </span>
              <Volume2 className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                Pick Sound &amp; Audio Cue ({audioMoods.length} Playable Samples)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onOpenAudioLibrary && (
                <button
                  type="button"
                  onClick={() => onOpenAudioLibrary('prompts')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[11px] font-semibold text-amber-300 transition-colors"
                >
                  <Headphones className="h-3 w-3" />
                  <span>Open Audio Prompt Library</span>
                </button>
              )}
              {activeAudioPreset && (
                <button
                  type="button"
                  onClick={stopAllStudioAudio}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-[11px] font-semibold text-rose-200 transition-colors"
                >
                  <Square className="h-3 w-3 fill-current" />
                  <span>Stop Audio</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setAudioSubFilter('all')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                audioSubFilter === 'all'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({audioMoods.length})
            </button>
            {AUDIO_SUBCATEGORIES.map((sub) => {
              const count = audioMoods.filter((a) => a.audioSubcategory === sub.id).length;
              const active = audioSubFilter === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setAudioSubFilter(sub.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                    active
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {sub.label} ({count})
                </button>
              );
            })}
          </div>

          {renderVisualPicker(visibleAudioMoods, selectedAudioId, setSelectedAudioId, {
            isAudio: true,
          })}
        </section>
      </div>
    </div>
  );
}
