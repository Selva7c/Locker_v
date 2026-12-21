import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  GitCompare,
  Plus,
  Save,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type { ShotPackage } from '../../types/shotPackage';
import type { AIModelConfig, FilmProject, PromptVersion } from '../../types/studioEcosystem';
import {
  buildContextFromOriginalShot,
  buildContextFromReferenceShot,
  DEFAULT_AI_MODEL_REGISTRY,
  generatePromptForModel,
} from '../../data/aiModelRegistry';

interface AiModelPromptStudioViewProps {
  project: FilmProject;
  activePackage: ShotPackage;
  copiedKey: string | null;
  onUpdateProject: (next: FilmProject) => void;
  onCopyText: (key: string, text: string, label: string) => void;
  onNotify: (msg: string) => void;
}

export function AiModelPromptStudioView({
  project,
  activePackage,
  copiedKey,
  onUpdateProject,
  onCopyText,
  onNotify,
}: AiModelPromptStudioViewProps) {
  const [models, setModels] = useState<AIModelConfig[]>(DEFAULT_AI_MODEL_REGISTRY);
  const [sourceMode, setSourceMode] = useState<'original' | 'recreation'>('original');
  const [selectedOriginalShotId, setSelectedOriginalShotId] = useState(
    project.originalShots[0]?.id ?? '',
  );
  const [selectedRefShotNum, setSelectedRefShotNum] = useState(
    activePackage.shots[0]?.shot_number ?? 1,
  );
  const [primaryModelId, setPrimaryModelId] = useState<string>('google_veo');
  const [compareModelId, setCompareModelId] = useState<string>('google_flow');
  const [customEditedPrompt, setCustomEditedPrompt] = useState<string | null>(null);
  const [addingCustom, setAddingCustom] = useState(false);
  const [customProviderName, setCustomProviderName] = useState('');
  const [customModelName, setCustomModelName] = useState('');

  const primaryModel = models.find((m) => m.id === primaryModelId) ?? models[0];
  const compareModel = models.find((m) => m.id === compareModelId) ?? models[1] ?? models[0];

  const promptContext = useMemo(() => {
    if (sourceMode === 'original') {
      const shot =
        project.originalShots.find((s) => s.id === selectedOriginalShotId) ??
        project.originalShots[0];
      if (shot) return buildContextFromOriginalShot(project, shot);
    }
    const refShot =
      activePackage.shots.find((s) => s.shot_number === selectedRefShotNum) ??
      activePackage.shots[0];
    return buildContextFromReferenceShot(activePackage, refShot);
  }, [sourceMode, project, selectedOriginalShotId, activePackage, selectedRefShotNum]);

  const primaryGenerated = useMemo(
    () => generatePromptForModel(primaryModel, promptContext),
    [primaryModel, promptContext],
  );
  const compareGenerated = useMemo(
    () => generatePromptForModel(compareModel, promptContext),
    [compareModel, promptContext],
  );

  const displayedPrimaryPrompt = customEditedPrompt ?? primaryGenerated.formattedPrompt;

  const handleSaveVersion = () => {
    const version: PromptVersion = {
      id: `pver_${Date.now()}`,
      createdAt: new Date().toISOString(),
      mode: sourceMode,
      providerId: primaryModel.id,
      label: `${primaryModel.modelName} (${sourceMode === 'original' ? 'Original' : 'Recreation'})`,
      mainPrompt: primaryGenerated.mainPrompt,
      negativePrompt: primaryGenerated.negativePrompt,
      formattedPrompt: displayedPrimaryPrompt,
    };
    onUpdateProject({
      ...project,
      promptVersions: [version, ...project.promptVersions.slice(0, 29)],
      updatedAt: new Date().toISOString(),
    });
    onNotify(`Saved prompt version for ${primaryModel.modelName}.`);
  };

  const handleAddCustomProvider = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customProviderName.trim() || !customModelName.trim()) return;
    const created: AIModelConfig = {
      id: `custom_${Date.now()}`,
      provider: customProviderName.trim(),
      modelName: customModelName.trim(),
      capabilities: ['User-configured custom AI video/image model'],
      supportedInputTypes: ['text', 'image'],
      generationModes: ['Text-to-Video', 'Image-to-Video'],
      promptTemplate:
        '[{{modeTag}}]\n{{mainPrompt}}\nCamera: {{camera}}\nLighting: {{lighting}}\nCharacters: {{characters}}\nEnvironment: {{environment}}\nAvoid: {{negative}}',
      negativePromptSupport: true,
      aspectRatios: ['16:9', '9:16'],
      durationLimits: 'Provider-defined',
      referenceImageSupport: true,
      referenceVideoSupport: false,
      audioCapabilities: 'Verify provider documentation',
      limitations: ['Custom user-registered provider configuration.'],
      documentationUrl: '',
      runtimeVerified: false,
      verificationNote: 'Custom local configuration — not runtime tested externally.',
      isCustom: true,
    };
    setModels((prev) => [...prev, created]);
    setPrimaryModelId(created.id);
    setCustomProviderName('');
    setCustomModelName('');
    setAddingCustom(false);
    onNotify(`Registered custom provider "${created.modelName}".`);
  };

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 studio-scroll">
      <div className="max-w-7xl mx-auto space-y-6 pb-20">
        {/* Header */}
        <div className="border-b border-slate-800/90 pb-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-400">
              Original Film Production · Stage 5: Configurable Multi-Model Engineering
            </p>
            <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-100 flex items-center gap-2.5">
              <Wand2 className="h-5 w-5 text-amber-400" />
              <span>AI Model Prompt Studio</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-3xl">
              Generate structured, continuity-locked prompts tailored to each provider’s real
              capability matrix (Google Veo, Google Flow, Seedance, Kling, Runway, or custom models),
              compare side by side, and save prompt versions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAddingCustom((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#111827] border border-slate-700 hover:border-amber-400 text-xs text-slate-200"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Register Custom Model</span>
          </button>
        </div>

        {/* Custom Model Registration Form */}
        {addingCustom && (
          <form
            onSubmit={handleAddCustomProvider}
            className="rounded-xl bg-[#111827] border border-amber-500/40 p-4 flex flex-wrap items-center gap-3"
          >
            <input
              type="text"
              value={customProviderName}
              onChange={(e) => setCustomProviderName(e.target.value)}
              placeholder="Provider name (e.g. Luma / Hailuo)"
              className="flex-1 min-w-[160px] rounded bg-[#0B1120] border border-slate-700 px-3 py-1.5 text-xs text-slate-100"
            />
            <input
              type="text"
              value={customModelName}
              onChange={(e) => setCustomModelName(e.target.value)}
              placeholder="Model name (e.g. Ray 2)"
              className="flex-1 min-w-[160px] rounded bg-[#0B1120] border border-slate-700 px-3 py-1.5 text-xs text-slate-100"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded bg-amber-500 text-slate-950 text-xs font-semibold"
            >
              Add to Registry
            </button>
          </form>
        )}

        {/* Source Context Selector (Original Creative vs Reference Recreation) */}
        <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSourceMode('original');
                setCustomEditedPrompt(null);
              }}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold border ${
                sourceMode === 'original'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-[#0B1120] border-slate-800 text-slate-400'
              }`}
            >
              Original Film Shot ({project.title})
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceMode('recreation');
                setCustomEditedPrompt(null);
              }}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold border ${
                sourceMode === 'recreation'
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-[#0B1120] border-slate-800 text-slate-400'
              }`}
            >
              Reference Study Recreation ({activePackage.title})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {sourceMode === 'original' ? (
              <select
                value={selectedOriginalShotId}
                onChange={(e) => {
                  setSelectedOriginalShotId(e.target.value);
                  setCustomEditedPrompt(null);
                }}
                className="rounded bg-[#0B1120] border border-slate-700 px-3 py-1.5 text-xs text-slate-100"
              >
                {project.originalShots.map((s) => (
                  <option key={s.id} value={s.id}>
                    Original Shot {String(s.shotNumber).padStart(2, '0')}: {s.title}
                  </option>
                ))}
              </select>
            ) : (
              <select
                value={selectedRefShotNum}
                onChange={(e) => {
                  setSelectedRefShotNum(Number(e.target.value));
                  setCustomEditedPrompt(null);
                }}
                className="rounded bg-[#0B1120] border border-slate-700 px-3 py-1.5 text-xs text-slate-100"
              >
                {activePackage.shots.map((s) => (
                  <option key={s.shot_number} value={s.shot_number}>
                    Reference Shot {String(s.shot_number).padStart(2, '0')} ({s.start_time}–{s.end_time})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Configurable Model Registry Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {models.map((m) => {
            const active = m.id === primaryModel.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setPrimaryModelId(m.id);
                  setCustomEditedPrompt(null);
                }}
                className={`text-left rounded-xl p-3.5 border transition-all space-y-1.5 ${
                  active
                    ? 'bg-[#111827] border-amber-400 ring-1 ring-amber-400/25'
                    : 'bg-[#0F172A] border-slate-800 hover:border-slate-700'
                }`}
              >
                <p className="text-[10px] font-mono uppercase text-amber-400">{m.provider}</p>
                <p className="text-xs font-semibold text-slate-100">{m.modelName}</p>
                <p className="text-[10px] text-slate-400">
                  {m.durationLimits} · Neg: {m.negativePromptSupport ? 'Yes' : 'Positive-only'}
                </p>
                <p className="text-[10px] font-mono text-slate-500">
                  Ref Img: {m.referenceImageSupport ? 'Yes' : 'No'} · Ref Vid:{' '}
                  {m.referenceVideoSupport ? 'Yes' : 'No'}
                </p>
              </button>
            );
          })}
        </div>

        {/* Honest Capability & Disclosure Panel for Primary Model */}
        <div className="rounded-xl bg-[#0F172A] border border-slate-800 p-4 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span className="font-semibold text-slate-100">{primaryModel.modelName}</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 font-mono text-[10px] text-slate-300">
                {primaryModel.runtimeVerified ? 'API Verified' : 'Formatter Only · External API Not Connected'}
              </span>
            </div>
            {primaryModel.documentationUrl && (
              <a
                href={primaryModel.documentationUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sky-400 hover:underline text-[11px]"
              >
                <span>Provider Docs</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <p className="text-slate-400">{primaryModel.verificationNote}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {primaryModel.capabilities.map((cap) => (
              <span
                key={cap}
                className="px-2 py-0.5 rounded bg-[#111827] border border-slate-800 text-[11px] text-slate-300"
              >
                {cap}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-amber-300/90 flex items-center gap-1.5 pt-1">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>Limitation: {primaryModel.limitations[0]}</span>
          </p>
        </div>

        {/* Structured Breakdown + Editable Formatted Output + Side-by-Side Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Primary Editable Output */}
          <div className="lg:col-span-7 rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-amber-300">
                Primary Formatted Prompt — {primaryModel.modelName}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveVersion}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0B1120] border border-slate-700 hover:border-emerald-400 text-[11px] text-slate-200"
                >
                  <Save className="h-3 w-3 text-emerald-400" />
                  <span>Save Version</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onCopyText(
                      `ai-studio-${primaryModel.id}`,
                      displayedPrimaryPrompt,
                      `${primaryModel.modelName} prompt`,
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-semibold"
                >
                  {copiedKey === `ai-studio-${primaryModel.id}` ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>Copy Formatted Prompt</span>
                </button>
              </div>
            </div>

            <textarea
              rows={12}
              value={displayedPrimaryPrompt}
              onChange={(e) => setCustomEditedPrompt(e.target.value)}
              className="w-full rounded-lg bg-[#080D19] border border-slate-800 px-3.5 py-3 font-mono text-xs text-slate-100 leading-relaxed focus:outline-none focus:border-amber-400"
            />

            {/* Structured Sub-Blocks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
              <div className="rounded bg-[#0B1120] border border-slate-800 p-2.5">
                <p className="font-mono text-[9px] text-amber-400">CAMERA INSTRUCTIONS</p>
                <p className="text-slate-300 mt-0.5">{primaryGenerated.cameraInstructions}</p>
              </div>
              <div className="rounded bg-[#0B1120] border border-slate-800 p-2.5">
                <p className="font-mono text-[9px] text-violet-400">LIGHTING &amp; COLOR</p>
                <p className="text-slate-300 mt-0.5">{primaryGenerated.lightingInstructions}</p>
              </div>
              <div className="rounded bg-[#0B1120] border border-slate-800 p-2.5">
                <p className="font-mono text-[9px] text-emerald-400">CHARACTER LOCKS</p>
                <p className="text-slate-300 mt-0.5">{primaryGenerated.characterInstructions}</p>
              </div>
              <div className="rounded bg-[#0B1120] border border-slate-800 p-2.5">
                <p className="font-mono text-[9px] text-sky-400">AUDIO &amp; REFERENCES</p>
                <p className="text-slate-300 mt-0.5">{primaryGenerated.audioInstructions}</p>
              </div>
            </div>
          </div>

          {/* Side-by-Side Comparison + Saved Versions */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
                  <GitCompare className="h-3.5 w-3.5" />
                  <span>Compare Against:</span>
                </span>
                <select
                  value={compareModel.id}
                  onChange={(e) => setCompareModelId(e.target.value)}
                  className="rounded bg-[#0B1120] border border-slate-700 px-2.5 py-1 text-xs text-slate-100"
                >
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.modelName}
                    </option>
                  ))}
                </select>
              </div>
              <pre className="whitespace-pre-wrap rounded-lg bg-[#080D19] border border-slate-800 p-3 font-mono text-[11px] text-slate-300 max-h-64 overflow-y-auto studio-scroll">
                {compareGenerated.formattedPrompt}
              </pre>
              <button
                type="button"
                onClick={() =>
                  onCopyText(
                    `ai-cmp-${compareModel.id}`,
                    compareGenerated.formattedPrompt,
                    `${compareModel.modelName} comparison prompt`,
                  )
                }
                className="w-full py-1.5 rounded bg-[#0B1120] border border-slate-700 hover:border-sky-400 text-xs text-slate-200"
              >
                {copiedKey === `ai-cmp-${compareModel.id}` ? 'Copied!' : 'Copy Comparison Prompt'}
              </button>
            </div>

            {project.promptVersions.length > 0 && (
              <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2.5">
                <p className="text-xs font-semibold text-slate-200">
                  Saved Prompt Versions ({project.promptVersions.length})
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto studio-scroll">
                  {project.promptVersions.map((ver) => (
                    <div
                      key={ver.id}
                      className="rounded bg-[#0B1120] border border-slate-800 p-2.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-200">{ver.label}</span>
                        <span className="font-mono text-[10px] text-slate-500">
                          {ver.createdAt.slice(0, 10)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCustomEditedPrompt(ver.formattedPrompt)}
                        className="text-[11px] text-amber-300 hover:underline"
                      >
                        Load into Editor
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
