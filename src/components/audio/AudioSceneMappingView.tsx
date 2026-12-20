import { useState } from 'react';
import { ArrowUpRight, Compass } from 'lucide-react';
import type { AudioReference } from '../../types/audioLibrary';
import { SCENE_AUDIO_MAPPINGS } from '../../data/audioSceneMappings';
import { AudioVisualImage } from './AudioVisualImage';

interface AudioSceneMappingViewProps {
  references: AudioReference[];
  onOpenReference: (ref: AudioReference) => void;
}

export function AudioSceneMappingView({
  references,
  onOpenReference,
}: AudioSceneMappingViewProps) {
  const [selectedId, setSelectedId] = useState(SCENE_AUDIO_MAPPINGS[0].id);
  const activeMapping =
    SCENE_AUDIO_MAPPINGS.find((m) => m.id === selectedId) ?? SCENE_AUDIO_MAPPINGS[0];

  const refById = new Map(references.map((r) => [r.id, r]));

  return (
    <div className="space-y-5">
      {/* Genre Selector Header */}
      <div className="rounded-xl bg-[#0F172A] border border-slate-800 p-4 space-y-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sound-to-Scene Director Mapping · 9 Film Genres</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Select your scene’s emotional genre to see which audio layers belong together and WHY
            film sound designers pair them. Click any recommended sound to audition its sample and
            copy its prompt.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Cinematic scene genres">
          {SCENE_AUDIO_MAPPINGS.map((mapping) => {
            const active = mapping.id === activeMapping.id;
            return (
              <button
                key={mapping.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(mapping.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                    : 'bg-[#0B1120] border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                {mapping.genre}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Scene Blueprint Hero */}
      <section className="rounded-xl overflow-hidden bg-[#0F172A] border border-slate-800 grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-4 relative min-h-[200px] bg-slate-950">
          <AudioVisualImage visual={activeMapping.visual} className="w-full h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#0F172A]" />
          <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-slate-950/85 border border-slate-700 font-mono text-[10px] uppercase tracking-wider text-amber-300">
            {activeMapping.genre} Blueprint
          </div>
        </div>

        <div className="lg:col-span-8 p-5 sm:p-6 space-y-3">
          <h2 className="text-lg sm:text-xl font-semibold text-slate-100">
            {activeMapping.genre} Scene Audio Architecture
          </h2>
          <p className="text-xs sm:text-sm text-amber-200/90">{activeMapping.tagline}</p>
          <p className="text-xs text-slate-300 leading-relaxed">{activeMapping.summary}</p>
          <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-3 text-xs text-slate-300 leading-relaxed">
            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 block mb-1">
              Recommended Mix Philosophy
            </span>
            {activeMapping.mixingPhilosophy}
          </div>
        </div>
      </section>

      {/* Recommended Layer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeMapping.layers.map((layer) => (
          <article
            key={layer.layer}
            className="rounded-xl bg-[#0F172A] border border-slate-800 p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-100">{layer.layer}</h3>
              <span className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
                {layer.referenceIds.length} picks
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              <span className="text-slate-200 font-medium">Why it works: </span>
              {layer.whyItWorks}
            </p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {layer.referenceIds.map((refId, idx) => {
                const ref = refById.get(refId);
                const label = ref?.name ?? layer.recommendedNames[idx] ?? refId;
                return (
                  <button
                    key={refId}
                    type="button"
                    disabled={!ref}
                    onClick={() => ref && onOpenReference(ref)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#0B1120] hover:bg-amber-500/15 border border-slate-800 hover:border-amber-500/45 text-xs text-slate-200 hover:text-amber-300 transition-colors disabled:opacity-50"
                  >
                    <span>{label}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
