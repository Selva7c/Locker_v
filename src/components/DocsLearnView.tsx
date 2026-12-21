import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Headphones,
  Layers,
  Search,
  Sparkles,
  Workflow,
} from 'lucide-react';
import type { AudioLibraryTab } from '../types/audioLibrary';
import { HANDBOOK_CHAPTERS, type HandbookChapter } from '../data/docsHandbook';
import studioBuilderDiagramImg from '../assets/images/studio_builder_diagram_1797742431478.jpg';

interface DocsLearnViewProps {
  onOpenAudioLibrary?: (tab?: AudioLibraryTab) => void;
}

function ArchitectureDiagramSvg({
  diagramId,
}: {
  diagramId: NonNullable<HandbookChapter['diagramId']>;
}) {
  if (diagramId === 'three_domains') {
    return (
      <svg
        viewBox="0 0 740 190"
        className="w-full h-auto rounded-xl bg-[#080D19] border border-slate-800"
        role="img"
        aria-label="Three-Domain Architecture: Global Learning Catalogue, Multiple Independent Video Analysis Packages, and Original Film Production Workspaces"
      >
        <rect width="740" height="190" fill="#080D19" />
        <rect x="20" y="24" width="215" height="142" rx="8" fill="#111827" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="127" y="48" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="bold" fontFamily="monospace">
          DOMAIN 1 · GLOBAL LEARNING
        </text>
        <text x="127" y="70" textAnchor="middle" fill="#E2E8F0" fontSize="10">
          Shared Permanent Catalogue
        </text>
        <text x="127" y="88" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
          • 6 Filmmaking Libraries
        </text>
        <text x="127" y="104" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
          • 169 Audio Refs + 157 WAVs
        </text>
        <text x="127" y="120" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
          • SVG Diagrams &amp; Prompts
        </text>
        <text x="127" y="142" textAnchor="middle" fill="#7DD3FC" fontSize="9" fontFamily="monospace">
          Unchanged across videos
        </text>

        <rect x="262" y="24" width="216" height="142" rx="8" fill="#111827" stroke="#F59E0B" strokeWidth="1.5" />
        <text x="370" y="48" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="bold" fontFamily="monospace">
          DOMAIN 2 · VIDEO ANALYSIS
        </text>
        <text x="370" y="70" textAnchor="middle" fill="#E2E8F0" fontSize="10">
          Independent Per Reference Video
        </text>
        <text x="370" y="88" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
          • Video 1 Package (Cached)
        </text>
        <text x="370" y="104" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
          • Video 2 Package (Isolated)
        </text>
        <text x="370" y="120" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
          • Per-Video Human Corrections
        </text>
        <text x="370" y="142" textAnchor="middle" fill="#FCD34D" fontSize="9" fontFamily="monospace">
          Linked via stable learningRefId
        </text>

        <rect x="505" y="24" width="215" height="142" rx="8" fill="#111827" stroke="#34D399" strokeWidth="1.5" />
        <text x="612" y="48" textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="bold" fontFamily="monospace">
          DOMAIN 3 · ORIGINAL FILM
        </text>
        <text x="612" y="70" textAnchor="middle" fill="#E2E8F0" fontSize="10">
          Original Production Workspaces
        </text>
        <text x="612" y="88" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
          • Story &amp; Tamil/EN Screenplay
        </text>
        <text x="612" y="104" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
          • Storyboard &amp; Character Locks
        </text>
        <text x="612" y="120" textAnchor="middle" fill="#94A3B8" fontSize="9.5">
          • AI Prompts &amp; 10 Exports
        </text>
        <text x="612" y="142" textAnchor="middle" fill="#6EE7B7" fontSize="9" fontFamily="monospace">
          Never overwritten by videos
        </text>

        <line x1="235" y1="95" x2="262" y2="95" stroke="#64748B" strokeWidth="1.5" strokeDasharray="3 2" />
        <line x1="478" y1="95" x2="505" y2="95" stroke="#64748B" strokeWidth="1.5" strokeDasharray="3 2" />
      </svg>
    );
  }

  if (diagramId === 'unified_analysis') {
    return (
      <svg
        viewBox="0 0 740 175"
        className="w-full h-auto rounded-xl bg-[#080D19] border border-slate-800"
        role="img"
        aria-label="Unified Video Analysis Engine single-pass pipeline feeding Shot Breakdown and all six Knowledge Libraries"
      >
        <rect width="740" height="175" fill="#080D19" />
        <rect x="18" y="52" width="136" height="68" rx="6" fill="#111827" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="86" y="78" textAnchor="middle" fill="#38BDF8" fontSize="10" fontWeight="bold" fontFamily="monospace">
          VIDEO INPUT
        </text>
        <text x="86" y="96" textAnchor="middle" fill="#CBD5E1" fontSize="9">
          YouTube / &lt;=20MB Clip
        </text>

        <line x1="154" y1="86" x2="188" y2="86" stroke="#F59E0B" strokeWidth="2" />
        <polygon points="194,86 185,81 185,91" fill="#F59E0B" />

        <rect x="196" y="40" width="176" height="92" rx="6" fill="#111827" stroke="#F59E0B" strokeWidth="1.5" />
        <text x="284" y="64" textAnchor="middle" fill="#F59E0B" fontSize="10" fontWeight="bold" fontFamily="monospace">
          UNIFIED ANALYSIS ONCE
        </text>
        <text x="284" y="82" textAnchor="middle" fill="#E2E8F0" fontSize="9">
          Gemini + 6-Dim Engine
        </text>
        <text x="284" y="98" textAnchor="middle" fill="#94A3B8" fontSize="8.5">
          Cached by (videoId + hash)
        </text>
        <text x="284" y="114" textAnchor="middle" fill="#6EE7B7" fontSize="8.5">
          Observed / Inferred / Unknown
        </text>

        <line x1="372" y1="86" x2="408" y2="86" stroke="#2DD4BF" strokeWidth="2" />
        <polygon points="414,86 405,81 405,91" fill="#2DD4BF" />

        <rect x="416" y="20" width="304" height="134" rx="6" fill="#111827" stroke="#2DD4BF" strokeWidth="1.5" />
        <text x="568" y="42" textAnchor="middle" fill="#2DD4BF" fontSize="10" fontWeight="bold" fontFamily="monospace">
          CONSUMED BY ALL VIDEO MODULES
        </text>
        <text x="434" y="66" fill="#CBD5E1" fontSize="9.5">• Shot Breakdown &amp; Timeline</text>
        <text x="434" y="84" fill="#CBD5E1" fontSize="9.5">• Style Guide &amp; Stitch Notes</text>
        <text x="434" y="102" fill="#CBD5E1" fontSize="9.5">• Cinematography &amp; Audio</text>
        <text x="580" y="66" fill="#CBD5E1" fontSize="9.5">• Lighting Design</text>
        <text x="580" y="84" fill="#CBD5E1" fontSize="9.5">• Color Grading</text>
        <text x="580" y="102" fill="#CBD5E1" fontSize="9.5">• Camera Motion &amp; Editing</text>
        <text x="568" y="132" textAnchor="middle" fill="#FCD34D" fontSize="8.5" fontFamily="monospace">
          Zero redundant AI re-analysis when switching tabs!
        </text>
      </svg>
    );
  }

  if (diagramId === 'production_pipeline') {
    const stages = ['Story', 'Storyboard', 'Continuity', 'Planning', 'AI Prompts', 'Assembly'];
    return (
      <svg
        viewBox="0 0 740 120"
        className="w-full h-auto rounded-xl bg-[#080D19] border border-slate-800"
        role="img"
        aria-label="Original Film Production Pipeline from Story Development to Film Assembly and Export"
      >
        <rect width="740" height="120" fill="#080D19" />
        {stages.map((st, idx) => {
          const x = 16 + idx * 120;
          return (
            <g key={st}>
              <rect x={x} y="34" width="102" height="52" rx="6" fill="#111827" stroke="#34D399" strokeWidth="1.4" />
              <text x={x + 51} y="56" textAnchor="middle" fill="#6EE7B7" fontSize="9" fontFamily="monospace">
                STAGE 0{idx + 1}
              </text>
              <text x={x + 51} y="73" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="bold">
                {st}
              </text>
              {idx < stages.length - 1 && (
                <line x1={x + 102} y1="60" x2={x + 120} y2="60" stroke="#F59E0B" strokeWidth="1.8" />
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 740 164"
      className="w-full h-auto rounded-xl bg-[#080D19] border border-slate-800"
      role="img"
      aria-label="Full-stack system architecture: React 19 Client, Express Server API, Gemini Models, and Firebase Cloud/Local Storage"
    >
      <rect width="740" height="164" fill="#080D19" />
      <rect x="18" y="34" width="156" height="96" rx="6" fill="#111827" stroke="#38BDF8" strokeWidth="1.5" />
      <text x="96" y="58" textAnchor="middle" fill="#38BDF8" fontSize="10" fontWeight="bold" fontFamily="monospace">
        REACT 19 + VITE 8
      </text>
      <text x="96" y="78" textAnchor="middle" fill="#CBD5E1" fontSize="9">
        Lazy Workspaces
      </text>
      <text x="96" y="94" textAnchor="middle" fill="#94A3B8" fontSize="9">
        LocalStorage + IndexedDB
      </text>
      <text x="96" y="110" textAnchor="middle" fill="#7DD3FC" fontSize="8.5">
        Unified Analysis Cache
      </text>

      <line x1="174" y1="82" x2="206" y2="82" stroke="#F59E0B" strokeWidth="2" />
      <polygon points="212,82 203,77 203,87" fill="#F59E0B" />

      <rect x="214" y="34" width="156" height="96" rx="6" fill="#111827" stroke="#F59E0B" strokeWidth="1.5" />
      <text x="292" y="58" textAnchor="middle" fill="#F59E0B" fontSize="10" fontWeight="bold" fontFamily="monospace">
        EXPRESS SERVER.TS
      </text>
      <text x="292" y="78" textAnchor="middle" fill="#CBD5E1" fontSize="9">
        Rate Limiter &amp; Validation
      </text>
      <text x="292" y="94" textAnchor="middle" fill="#94A3B8" fontSize="9">
        /api/analyze, chat, story
      </text>
      <text x="292" y="110" textAnchor="middle" fill="#FCD34D" fontSize="8.5">
        Guards GEMINI_API_KEY
      </text>

      <line x1="370" y1="82" x2="402" y2="82" stroke="#2DD4BF" strokeWidth="2" />
      <polygon points="408,82 399,77 399,87" fill="#2DD4BF" />

      <rect x="410" y="34" width="146" height="96" rx="6" fill="#111827" stroke="#2DD4BF" strokeWidth="1.5" />
      <text x="483" y="58" textAnchor="middle" fill="#2DD4BF" fontSize="10" fontWeight="bold" fontFamily="monospace">
        GOOGLE GENAI
      </text>
      <text x="483" y="78" textAnchor="middle" fill="#CBD5E1" fontSize="8.5">
        gemini-3.5-flash-lite
      </text>
      <text x="483" y="94" textAnchor="middle" fill="#94A3B8" fontSize="8.5">
        gemini-helium
      </text>
      <text x="483" y="110" textAnchor="middle" fill="#5EEAD4" fontSize="8.5">
        gemini-3.8-flash-lite-tts
      </text>

      <line x1="556" y1="82" x2="584" y2="82" stroke="#34D399" strokeWidth="2" />
      <polygon points="590,82 581,77 581,87" fill="#34D399" />

      <rect x="592" y="34" width="130" height="96" rx="6" fill="#111827" stroke="#34D399" strokeWidth="1.5" />
      <text x="657" y="58" textAnchor="middle" fill="#34D399" fontSize="10" fontWeight="bold" fontFamily="monospace">
        FIREBASE CLOUD
      </text>
      <text x="657" y="78" textAnchor="middle" fill="#CBD5E1" fontSize="9">
        Auth + Firestore
      </text>
      <text x="657" y="94" textAnchor="middle" fill="#94A3B8" fontSize="9">
        Firebase Storage
      </text>
      <text x="657" y="110" textAnchor="middle" fill="#6EE7B7" fontSize="8.5">
        Single-Owner Rules
      </text>
    </svg>
  );
}

export function DocsLearnView({ onOpenAudioLibrary }: DocsLearnViewProps) {
  const [selectedId, setSelectedId] = useState<string>(HANDBOOK_CHAPTERS[0].id);
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('all');

  const groups = useMemo(
    () => Array.from(new Set(HANDBOOK_CHAPTERS.map((c) => c.group))),
    [],
  );

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HANDBOOK_CHAPTERS.filter((ch) => {
      if (groupFilter !== 'all' && ch.group !== groupFilter) return false;
      if (!q) return true;
      return [
        String(ch.number),
        ch.title,
        ch.subtitle,
        ch.whatItDoes,
        ch.whyItExists,
        ch.practicalExample,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [query, groupFilter]);

  const activeChapter =
    HANDBOOK_CHAPTERS.find((c) => c.id === selectedId) ?? filteredChapters[0] ?? HANDBOOK_CHAPTERS[0];

  const activeIdx = HANDBOOK_CHAPTERS.findIndex((c) => c.id === activeChapter.id);
  const nextChapter = HANDBOOK_CHAPTERS[activeIdx + 1];

  return (
    <div className="h-full flex flex-col md:flex-row min-h-0 overflow-y-auto md:overflow-hidden">
      {/* Left 36-Chapter Navigation Rail */}
      <nav
        aria-label="Documentation chapters"
        className="w-full md:w-[300px] shrink-0 border-b md:border-b-0 md:border-r border-slate-800/90 bg-[#0F172A]/70 p-4 space-y-3 md:overflow-y-auto studio-scroll"
      >
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-amber-400 flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Complete Product Handbook · 36 Chapters</span>
          </p>
          <p className="text-[11px] text-slate-400">
            Synchronized with Markdown documentation in <code className="text-slate-200">/docs</code>.
          </p>
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 36 chapters..."
              className="w-full rounded bg-[#0B1120] border border-slate-800 pl-8 pr-2.5 py-1.5 text-xs text-slate-100"
            />
          </div>
          <select
            aria-label="Filter handbook section"
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="w-full rounded bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200"
          >
            <option value="all">All Sections (36 Chapters)</option>
            {groups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          {filteredChapters.map((ch) => {
            const active = ch.id === activeChapter.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedId(ch.id)}
                className={`w-full text-left px-2.5 py-2 rounded-md border transition-colors ${
                  active
                    ? 'bg-[#111827] border-amber-500/45 text-slate-100'
                    : 'border-transparent text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-amber-400 shrink-0">
                    {String(ch.number).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-medium truncate">{ch.title}</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5 pl-6 truncate">{ch.group}</p>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Right Reading Canvas */}
      <div className="flex-1 min-w-0 md:overflow-y-auto px-5 sm:px-8 py-6 studio-scroll">
        <article className="max-w-4xl mx-auto space-y-6 pb-16">
          <header className="border-b border-slate-800/90 pb-5 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-amber-400">
              <span>CHAPTER {String(activeChapter.number).padStart(2, '0')} / 36</span>
              <span className="text-slate-600">·</span>
              <span className="text-sky-400">{activeChapter.group}</span>
            </div>
            <h1 className="text-2xl font-semibold text-slate-100 tracking-tight">
              {activeChapter.title}
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">{activeChapter.subtitle}</p>
          </header>

          {activeChapter.number === 1 && (
            <div className="rounded-xl bg-[#111827] border border-slate-800 overflow-hidden">
              <img
                src={studioBuilderDiagramImg}
                alt="ShotScript Studio full-stack workspace illustration"
                className="w-full aspect-video object-cover block"
              />
            </div>
          )}

          {activeChapter.diagramId && (
            <section className="space-y-2">
              <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5" />
                <span>Verified Implementation Architecture Diagram</span>
              </p>
              <ArchitectureDiagramSvg diagramId={activeChapter.diagramId} />
            </section>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-1.5">
              <h2 className="text-xs font-mono uppercase text-amber-400">What It Does</h2>
              <p className="text-xs text-slate-200 leading-relaxed">{activeChapter.whatItDoes}</p>
            </section>
            <section className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-1.5">
              <h2 className="text-xs font-mono uppercase text-sky-400">Why It Exists</h2>
              <p className="text-xs text-slate-300 leading-relaxed">{activeChapter.whyItExists}</p>
            </section>
          </div>

          <section className="rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Layers className="h-4 w-4 text-amber-400" />
              <span>Main Sections &amp; Capabilities</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeChapter.mainSections.map((sec) => (
                <div
                  key={sec.name}
                  className="rounded-lg bg-[#0B1120] border border-slate-800 p-3 space-y-1"
                >
                  <p className="text-xs font-semibold text-slate-100">{sec.name}</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{sec.purpose}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Workflow className="h-4 w-4 text-emerald-400" />
              <span>How to Use It</span>
            </h2>
            <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300">
              {activeChapter.howToUse.map((step, i) => (
                <li key={i} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-1">
              <p className="font-mono text-[10px] uppercase text-sky-400">Receives (Inputs)</p>
              <p className="text-slate-300 leading-relaxed">{activeChapter.receives}</p>
            </div>
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-1">
              <p className="font-mono text-[10px] uppercase text-emerald-400">Produces (Outputs)</p>
              <p className="text-slate-300 leading-relaxed">{activeChapter.produces}</p>
            </div>
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 space-y-1">
              <p className="font-mono text-[10px] uppercase text-violet-400">Module Connections</p>
              <p className="text-slate-300 leading-relaxed">{activeChapter.connections}</p>
            </div>
          </div>

          <section className="rounded-xl bg-emerald-500/5 border border-emerald-500/25 p-4 space-y-1.5">
            <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Practical Example</span>
            </p>
            <p className="text-xs text-slate-200 leading-relaxed">
              {activeChapter.practicalExample}
            </p>
          </section>

          <section className="rounded-xl bg-amber-500/5 border border-amber-500/25 p-4 space-y-2">
            <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Common Mistakes &amp; Honest Limitations</span>
            </p>
            <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
              {activeChapter.mistakesAndLimitations.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </section>

          {/* Quick Jump Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
            {activeChapter.id === 'ch-11-audio' && onOpenAudioLibrary ? (
              <button
                type="button"
                onClick={() => onOpenAudioLibrary('overview')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-amber-500 text-slate-950 text-xs font-semibold"
              >
                <Headphones className="h-3.5 w-3.5" />
                <span>Open Audio Design Library</span>
              </button>
            ) : (
              <span className="text-[11px] font-mono text-slate-500">
                ShotScript Studio Handbook · Schema v3
              </span>
            )}

            {nextChapter && (
              <button
                type="button"
                onClick={() => setSelectedId(nextChapter.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#111827] border border-slate-700 hover:border-amber-400 text-xs text-slate-100"
              >
                <span>
                  Next: Ch {String(nextChapter.number).padStart(2, '0')} — {nextChapter.title}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
