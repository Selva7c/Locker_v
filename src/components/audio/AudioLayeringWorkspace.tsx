import { useEffect, useId, useRef, useState } from 'react';
import {
  Headphones,
  Layers,
  Play,
  Sliders,
  Square,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AUDIO_MIXING_LESSONS, TEMPLE_LAYERING_TRACKS } from '../../data/audioSceneMappings';
import { validateAudioUploadFile } from '../../utils/audioLibraryLogic';
import { AudioVisualImage } from './AudioVisualImage';
import { notifyAudioPlayerStarted } from './AudioSamplePlayer';

interface LayerState {
  enabled: boolean;
  volume: number;
  customUrl?: string;
  customFileName?: string;
}

export function AudioLayeringWorkspace() {
  const workspaceId = useId();
  const [layerStates, setLayerStates] = useState<Record<string, LayerState>>(() => {
    const initial: Record<string, LayerState> = {};
    for (const track of TEMPLE_LAYERING_TRACKS) {
      initial[track.id] = { enabled: true, volume: track.defaultVolume };
    }
    return initial;
  });

  const [isPlayingMix, setIsPlayingMix] = useState(false);
  const [soloTrackId, setSoloTrackId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const audioRefs = useRef<Record<string, HTMLAudioElement | null>>({});

  const enabledCount = TEMPLE_LAYERING_TRACKS.filter((t) => layerStates[t.id]?.enabled).length;
  const allTracksHaveFiles = TEMPLE_LAYERING_TRACKS.every((t) =>
    Boolean(layerStates[t.id]?.customUrl || t.sampleUrl),
  );
  const canPlayCombined = allTracksHaveFiles && enabledCount > 0;

  // Sync live volume & mute changes smoothly while playing
  useEffect(() => {
    for (const track of TEMPLE_LAYERING_TRACKS) {
      const el = audioRefs.current[track.id];
      const st = layerStates[track.id];
      if (!el || !st) continue;
      const shouldHear = soloTrackId ? soloTrackId === track.id : st.enabled;
      el.volume = shouldHear ? st.volume : 0;
    }
  }, [layerStates, soloTrackId]);

  // Stop all layer stems cleanly on unmount
  useEffect(() => {
    const refs = audioRefs.current;
    return () => {
      for (const el of Object.values(refs)) {
        if (el) {
          el.pause();
          el.currentTime = 0;
        }
      }
    };
  }, []);

  const stopAllLayers = () => {
    for (const el of Object.values(audioRefs.current)) {
      if (el) {
        el.pause();
        el.currentTime = 0;
      }
    }
    setIsPlayingMix(false);
    setSoloTrackId(null);
  };

  const handleToggleCombinedMix = async () => {
    if (isPlayingMix && !soloTrackId) {
      stopAllLayers();
      return;
    }
    if (!canPlayCombined) return;
    stopAllLayers();
    notifyAudioPlayerStarted(workspaceId);
    setSoloTrackId(null);

    const startPromises: Promise<void>[] = [];
    for (const track of TEMPLE_LAYERING_TRACKS) {
      const el = audioRefs.current[track.id];
      const st = layerStates[track.id];
      if (!el || !st) continue;
      el.currentTime = 0;
      el.loop = true;
      el.volume = st.enabled ? st.volume : 0;
      startPromises.push(el.play().catch(() => {}));
    }
    await Promise.all(startPromises);
    setIsPlayingMix(true);
  };

  const handleSoloPlayTrack = async (trackId: string) => {
    if (soloTrackId === trackId) {
      stopAllLayers();
      return;
    }
    stopAllLayers();
    notifyAudioPlayerStarted(workspaceId);
    const el = audioRefs.current[trackId];
    const st = layerStates[trackId];
    if (!el || !st) return;
    el.currentTime = 0;
    el.loop = true;
    el.volume = st.volume;
    try {
      await el.play();
      setSoloTrackId(trackId);
      setIsPlayingMix(true);
    } catch {
      stopAllLayers();
    }
  };

  const applyPreset = (enabledIds: string[]) => {
    const set = new Set(enabledIds);
    setLayerStates((prev) => {
      const next = { ...prev };
      for (const track of TEMPLE_LAYERING_TRACKS) {
        next[track.id] = {
          ...prev[track.id],
          enabled: set.has(track.id),
        };
      }
      return next;
    });
  };

  const handleReplaceStem = (trackId: string, file: File) => {
    setUploadError(null);
    const check = validateAudioUploadFile(file);
    if (!check.ok) {
      setUploadError(check.error);
      return;
    }
    stopAllLayers();
    const url = URL.createObjectURL(file);
    setLayerStates((prev) => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        enabled: true,
        customUrl: url,
        customFileName: file.name,
      },
    }));
  };

  return (
    <div className="space-y-8">
      {/* Hidden synchronized HTML5 audio stems */}
      <div className="hidden" aria-hidden="true">
        {TEMPLE_LAYERING_TRACKS.map((track) => (
          <audio
            key={track.id}
            ref={(el) => {
              audioRefs.current[track.id] = el;
            }}
            src={layerStates[track.id]?.customUrl ?? track.sampleUrl}
            preload="auto"
          />
        ))}
      </div>

      {/* Hero Scene Banner: Ancient Temple Interior */}
      <section className="rounded-xl overflow-hidden border border-slate-800 bg-[#0F172A]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 relative min-h-[210px] bg-slate-950">
            <AudioVisualImage
              visual={{
                plate: 'spiritual_horror_quad',
                quadrant: 'tl',
                alt: 'Ancient South Indian granite temple corridor lit by brass oil lamps and suspended bronze bells',
              }}
              className="w-full h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#0F172A]" />
            <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-slate-950/85 border border-slate-700/80 text-[11px] font-mono text-amber-300">
              EXAMPLE SCENE · ANCIENT TEMPLE INTERIOR
            </div>
          </div>

          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Interactive 6-Layer Cinema Sound Console</span>
              </div>
              <h2 className="text-lg sm:text-xl font-semibold text-slate-100">
                Hear How Professional Film Audio Is Built in Layers
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Real cinema never relies on a single flat audio clip. Toggle individual layers on or
                off, ride each volume fader live, or solo any track to hear how Dialogue, Foley,
                Ambience, Sound Effects, Score, and Spatial Reverb interlock inside an ancient stone
                temple.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={!canPlayCombined}
                onClick={handleToggleCombinedMix}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-colors disabled:opacity-45 ${
                  isPlayingMix && !soloTrackId
                    ? 'bg-rose-500 hover:bg-rose-400 text-slate-950'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                }`}
              >
                {isPlayingMix && !soloTrackId ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Stop Combined Mix</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Play Combined Scene Mix ({enabledCount}/6 Layers)</span>
                  </>
                )}
              </button>

              {isPlayingMix && soloTrackId && (
                <button
                  type="button"
                  onClick={stopAllLayers}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200"
                >
                  <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span>Stop Solo</span>
                </button>
              )}

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => applyPreset(TEMPLE_LAYERING_TRACKS.map((t) => t.id))}
                  className="px-2.5 py-1.5 rounded bg-[#0B1120] border border-slate-800 hover:border-slate-600 text-slate-300"
                >
                  All 6 Layers
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(['temple-dialogue', 'temple-foley'])}
                  className="px-2.5 py-1.5 rounded bg-[#0B1120] border border-slate-800 hover:border-slate-600 text-slate-300"
                >
                  Dry (No Ambience/Score)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(['temple-ambience', 'temple-sfx', 'temple-score', 'temple-spatial'])}
                  className="px-2.5 py-1.5 rounded bg-[#0B1120] border border-slate-800 hover:border-slate-600 text-slate-300"
                >
                  World Bed Only
                </button>
              </div>
            </div>

            {uploadError && (
              <p role="alert" className="text-xs text-rose-400">
                {uploadError}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 6 Stacked Layer Track Lanes */}
      <section aria-label="Temple scene audio layers" className="space-y-2.5">
        {TEMPLE_LAYERING_TRACKS.map((track) => {
          const st = layerStates[track.id];
          const isSolo = soloTrackId === track.id;
          const activeAudible = isPlayingMix && (soloTrackId ? isSolo : st.enabled);

          return (
            <div
              key={track.id}
              className={`rounded-xl border p-3.5 sm:p-4 transition-colors ${
                activeAudible
                  ? 'bg-[#111827] border-amber-500/45'
                  : st.enabled
                    ? 'bg-[#0F172A] border-slate-800'
                    : 'bg-[#0B1120]/60 border-slate-800/60 opacity-70'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-3.5">
                {/* Layer Label + Toggle */}
                <div className="flex items-start gap-3 lg:w-[320px] shrink-0 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      setLayerStates((prev) => ({
                        ...prev,
                        [track.id]: { ...prev[track.id], enabled: !prev[track.id].enabled },
                      }))
                    }
                    aria-label={st.enabled ? `Mute ${track.role} layer` : `Enable ${track.role} layer`}
                    aria-pressed={st.enabled}
                    className={`mt-0.5 h-8 w-8 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                      st.enabled
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-slate-500'
                    }`}
                  >
                    {st.enabled ? (
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Layer {track.layerNumber}
                      </span>
                      <span className={`text-xs font-semibold ${track.colorClass}`}>
                        {track.role}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">
                        · {track.mixTargetDb}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-100 mt-0.5 truncate">
                      {st.customFileName ? `${track.title} (${st.customFileName})` : track.title}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      {track.description}
                    </p>
                  </div>
                </div>

                {/* Real Waveform Bar Strip */}
                <div className="flex-1 h-10 rounded-lg bg-[#070B14] border border-slate-800/80 px-2 py-1.5 flex items-end gap-[2px] min-w-0">
                  {track.peaks.map((peak, idx) => (
                    <span
                      key={idx}
                      style={{
                        height: `${Math.max(12, Math.round(peak * (st.enabled ? Math.max(0.25, st.volume) : 0.2)))}%`,
                      }}
                      className={`flex-1 rounded-[1px] transition-all ${
                        activeAudible
                          ? 'bg-amber-400'
                          : st.enabled
                            ? 'bg-slate-600/85'
                            : 'bg-slate-800'
                      }`}
                    />
                  ))}
                </div>

                {/* Per-Layer Volume + Solo + Upload Stem */}
                <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Sliders className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={st.volume}
                      onChange={(e) =>
                        setLayerStates((prev) => ({
                          ...prev,
                          [track.id]: { ...prev[track.id], volume: Number(e.target.value) },
                        }))
                      }
                      aria-label={`${track.role} layer volume`}
                      className="w-24 accent-amber-400 cursor-pointer"
                    />
                    <span className="font-mono text-[11px] tabular-nums text-slate-300 w-9 text-right">
                      {Math.round(st.volume * 100)}%
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSoloPlayTrack(track.id)}
                    aria-label={isSolo ? `Stop solo ${track.role}` : `Solo play ${track.role}`}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium border transition-colors ${
                      isSolo
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-[#0B1120] border-slate-700 text-slate-300 hover:border-amber-500/50 hover:text-amber-300'
                    }`}
                  >
                    {isSolo ? (
                      <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                    ) : (
                      <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                    )}
                    <span>{isSolo ? 'Stop' : 'Solo'}</span>
                  </button>

                  <label className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md bg-[#0B1120] border border-slate-800 hover:border-slate-600 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer transition-colors">
                    <Upload className="h-3 w-3" aria-hidden="true" />
                    <span>Stem</span>
                    <input
                      type="file"
                      accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) handleReplaceStem(track.id, f);
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Educational Mixing & Layering Principles */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Headphones className="h-4 w-4 text-amber-400" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-slate-100">
            6 Core Film Audio Mixing Principles for Filmmakers
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {AUDIO_MIXING_LESSONS.map((lesson, idx) => (
            <article
              key={lesson.id}
              className="rounded-xl bg-[#0F172A] border border-slate-800 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
                  Principle 0{idx + 1}
                </p>
                <h4 className="text-sm font-semibold text-slate-100">{lesson.title}</h4>
                <p className="text-xs text-amber-200/80">{lesson.subtitle}</p>
                <p className="text-xs text-slate-400 leading-relaxed pt-1">{lesson.explanation}</p>
              </div>
              <div className="pt-2.5 border-t border-slate-800/90 text-[11px] text-slate-300 leading-relaxed">
                <span className="font-semibold text-emerald-400">Studio Tip: </span>
                {lesson.practicalTip}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
