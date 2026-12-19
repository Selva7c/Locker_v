import type { StyleAndContinuityBible } from '../types/shotPackage';

interface ContinuityBibleViewProps {
  bible: StyleAndContinuityBible;
  onUpdateBible: (next: StyleAndContinuityBible) => void;
}

export function ContinuityBibleView({
  bible,
  onUpdateBible,
}: ContinuityBibleViewProps) {
  const updateEnvironment = (id: string, description: string) => {
    onUpdateBible({
      ...bible,
      environment_set_locks: bible.environment_set_locks.map((env) =>
        env.id === id ? { ...env, description } : env,
      ),
    });
  };

  const updateCharacter = (id: string, description: string) => {
    onUpdateBible({
      ...bible,
      character_locks: bible.character_locks.map((char) =>
        char.id === id ? { ...char, description } : char,
      ),
    });
  };

  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="max-w-4xl space-y-8">
        <div className="pb-4 border-b border-slate-800/90">
          <h1 className="text-lg font-semibold text-slate-50 tracking-normal">
            Style &amp; Continuity Bible
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Global visual, lighting, wardrobe, and audio locks exported inside the JSON package header. Edit any field inline to update your export.
          </p>
        </div>

        <section className="space-y-5">
          <h2 className="text-sm font-semibold text-slate-200">
            Render, Color &amp; Lighting Rig
          </h2>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="bible-medium"
                className="block text-xs font-medium text-slate-400 mb-1.5"
              >
                Visual Medium &amp; Render Look
              </label>
              <textarea
                id="bible-medium"
                rows={3}
                value={bible.visual_medium_and_render_look}
                onChange={(e) =>
                  onUpdateBible({
                    ...bible,
                    visual_medium_and_render_look: e.target.value,
                  })
                }
                className="w-full rounded-md bg-[#111827] border border-slate-800 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="bible-palette"
                  className="block text-xs font-medium text-slate-400 mb-1.5"
                >
                  Color Palette &amp; Contrast
                </label>
                <textarea
                  id="bible-palette"
                  rows={4}
                  value={bible.color_palette_and_contrast}
                  onChange={(e) =>
                    onUpdateBible({
                      ...bible,
                      color_palette_and_contrast: e.target.value,
                    })
                  }
                  className="w-full rounded-md bg-[#111827] border border-slate-800 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label
                  htmlFor="bible-lighting"
                  className="block text-xs font-medium text-slate-400 mb-1.5"
                >
                  Lighting Rig &amp; Key Direction
                </label>
                <textarea
                  id="bible-lighting"
                  rows={4}
                  value={bible.lighting_rig_and_key_direction}
                  onChange={(e) =>
                    onUpdateBible({
                      ...bible,
                      lighting_rig_and_key_direction: e.target.value,
                    })
                  }
                  className="w-full rounded-md bg-[#111827] border border-slate-800 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="pt-6 border-t border-slate-800/80 space-y-4">
          <h2 className="text-sm font-semibold text-slate-200">
            Subject &amp; Character Locks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bible.character_locks.map((character) => (
              <div
                key={character.id}
                className="rounded-md bg-[#111827] border border-slate-800 p-4 space-y-2"
              >
                <label
                  htmlFor={`char-${character.id}`}
                  className="block text-xs font-semibold text-slate-100"
                >
                  {character.name}
                </label>
                <textarea
                  id={`char-${character.id}`}
                  rows={4}
                  value={character.description}
                  onChange={(e) =>
                    updateCharacter(character.id, e.target.value)
                  }
                  className="w-full rounded bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs leading-relaxed text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="pt-6 border-t border-slate-800/80 space-y-4">
          <h2 className="text-sm font-semibold text-slate-200">
            Environment &amp; Set Locks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bible.environment_set_locks.map((env) => (
              <div
                key={env.id}
                className="rounded-md bg-[#111827] border border-slate-800 p-4 space-y-2"
              >
                <label
                  htmlFor={`env-${env.id}`}
                  className="block text-xs font-semibold text-slate-100"
                >
                  {env.name}
                </label>
                <textarea
                  id={`env-${env.id}`}
                  rows={3}
                  value={env.description}
                  onChange={(e) => updateEnvironment(env.id, e.target.value)}
                  className="w-full rounded bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs leading-relaxed text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="pt-6 border-t border-slate-800/80 space-y-2">
          <label
            htmlFor="bible-audio"
            className="block text-sm font-semibold text-slate-200"
          >
            Audio, Score &amp; SFX Baseline
          </label>
          <textarea
            id="bible-audio"
            rows={3}
            value={bible.audio_score_sfx_baseline}
            onChange={(e) =>
              onUpdateBible({
                ...bible,
                audio_score_sfx_baseline: e.target.value,
              })
            }
            className="w-full rounded-md bg-[#111827] border border-slate-800 px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 focus:outline-none focus:border-amber-400"
          />
        </section>
      </div>
    </div>
  );
}
