import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Camera,
  Clapperboard,
  Film,
  Lightbulb,
  Move,
  Palette,
  Scissors,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import type { ShotPackage } from '../types/shotPackage';
import type { FindingCorrection, VideoAnalysisPackage } from '../types/studioEcosystem';
import {
  detectVideoCinematography,
  getPackageCoverUrl,
  type DetectedTechnique,
} from '../utils/shotLogic';
import { CINEMATOGRAPHY_LEARNING_REFS } from '../data/cinematographyCatalogue';
import { DimensionUsedInVideoPanel } from './libraries/DimensionUsedInVideoPanel';
import {
  CINEMA_VISUALS,
  getVisualsByCategory,
  STUDIO_PLATES,
  VISUAL_BY_ID,
  type AudioSubcategory,
} from '../data/cinemaVisuals';
import {
  stopAllStudioAudio,
  subscribeActiveAudioPreset,
} from '../utils/audioSynth';
import { VisualCropImage, VisualTile } from './VisualTile';

interface CinematographyGuideViewProps {
  pkg: ShotPackage;
  allPackages?: ShotPackage[];
  unifiedAnalysis?: VideoAnalysisPackage;
  copiedKey?: string | null;
  onSelectPackage?: (packageId: string) => void;
  onCopyText?: (key: string, text: string, label: string) => void;
  onSaveFindingCorrection?: (videoId: string, correction: FindingCorrection) => void;
  onJumpToShot: (shotNumber: number) => void;
}

type GuideTab = 'masterclass' | 'in_this_video';

type SectionFilter =
  | 'all'
  | 'shot_size'
  | 'camera_angle'
  | 'camera_motion'
  | 'lighting'
  | 'lens'
  | 'cut_type'
  | 'cinema_style'
  | 'audio_sound'
  | 'catalogue';

type AudioSubFilter = 'all' | AudioSubcategory;

const AUDIO_SUB_FILTERS: Array<{ id: AudioSubFilter; label: string }> = [
  { id: 'all', label: 'All Sounds' },
  { id: 'score', label: 'Score & Music' },
  { id: 'ambience', label: 'Ambience & Room Tone' },
  { id: 'vfx', label: 'Magic & Sci-Fi VFX' },
  { id: 'foley', label: 'Foley & Impacts' },
  { id: 'transition', label: 'Transitions & Risers' },
  { id: 'dialogue', label: 'Dialogue & Voices' },
];

const CATEGORY_ORDER: Array<{
  key: DetectedTechnique['category'];
  label: string;
  barColor: string;
}> = [
  { key: 'shot_size', label: 'Shot Sizes Used', barColor: 'bg-amber-400' },
  { key: 'camera_angle', label: 'Camera Angles Used', barColor: 'bg-sky-400' },
  { key: 'camera_motion', label: 'Camera Movements Used', barColor: 'bg-teal-400' },
  { key: 'lighting', label: 'Lighting Setups Used', barColor: 'bg-violet-400' },
  { key: 'lens', label: 'Lenses & Focal Lengths Used', barColor: 'bg-emerald-400' },
  { key: 'cut_type', label: 'Cuts & Transitions Used', barColor: 'bg-rose-400' },
];

function resolveVisualForDetected(tech: DetectedTechnique) {
  if (VISUAL_BY_ID[tech.id]) return VISUAL_BY_ID[tech.id];
  const lower = tech.name.toLowerCase();
  if (tech.category === 'cut_type') {
    if (lower.includes('match')) return VISUAL_BY_ID['cut-match'];
    if (lower.includes('whip')) return VISUAL_BY_ID['cut-whip'];
    if (lower.includes('dissolve') || lower.includes('fade')) return VISUAL_BY_ID['cut-dissolve'];
    if (lower.includes('j-cut')) return VISUAL_BY_ID['cut-jcut'];
    if (lower.includes('l-cut')) return VISUAL_BY_ID['cut-lcut'];
    return VISUAL_BY_ID['cut-hard'];
  }
  return VISUAL_BY_ID['size-ms'];
}

export function CinematographyGuideView({
  pkg,
  allPackages,
  unifiedAnalysis,
  copiedKey,
  onSelectPackage,
  onCopyText,
  onSaveFindingCorrection,
  onJumpToShot,
}: CinematographyGuideViewProps) {
  const [tab, setTab] = useState<GuideTab>('masterclass');
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');
  const [audioSubFilter, setAudioSubFilter] = useState<AudioSubFilter>('all');
  const [playingPreset, setPlayingPreset] = useState<string | null>(null);
  const [coverError, setCoverError] = useState(false);
  const [highlightedRefId, setHighlightedRefId] = useState<string | null>(null);

  const detected = useMemo(() => detectVideoCinematography(pkg), [pkg]);
  const rawCoverUrl = getPackageCoverUrl(pkg);
  const coverUrl = !coverError && rawCoverUrl ? rawCoverUrl : STUDIO_PLATES.lockerStudyImg;

  useEffect(() => {
    setCoverError(false);
  }, [pkg.id, rawCoverUrl]);

  useEffect(() => {
    return subscribeActiveAudioPreset((preset) => setPlayingPreset(preset));
  }, []);

  const shotSizes = useMemo(() => getVisualsByCategory('shot_size'), []);
  const angles = useMemo(() => getVisualsByCategory('camera_angle'), []);
  const motions = useMemo(() => getVisualsByCategory('camera_motion'), []);
  const lightings = useMemo(() => getVisualsByCategory('lighting'), []);
  const lenses = useMemo(() => getVisualsByCategory('lens'), []);
  const cuts = useMemo(() => getVisualsByCategory('cut_type'), []);
  const styles = useMemo(() => getVisualsByCategory('cinema_style'), []);
  const audioSounds = useMemo(() => getVisualsByCategory('audio_sound'), []);

  const visibleAudioSounds = useMemo(() => {
    if (audioSubFilter === 'all') return audioSounds;
    return audioSounds.filter((entry) => entry.audioSubcategory === audioSubFilter);
  }, [audioSounds, audioSubFilter]);

  const sectionFilters = useMemo<Array<{ id: SectionFilter; label: string }>>(
    () => [
      { id: 'all', label: `All Visual Guides (${CINEMA_VISUALS.length})` },
      { id: 'shot_size', label: `1. Shot Sizes (${shotSizes.length})` },
      { id: 'camera_angle', label: `2. Angles (${angles.length})` },
      { id: 'camera_motion', label: `3. Movements (${motions.length})` },
      { id: 'lighting', label: `4. Lighting (${lightings.length})` },
      { id: 'lens', label: `5. Lenses (${lenses.length})` },
      { id: 'cut_type', label: `6. Editing Cuts (${cuts.length})` },
      { id: 'cinema_style', label: `7. Film Styles (${styles.length})` },
      { id: 'audio_sound', label: `8. Audio & Sound (${audioSounds.length})` },
      { id: 'catalogue', label: `9. Reference Handbook (${CINEMATOGRAPHY_LEARNING_REFS.length})` },
    ],
    [
      shotSizes.length,
      angles.length,
      motions.length,
      lightings.length,
      lenses.length,
      cuts.length,
      styles.length,
      audioSounds.length,
    ],
  );

  const showSection = (id: SectionFilter) => sectionFilter === 'all' || sectionFilter === id;

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden px-4 sm:px-6 lg:px-8 py-6 studio-scroll">
      <div className="max-w-7xl mx-auto space-y-6 pb-20 min-w-0">
        {/* Header + Tabs (wrapping & min-w-0 guaranteed so nothing clips!) */}
        <div className="border-b border-slate-800/90 pb-4 space-y-4 min-w-0">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-400">
              Visual Film &amp; Sound School · Built for Beginners
            </p>
            <h1 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-100 tracking-tight break-words">
              Visual Cinematography &amp; Sound Studio
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-400 max-w-3xl leading-relaxed">
              Every shot size, camera angle, animated camera move, lighting setup, lens, editing
              cut, film style, and playable audio sample ({audioSounds.length} sound &amp; voice
              previews with ElevenLabs recipes) is displayed as a big visual picture with a clear
              plain-English explanation docked below—ready for Google Flow Omni, Seedance 2.5,
              Muse 2, Happywon, Maggi, Veo, Kling, and Runway.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 border-b border-slate-800/80 -mb-4">
            <button
              type="button"
              onClick={() => setTab('masterclass')}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${
                tab === 'masterclass'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Visual Masterclass ({CINEMA_VISUALS.length} Picture Cards)</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('in_this_video')}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${
                tab === 'in_this_video'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Clapperboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Used in This Video ({detected.length} detected)</span>
            </button>
          </div>
        </div>

        {tab === 'masterclass' ? (
          <div className="space-y-12 pt-1 min-w-0">
            {/* Quick Category Filter Bar */}
            <div className="flex flex-wrap items-center gap-2">
              {sectionFilters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSectionFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    sectionFilter === f.id
                      ? 'bg-amber-500/15 border-amber-500/60 text-amber-300'
                      : 'bg-[#111827] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* 1. SHOT SIZES */}
            {showSection('shot_size') && (
              <section className="space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Film className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-slate-100">
                      1. Shot Sizes — How Close Is the Camera?
                    </h2>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">
                    ECU → EWS + POV / OTS
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {shotSizes.map((entry) => (
                    <VisualTile key={entry.id} entry={entry} variant="card" />
                  ))}
                </div>
              </section>
            )}

            {/* 2. CAMERA ANGLES */}
            {showSection('camera_angle') && (
              <section className="space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Camera className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-slate-100">
                      2. Camera Angles — Where Is the Camera Positioned?
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400">
                    Looking up adds power · Looking down creates vulnerability
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {angles.map((entry) => (
                    <VisualTile key={entry.id} entry={entry} variant="card" />
                  ))}
                </div>

                {/* Compact Side-View Elevation Visual Cheat-Sheet */}
                <div className="rounded-xl bg-[#111827] border border-slate-800/90 p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                  <div className="md:col-span-1 space-y-1.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-sky-400">
                      Beginner Cheat Diagram
                    </p>
                    <h3 className="text-sm font-semibold text-slate-100">
                      Camera Height vs. Emotion
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Place the camera <strong className="text-teal-300">low</strong> to make a hero
                      or villain tower above you, at <strong className="text-amber-300">eye-level</strong>{' '}
                      for honest empathy, or <strong className="text-sky-300">high</strong> to make
                      someone look cornered.
                    </p>
                  </div>
                  <svg
                    viewBox="0 0 420 130"
                    className="md:col-span-2 w-full h-auto max-h-36"
                    role="img"
                    aria-label="Side-view diagram comparing High-Angle, Eye-Level, and Low-Angle camera heights"
                  >
                    <rect width="420" height="130" rx="8" fill="#0B1120" />
                    <line x1="20" y1="114" x2="400" y2="114" stroke="#334155" strokeWidth="1.5" />
                    <circle cx="345" cy="54" r="11" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
                    <path d="M329 114 L334 69 L356 69 L361 114 Z" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
                    <text x="345" y="126" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">SUBJECT</text>

                    <line x1="155" y1="22" x2="334" y2="52" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="4 3" />
                    <rect x="122" y="13" width="32" height="16" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
                    <text x="16" y="24" fill="#38BDF8" fontSize="10" fontFamily="monospace">HIGH-ANGLE</text>

                    <line x1="155" y1="54" x2="332" y2="54" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4 3" />
                    <rect x="122" y="46" width="32" height="16" rx="3" fill="#0F172A" stroke="#F59E0B" strokeWidth="1.5" />
                    <text x="16" y="57" fill="#F59E0B" fontSize="10" fontFamily="monospace">EYE-LEVEL</text>

                    <line x1="155" y1="98" x2="334" y2="58" stroke="#2DD4BF" strokeWidth="1.5" strokeDasharray="4 3" />
                    <rect x="122" y="90" width="32" height="16" rx="3" fill="#0F172A" stroke="#2DD4BF" strokeWidth="1.5" />
                    <text x="16" y="101" fill="#2DD4BF" fontSize="10" fontFamily="monospace">LOW-ANGLE</text>
                  </svg>
                </div>
              </section>
            )}

            {/* 3. CAMERA MOVEMENTS */}
            {showSection('camera_motion') && (
              <section className="space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Move className="h-4 w-4 text-teal-400 shrink-0" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-slate-100">
                      3. Camera Movements — How Does the Camera Travel?
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400">
                    Tip: Name only ONE primary camera move per AI video shot
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {motions.map((entry) => (
                    <VisualTile key={entry.id} entry={entry} variant="card" showMotionLoop />
                  ))}
                </div>
              </section>
            )}

            {/* 4. LIGHTING SETUPS */}
            {showSection('lighting') && (
              <section className="space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Lightbulb className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-slate-100">
                      4. Lighting Setups &amp; Color Temperature
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400">
                    Warm (2700K amber) vs. Cool (4800K–6500K teal/blue)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {lightings.map((entry) => (
                    <VisualTile key={entry.id} entry={entry} variant="card" />
                  ))}
                </div>
              </section>
            )}

            {/* 5. LENSES */}
            {showSection('lens') && (
              <section className="space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-slate-100">
                      5. Lenses &amp; Background Blur (24mm vs. 50mm vs. 85mm)
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400">
                    Wider = more room &amp; speed · Telephoto = creamy portrait blur
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {lenses.map((entry) => (
                    <VisualTile key={entry.id} entry={entry} variant="card" />
                  ))}
                </div>
              </section>
            )}

            {/* 6. CUTS & TRANSITIONS */}
            {showSection('cut_type') && (
              <section className="space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Scissors className="h-4 w-4 text-rose-400 shrink-0" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-slate-100">
                      6. Editing Cuts &amp; Transitions ({cuts.length} Visual Guides)
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400">
                    Hard Cut, Match Cut, Whip-Pan, Cross-Dissolve, J-Cut &amp; L-Cut
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {cuts.map((entry) => (
                    <VisualTile key={entry.id} entry={entry} variant="card" />
                  ))}
                </div>
              </section>
            )}

            {/* 7. CINEMATOGRAPHY STYLES */}
            {showSection('cinema_style') && (
              <section className="space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Palette className="h-4 w-4 text-violet-400 shrink-0" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-slate-100">
                      7. Major Cinematography Styles &amp; Visual Worlds
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400">
                    Lock one visual world across every shot for film-grade continuity
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {styles.map((entry) => (
                    <VisualTile key={entry.id} entry={entry} variant="card" />
                  ))}
                </div>
              </section>
            )}

            {/* 8. EXPANDED AUDIO, SCORE, FOLEY & DIALOGUE STUDIO (24 PLAYABLE SAMPLES) */}
            {showSection('audio_sound') && (
              <section className="space-y-5 min-w-0">
                <div className="rounded-xl bg-[#111827] border border-teal-500/30 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <Volume2 className="h-4 w-4 text-teal-400 shrink-0" aria-hidden="true" />
                        <h2 className="text-base font-semibold text-slate-100">
                          8. Audio, Score, Foley &amp; Dialogue Sound Studio ({audioSounds.length} Playable Samples)
                        </h2>
                      </div>
                      <p className="text-xs text-slate-400">
                        Click <strong className="text-teal-300">Play Sample</strong> on any card to
                        audition synthesized Web Audio SFX, musical scores, room tones, transitions,
                        and character voices right in your browser—plus ready-to-paste ElevenLabs
                        prompts &amp; target mix dB levels.
                      </p>
                    </div>

                    {playingPreset && (
                      <button
                        type="button"
                        onClick={() => stopAllStudioAudio()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/60 text-rose-200 hover:bg-rose-500/30 text-xs font-semibold shrink-0"
                      >
                        <Square className="h-3 w-3 fill-current" />
                        <span>Stop Playing Audio</span>
                      </button>
                    )}
                  </div>

                  {/* Audio Subcategory Filter Pills */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {AUDIO_SUB_FILTERS.map((sub) => {
                      const count =
                        sub.id === 'all'
                          ? audioSounds.length
                          : audioSounds.filter((a) => a.audioSubcategory === sub.id).length;
                      const active = audioSubFilter === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setAudioSubFilter(sub.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-teal-500/20 border-teal-400 text-teal-200'
                              : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                          }`}
                        >
                          {sub.label} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {visibleAudioSounds.map((entry) => (
                    <VisualTile key={entry.id} entry={entry} variant="card" />
                  ))}
                </div>
              </section>
            )}
            {/* 9. STRUCTURED GLOBAL LEARNING CATALOGUE — COMPOSITION, FOCUS & GENRES */}
            {(sectionFilter === 'all' || sectionFilter === 'catalogue') && (
              <section className="space-y-4 min-w-0 pt-2 border-t border-slate-800/80">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-slate-100">
                      9. Complete Cinematography Reference Catalogue (Composition, Focus &amp; Genres)
                    </h2>
                  </div>
                  <span className="font-mono text-[11px] text-emerald-400">
                    Global Learning Catalogue · {CINEMATOGRAPHY_LEARNING_REFS.length} structured guides
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {CINEMATOGRAPHY_LEARNING_REFS.map((ref) => (
                    <article
                      key={ref.id}
                      className={`rounded-xl p-4 border space-y-2.5 transition-colors ${
                        highlightedRefId === ref.id
                          ? 'bg-[#111827] border-amber-400 ring-1 ring-amber-400/30'
                          : 'bg-[#111827] border-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] font-mono uppercase text-amber-400">
                            {ref.category} {ref.code ? `· ${ref.code}` : ''}
                          </p>
                          <h3 className="text-sm font-semibold text-slate-100 mt-0.5">{ref.name}</h3>
                        </div>
                        {onCopyText && (
                          <button
                            type="button"
                            onClick={() =>
                              onCopyText(
                                `cine-ref-${ref.id}`,
                                ref.aiRecreationPrompt,
                                `${ref.name} AI prompt`,
                              )
                            }
                            className="px-2 py-1 rounded bg-[#0B1120] border border-slate-700 hover:border-amber-400 text-[10px] text-slate-200 shrink-0"
                          >
                            {copiedKey === `cine-ref-${ref.id}` ? 'Copied' : 'Copy Prompt'}
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{ref.definition}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        <div className="rounded bg-[#0B1120] border border-slate-800/80 p-2">
                          <span className="font-mono text-[9px] text-emerald-400 block">SIMPLE</span>
                          <span className="text-slate-300">{ref.simpleExplanation}</span>
                        </div>
                        <div className="rounded bg-[#0B1120] border border-slate-800/80 p-2">
                          <span className="font-mono text-[9px] text-sky-400 block">PROFESSIONAL</span>
                          <span className="text-slate-400">{ref.professionalExplanation}</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        <strong className="text-slate-200">When to use: </strong>
                        {ref.whenToUse} · <strong className="text-rose-300">Avoid: </strong>
                        {ref.commonMistakes[0]}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          /* TAB 2: USED IN THIS VIDEO — UNIFIED VIDEO ANALYSIS + VISUAL THUMBNAIL BREAKDOWN */
          <div className="space-y-6 pt-2 min-w-0">
            {unifiedAnalysis && allPackages && onSelectPackage && onCopyText && onSaveFindingCorrection && (
              <DimensionUsedInVideoPanel
                dimension="cinematography"
                dimensionLabel="Cinematography"
                analysis={unifiedAnalysis}
                allPackages={allPackages}
                onSelectPackage={onSelectPackage}
                onJumpToShot={onJumpToShot}
                onOpenLearningRef={(refId) => {
                  setHighlightedRefId(refId);
                  setSectionFilter('catalogue');
                  setTab('masterclass');
                }}
                onCopyText={onCopyText}
                copiedKey={copiedKey ?? null}
                onSaveFindingCorrection={onSaveFindingCorrection}
              />
            )}

            {/* Active Video Visual Case Study Banner */}
            <section className="rounded-xl bg-[#111827] border border-slate-800/90 overflow-hidden grid grid-cols-1 lg:grid-cols-5">
              <div className="lg:col-span-2 bg-[#0B1120] relative min-h-[210px]">
                <img
                  src={coverUrl}
                  alt={`Visual cover frame for ${pkg.title}`}
                  onError={() => setCoverError(true)}
                  className="w-full h-full object-cover block"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-transparent p-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
                    Active Video Reference
                  </span>
                  <p className="text-xs font-medium text-white truncate">{pkg.title}</p>
                </div>
              </div>
              <div className="lg:col-span-3 p-5 space-y-3 min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-amber-400">
                  Visual Cinematography Audit · {pkg.shots.length} Shots Analyzed
                </p>
                <h2 className="text-base font-semibold text-slate-100">{pkg.title}</h2>
                <div className="space-y-2 text-xs text-slate-300 leading-relaxed">
                  <p>
                    <span className="text-slate-400 font-medium">Render Look: </span>
                    {pkg.style_guide.visual_medium_and_render_look}
                  </p>
                  <p>
                    <span className="text-slate-400 font-medium">Lighting Strategy: </span>
                    {pkg.style_guide.lighting_rig_and_key_direction}
                  </p>
                  <p>
                    <span className="text-slate-400 font-medium">Color Mood: </span>
                    {pkg.style_guide.color_palette_and_contrast}
                  </p>
                </div>
              </div>
            </section>

            {/* Auto-Detected Techniques Grouped with Visual Preview Thumbnails & Clickable Shots */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {CATEGORY_ORDER.map((group) => {
                const items = detected.filter((d) => d.category === group.key);
                if (items.length === 0) return null;
                return (
                  <section
                    key={group.key}
                    className="rounded-xl bg-[#111827] border border-slate-800/90 p-5 space-y-4 min-w-0"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5 gap-2">
                      <h3 className="text-sm font-semibold text-slate-100">{group.label}</h3>
                      <span className="font-mono text-[11px] text-slate-500 shrink-0">
                        {items.length} detected
                      </span>
                    </div>

                    <div className="space-y-4">
                      {items.map((tech) => {
                        const visual = resolveVisualForDetected(tech);
                        return (
                          <div
                            key={tech.id}
                            className="flex flex-col sm:flex-row gap-3 rounded-lg bg-[#0B1120] border border-slate-800/80 p-3 min-w-0"
                          >
                            {visual && (
                              <div className="w-full sm:w-28 shrink-0 rounded-md overflow-hidden border border-slate-800 aspect-video sm:aspect-[16/10] self-start">
                                <VisualCropImage
                                  src={visual.imageSrc}
                                  alt={visual.name}
                                  quadrant={visual.quadrant}
                                  className="w-full h-full"
                                />
                              </div>
                            )}

                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-semibold text-slate-100">{tech.name}</span>
                                <span className="font-mono tabular-nums text-amber-400 shrink-0">
                                  {tech.shotNumbers.length} ({tech.percentage}%)
                                </span>
                              </div>

                              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${group.barColor}`}
                                  style={{ width: `${Math.max(4, tech.percentage)}%` }}
                                />
                              </div>

                              <p className="text-[11px] text-slate-400 leading-relaxed">
                                {tech.whyUsed}
                              </p>

                              <div className="flex flex-wrap items-center gap-1 pt-0.5">
                                {tech.shotNumbers.slice(0, 8).map((num) => (
                                  <button
                                    key={num}
                                    type="button"
                                    onClick={() => onJumpToShot(num)}
                                    className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-[#111827] border border-slate-800 hover:border-amber-500/60 font-mono text-[10px] text-slate-300 hover:text-amber-300 transition-colors"
                                  >
                                    <span>S{String(num).padStart(2, '0')}</span>
                                    <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
                                  </button>
                                ))}
                                {tech.shotNumbers.length > 8 && (
                                  <span className="text-[10px] font-mono text-slate-500">
                                    +{tech.shotNumbers.length - 8} more
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
