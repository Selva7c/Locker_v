import { useState } from 'react';
import {
  BookOpen,
  Cloud,
  Cpu,
  FolderGit2,
  GraduationCap,
  Layers,
  Workflow,
} from 'lucide-react';
import studioBuilderDiagramImg from '../assets/images/studio_builder_diagram_1797742431478.jpg';
import cinemaLockerStudyImg from '../assets/images/cinema_locker_study_1797742433061.jpg';
import { STUDIO_PLATES } from '../data/cinemaVisuals';

type DocChapter =
  | 'studio_builder'
  | 'what_is_product'
  | 'features_workflows'
  | 'cloud_vs_github'
  | 'student_glossary';

const CHAPTERS: Array<{
  id: DocChapter;
  number: string;
  title: string;
  subtitle: string;
  icon: typeof BookOpen;
}> = [
  {
    id: 'studio_builder',
    number: '01',
    title: 'What Is a Studio Builder?',
    subtitle: 'Full-stack basics explained from scratch',
    icon: Cpu,
  },
  {
    id: 'what_is_product',
    number: '02',
    title: 'What ShotScript Studio Does',
    subtitle: 'How videos become director-grade shot repos',
    icon: Layers,
  },
  {
    id: 'features_workflows',
    number: '03',
    title: 'Features & Step-by-Step Workflows',
    subtitle: 'Folders, Search, Syntax Converter, Revisions',
    icon: Workflow,
  },
  {
    id: 'cloud_vs_github',
    number: '04',
    title: 'GitHub vs. Cloud Database',
    subtitle: 'Why analyzed videos need Firestore cloud sync',
    icon: Cloud,
  },
  {
    id: 'student_glossary',
    number: '05',
    title: 'Tech Stack & Student Glossary',
    subtitle: 'Every buzzword decoded in plain English',
    icon: GraduationCap,
  },
];

export function DocsLearnView() {
  const [chapter, setChapter] = useState<DocChapter>('studio_builder');

  return (
    <div className="h-full flex flex-col md:flex-row min-h-0 overflow-y-auto md:overflow-hidden">
      {/* Left Documentation Chapter Rail */}
      <nav
        aria-label="Documentation chapters"
        className="w-full md:w-[270px] shrink-0 border-b md:border-b-0 md:border-r border-slate-800/90 bg-[#0F172A]/60 p-4 space-y-1.5 md:overflow-y-auto"
      >
        <div className="px-2 pb-2 border-b border-slate-800/80 mb-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-amber-400">
            Student Handbook · /docs
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Written from scratch with visual diagrams — also saved as Markdown in{' '}
            <code className="font-mono text-slate-200">/docs</code>.
          </p>
        </div>

        {CHAPTERS.map((ch) => {
          const Icon = ch.icon;
          const active = chapter === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setChapter(ch.id)}
              className={`w-full text-left px-3 py-2.5 rounded-md border transition-colors ${
                active
                  ? 'bg-[#111827] border-amber-500/45 text-slate-100'
                  : 'border-transparent text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-amber-400' : 'text-slate-500'}`}
                  aria-hidden="true"
                />
                <span className="font-mono text-[10px] text-amber-400/90">{ch.number}</span>
                <span className="text-xs font-medium truncate">{ch.title}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 pl-5 line-clamp-1">{ch.subtitle}</p>
            </button>
          );
        })}
      </nav>

      {/* Right Reading Canvas */}
      <div className="flex-1 min-w-0 md:overflow-y-auto px-5 sm:px-8 py-6">
        <article className="max-w-4xl mx-auto space-y-6 pb-12">
          {chapter === 'studio_builder' && (
            <>
              <header className="border-b border-slate-800/90 pb-5">
                <p className="font-mono text-xs text-amber-400">CHAPTER 01</p>
                <h1 className="mt-1 text-2xl font-semibold text-slate-100 tracking-normal">
                  What Is a Studio Builder? (Explained From Scratch)
                </h1>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  Think of a <strong className="text-slate-200">Studio App</strong> like a
                  digital film editing room inside your browser—instead of writing messy notes in
                  Google Docs or losing prompts in chat windows, a studio organizes raw media, AI
                  analysis, editing controls, and permanent storage into one focused workspace.
                </p>
              </header>

              {/* Visual 3D Architecture Plate */}
              <div className="rounded-lg bg-[#111827] border border-slate-800/90 overflow-hidden">
                <img
                  src={studioBuilderDiagramImg}
                  alt="Isometric architectural illustration of Browser App, Server API, AI Engine, and Cloud Database"
                  className="w-full aspect-video object-cover block"
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800/90 border-t border-slate-800/90 bg-[#0F172A] text-xs">
                  <div className="p-3">
                    <p className="font-mono text-[10px] text-sky-400">1. BROWSER UI</p>
                    <p className="font-medium text-slate-100 mt-0.5">React + Tailwind</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">What you see &amp; click</p>
                  </div>
                  <div className="p-3">
                    <p className="font-mono text-[10px] text-amber-400">2. BACKEND SERVER</p>
                    <p className="font-medium text-slate-100 mt-0.5">Node + Express</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Guards API keys safely</p>
                  </div>
                  <div className="p-3">
                    <p className="font-mono text-[10px] text-teal-400">3. AI BRAIN</p>
                    <p className="font-medium text-slate-100 mt-0.5">Gemini Multimodal</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Watches video &amp; cuts</p>
                  </div>
                  <div className="p-3">
                    <p className="font-mono text-[10px] text-emerald-400">4. CLOUD VAULT</p>
                    <p className="font-medium text-slate-100 mt-0.5">Firebase Firestore</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Saves your repo forever</p>
                  </div>
                </div>
              </div>

              {/* Clean SVG Request Flow Diagram */}
              <div className="rounded-lg bg-[#111827] border border-slate-800/90 p-5 space-y-3">
                <h2 className="text-sm font-semibold text-slate-100">
                  How the 4 Pieces Talk to Each Other
                </h2>
                <svg
                  viewBox="0 0 720 150"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Flowchart showing Browser UI sending video link to Express Server, calling Gemini AI, and saving JSON to Firebase Cloud Database"
                >
                  <rect width="720" height="150" rx="8" fill="#0B1120" />
                  {/* Box 1 */}
                  <rect x="20" y="34" width="145" height="82" rx="6" fill="#111827" stroke="#38BDF8" strokeWidth="1.5" />
                  <text x="92" y="64" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="bold" fontFamily="monospace">
                    BROWSER UI
                  </text>
                  <text x="92" y="84" textAnchor="middle" fill="#CBD5E1" fontSize="10">
                    You paste YouTube
                  </text>
                  <text x="92" y="99" textAnchor="middle" fill="#94A3B8" fontSize="10">
                    or edit Shot #07
                  </text>

                  {/* Arrow 1->2 */}
                  <line x1="165" y1="75" x2="202" y2="75" stroke="#F59E0B" strokeWidth="2" />
                  <polygon points="208,75 199,70 199,80" fill="#F59E0B" />

                  {/* Box 2 */}
                  <rect x="210" y="34" width="145" height="82" rx="6" fill="#111827" stroke="#F59E0B" strokeWidth="1.5" />
                  <text x="282" y="64" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="bold" fontFamily="monospace">
                    EXPRESS API
                  </text>
                  <text x="282" y="84" textAnchor="middle" fill="#CBD5E1" fontSize="10">
                    Validates URL &amp;
                  </text>
                  <text x="282" y="99" textAnchor="middle" fill="#94A3B8" fontSize="10">
                    keeps secrets hidden
                  </text>

                  {/* Arrow 2->3 */}
                  <line x1="355" y1="75" x2="392" y2="75" stroke="#2DD4BF" strokeWidth="2" />
                  <polygon points="398,75 389,70 389,80" fill="#2DD4BF" />

                  {/* Box 3 */}
                  <rect x="400" y="34" width="140" height="82" rx="6" fill="#111827" stroke="#2DD4BF" strokeWidth="1.5" />
                  <text x="470" y="64" textAnchor="middle" fill="#2DD4BF" fontSize="11" fontWeight="bold" fontFamily="monospace">
                    GEMINI AI
                  </text>
                  <text x="470" y="84" textAnchor="middle" fill="#CBD5E1" fontSize="10">
                    Detects cuts, lens,
                  </text>
                  <text x="470" y="99" textAnchor="middle" fill="#94A3B8" fontSize="10">
                    lighting &amp; prompts
                  </text>

                  {/* Arrow 3->4 */}
                  <line x1="540" y1="75" x2="577" y2="75" stroke="#34D399" strokeWidth="2" />
                  <polygon points="583,75 574,70 574,80" fill="#34D399" />

                  {/* Box 4 */}
                  <rect x="585" y="34" width="118" height="82" rx="6" fill="#111827" stroke="#34D399" strokeWidth="1.5" />
                  <text x="644" y="64" textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="bold" fontFamily="monospace">
                    FIRESTORE
                  </text>
                  <text x="644" y="84" textAnchor="middle" fill="#CBD5E1" fontSize="10">
                    Cloud sync across
                  </text>
                  <text x="644" y="99" textAnchor="middle" fill="#94A3B8" fontSize="10">
                    every device
                  </text>
                </svg>
              </div>

              {/* Complete End-to-End System Design Blueprint */}
              <div className="rounded-xl studio-card overflow-hidden">
                <img
                  src={STUDIO_PLATES.systemArchitectureImg}
                  alt="End-to-end isometric system design blueprint showing React browser client, Express API server, Gemini AI models, Firebase Firestore, and Object Storage"
                  className="w-full aspect-video object-cover block"
                />
                <div className="p-5 space-y-3 border-t border-slate-800/90">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
                    END-TO-END SYSTEM DESIGN ARCHITECTURE
                  </p>
                  <h2 className="text-base font-semibold text-slate-100">
                    How Every Request Flows From Your Click to Cloud Storage
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div className="rounded-lg bg-[#090e1a] border border-slate-800 p-3">
                      <p className="font-mono text-[10px] text-sky-400">LAYER 1 · CLIENT SPA</p>
                      <p className="font-semibold text-slate-100 mt-1">React 19 + Canvas + Web Audio</p>
                      <p className="text-slate-400 mt-1 leading-relaxed">
                        Renders filmstrip timeline, grabs keyframes locally on Canvas, and synthesizes sound samples with zero server load.
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#090e1a] border border-slate-800 p-3">
                      <p className="font-mono text-[10px] text-amber-400">LAYER 2 · API GATEWAY</p>
                      <p className="font-semibold text-slate-100 mt-1">Node.js + Express Proxy</p>
                      <p className="text-slate-400 mt-1 leading-relaxed">
                        Exposes <code>/api/analyze-video</code>, <code>/api/studio-chat</code>, and <code>/api/tts</code> while keeping secret API keys safely off the browser.
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#090e1a] border border-slate-800 p-3">
                      <p className="font-mono text-[10px] text-teal-400">LAYER 3 · FREE GEMINI AI</p>
                      <p className="font-semibold text-slate-100 mt-1">Flash Lite + Helium + TTS</p>
                      <p className="text-slate-400 mt-1 leading-relaxed">
                        Analyzes videos using the <code>video_master.md</code> prompt, runs cross-video English/Tamil chat, and speaks dialogue aloud.
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#090e1a] border border-slate-800 p-3">
                      <p className="font-mono text-[10px] text-emerald-400">LAYER 4 · STORAGE TIER</p>
                      <p className="font-semibold text-slate-100 mt-1">Firestore + R2 / GitHub</p>
                      <p className="text-slate-400 mt-1 leading-relaxed">
                        Firestore stores fast JSON metadata (&lt;80 KB/video); YouTube streams clips (0 KB); GitHub/R2 archives heavy backups.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {chapter === 'what_is_product' && (
            <>
              <header className="border-b border-slate-800/90 pb-5">
                <p className="font-mono text-xs text-amber-400">CHAPTER 02</p>
                <h1 className="mt-1 text-2xl font-semibold text-slate-100 tracking-normal">
                  What ShotScript Studio Is About
                </h1>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  Great AI short films aren&apos;t made by typing one giant sentence—they are built{' '}
                  <strong className="text-slate-200">shot by shot</strong>, keeping every character,
                  lighting rig, and camera lens consistent from Shot 01 to Shot 55. ShotScript
                  Studio reverse-engineers existing videos into clean, editable production packages
                  so you can study film language and rebuild scenes cleanly.
                </p>
              </header>

              <div className="rounded-lg bg-[#111827] border border-slate-800/90 overflow-hidden grid grid-cols-1 md:grid-cols-2">
                <img
                  src={cinemaLockerStudyImg}
                  alt="Locker short film visual reference showing turquoise lockers and golden glow"
                  className="w-full h-full min-h-[200px] object-cover block"
                />
                <div className="p-5 space-y-3 flex flex-col justify-center">
                  <p className="font-mono text-[11px] text-amber-400">BUILT-IN EXAMPLE PROJECT</p>
                  <h2 className="text-base font-semibold text-slate-100">
                    Locker — 55-Shot Reference Film
                  </h2>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Every user starts with the complete 7-minute 10-second <em>Locker</em> short
                    film already broken into 55 timecoded shots, 4 character locks, 4 set locks,
                    6 flagged high-risk continuity shots, and stitch notes—so you can explore every
                    tool immediately.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-lg bg-[#111827] border border-slate-800/90 p-4 space-y-1.5">
                  <p className="font-mono text-[11px] text-amber-400">STEP A · DECONSTRUCT</p>
                  <h3 className="text-sm font-semibold text-slate-100">Watch &amp; Split Cuts</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Every scene change becomes its own shot card with exact timestamps, lens size,
                    camera movement, and physics notes.
                  </p>
                </div>
                <div className="rounded-lg bg-[#111827] border border-slate-800/90 p-4 space-y-1.5">
                  <p className="font-mono text-[11px] text-teal-400">STEP B · LOCK STYLE</p>
                  <h3 className="text-sm font-semibold text-slate-100">Style &amp; Continuity Guide</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Characters, wardrobes, lighting Kelvin temperatures, and set materials live in
                    one master Style Guide so AI never forgets what your hero wears.
                  </p>
                </div>
                <div className="rounded-lg bg-[#111827] border border-slate-800/90 p-4 space-y-1.5">
                  <p className="font-mono text-[11px] text-sky-400">STEP C · GENERATE</p>
                  <h3 className="text-sm font-semibold text-slate-100">Format &amp; Export</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Convert any shot to Seedance, Veo, Kling, or Runway syntax with one click, track
                    Approved vs. Regen status, and export clean JSON.
                  </p>
                </div>
              </div>
            </>
          )}

          {chapter === 'features_workflows' && (
            <>
              <header className="border-b border-slate-800/90 pb-5">
                <p className="font-mono text-xs text-amber-400">CHAPTER 03</p>
                <h1 className="mt-1 text-2xl font-semibold text-slate-100 tracking-normal">
                  Complete Features &amp; Daily Studio Workflow
                </h1>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    title: 'Folders & Multi-Video Repository',
                    desc: 'Create color-coded folders in the left sidebar (e.g. Sci-Fi, Commercials, Study Films), assign videos to folders, and filter your repo cleanly.',
                  },
                  {
                    title: 'Global Cross-Video Search (Press /)',
                    desc: 'Hit "/" anywhere in the studio to search prompts, camera moves, dialogue, or Style Guide locks across ALL saved videos and jump straight to the matching shot.',
                  },
                  {
                    title: 'Visual Pacing Timeline & Analytics',
                    desc: 'See every shot as a proportional timeline block colored by status. Toggle Analytics to inspect pacing buckets and cut distribution charts.',
                  },
                  {
                    title: 'List View vs. Storyboard Grid',
                    desc: 'Switch between the dense split-pane Shot Inspector and a 16:9 Storyboard Grid to review visual pacing at a glance.',
                  },
                  {
                    title: 'Generator Syntax Converter',
                    desc: 'Reformat any shot automatically for Seedance 2.0, Google Veo, Kling, or Runway Gen-4—with optional Style Guide locks merged in.',
                  },
                  {
                    title: 'Production Status & Revision Snapshots',
                    desc: 'Mark shots Draft, Needs Regen, or Approved, and save named Revision Snapshots before major rewrites so you can restore anytime.',
                  },
                  {
                    title: 'Favorites Vault',
                    desc: 'Star standout prompts, camera moves, or lighting setups to build your own reusable director cheat-sheet across projects.',
                  },
                  {
                    title: 'Cinematography Learning Studio',
                    desc: 'Learn shot sizes, angles, movements, lighting, and lenses visually—then inspect which ones appear in your active video with clickable shot links.',
                  },
                ].map((f) => (
                  <div
                    key={f.title}
                    className="rounded-lg bg-[#111827] border border-slate-800/90 p-4 space-y-1.5"
                  >
                    <h2 className="text-sm font-semibold text-slate-100">{f.title}</h2>
                    <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {chapter === 'cloud_vs_github' && (
            <>
              <header className="border-b border-slate-800/90 pb-5">
                <p className="font-mono text-xs text-amber-400">CHAPTER 04</p>
                <h1 className="mt-1 text-2xl font-semibold text-slate-100 tracking-normal">
                  GitHub vs. Cloud Database (Why You Need Both!)
                </h1>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  One of the most common questions when building your first web app is:{' '}
                  <em className="text-slate-200">
                    &ldquo;If my project is on GitHub, why won&apos;t newly analyzed videos save
                    into GitHub automatically?&rdquo;
                  </em>{' '}
                  Here is the crystal-clear answer every software engineer learns:
                </p>
              </header>

              {/* Visual Side-by-Side SVG Comparison */}
              <div className="rounded-lg bg-[#111827] border border-slate-800/90 p-5 space-y-4">
                <svg
                  viewBox="0 0 720 220"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Diagram comparing GitHub for static source code versus Firebase Cloud Firestore for live user data"
                >
                  <rect width="720" height="220" rx="8" fill="#0B1120" />
                  {/* Left: GitHub */}
                  <rect x="24" y="24" width="318" height="172" rx="8" fill="#111827" stroke="#64748B" strokeWidth="1.5" />
                  <text x="44" y="54" fill="#E2E8F0" fontSize="13" fontWeight="bold" fontFamily="monospace">
                    GITHUB = APP BLUEPRINT (CODE)
                  </text>
                  <text x="44" y="80" fill="#94A3B8" fontSize="11">
                    • Stores React screens, server code, /docs
                  </text>
                  <text x="44" y="102" fill="#94A3B8" fontSize="11">
                    • Read-only while the website is running
                  </text>
                  <text x="44" y="124" fill="#94A3B8" fontSize="11">
                    • Only updates when YOU run git push
                  </text>
                  <rect x="40" y="146" width="286" height="32" rx="4" fill="#0F172A" stroke="#334155" />
                  <text x="183" y="166" textAnchor="middle" fill="#F87171" fontSize="9.5" fontFamily="monospace">
                    New videos do NOT auto-push to GitHub
                  </text>

                  {/* Right: Cloud Firestore */}
                  <rect x="378" y="24" width="318" height="172" rx="8" fill="#111827" stroke="#F59E0B" strokeWidth="1.5" />
                  <text x="398" y="54" fill="#FBBF24" fontSize="13" fontWeight="bold" fontFamily="monospace">
                    FIREBASE CLOUD = LIVE VAULT (DATA)
                  </text>
                  <text x="398" y="80" fill="#CBD5E1" fontSize="11">
                    • Stores every new video, folder &amp; edit live
                  </text>
                  <text x="398" y="102" fill="#CBD5E1" fontSize="11">
                    • Survives clearing browser cache/cookies
                  </text>
                  <text x="398" y="124" fill="#CBD5E1" fontSize="11">
                    • Syncs across laptop, tablet &amp; phone
                  </text>
                  <rect x="394" y="146" width="286" height="32" rx="4" fill="#0F172A" stroke="#34D399" />
                  <text x="537" y="166" textAnchor="middle" fill="#34D399" fontSize="9.5" fontFamily="monospace">
                    Saves automatically in real time on sign-in
                  </text>
                </svg>

                <div className="rounded-md bg-[#0B1120] border border-slate-800 p-4 text-xs text-slate-300 leading-relaxed flex items-start gap-3">
                  <FolderGit2 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <strong className="text-slate-100">College Analogy:</strong> Think of{' '}
                    <strong>GitHub</strong> as the <em>Microsoft Word installer</em> (the program
                    itself), and <strong>Firebase Firestore</strong> as <em>Google Drive</em> (where
                    all your essays and projects are saved). If you want a manual GitHub backup of
                    your video prompts too, click <strong>JSON Import / Export → Export GitHub JSON Bundle</strong>{' '}
                    and commit that JSON file into GitHub anytime!
                  </div>
                </div>
              </div>

              {/* Cloud Storage Free Tiers & Limits Table */}
              <div className="rounded-xl studio-card p-5 space-y-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                    CLOUD STORAGE FREE TIERS &amp; REAL NUMBERS
                  </p>
                  <h2 className="text-base font-semibold text-slate-100 mt-0.5">
                    How Much Storage Is Free — And When Should You Upgrade?
                  </h2>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                        <th className="py-2 pr-3">Service</th>
                        <th className="py-2 pr-3">Free Quota</th>
                        <th className="py-2 pr-3">Best Stored Here</th>
                        <th className="py-2">Key Limit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 text-slate-300">
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold text-amber-300">Firebase Firestore (Spark Free)</td>
                        <td className="py-2.5 pr-3 font-mono text-emerald-300">1 GiB · 50K reads / 20K writes/day</td>
                        <td className="py-2.5 pr-3">JSON shot packages (~80 KB each = ~12,000 videos!), folders, favorites</td>
                        <td className="py-2.5 text-slate-400">Max 1 MB per single document (we cap at 450 KB)</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold text-sky-300">Cloudflare R2 (Object Storage)</td>
                        <td className="py-2.5 pr-3 font-mono text-emerald-300">10 GB/month · $0 Egress bandwidth</td>
                        <td className="py-2.5 pr-3">MP4 shot clips, high-res PNG keyframes, AI generated takes</td>
                        <td className="py-2.5 text-slate-400">Zero download fees even if 10,000 viewers watch!</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold text-teal-300">YouTube Timestamp Streaming</td>
                        <td className="py-2.5 pr-3 font-mono text-emerald-300">Unlimited · 0 KB used</td>
                        <td className="py-2.5 pr-3">Reference clips (<code>?start=X&amp;end=Y</code>) &amp; covers</td>
                        <td className="py-2.5 text-slate-400">Requires public/unlisted YouTube URL</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold text-slate-200">GitHub Repository</td>
                        <td className="py-2.5 pr-3 font-mono text-slate-300">~1 GB soft repo cap</td>
                        <td className="py-2.5 pr-3">Source code, <code>README.md</code>, &amp; JSON text bundles</td>
                        <td className="py-2.5 text-rose-300">Blocks files &gt;100 MB — never commit raw MP4s</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* 3-Stage Scaling Roadmap */}
                <div className="pt-2 space-y-2.5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
                    3-STAGE SCALING ARCHITECTURE ROADMAP
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="rounded-lg bg-[#090e1a] border border-emerald-500/35 p-3.5 space-y-1.5">
                      <p className="font-mono text-[10px] text-emerald-400">STAGE 1 · SOLO FREE ($0/MO)</p>
                      <h3 className="font-semibold text-slate-100">1–50 Videos (Today)</h3>
                      <p className="text-slate-400 leading-relaxed">
                        Firestore Spark Free saves all shot JSONs + tiny compressed thumbnails (&lt;40 KB). YouTube embeds stream clips for 0 KB.
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#090e1a] border border-amber-500/35 p-3.5 space-y-1.5">
                      <p className="font-mono text-[10px] text-amber-400">STAGE 2 · CREATOR STUDIO ($0–$5/MO)</p>
                      <h3 className="font-semibold text-slate-100">100–1,000 Videos</h3>
                      <p className="text-slate-400 leading-relaxed">
                        Upload local MP4 clips &amp; 4K keyframes to <strong>Cloudflare R2</strong> (10 GB free, $0 egress) and store only the short CDN URL inside Firestore.
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#090e1a] border border-sky-500/35 p-3.5 space-y-1.5">
                      <p className="font-mono text-[10px] text-sky-400">STAGE 3 · TEAM SAAS (AUTOSCALING)</p>
                      <h3 className="font-semibold text-slate-100">10,000+ Users</h3>
                      <p className="text-slate-400 leading-relaxed">
                        Deploy Express API on <strong>Google Cloud Run</strong> (scales 0→N containers), split shots into Firestore subcollections, and add background video queues.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {chapter === 'student_glossary' && (
            <>
              <header className="border-b border-slate-800/90 pb-5">
                <p className="font-mono text-xs text-amber-400">CHAPTER 05</p>
                <h1 className="mt-1 text-2xl font-semibold text-slate-100 tracking-normal">
                  End-to-End Tech Stack: What Each Tool Is &amp; Why We Chose It
                </h1>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  Every engineering choice in ShotScript Studio was picked for a concrete reason—here is what each technology does in plain English and why it beats common alternatives.
                </p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    term: 'React 19',
                    role: 'Frontend UI Engine',
                    what: 'A JavaScript library that splits the screen into reusable Lego-like components (Sidebar, Filmstrip Timeline, Shot Inspector).',
                    why: 'When you edit Shot 07 or filter high-risk cuts, React updates ONLY that tiny piece of the page in milliseconds without reloading.',
                  },
                  {
                    term: 'TypeScript',
                    role: 'Type-Safe Programming Language',
                    what: 'JavaScript upgraded with strict data shapes (like ShotItem, StyleGuide, SparseShotAttributes).',
                    why: 'Catches typos and missing JSON fields BEFORE the app runs—crucial when managing 55+ shots and 21-section schemas.',
                  },
                  {
                    term: 'Tailwind CSS v4',
                    role: 'Utility-First Styling System',
                    what: 'Composable CSS classes plus custom cinema keyframes (like camera motion loops and @media print storyboard sheets).',
                    why: 'Lets us ship a crisp, responsive dark-slate studio look for both 1440px monitors and 390px phones without bloated CSS files.',
                  },
                  {
                    term: 'Vite',
                    role: 'Lightning-Fast Build Tool',
                    what: 'Compiles TypeScript, bundles images, and optimizes assets into tiny production files.',
                    why: 'Starts in under 1 second (10x faster than legacy Webpack) and automatically hashes images for browser caching.',
                  },
                  {
                    term: 'Node.js + Express',
                    role: 'Backend API Proxy Server',
                    what: 'A lightweight server running on port 3000 handling /api/analyze-video, /api/studio-chat, and /api/tts.',
                    why: 'Never expose secret AI API keys in frontend browser code! Express guards your key, validates URLs, and talks securely to Gemini.',
                  },
                  {
                    term: 'Gemini Interactions API (Free Tier)',
                    role: 'Multimodal Video, Chat & Speech AI',
                    what: 'Uses gemini-3.5-flash-lite & gemini-helium for video/text analysis and gemini-3.8-flash-lite-tts for English & Tamil speech.',
                    why: 'Natively watches video frames + audio in one pass and enforces strict JSON Schema output so prompts never break formatting.',
                  },
                  {
                    term: 'Firebase Auth + Cloud Firestore',
                    role: 'Cloud Identity & Real-Time Database',
                    what: 'One-click Google Sign-In plus a serverless NoSQL document database synced live to the cloud.',
                    why: 'Zero server maintenance, generous Spark free tier (1 GiB + 50K reads/day), and strict owner-only security rules keep your scripts private.',
                  },
                  {
                    term: 'Web Audio API & HTML5 Canvas',
                    role: 'Zero-Cost Browser Media Studio',
                    what: 'Built-in browser APIs for synthesizing live sound previews (jazz, chimes, foley) and grabbing JPG keyframes from local MP4 clips.',
                    why: 'Works 100% offline inside your browser—zero cloud upload wait, zero storage fees, and zero paid API key required!',
                  },
                ].map((row) => (
                  <div
                    key={row.term}
                    className="rounded-xl studio-card p-4 space-y-2.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-semibold text-slate-100">{row.term}</h2>
                        <span className="font-mono text-[10px] text-amber-400">{row.role}</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed mt-2">
                        <strong className="text-sky-300">What it is:</strong> {row.what}
                      </p>
                      <p className="text-xs text-slate-400 leading-relaxed mt-1.5">
                        <strong className="text-emerald-300">Why we chose it:</strong> {row.why}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </article>
      </div>
    </div>
  );
}
