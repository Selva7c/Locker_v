import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Headphones,
  ImagePlus,
  Lightbulb,
  Mic,
  Music,
  Palette,
  Plus,
  Star,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { FavoriteSnippet, ShotPackage, StyleGuide } from '../types/shotPackage';
import type { AudioLibraryTab } from '../types/audioLibrary';
import type { FilmProject, OriginalStyleGuide } from '../types/studioEcosystem';
import {
  extractColorSwatches,
  extractKelvinMarkers,
  extractStyleAudioBlueprint,
} from '../utils/shotLogic';
import {
  resolveCharacterVisual,
  resolveEnvironmentVisual,
  STUDIO_PLATES,
  VISUAL_BY_ID,
  type AudioSamplePreset,
} from '../data/cinemaVisuals';
import { playAudioSample, speakStudioVoice } from '../utils/audioSynth';
import { VisualCropImage, VisualTile } from './VisualTile';

interface StyleGuideViewProps {
  pkg?: ShotPackage;
  allPackages?: ShotPackage[];
  videoTitle: string;
  videoCoverUrl?: string | null;
  styleGuide: StyleGuide;
  activeFilmProject?: FilmProject;
  onSelectPackage?: (packageId: string) => void;
  onUpdateStyleGuide: (next: StyleGuide) => void;
  onUpdateFilmProject?: (project: FilmProject) => void;
  onSaveFavorite: (snippet: Omit<FavoriteSnippet, 'id' | 'created_at'>) => void;
  onOpenAudioLibrary?: (tab?: AudioLibraryTab) => void;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 320;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed reading image'));
    reader.readAsDataURL(file);
  });
}

export function StyleGuideView({
  pkg,
  allPackages,
  videoTitle,
  videoCoverUrl,
  styleGuide,
  activeFilmProject,
  onSelectPackage,
  onUpdateStyleGuide,
  onUpdateFilmProject,
  onSaveFavorite,
  onOpenAudioLibrary,
}: StyleGuideViewProps) {
  const [bibleMode, setBibleMode] = useState<'reference' | 'original'>('reference');
  const [editingImageKey, setEditingImageKey] = useState<string | null>(null);
  const [imageUrlDraft, setImageUrlDraft] = useState('');
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const updateOriginalStyle = <K extends keyof OriginalStyleGuide>(
    key: K,
    value: OriginalStyleGuide[K],
  ) => {
    if (!activeFilmProject || !onUpdateFilmProject) return;
    onUpdateFilmProject({
      ...activeFilmProject,
      styleGuide: {
        ...activeFilmProject.styleGuide,
        [key]: value,
        updatedAt: new Date().toISOString(),
      },
      updatedAt: new Date().toISOString(),
    });
  };

  const audioBlueprint = useMemo(() => {
    if (pkg) return extractStyleAudioBlueprint(pkg);
    return (
      styleGuide.audio_technicals ?? {
        music_genre: 'Cinematic Hybrid Score',
        music_mood: 'Expressive atmospheric momentum',
        tempo_bpm: 118,
        instruments: ['Muted Brass', 'Upright Bass', 'Felt Piano'],
        ambience_bed: styleGuide.audio_score_sfx_baseline,
        foley_signature: ['Ceramic clatter', 'Metal locker slam', 'Crystalline chime'],
        mix_levels: {
          dialogue_db: '0 dB (Lead)',
          sfx_db: '-6 dB (Foley)',
          music_db: '-14 dB (Score)',
          ambience_db: '-22 dB (Room Bed)',
        },
        voice_profiles: [],
      }
    );
  }, [pkg, styleGuide]);

  const copyQuick = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const swatches = useMemo(
    () => extractColorSwatches(styleGuide.color_palette_and_contrast),
    [styleGuide.color_palette_and_contrast],
  );

  const kelvinMarkers = useMemo(
    () => extractKelvinMarkers(styleGuide.lighting_rig_and_key_direction),
    [styleGuide.lighting_rig_and_key_direction],
  );

  const detectedLightingVisuals = useMemo(() => {
    const text = styleGuide.lighting_rig_and_key_direction.toLowerCase();
    const list = [];
    if (text.includes('fluorescent') || text.includes('4800'))
      list.push(VISUAL_BY_ID['light-fluorescent']);
    if (text.includes('2700') || text.includes('pendant') || text.includes('warm'))
      list.push(VISUAL_BY_ID['light-practical']);
    if (text.includes('moonlight') || text.includes('rim'))
      list.push(VISUAL_BY_ID['light-moon-rim']);
    if (text.includes('neon') || text.includes('magenta') || text.includes('volumetric'))
      list.push(VISUAL_BY_ID['light-neon']);
    if (list.length === 0) {
      list.push(VISUAL_BY_ID['light-3point'], VISUAL_BY_ID['light-practical']);
    }
    return list.filter(Boolean).slice(0, 4);
  }, [styleGuide.lighting_rig_and_key_direction]);

  const renderVisual = useMemo(() => {
    const text = styleGuide.visual_medium_and_render_look.toLowerCase();
    if (text.includes('noir')) return VISUAL_BY_ID['style-noir'];
    if (text.includes('cyberpunk') || text.includes('sci-fi')) return VISUAL_BY_ID['style-cyberpunk'];
    if (text.includes('documentary')) return VISUAL_BY_ID['style-verite'];
    if (text.includes('indie') || text.includes('golden')) return VISUAL_BY_ID['style-indie'];
    return VISUAL_BY_ID['style-stylized3d'];
  }, [styleGuide.visual_medium_and_render_look]);

  const updateField = <K extends keyof StyleGuide>(key: K, value: StyleGuide[K]) => {
    onUpdateStyleGuide({ ...styleGuide, [key]: value });
  };

  const updateCharacter = (
    id: string,
    field: 'name' | 'description' | 'image_url',
    value: string,
  ) => {
    updateField(
      'character_locks',
      styleGuide.character_locks.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
    );
  };

  const addCharacter = () => {
    updateField('character_locks', [
      ...styleGuide.character_locks,
      {
        id: `char-${Date.now()}`,
        name: 'New Character',
        description: 'Define silhouette, age, wardrobe lock, and distinguishing props.',
      },
    ]);
  };

  const removeCharacter = (id: string) => {
    updateField(
      'character_locks',
      styleGuide.character_locks.filter((c) => c.id !== id),
    );
  };

  const updateEnvironment = (
    id: string,
    field: 'name' | 'description' | 'image_url',
    value: string,
  ) => {
    updateField(
      'environment_set_locks',
      styleGuide.environment_set_locks.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    );
  };

  const addEnvironment = () => {
    updateField('environment_set_locks', [
      ...styleGuide.environment_set_locks,
      {
        id: `env-${Date.now()}`,
        name: 'New Set Lock',
        description: 'Define surfaces, architecture, color temperature, and key props.',
      },
    ]);
  };

  const removeEnvironment = (id: string) => {
    updateField(
      'environment_set_locks',
      styleGuide.environment_set_locks.filter((e) => e.id !== id),
    );
  };

  const handleFileUpload = async (
    file: File | undefined,
    onDone: (dataUrl: string) => void,
  ) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onDone(dataUrl);
      setEditingImageKey(null);
    } catch {
      // ignore invalid image
    }
  };

  return (
    <div className="h-full overflow-y-auto px-5 sm:px-8 py-6">
      <div className="max-w-5xl mx-auto space-y-6 pb-14">
        {/* Header */}
        <div className="border-b border-slate-800/90 pb-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-400">
                Master Film Bible · Visual Lookbook &amp; Continuity Locks
              </p>
              <h1 className="mt-1 text-xl font-semibold text-slate-100 tracking-normal">
                Style Guide &amp; Master Film Bible
              </h1>
              <p className="mt-1.5 text-sm text-slate-400 max-w-2xl leading-relaxed">
                Reference-video style analysis stays strictly separate from your original film’s
                Master Bible. Original film shots inherit project-wide creative rules while allowing
                per-shot overrides cleanly.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {bibleMode === 'reference' && allPackages && allPackages.length > 1 && onSelectPackage && (
                <select
                  aria-label="Select reference video for Style Guide"
                  value={pkg?.id ?? ''}
                  onChange={(e) => onSelectPackage(e.target.value)}
                  className="rounded-md bg-[#111827] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100"
                >
                  {allPackages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={() =>
                  onSaveFavorite({
                    category: 'style',
                    title:
                      bibleMode === 'original' && activeFilmProject
                        ? `${activeFilmProject.title} — Original Film Bible`
                        : `${videoTitle} — Lighting & Look`,
                    content:
                      bibleMode === 'original' && activeFilmProject
                        ? `${activeFilmProject.styleGuide.visualIdentity}\n\nLighting: ${activeFilmProject.styleGuide.lightingLanguage}\n\nPalette: ${activeFilmProject.styleGuide.colorPalette}`
                        : `${styleGuide.visual_medium_and_render_look}\n\nLighting: ${styleGuide.lighting_rig_and_key_direction}\n\nPalette: ${styleGuide.color_palette_and_contrast}`,
                    source_video_title:
                      bibleMode === 'original' && activeFilmProject
                        ? activeFilmProject.title
                        : videoTitle,
                    shot_number: 0,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-700 hover:border-amber-500/60 text-xs font-medium text-slate-200 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
              >
                <Star className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Save Look to Favorites</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 border-b border-slate-800 -mb-4">
            <button
              type="button"
              onClick={() => setBibleMode('reference')}
              className={`px-4 py-2 text-xs font-medium border-b-2 -mb-px transition-colors ${
                bibleMode === 'reference'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Reference Video Bible ({videoTitle})
            </button>
            {activeFilmProject && (
              <button
                type="button"
                onClick={() => setBibleMode('original')}
                className={`px-4 py-2 text-xs font-medium border-b-2 -mb-px transition-colors ${
                  bibleMode === 'original'
                    ? 'border-emerald-400 text-emerald-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Original Film Master Bible ({activeFilmProject.title})
              </button>
            )}
          </div>
        </div>

        {bibleMode === 'original' && activeFilmProject ? (
          <div className="space-y-5">
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 text-xs text-emerald-200">
              <strong>Original Film Master Bible — 12 Creative Pillars</strong> for{' '}
              <strong>{activeFilmProject.title}</strong>. Completely independent from reference
              video analyses. Original shots inherit these defaults unless overridden per shot.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(
                [
                  ['1. Visual Identity', 'visualIdentity'],
                  ['2. Color Palette', 'colorPalette'],
                  ['3. Lighting Language', 'lightingLanguage'],
                  ['4. Cinematography Style', 'cinematographyStyle'],
                  ['5. Camera Language', 'cameraLanguage'],
                  ['6. Audio Identity', 'audioIdentity'],
                  ['10. Continuity Rules', 'continuityRules'],
                  ['11. Genre & Mood', 'genreAndMood'],
                  ['12. AI Generation Instructions', 'aiGenerationInstructions'],
                ] as Array<[string, keyof OriginalStyleGuide]>
              ).map(([label, key]) => (
                <div
                  key={key}
                  className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2"
                >
                  <label className="block text-xs font-semibold text-amber-300">{label}</label>
                  <textarea
                    rows={3}
                    value={String(activeFilmProject.styleGuide[key] ?? '')}
                    onChange={(e) => updateOriginalStyle(key, e.target.value)}
                    className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-emerald-400"
                  />
                </div>
              ))}
            </div>

            {/* Pillars 7, 8, 9 Linked Directly from Character & Continuity Studio */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2">
                <p className="text-xs font-semibold text-amber-300">
                  7. Character Bible ({activeFilmProject.characters.length})
                </p>
                {activeFilmProject.characters.map((c) => (
                  <div key={c.id} className="rounded bg-[#0B1120] border border-slate-800 p-2.5 text-xs">
                    <p className="font-semibold text-slate-100">{c.name}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{c.clothing}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2">
                <p className="text-xs font-semibold text-sky-300">
                  8. Environment Bible ({activeFilmProject.environments.length})
                </p>
                {activeFilmProject.environments.map((env) => (
                  <div key={env.id} className="rounded bg-[#0B1120] border border-slate-800 p-2.5 text-xs">
                    <p className="font-semibold text-slate-100">{env.name}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{env.lighting}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-2">
                <p className="text-xs font-semibold text-teal-300">
                  9. Hero Props ({activeFilmProject.props.length})
                </p>
                {activeFilmProject.props.map((pr) => (
                  <div key={pr.id} className="rounded bg-[#0B1120] border border-slate-800 p-2.5 text-xs">
                    <p className="font-semibold text-slate-100">{pr.name}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                      {pr.continuityRequirements}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shot Inheritance & Per-Shot Override Audit */}
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-3">
              <p className="text-xs font-semibold text-slate-100">
                Shot Style Inheritance &amp; Local Overrides ({activeFilmProject.originalShots.length}{' '}
                original shots)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeFilmProject.originalShots.map((sh) => {
                  const hasOverrides = Boolean(
                    sh.styleOverrides && Object.values(sh.styleOverrides).some(Boolean),
                  );
                  return (
                    <div
                      key={sh.id}
                      className="rounded-lg bg-[#0B1120] border border-slate-800 p-3 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-slate-100 truncate">
                          Shot {String(sh.shotNumber).padStart(2, '0')}: {sh.title}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {sh.lighting || 'Inherits global lighting language'}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] shrink-0 ${
                          hasOverrides
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-emerald-500/15 text-emerald-300'
                        }`}
                      >
                        {hasOverrides ? 'Has Override' : 'Inherits Bible'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
        <>

        {/* 1. VISUAL RENDER LOOK + VIDEO REFERENCE */}
        <section className="rounded-xl bg-[#111827] border border-slate-800/90 p-5 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-amber-400">
                Visual Render Reference
              </p>
              <div className="rounded-lg overflow-hidden border border-slate-800 aspect-video relative bg-slate-950">
                <img
                  src={videoCoverUrl || STUDIO_PLATES.lockerStudyImg}
                  alt={`Visual style reference for ${videoTitle}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-2.5">
                  <p className="font-mono text-[10px] text-amber-400">
                    {renderVisual?.code || 'STYLE'} · {renderVisual?.name}
                  </p>
                  <p className="text-[11px] text-slate-200 leading-snug mt-0.5">
                    {renderVisual?.beginnerExplain}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-2">
              <label
                htmlFor="sg-medium"
                className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-400"
              >
                Visual Medium &amp; Render Look (Editable)
              </label>
              <p className="text-xs text-slate-400">
                Tells the AI generator what camera texture or animation material the whole video uses.
              </p>
              <textarea
                id="sg-medium"
                rows={4}
                value={styleGuide.visual_medium_and_render_look}
                onChange={(e) => updateField('visual_medium_and_render_look', e.target.value)}
                className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2.5 text-sm text-slate-100 leading-relaxed focus:outline-none focus:border-amber-500/70"
              />
            </div>
          </div>
        </section>

        {/* 2. VISUAL COLOR PALETTE SWATCHES + TEXT */}
        <section className="rounded-xl bg-[#111827] border border-slate-800/90 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-amber-400" />
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Color Palette &amp; Contrast Board
                </h2>
                <p className="text-xs text-slate-400">
                  Auto-extracted swatches showing the exact mood colors mentioned in your Style Guide.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {swatches.map((sw) => (
              <div
                key={sw.name}
                className="rounded-lg overflow-hidden border border-slate-800 bg-[#0B1120]"
              >
                <div className="h-14 w-full" style={{ backgroundColor: sw.hex }} />
                <div className="p-2.5">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-xs font-semibold text-slate-100 truncate">{sw.name}</p>
                    <span className="font-mono text-[10px] text-slate-400">{sw.hex}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{sw.mood}</p>
                </div>
              </div>
            ))}
          </div>

          <div>
            <label
              htmlFor="sg-palette"
              className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-400 mb-1.5"
            >
              Color Palette Notes (Editable)
            </label>
            <textarea
              id="sg-palette"
              rows={2}
              value={styleGuide.color_palette_and_contrast}
              onChange={(e) => updateField('color_palette_and_contrast', e.target.value)}
              className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-sm text-slate-100 leading-relaxed focus:outline-none focus:border-amber-500/70"
            />
          </div>
        </section>

        {/* 3. VISUAL LIGHTING KELVIN SCALE + LIGHTING VISUAL CARDS */}
        <section className="rounded-xl bg-[#111827] border border-slate-800/90 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Lighting Rig &amp; Kelvin Color Temperature
                </h2>
                <p className="text-xs text-slate-400">
                  Lower Kelvin (2200K–2700K) = cozy warm orange lamps · Higher Kelvin (4800K–6500K) = cool gritty teal/blue light.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onSaveFavorite({
                  category: 'lighting',
                  title: `${videoTitle} — Lighting Rig`,
                  content: styleGuide.lighting_rig_and_key_direction,
                  source_video_title: videoTitle,
                  shot_number: 0,
                })
              }
              className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-amber-300 transition-colors"
            >
              <Star className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              <span>Star Lighting Rig</span>
            </button>
          </div>

          {/* Visual Kelvin Spectrum Bar */}
          <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-4 space-y-3">
            <div className="relative h-3 rounded-full bg-gradient-to-r from-orange-500 via-amber-200 via-55% to-sky-400">
              {kelvinMarkers.map((m) => (
                <div
                  key={m.kelvin}
                  style={{ left: `${m.positionPct}%` }}
                  className="absolute -top-1.5 -translate-x-1/2 flex flex-col items-center"
                >
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-950 bg-white shadow" />
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              {kelvinMarkers.map((m) => (
                <span
                  key={m.kelvin}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[#111827] border border-slate-800 font-mono text-slate-200"
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: m.hex }} />
                  {m.kelvin}K · {m.label}
                </span>
              ))}
            </div>
          </div>

          {/* Detected Visual Lighting Reference Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {detectedLightingVisuals.map((entry) => (
              <VisualTile key={entry.id} entry={entry} variant="compact" roleLabel="Light" />
            ))}
          </div>

          <div>
            <label
              htmlFor="sg-lighting"
              className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-400 mb-1.5"
            >
              Lighting Rig Notes (Editable)
            </label>
            <textarea
              id="sg-lighting"
              rows={3}
              value={styleGuide.lighting_rig_and_key_direction}
              onChange={(e) => updateField('lighting_rig_and_key_direction', e.target.value)}
              className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-sm text-slate-100 leading-relaxed focus:outline-none focus:border-amber-500/70"
            />
          </div>

          <div className="pt-2 border-t border-slate-800/80">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Volume2 className="h-3.5 w-3.5 text-slate-400" />
              <label
                htmlFor="sg-audio"
                className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-400"
              >
                Audio Score &amp; SFX Baseline (Editable)
              </label>
            </div>
            <textarea
              id="sg-audio"
              rows={3}
              value={styleGuide.audio_score_sfx_baseline}
              onChange={(e) => updateField('audio_score_sfx_baseline', e.target.value)}
              className="w-full rounded-lg studio-input px-3.5 py-2.5 text-sm leading-relaxed"
            />
          </div>
        </section>

        {/* 3B. ELEVENLABS AUDIO, MUSIC & DIALOGUE TECHNICAL STUDIO */}
        <section className="rounded-xl studio-card p-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Music className="h-5 w-5 text-teal-400 shrink-0" />
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Audio Technicals, Music &amp; ElevenLabs Voice Studio
                </h2>
                <p className="text-xs text-slate-400">
                  Play studio audio previews directly in-browser and copy ready-made voice &amp; SFX direction for ElevenLabs.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {onOpenAudioLibrary && (
                <button
                  type="button"
                  onClick={() => onOpenAudioLibrary('overview')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[11px] font-semibold text-amber-300 transition-colors"
                >
                  <Headphones className="h-3.5 w-3.5" />
                  <span>Open Audio Design Library</span>
                </button>
              )}
              {(
                [
                  { id: 'heist_jazz', label: 'Play Heist-Jazz' },
                  { id: 'basement_ambience', label: 'Play Basement Hum' },
                  { id: 'wish_chime', label: 'Play Wish Chime' },
                  { id: 'dissolve_fizz', label: 'Play Dissolve Fizz' },
                  { id: 'foley_pack', label: 'Play Foley Pack' },
                ] as Array<{ id: AudioSamplePreset; label: string }>
              ).map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    setPlayingAudioId(sample.id);
                    playAudioSample(sample.id, () => setPlayingAudioId(null));
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-[11px] font-medium transition-colors ${
                    playingAudioId === sample.id
                      ? 'bg-teal-500/25 border-teal-400 text-teal-200'
                      : 'bg-[#0B1120] border-slate-700 text-slate-200 hover:border-teal-500/60 hover:text-teal-300'
                  }`}
                >
                  <Volume2 className="h-3 w-3 text-teal-400" />
                  <span>{playingAudioId === sample.id ? 'Playing...' : sample.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Score Blueprint + Mix Levels */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 rounded-lg bg-[#090e1a] border border-slate-800 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-mono uppercase tracking-wider text-teal-400">
                  Music &amp; Score Specification
                </p>
                <span className="font-mono text-xs font-semibold text-amber-300">
                  {audioBlueprint.tempo_bpm ?? 118} BPM
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-100">
                {audioBlueprint.music_genre ?? 'Playful Heist-Jazz & Solo Piano'}
              </p>
              <p className="text-xs text-slate-400 leading-relaxed">
                {audioBlueprint.music_mood}
              </p>
              {audioBlueprint.instruments && audioBlueprint.instruments.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {audioBlueprint.instruments.map((inst) => (
                    <span
                      key={inst}
                      className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-200"
                    >
                      {inst}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-lg bg-[#090e1a] border border-slate-800 p-4 space-y-2.5">
              <p className="text-[11px] font-mono uppercase tracking-wider text-amber-400">
                Cinema Mix Bus Levels (Target dB)
              </p>
              {[
                { label: 'Dialogue Bus', val: audioBlueprint.mix_levels?.dialogue_db ?? '0 dB (Lead)', pct: 95, color: 'bg-amber-400' },
                { label: 'Foley & SFX', val: audioBlueprint.mix_levels?.sfx_db ?? '-6 dB (Punchy)', pct: 76, color: 'bg-teal-400' },
                { label: 'Music Score', val: audioBlueprint.mix_levels?.music_db ?? '-14 dB (Under Speech)', pct: 52, color: 'bg-sky-400' },
                { label: 'Room Ambience', val: audioBlueprint.mix_levels?.ambience_db ?? '-22 dB (Bed)', pct: 28, color: 'bg-violet-400' },
              ].map((bus) => (
                <div key={bus.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-300 font-medium">{bus.label}</span>
                    <span className="font-mono text-slate-400">{bus.val}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full ${bus.color}`} style={{ width: `${bus.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ElevenLabs Character Voice Profiles */}
          {audioBlueprint.voice_profiles && audioBlueprint.voice_profiles.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                  Character Dialogue &amp; ElevenLabs Voice Profiles ({audioBlueprint.voice_profiles.length})
                </p>
                <span className="text-[11px] text-slate-500">
                  Click &ldquo;Hear Voice&rdquo; for free Gemini TTS preview
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {audioBlueprint.voice_profiles.map((vp, idx) => {
                  const key = `vp-${idx}`;
                  return (
                    <div
                      key={vp.character_name}
                      className="rounded-lg bg-[#090e1a] border border-slate-800 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-xs font-semibold text-slate-100">
                            {vp.character_name}
                          </h3>
                          <p className="text-[11px] text-teal-300 mt-0.5">{vp.voice_type}</p>
                        </div>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">
                          {vp.pitch} · {vp.pace}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        <strong className="text-slate-300">Delivery:</strong> {vp.delivery}
                      </p>
                      <p className="text-xs text-amber-200/95 bg-slate-900/90 border border-slate-800 rounded px-2.5 py-1.5 italic">
                        &ldquo;{vp.sample_line}&rdquo;
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setPlayingAudioId(key);
                            void speakStudioVoice(
                              vp.sample_line,
                              'en',
                              vp.character_name.toLowerCase().includes('guard') ? 'Charon' : 'Kore',
                              vp.delivery,
                              () => setPlayingAudioId(null),
                            );
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[11px] font-medium text-amber-300"
                        >
                          <Mic className="h-3 w-3" />
                          <span>{playingAudioId === key ? 'Speaking...' : 'Hear Voice'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => copyQuick(key, vp.elevenlabs_prompt)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200"
                        >
                          {copiedId === key ? (
                            <Check className="h-3 w-3 text-emerald-400" />
                          ) : (
                            <Copy className="h-3 w-3 text-teal-400" />
                          )}
                          <span>{copiedId === key ? 'Copied' : 'Copy ElevenLabs Prompt'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* 4. CHARACTER IDENTITY LOCKS WITH UNIQUE GENERATED PORTRAITS */}
        <section className="rounded-xl studio-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Character Identity Locks (Visual Reference Portraits)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Every character displays a visual portrait so you can match faces, glasses, and outfits across all shots—upload your own anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={addCharacter}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Character</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {styleGuide.character_locks.map((char, idx) => {
              const editKey = `char-${char.id}`;
              const resolved = resolveCharacterVisual(char, idx);
              return (
                <div
                  key={char.id}
                  className="rounded-xl bg-[#0B1120] border border-slate-800/90 overflow-hidden flex flex-col"
                >
                  {/* Visual Portrait Header */}
                  <div className="relative aspect-[16/9] bg-slate-950 border-b border-slate-800 overflow-hidden group">
                    {resolved.isCustomUpload ? (
                      <img
                        src={resolved.src}
                        alt={char.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <VisualCropImage
                        src={resolved.src}
                        alt={char.name}
                        quadrant={resolved.quadrant}
                        className="w-full h-full"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-transparent pt-8 pb-2.5 px-3">
                      <p className="text-xs font-semibold text-white">{char.name}</p>
                      <p className="text-[10px] text-amber-300/90">{resolved.caption}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingImageKey(editingImageKey === editKey ? null : editKey);
                        setImageUrlDraft(char.image_url ?? '');
                      }}
                      className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-950/85 border border-slate-700 text-[10px] text-slate-200 hover:text-amber-300"
                    >
                      <ImagePlus className="h-3 w-3" />
                      <span>Change Portrait</span>
                    </button>
                  </div>

                  <div className="p-3.5 space-y-2.5 flex-1">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={char.name}
                          onChange={(e) => updateCharacter(char.id, 'name', e.target.value)}
                          aria-label="Character name"
                          className="flex-1 rounded-md bg-[#111827] border border-slate-800 px-2.5 py-1 text-sm font-medium text-slate-100 focus:outline-none focus:border-amber-500/70"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setEditingImageKey(editingImageKey === editKey ? null : editKey);
                            setImageUrlDraft(char.image_url ?? '');
                          }}
                          className="p-1.5 rounded-md text-slate-400 hover:text-amber-300 hover:bg-slate-800/70"
                          title="Set reference image"
                        >
                          <ImagePlus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCharacter(char.id)}
                          aria-label={`Remove ${char.name}`}
                          className="p-1.5 rounded-md text-slate-500 hover:text-rose-400 hover:bg-slate-800/70 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      {editingImageKey === editKey && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <input
                            type="url"
                            value={imageUrlDraft}
                            onChange={(e) => setImageUrlDraft(e.target.value)}
                            placeholder="Paste image URL..."
                            className="flex-1 min-w-[120px] rounded bg-[#111827] border border-slate-700 px-2 py-1 text-[11px] text-slate-200"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              updateCharacter(char.id, 'image_url', imageUrlDraft.trim());
                              setEditingImageKey(null);
                            }}
                            className="px-2 py-1 rounded bg-amber-500 text-slate-950 text-[11px] font-semibold"
                          >
                            Save
                          </button>
                          <label className="px-2 py-1 rounded bg-slate-800 text-slate-200 text-[11px] cursor-pointer hover:bg-slate-700">
                            Upload
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleFileUpload(e.target.files?.[0], (url) =>
                                  updateCharacter(char.id, 'image_url', url),
                                )
                              }
                            />
                          </label>
                        </div>
                      )}
                    </div>

                    <textarea
                      rows={4}
                      value={char.description}
                      onChange={(e) => updateCharacter(char.id, 'description', e.target.value)}
                      aria-label={`${char.name} description`}
                      className="w-full rounded-lg studio-input px-3 py-2 text-xs text-slate-200 leading-relaxed"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. ENVIRONMENT SET LOCKS WITH 4 UNIQUE VISUAL SET PLATES */}
        <section className="rounded-xl studio-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Environment &amp; Set Locks (Unique Scene Plates)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Each filming location has its own dedicated visual set plate so architecture and lighting stay locked between cuts.
              </p>
            </div>
            <button
              type="button"
              onClick={addEnvironment}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Set</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {styleGuide.environment_set_locks.map((env, idx) => {
              const editKey = `env-${env.id}`;
              const resolved = resolveEnvironmentVisual(env, idx);
              return (
                <div
                  key={env.id}
                  className="rounded-xl bg-[#0B1120] border border-slate-800/90 overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[16/9] bg-slate-900 border-b border-slate-800 overflow-hidden">
                    {resolved.isCustomUpload ? (
                      <img
                        src={resolved.src}
                        alt={env.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <VisualCropImage
                        src={resolved.src}
                        alt={env.name}
                        quadrant={resolved.quadrant}
                        className="w-full h-full"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-transparent pt-8 pb-2.5 px-3">
                      <p className="text-xs font-semibold text-white">{env.name}</p>
                      <p className="text-[10px] text-amber-300/90">{resolved.caption}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingImageKey(editingImageKey === editKey ? null : editKey);
                        setImageUrlDraft(env.image_url ?? '');
                      }}
                      className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-950/85 border border-slate-700 text-[10px] text-slate-200 hover:text-amber-300"
                    >
                      <ImagePlus className="h-3 w-3" />
                      Set Photo
                    </button>
                  </div>

                  <div className="p-3.5 space-y-2.5 flex-1">
                    {editingImageKey === editKey && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <input
                          type="url"
                          value={imageUrlDraft}
                          onChange={(e) => setImageUrlDraft(e.target.value)}
                          placeholder="Paste set photo URL..."
                          className="flex-1 min-w-[120px] rounded bg-[#111827] border border-slate-700 px-2 py-1 text-[11px] text-slate-200"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            updateEnvironment(env.id, 'image_url', imageUrlDraft.trim());
                            setEditingImageKey(null);
                          }}
                          className="px-2 py-1 rounded bg-amber-500 text-slate-950 text-[11px] font-semibold"
                        >
                          Save
                        </button>
                        <label className="px-2 py-1 rounded bg-slate-800 text-slate-200 text-[11px] cursor-pointer hover:bg-slate-700">
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileUpload(e.target.files?.[0], (url) =>
                                updateEnvironment(env.id, 'image_url', url),
                              )
                            }
                          />
                        </label>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={env.name}
                        onChange={(e) => updateEnvironment(env.id, 'name', e.target.value)}
                        aria-label="Environment name"
                        className="flex-1 rounded-md bg-[#111827] border border-slate-800 px-2.5 py-1 text-sm font-medium text-slate-100 focus:outline-none focus:border-amber-500/70"
                      />
                      <button
                        type="button"
                        onClick={() => removeEnvironment(env.id)}
                        aria-label={`Remove ${env.name}`}
                        className="p-1.5 rounded-md text-slate-500 hover:text-rose-400 hover:bg-slate-800/70 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={env.description}
                      onChange={(e) => updateEnvironment(env.id, 'description', e.target.value)}
                      aria-label={`${env.name} description`}
                      className="w-full rounded-md bg-[#111827] border border-slate-800 px-3 py-2 text-xs text-slate-300 leading-relaxed focus:outline-none focus:border-amber-500/70"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        </>
        )}
      </div>
    </div>
  );
}
