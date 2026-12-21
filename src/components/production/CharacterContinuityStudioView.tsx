import { useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import type {
  CharacterProfile,
  ContinuityCategory,
  ContinuityReportItem,
  EnvironmentProfile,
  FilmProject,
  PropProfile,
} from '../../types/studioEcosystem';

interface CharacterContinuityStudioViewProps {
  project: FilmProject;
  onUpdateProject: (next: FilmProject) => void;
  onNotify: (msg: string) => void;
}

const CONTINUITY_CATEGORIES: Array<{ id: ContinuityCategory; label: string }> = [
  { id: 'appearance', label: 'Appearance' },
  { id: 'wardrobe', label: 'Wardrobe' },
  { id: 'props', label: 'Props' },
  { id: 'environment', label: 'Environment' },
  { id: 'lighting', label: 'Lighting' },
  { id: 'screen_direction', label: 'Screen Direction' },
  { id: 'character_position', label: 'Character Position' },
  { id: 'object_position', label: 'Object Position' },
  { id: 'weather', label: 'Weather' },
  { id: 'time_of_day', label: 'Time of Day' },
];

export function CharacterContinuityStudioView({
  project,
  onUpdateProject,
  onNotify,
}: CharacterContinuityStudioViewProps) {
  const [tab, setTab] = useState<'characters' | 'environments' | 'props' | 'continuity'>('characters');
  const [newCheckCategory, setNewCheckCategory] = useState<ContinuityCategory>('wardrobe');
  const [newCheckTitle, setNewCheckTitle] = useState('');
  const [newCheckDetail, setNewCheckDetail] = useState('');

  const addCharacter = () => {
    const now = new Date().toISOString();
    const created: CharacterProfile = {
      id: `orig_char_${Date.now()}`,
      name: `Character ${project.characters.length + 1}`,
      role: 'Supporting',
      description: '',
      appearance: '',
      ageRange: '',
      hair: '',
      clothing: '',
      accessories: '',
      bodyProportions: '',
      distinctiveFeatures: '',
      personality: '',
      voiceProfile: '',
      referenceImageUrls: [],
      designApproved: false,
      lockedForPrompts: true,
      updatedAt: now,
    };
    onUpdateProject({
      ...project,
      characters: [...project.characters, created],
      updatedAt: now,
    });
    onNotify(`Added character "${created.name}".`);
  };

  const updateCharacter = (id: string, patch: Partial<CharacterProfile>) => {
    onUpdateProject({
      ...project,
      characters: project.characters.map((c) =>
        c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c,
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const deleteCharacter = (id: string) => {
    onUpdateProject({
      ...project,
      characters: project.characters.filter((c) => c.id !== id),
      updatedAt: new Date().toISOString(),
    });
  };

  const addEnvironment = () => {
    const now = new Date().toISOString();
    const created: EnvironmentProfile = {
      id: `orig_env_${Date.now()}`,
      name: `Environment ${project.environments.length + 1}`,
      location: '',
      architecture: '',
      layout: '',
      materials: '',
      colorPalette: '',
      lighting: '',
      timeOfDay: 'Night',
      props: [],
      referenceImageUrls: [],
      designApproved: false,
      updatedAt: now,
    };
    onUpdateProject({
      ...project,
      environments: [...project.environments, created],
      updatedAt: now,
    });
    onNotify(`Added environment "${created.name}".`);
  };

  const updateEnvironment = (id: string, patch: Partial<EnvironmentProfile>) => {
    onUpdateProject({
      ...project,
      environments: project.environments.map((e) =>
        e.id === id ? { ...e, ...patch, updatedAt: new Date().toISOString() } : e,
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const deleteEnvironment = (id: string) => {
    onUpdateProject({
      ...project,
      environments: project.environments.filter((e) => e.id !== id),
      updatedAt: new Date().toISOString(),
    });
  };

  const addProp = () => {
    const now = new Date().toISOString();
    const created: PropProfile = {
      id: `orig_prop_${Date.now()}`,
      name: `Prop ${project.props.length + 1}`,
      identity: '',
      appearance: '',
      material: '',
      color: '',
      dimensions: '',
      ownership: '',
      sceneIds: [],
      continuityRequirements: '',
      updatedAt: now,
    };
    onUpdateProject({
      ...project,
      props: [...project.props, created],
      updatedAt: now,
    });
    onNotify(`Added prop "${created.name}".`);
  };

  const updateProp = (id: string, patch: Partial<PropProfile>) => {
    onUpdateProject({
      ...project,
      props: project.props.map((p) =>
        p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p,
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  const deleteProp = (id: string) => {
    onUpdateProject({
      ...project,
      props: project.props.filter((p) => p.id !== id),
      updatedAt: new Date().toISOString(),
    });
  };

  const runAutomatedContinuityScan = () => {
    const now = new Date().toISOString();
    const generated: ContinuityReportItem[] = [];

    for (const ch of project.characters) {
      if (!ch.clothing.trim() || !ch.hair.trim()) {
        generated.push({
          id: `cont_auto_char_${ch.id}`,
          sourceDomain: 'original_film',
          category: 'wardrobe',
          severity: 'warning',
          shotIds: project.originalShots
            .filter((s) => s.characterIds.includes(ch.id))
            .map((s) => s.id),
          shotNumbers: project.originalShots
            .filter((s) => s.characterIds.includes(ch.id))
            .map((s) => s.shotNumber),
          title: `Incomplete Wardrobe/Hair Lock for ${ch.name}`,
          detail: `${ch.name} is missing explicit hair or clothing details required for consistent AI video generation.`,
          recommendation: 'Fill out Hair, Clothing, and Distinctive Features before generating prompts.',
          approvalStatus: 'open',
          createdAt: now,
        });
      }
    }

    const shotsMissingEnv = project.originalShots.filter((s) => !s.environmentId);
    if (shotsMissingEnv.length > 0) {
      generated.push({
        id: `cont_auto_env_${Date.now()}`,
        sourceDomain: 'original_film',
        category: 'environment',
        severity: 'warning',
        shotIds: shotsMissingEnv.map((s) => s.id),
        shotNumbers: shotsMissingEnv.map((s) => s.shotNumber),
        title: `${shotsMissingEnv.length} Original Shot(s) Missing Environment Profile`,
        detail: `Shots ${shotsMissingEnv.map((s) => s.shotNumber).join(', ')} are not linked to a locked Environment Profile.`,
        recommendation: 'Assign an Environment Profile in Storyboard Studio so lighting and architecture match.',
        approvalStatus: 'open',
        createdAt: now,
      });
    }

    const shotsMissingLight = project.originalShots.filter((s) => !s.lighting.trim());
    if (shotsMissingLight.length > 0) {
      generated.push({
        id: `cont_auto_light_${Date.now()}`,
        sourceDomain: 'original_film',
        category: 'lighting',
        severity: 'info',
        shotIds: shotsMissingLight.map((s) => s.id),
        shotNumbers: shotsMissingLight.map((s) => s.shotNumber),
        title: `${shotsMissingLight.length} Shot(s) Using Global Lighting Fallback`,
        detail: `Shots ${shotsMissingLight.map((s) => s.shotNumber).join(', ')} do not specify explicit key-light direction.`,
        recommendation: 'Verify key-light direction matches adjacent shots inside the same scene.',
        approvalStatus: 'open',
        createdAt: now,
      });
    }

    if (generated.length === 0) {
      generated.push({
        id: `cont_auto_pass_${Date.now()}`,
        sourceDomain: 'original_film',
        category: 'appearance',
        severity: 'info',
        shotIds: project.originalShots.map((s) => s.id),
        shotNumbers: project.originalShots.map((s) => s.shotNumber),
        title: 'All Active Original Film Profiles Linked Cleanly',
        detail: 'All characters have wardrobe/hair locks and every storyboard shot is bound to environment and lighting rules.',
        recommendation: 'Review screen direction and prop handoffs manually before final AI renders.',
        approvalStatus: 'approved',
        createdAt: now,
      });
    }

    const existingManual = project.continuityReports.filter((r) => !r.id.startsWith('cont_auto_'));
    onUpdateProject({
      ...project,
      continuityReports: [...generated, ...existingManual],
      updatedAt: now,
    });
    onNotify(`Continuity audit generated ${generated.length} report item(s).`);
  };

  const addManualContinuityItem = () => {
    if (!newCheckTitle.trim()) return;
    const item: ContinuityReportItem = {
      id: `cont_manual_${Date.now()}`,
      sourceDomain: 'original_film',
      category: newCheckCategory,
      severity: 'warning',
      shotIds: project.originalShots.slice(0, 2).map((s) => s.id),
      shotNumbers: project.originalShots.slice(0, 2).map((s) => s.shotNumber),
      title: newCheckTitle.trim(),
      detail: newCheckDetail.trim() || 'Manual continuity check logged by director.',
      recommendation: 'Verify visually across linked storyboard keyframes.',
      approvalStatus: 'open',
      createdAt: new Date().toISOString(),
    };
    onUpdateProject({
      ...project,
      continuityReports: [item, ...project.continuityReports],
      updatedAt: new Date().toISOString(),
    });
    setNewCheckTitle('');
    setNewCheckDetail('');
    onNotify('Added continuity check item.');
  };

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 studio-scroll">
      <div className="max-w-6xl mx-auto space-y-6 pb-20">
        <div className="border-b border-slate-800/90 pb-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-400">
                Original Film Production · Stage 3: Visual &amp; Narrative Consistency
              </p>
              <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-100 flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                <span>Character &amp; Continuity Studio</span>
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-3xl">
                Lock character designs, environments, hero props, and continuity rules for{' '}
                <strong className="text-slate-200">{project.title}</strong>. Approved character locks
                automatically feed into AI Model Prompt Studio and Visual Prompt Builder.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 border-b border-slate-800 -mb-4">
            {(
              [
                ['characters', `Characters (${project.characters.length})`, User],
                ['environments', `Environments (${project.environments.length})`, MapPin],
                ['props', `Hero Props (${project.props.length})`, Box],
                ['continuity', `Continuity Reports (${project.continuityReports.length})`, AlertTriangle],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors ${
                  tab === id
                    ? 'border-emerald-400 text-emerald-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* CHARACTER PROFILES */}
        {tab === 'characters' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={addCharacter}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Character Profile</span>
              </button>
            </div>

            {project.characters.map((ch) => (
              <div
                key={ch.id}
                className="rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div className="flex flex-wrap items-center gap-2.5 flex-1">
                    <input
                      type="text"
                      value={ch.name}
                      onChange={(e) => updateCharacter(ch.id, { name: e.target.value })}
                      className="rounded bg-[#0B1120] border border-slate-700 px-3 py-1 text-sm font-semibold text-slate-100"
                    />
                    <input
                      type="text"
                      value={ch.role}
                      onChange={(e) => updateCharacter(ch.id, { role: e.target.value })}
                      placeholder="Role (Protagonist / Antagonist)"
                      className="rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1 text-xs text-slate-300"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateCharacter(ch.id, { lockedForPrompts: !ch.lockedForPrompts })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium border ${
                        ch.lockedForPrompts
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                          : 'bg-[#0B1120] border-slate-700 text-slate-400'
                      }`}
                    >
                      <Lock className="h-3 w-3" />
                      <span>{ch.lockedForPrompts ? 'Prompt Locked' : 'Unlock Prompts'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateCharacter(ch.id, { designApproved: !ch.designApproved })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium border ${
                        ch.designApproved
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-[#0B1120] border-slate-700 text-slate-400'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      <span>{ch.designApproved ? 'Design Approved' : 'Approve Design'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCharacter(ch.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  {(
                    [
                      ['Appearance', 'appearance'],
                      ['Age Range', 'ageRange'],
                      ['Hair', 'hair'],
                      ['Clothing / Wardrobe', 'clothing'],
                      ['Accessories', 'accessories'],
                      ['Body Proportions', 'bodyProportions'],
                      ['Distinctive Features', 'distinctiveFeatures'],
                      ['Personality', 'personality'],
                      ['Voice Profile', 'voiceProfile'],
                    ] as Array<[string, keyof CharacterProfile]>
                  ).map(([label, field]) => (
                    <div key={field}>
                      <label className="block text-[11px] text-slate-400 mb-1">{label}</label>
                      <input
                        type="text"
                        value={String(ch[field] ?? '')}
                        onChange={(e) => updateCharacter(ch.id, { [field]: e.target.value })}
                        className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-100"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Character Summary</label>
                  <textarea
                    rows={2}
                    value={ch.description}
                    onChange={(e) => updateCharacter(ch.id, { description: e.target.value })}
                    className="w-full rounded bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ENVIRONMENT PROFILES */}
        {tab === 'environments' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={addEnvironment}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Environment Profile</span>
              </button>
            </div>
            {project.environments.map((env) => (
              <div
                key={env.id}
                className="rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <input
                    type="text"
                    value={env.name}
                    onChange={(e) => updateEnvironment(env.id, { name: e.target.value })}
                    className="rounded bg-[#0B1120] border border-slate-700 px-3 py-1 text-sm font-semibold text-slate-100"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateEnvironment(env.id, { designApproved: !env.designApproved })
                      }
                      className={`px-2.5 py-1 rounded text-[11px] border ${
                        env.designApproved
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-[#0B1120] border-slate-700 text-slate-400'
                      }`}
                    >
                      {env.designApproved ? 'Approved' : 'Approve Set'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEnvironment(env.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {(
                    [
                      ['Location', 'location'],
                      ['Architecture', 'architecture'],
                      ['Layout', 'layout'],
                      ['Materials & Textures', 'materials'],
                      ['Color Palette', 'colorPalette'],
                      ['Lighting Setup', 'lighting'],
                      ['Time of Day', 'timeOfDay'],
                    ] as Array<[string, keyof EnvironmentProfile]>
                  ).map(([label, field]) => (
                    <div key={field}>
                      <label className="block text-[11px] text-slate-400 mb-1">{label}</label>
                      <input
                        type="text"
                        value={String(env[field] ?? '')}
                        onChange={(e) => updateEnvironment(env.id, { [field]: e.target.value })}
                        className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-100"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* HERO PROPS */}
        {tab === 'props' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={addProp}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Hero Prop</span>
              </button>
            </div>
            {project.props.map((pr) => (
              <div
                key={pr.id}
                className="rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={pr.name}
                    onChange={(e) => updateProp(pr.id, { name: e.target.value })}
                    className="rounded bg-[#0B1120] border border-slate-700 px-3 py-1 text-sm font-semibold text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => deleteProp(pr.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  {(
                    [
                      ['Identity / Story Role', 'identity'],
                      ['Appearance', 'appearance'],
                      ['Material', 'material'],
                      ['Color', 'color'],
                      ['Dimensions', 'dimensions'],
                      ['Ownership', 'ownership'],
                    ] as Array<[string, keyof PropProfile]>
                  ).map(([label, field]) => (
                    <div key={field}>
                      <label className="block text-[11px] text-slate-400 mb-1">{label}</label>
                      <input
                        type="text"
                        value={String(pr[field] ?? '')}
                        onChange={(e) => updateProp(pr.id, { [field]: e.target.value })}
                        className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-slate-100"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Continuity Requirements
                  </label>
                  <input
                    type="text"
                    value={pr.continuityRequirements}
                    onChange={(e) =>
                      updateProp(pr.id, { continuityRequirements: e.target.value })
                    }
                    className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-xs text-slate-100"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CONTINUITY REPORTS */}
        {tab === 'continuity' && (
          <div className="space-y-5">
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-100">
                  Automated Original-Film Continuity Scanner
                </p>
                <p className="text-[11px] text-slate-400">
                  Checks character locks, environment links, and lighting definitions across all{' '}
                  {project.originalShots.length} original shots.
                </p>
              </div>
              <button
                type="button"
                onClick={runAutomatedContinuityScan}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Run Continuity Audit</span>
              </button>
            </div>

            {/* Log manual continuity check */}
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
              <select
                value={newCheckCategory}
                onChange={(e) => setNewCheckCategory(e.target.value as ContinuityCategory)}
                className="md:col-span-3 rounded bg-[#0B1120] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100"
              >
                {CONTINUITY_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newCheckTitle}
                onChange={(e) => setNewCheckTitle(e.target.value)}
                placeholder="Continuity rule or issue title..."
                className="md:col-span-4 rounded bg-[#0B1120] border border-slate-700 px-3 py-1.5 text-xs text-slate-100"
              />
              <input
                type="text"
                value={newCheckDetail}
                onChange={(e) => setNewCheckDetail(e.target.value)}
                placeholder="Shot-specific detail..."
                className="md:col-span-3 rounded bg-[#0B1120] border border-slate-700 px-3 py-1.5 text-xs text-slate-100"
              />
              <button
                type="button"
                onClick={addManualContinuityItem}
                className="md:col-span-2 px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold"
              >
                Log Check
              </button>
            </div>

            <div className="space-y-3">
              {project.continuityReports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-800 font-mono text-[10px] uppercase text-amber-300">
                        {rep.category.replace('_', ' ')}
                      </span>
                      <span className="text-sm font-semibold text-slate-100">{rep.title}</span>
                      {rep.shotNumbers.length > 0 && (
                        <span className="font-mono text-[11px] text-slate-400">
                          Shots: {rep.shotNumbers.join(', ')}
                        </span>
                      )}
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono text-[10px] uppercase">
                      {rep.approvalStatus}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{rep.detail}</p>
                  <p className="text-xs text-sky-300">
                    <strong>Action: </strong>
                    {rep.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
