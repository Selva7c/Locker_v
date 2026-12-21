import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clapperboard,
  GitCompare,
  History,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  FilmProject,
  NarrativeStructureType,
  OriginalShot,
  StoryDevelopment,
  StoryRevision,
  StorySceneBreakdown,
} from '../../types/studioEcosystem';

interface StoryDevelopmentStudioViewProps {
  project: FilmProject;
  onUpdateProject: (next: FilmProject) => void;
  onOpenStoryboard: () => void;
  onNotify: (msg: string) => void;
}

const STRUCTURE_OPTIONS: Array<{ id: NarrativeStructureType; label: string; hint: string }> = [
  { id: 'three_act', label: 'Three-Act Structure', hint: 'Setup → Confrontation → Resolution' },
  { id: 'short_film_arc', label: 'Short Film Micro-Arc', hint: 'Hook → Escalating Twist → Resonant Payoff' },
  { id: 'heros_journey', label: "Hero's Journey", hint: 'Call → Threshold → Ordeal → Return' },
  { id: 'save_the_cat', label: 'Save the Cat (15 Beats)', hint: 'Catalyst → Fun & Games → All Is Lost → Finale' },
  { id: 'five_act', label: 'Five-Act Dramatic Structure', hint: 'Exposition → Rising → Climax → Falling → Denouement' },
  { id: 'nonlinear', label: 'Non-Linear / Braided Narrative', hint: 'Interwoven timelines converging on emotional truth' },
];

export function StoryDevelopmentStudioView({
  project,
  onUpdateProject,
  onOpenStoryboard,
  onNotify,
}: StoryDevelopmentStudioViewProps) {
  const [subTab, setSubTab] = useState<'bible' | 'structure' | 'scenes' | 'screenplay' | 'revisions'>('bible');
  const [newPlotPoint, setNewPlotPoint] = useState('');
  const [revisionLabel, setRevisionLabel] = useState('');
  const [compareRevId, setCompareRevId] = useState<string>('');
  const [aiTask, setAiTask] = useState<'brainstorm' | 'expand_screenplay' | 'rewrite_beat' | 'tamil_dialogue'>('brainstorm');
  const [aiPromptInput, setAiPromptInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const story = project.story;

  const updateStory = (patch: Partial<StoryDevelopment>) => {
    const nextStory: StoryDevelopment = {
      ...story,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    onUpdateProject({
      ...project,
      title: patch.title ?? project.title,
      loglineSummary: patch.logline ?? project.loglineSummary,
      story: nextStory,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddPlotPoint = () => {
    const trimmed = newPlotPoint.trim();
    if (!trimmed) return;
    updateStory({ plotPoints: [...story.plotPoints, trimmed] });
    setNewPlotPoint('');
  };

  const handleRemovePlotPoint = (idx: number) => {
    updateStory({ plotPoints: story.plotPoints.filter((_, i) => i !== idx) });
  };

  const handleAddScene = () => {
    const nextNum = story.scenes.length + 1;
    const created: StorySceneBreakdown = {
      id: `orig_sc_${Date.now()}`,
      sceneNumber: nextNum,
      slugline: `INT. NEW LOCATION ${nextNum} - NIGHT`,
      interiorExterior: 'INT',
      location: `Location ${nextNum}`,
      timeOfDay: 'Night',
      summary: 'Describe what visually happens in this scene.',
      conflict: 'Core dramatic obstacle in this scene.',
      emotionalBeat: 'Emotional shift from start to end of scene.',
      characters: project.characters[0] ? [project.characters[0].name] : [],
      props: [],
      estimatedDurationS: 10,
    };
    updateStory({ scenes: [...story.scenes, created] });
    onNotify(`Added Scene ${nextNum} to breakdown.`);
  };

  const handleUpdateScene = (id: string, patch: Partial<StorySceneBreakdown>) => {
    updateStory({
      scenes: story.scenes.map((sc) => (sc.id === id ? { ...sc, ...patch } : sc)),
    });
  };

  const handleDeleteScene = (id: string) => {
    updateStory({
      scenes: story.scenes
        .filter((sc) => sc.id !== id)
        .map((sc, idx) => ({ ...sc, sceneNumber: idx + 1 })),
    });
  };

  const handleConvertSceneToStoryboardShot = (scene: StorySceneBreakdown) => {
    const nextShotNum = project.originalShots.length + 1;
    const now = new Date().toISOString();
    const matchedCharIds = project.characters
      .filter((c) => scene.characters.some((n) => n.toLowerCase() === c.name.toLowerCase()))
      .map((c) => c.id);
    const matchedEnv = project.environments.find((e) =>
      e.name.toLowerCase().includes(scene.location.toLowerCase()),
    );

    const newShot: OriginalShot = {
      id: `orig_shot_${Date.now()}`,
      origin: 'original_film',
      sceneId: scene.id,
      shotNumber: nextShotNum,
      orderIndex: project.originalShots.length,
      title: `Scene ${scene.sceneNumber} — ${scene.location}`,
      description: scene.summary,
      shotSize: 'Medium Shot (MS)',
      cameraAngle: 'Eye-Level',
      cameraMovement: 'Slow Dolly Push-In',
      lensChoice: '35mm',
      lighting: matchedEnv?.lighting || project.styleGuide.lightingLanguage,
      colorMood: project.styleGuide.colorPalette,
      characterIds: matchedCharIds,
      characterPositions: scene.characters.join(', '),
      environmentId: matchedEnv?.id,
      environmentSummary: scene.slugline,
      propIds: [],
      propsSummary: scene.props.join(', '),
      dialogue: '',
      audioRequirements: `Scene atmosphere for ${scene.location} (${scene.timeOfDay}).`,
      transitionIn: 'Hard cut',
      transitionOut: 'Hard cut',
      durationS: Math.min(8, Math.max(3, Math.round(scene.estimatedDurationS / 2) || 5)),
      visualReferenceAssetIds: [],
      keyframeNote: `Establish ${scene.location} and locked character wardrobe cleanly.`,
      imagePrompt: `${scene.slugline}. ${scene.summary} ${project.styleGuide.visualIdentity}`,
      videoPrompt: `Slow camera motion capturing: ${scene.summary} Emotional beat: ${scene.emotionalBeat}.`,
      negativePrompt: 'Identity drift, extra limbs, flickering textures.',
      status: 'planned',
      continuityNotes: `Linked from Scene ${scene.sceneNumber} (${scene.slugline}).`,
      linkedLearningRefIds: [],
      updatedAt: now,
    };

    onUpdateProject({
      ...project,
      originalShots: [...project.originalShots, newShot],
      updatedAt: now,
    });
    onNotify(`Created Storyboard Shot ${String(nextShotNum).padStart(2, '0')} from Scene ${scene.sceneNumber}.`);
  };

  const handleSaveRevision = () => {
    const rev: StoryRevision = {
      id: `srev_${Date.now()}`,
      label: revisionLabel.trim() || `Draft v${story.revisions.length + 1}`,
      createdAt: new Date().toISOString(),
      logline: story.logline,
      synopsis: story.synopsis,
      screenplay: story.screenplay,
      notes: `${story.scenes.length} scenes · ${story.language.toUpperCase()}`,
    };
    updateStory({ revisions: [rev, ...story.revisions] });
    setRevisionLabel('');
    onNotify(`Saved story revision "${rev.label}".`);
  };

  const handleRestoreRevision = (rev: StoryRevision) => {
    updateStory({
      logline: rev.logline,
      synopsis: rev.synopsis,
      screenplay: rev.screenplay,
    });
    onNotify(`Restored "${rev.label}" into active story editor.`);
  };

  const handleRunAiStoryAssist = async () => {
    setAiLoading(true);
    setAiError(null);
    setAiSuggestion(null);
    try {
      const res = await fetch('/api/story-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: aiTask,
          language: story.language,
          instruction: aiPromptInput.trim() || 'Improve dramatic tension and visual specificity.',
          storyContext: {
            title: story.title,
            genre: story.genre,
            theme: story.theme,
            logline: story.logline,
            synopsis: story.synopsis,
            conflict: story.mainConflict,
            screenplayExcerpt: story.screenplay.slice(0, 1800),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI story assistant unavailable.');
      setAiSuggestion(String(data.suggestion ?? '').trim());
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Story AI assistant failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const comparedRev = story.revisions.find((r) => r.id === compareRevId) ?? story.revisions[0];

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 studio-scroll">
      <div className="max-w-6xl mx-auto space-y-6 pb-20">
        {/* Header */}
        <div className="border-b border-slate-800/90 pb-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-400">
                Original Film Production · Stage 1: Story &amp; Screenplay
              </p>
              <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-100 flex items-center gap-2.5">
                <BookOpen className="h-5 w-5 text-emerald-400" />
                <span>Story Development Studio</span>
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-3xl">
                Develop your original story, narrative structure, scene breakdown, and screenplay in
                English, Tamil (தமிழ்), or Tanglish. Reference-video analyses remain completely
                untouched.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Story working language"
                value={story.language}
                onChange={(e) =>
                  updateStory({ language: e.target.value as StoryDevelopment['language'] })
                }
                className="rounded-md bg-[#111827] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100"
              >
                <option value="en">Language: English</option>
                <option value="ta">Language: தமிழ் (Tamil)</option>
                <option value="ta-en">Language: English + தமிழ்</option>
              </select>
              <button
                type="button"
                onClick={onOpenStoryboard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold"
              >
                <Clapperboard className="h-3.5 w-3.5" />
                <span>Open Storyboard ({project.originalShots.length} shots)</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 border-b border-slate-800 -mb-4">
            {(
              [
                ['bible', '1. Story Concept & Characters'],
                ['structure', '2. Narrative Structure & Beats'],
                ['scenes', `3. Scene Breakdown (${story.scenes.length})`],
                ['screenplay', '4. Screenplay & AI Brainstorm'],
                ['revisions', `5. Revisions & Compare (${story.revisions.length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSubTab(id)}
                className={`px-3.5 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors ${
                  subTab === id
                    ? 'border-emerald-400 text-emerald-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: CONCEPT & CHARACTERS */}
        {subTab === 'bible' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3">
              <label className="block text-xs font-semibold text-amber-300">Film Title</label>
              <input
                type="text"
                value={story.title}
                onChange={(e) => updateStory({ title: e.target.value })}
                className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-sm text-slate-100"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Genre</label>
                  <input
                    type="text"
                    value={story.genre}
                    onChange={(e) => updateStory({ genre: e.target.value })}
                    placeholder="e.g. Sci-Fi Thriller / Drama"
                    className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Core Theme</label>
                  <input
                    type="text"
                    value={story.theme}
                    onChange={(e) => updateStory({ theme: e.target.value })}
                    placeholder="Central emotional question"
                    className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Logline (1–2 sentences)</label>
                <textarea
                  rows={3}
                  value={story.logline}
                  onChange={(e) => updateStory({ logline: e.target.value })}
                  className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Premise</label>
                <textarea
                  rows={3}
                  value={story.premise}
                  onChange={(e) => updateStory({ premise: e.target.value })}
                  className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-1">Synopsis</label>
                <textarea
                  rows={4}
                  value={story.synopsis}
                  onChange={(e) => updateStory({ synopsis: e.target.value })}
                  className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Main Conflict</label>
                <textarea
                  rows={2}
                  value={story.mainConflict}
                  onChange={(e) => updateStory({ mainConflict: e.target.value })}
                  className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Character Motivations</label>
                <textarea
                  rows={2}
                  value={story.characterMotivations}
                  onChange={(e) => updateStory({ characterMotivations: e.target.value })}
                  className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Character Arcs</label>
                <textarea
                  rows={2}
                  value={story.characterArcs}
                  onChange={(e) => updateStory({ characterArcs: e.target.value })}
                  className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STRUCTURE & PLOT BEATS */}
        {subTab === 'structure' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {STRUCTURE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateStory({ narrativeStructure: opt.id })}
                  className={`text-left rounded-xl p-3.5 border transition-colors ${
                    story.narrativeStructure === opt.id
                      ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                      : 'bg-[#111827] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <p className="text-xs font-semibold">{opt.label}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{opt.hint}</p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2">
                <label className="text-xs font-semibold text-amber-300">Act I · Beginning</label>
                <textarea
                  rows={4}
                  value={story.beginning}
                  onChange={(e) => updateStory({ beginning: e.target.value })}
                  className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                />
              </div>
              <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2">
                <label className="text-xs font-semibold text-sky-300">Act II · Middle</label>
                <textarea
                  rows={4}
                  value={story.middle}
                  onChange={(e) => updateStory({ middle: e.target.value })}
                  className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                />
              </div>
              <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2">
                <label className="text-xs font-semibold text-emerald-300">Act III · Ending</label>
                <textarea
                  rows={4}
                  value={story.ending}
                  onChange={(e) => updateStory({ ending: e.target.value })}
                  className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3">
                <p className="text-xs font-semibold text-amber-300">Key Plot Points</p>
                <div className="space-y-2">
                  {story.plotPoints.map((pt, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-2 rounded bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-200"
                    >
                      <span>
                        <strong className="font-mono text-amber-400 mr-1.5">0{idx + 1}.</strong>
                        {pt}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePlotPoint(idx)}
                        className="text-slate-500 hover:text-rose-400 shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPlotPoint}
                    onChange={(e) => setNewPlotPoint(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddPlotPoint();
                      }
                    }}
                    placeholder="Add plot turn or midpoint..."
                    className="flex-1 rounded bg-[#0B1120] border border-slate-700 px-3 py-1.5 text-xs text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleAddPlotPoint}
                    className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold"
                  >
                    Add Beat
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-rose-300 mb-1">Climax</label>
                  <textarea
                    rows={3}
                    value={story.climax}
                    onChange={(e) => updateStory({ climax: e.target.value })}
                    className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-emerald-300 mb-1">Resolution</label>
                  <textarea
                    rows={3}
                    value={story.resolution}
                    onChange={(e) => updateStory({ resolution: e.target.value })}
                    className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SCENE BREAKDOWN */}
        {subTab === 'scenes' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-400">
                Break your story into shootable scenes, then send any scene directly to the
                Storyboard &amp; Previsualization Studio.
              </p>
              <button
                type="button"
                onClick={handleAddScene}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Scene</span>
              </button>
            </div>

            <div className="space-y-3">
              {story.scenes.map((sc) => (
                <div
                  key={sc.id}
                  className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 font-mono text-xs text-emerald-300">
                        SCENE {String(sc.sceneNumber).padStart(2, '0')}
                      </span>
                      <input
                        type="text"
                        value={sc.slugline}
                        onChange={(e) => handleUpdateScene(sc.id, { slugline: e.target.value })}
                        className="flex-1 rounded bg-[#0B1120] border border-slate-700 px-2.5 py-1 text-xs font-mono text-slate-100"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleConvertSceneToStoryboardShot(sc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 text-xs font-medium"
                      >
                        <span>+ Storyboard Shot</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteScene(sc.id)}
                        className="p-1.5 rounded text-slate-500 hover:text-rose-400"
                        title="Delete scene"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={sc.location}
                      onChange={(e) => handleUpdateScene(sc.id, { location: e.target.value })}
                      placeholder="Location"
                      className="rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200"
                    />
                    <input
                      type="text"
                      value={sc.timeOfDay}
                      onChange={(e) => handleUpdateScene(sc.id, { timeOfDay: e.target.value })}
                      placeholder="Time of day / Weather"
                      className="rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200"
                    />
                    <input
                      type="number"
                      min={1}
                      max={600}
                      value={sc.estimatedDurationS}
                      onChange={(e) =>
                        handleUpdateScene(sc.id, { estimatedDurationS: Number(e.target.value) || 5 })
                      }
                      placeholder="Est. duration (s)"
                      className="rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200 font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <textarea
                      rows={2}
                      value={sc.summary}
                      onChange={(e) => handleUpdateScene(sc.id, { summary: e.target.value })}
                      placeholder="Visual action summary..."
                      className="rounded bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-200"
                    />
                    <textarea
                      rows={2}
                      value={sc.emotionalBeat}
                      onChange={(e) => handleUpdateScene(sc.id, { emotionalBeat: e.target.value })}
                      placeholder="Emotional beat & conflict..."
                      className="rounded bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-200"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SCREENPLAY & AI CO-WRITER */}
        {subTab === 'screenplay' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="screenplay-editor" className="text-xs font-semibold text-amber-300">
                  Screenplay Draft (English / தமிழ் supported)
                </label>
                <span className="font-mono text-[10px] text-slate-500">
                  {story.screenplay.split(/\s+/).filter(Boolean).length} words
                </span>
              </div>
              <textarea
                id="screenplay-editor"
                rows={20}
                value={story.screenplay}
                onChange={(e) => updateStory({ screenplay: e.target.value })}
                className="w-full rounded-lg bg-[#080D19] border border-slate-800 px-4 py-3 font-mono text-xs leading-relaxed text-slate-100 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="lg:col-span-5 rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>AI Screenplay &amp; Brainstorming Assistant</span>
                </p>
                <p className="text-[11px] text-slate-400">
                  Uses backend Gemini API when configured. You decide whether to apply or discard
                  every suggestion.
                </p>
              </div>

              <select
                value={aiTask}
                onChange={(e) => setAiTask(e.target.value as typeof aiTask)}
                className="w-full rounded bg-[#0B1120] border border-slate-700 px-3 py-2 text-xs text-slate-100"
              >
                <option value="brainstorm">Brainstorm stronger plot twists &amp; visual motifs</option>
                <option value="expand_screenplay">Write next screenplay scene beat</option>
                <option value="rewrite_beat">Tighten &amp; punch up current screenplay dialogue</option>
                <option value="tamil_dialogue">Draft natural Tamil / Tanglish dialogue version</option>
              </select>

              <textarea
                rows={3}
                value={aiPromptInput}
                onChange={(e) => setAiPromptInput(e.target.value)}
                placeholder="Optional director instruction (e.g., make the reveal silent and visual, or write dialogue in natural Chennai Tamil)..."
                className="w-full rounded bg-[#0B1120] border border-slate-700 px-3 py-2 text-xs text-slate-100"
              />

              <button
                type="button"
                disabled={aiLoading}
                onClick={handleRunAiStoryAssist}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold disabled:opacity-60"
              >
                {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                <span>{aiLoading ? 'Consulting Gemini...' : 'Generate Creative Suggestion'}</span>
              </button>

              {aiError && (
                <div className="rounded bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-300">
                  {aiError}
                </div>
              )}

              {aiSuggestion && (
                <div className="rounded-lg bg-[#0B1120] border border-emerald-500/30 p-3.5 space-y-3">
                  <p className="text-[10px] font-mono uppercase text-emerald-400">
                    AI Suggestion (Review Before Applying)
                  </p>
                  <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 max-h-64 overflow-y-auto studio-scroll">
                    {aiSuggestion}
                  </pre>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateStory({
                          screenplay: `${story.screenplay}\n\n${aiSuggestion}`.trim(),
                        });
                        onNotify('Appended AI suggestion to screenplay.');
                      }}
                      className="px-3 py-1.5 rounded bg-emerald-500 text-slate-950 text-xs font-semibold"
                    >
                      Append to Screenplay
                    </button>
                    <button
                      type="button"
                      onClick={() => setAiSuggestion(null)}
                      className="px-3 py-1.5 rounded bg-slate-800 text-slate-300 text-xs"
                    >
                      Discard
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: REVISIONS & COMPARISON */}
        {subTab === 'revisions' && (
          <div className="space-y-5">
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={revisionLabel}
                onChange={(e) => setRevisionLabel(e.target.value)}
                placeholder="Revision label (e.g. Draft 2 — Monsoon Ending)..."
                className="flex-1 min-w-[200px] rounded bg-[#0B1120] border border-slate-700 px-3 py-2 text-xs text-slate-100"
              />
              <button
                type="button"
                onClick={handleSaveRevision}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Story Revision</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 space-y-2.5">
                <p className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <History className="h-3.5 w-3.5 text-amber-400" />
                  <span>Saved Drafts ({story.revisions.length})</span>
                </p>
                {story.revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className={`rounded-lg border p-3 space-y-2 ${
                      comparedRev?.id === rev.id
                        ? 'bg-[#111827] border-amber-400/70'
                        : 'bg-[#0F172A] border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-100">{rev.label}</p>
                      <span className="font-mono text-[10px] text-slate-500">
                        {rev.createdAt.slice(0, 10)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2">{rev.logline}</p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCompareRevId(rev.id)}
                        className="px-2 py-1 rounded bg-slate-800 text-[11px] text-sky-300"
                      >
                        Compare
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRestoreRevision(rev)}
                        className="px-2 py-1 rounded bg-emerald-500/15 border border-emerald-500/40 text-[11px] text-emerald-300"
                      >
                        Restore Draft
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-7 rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3">
                <p className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
                  <GitCompare className="h-3.5 w-3.5" />
                  <span>Side-by-Side Draft Comparison</span>
                </p>
                {comparedRev ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="rounded bg-[#0B1120] border border-slate-800 p-3 space-y-2">
                      <p className="font-mono text-[10px] text-amber-400">
                        SNAPSHOT: {comparedRev.label}
                      </p>
                      <p className="text-slate-300">
                        <strong>Logline:</strong> {comparedRev.logline}
                      </p>
                      <pre className="whitespace-pre-wrap font-mono text-[11px] text-slate-400 max-h-60 overflow-y-auto">
                        {comparedRev.screenplay}
                      </pre>
                    </div>
                    <div className="rounded bg-[#0B1120] border border-emerald-500/30 p-3 space-y-2">
                      <p className="font-mono text-[10px] text-emerald-400">CURRENT WORKING DRAFT</p>
                      <p className="text-slate-200">
                        <strong>Logline:</strong> {story.logline}
                      </p>
                      <pre className="whitespace-pre-wrap font-mono text-[11px] text-slate-200 max-h-60 overflow-y-auto">
                        {story.screenplay}
                      </pre>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Save a revision to compare versions.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
