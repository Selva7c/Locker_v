import { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Cloud,
  Cpu,
  FolderGit2,
  GraduationCap,
  Headphones,
  Layers,
  Workflow,
} from 'lucide-react';
import studioBuilderDiagramImg from '../assets/images/studio_builder_diagram_1797742431478.jpg';
import cinemaLockerStudyImg from '../assets/images/cinema_locker_study_1797742433061.jpg';
import { STUDIO_PLATES } from '../data/cinemaVisuals';
import type { AudioLibraryTab } from '../types/audioLibrary';
import { AudioVisualImage } from './audio/AudioVisualImage';

type DocChapter =
  | 'studio_builder'
  | 'what_is_product'
  | 'features_workflows'
  | 'cloud_vs_github'
  | 'student_glossary'
  | 'audio_design_library';

interface DocsLearnViewProps {
  onOpenAudioLibrary?: (tab?: AudioLibraryTab) => void;
}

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
  {
    id: 'audio_design_library',
    number: '06',
    title: 'Audio Design Library & Sound Mixing',
    subtitle: '169 references, Used in This Video, 6-Layer Studio',
    icon: Headphones,
  },
];

export function DocsLearnView({ onOpenAudioLibrary }: DocsLearnViewProps) {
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
                      <p className="font-semibold text-slate-100 mt-1">React 19 + HTML5 Audio + Canvas</p>
                      <p className="text-slate-400 mt-1 leading-relaxed">
                        Renders filmstrip timeline, plays bundled CC0 WAV audio waveforms, grabs keyframes locally on Canvas, and runs the 6-layer mixing studio with zero server load.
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
                      <p className="font-semibold text-slate-100 mt-1">Firestore + IndexedDB + R2</p>
                      <p className="text-slate-400 mt-1 leading-relaxed">
                        Firestore syncs JSON metadata (&lt;80 KB/video); browser IndexedDB stores uploaded audio clips locally (0 cloud cost); R2/GitHub archive backups.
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
                    desc: 'Reformat any shot automatically for Google Flow Omni, Seedance 2.5, Muse 2, Happywon, Maggi, Veo, Kling, or Runway Gen-4—with optional Style Guide locks merged in.',
                  },
                  {
                    title: 'Production Status & Revision Snapshots',
                    desc: 'Mark shots Draft, Needs Regen, or Approved, and save named Revision Snapshots before major rewrites so you can restore anytime.',
                  },
                  {
                    title: 'Favorites Vault',
                    desc: 'Star standout prompts, camera moves, lighting setups, or audio cues to build your own reusable director cheat-sheet across projects.',
                  },
                  {
                    title: 'Cinematography Learning Studio',
                    desc: 'Learn shot sizes, angles, movements, lighting, and lenses visually—then inspect which ones appear in your active video with clickable shot links.',
                  },
                  {
                    title: 'Audio Design Library & Video Sound Audit',
                    desc: 'Explore 169 cinematic sound references across 11 categories, inspect Used in This Video to see auto-detected sound cues per shot, test the 6-Layer Temple Mixing Studio, and copy AI audio prompts for ElevenLabs, Suno, Udio, Stable Audio, or Flow Omni.',
                  },
                  {
                    title: 'Visual Prompt Builder',
                    desc: 'Assemble structured beginner-friendly prompts by clicking visual cards for camera, lighting, motion, style, and sound—zero memorization needed.',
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
                        <td className="py-2.5 pr-3 font-semibold text-violet-300">Browser IndexedDB (Local Audio Vault)</td>
                        <td className="py-2.5 pr-3 font-mono text-emerald-300">Device-local · 100% Free ($0)</td>
                        <td className="py-2.5 pr-3">Uploaded MP3/WAV/OGG samples, missing vocal takes, &amp; Personal Audio Assets (up to 25 MB/clip)</td>
                        <td className="py-2.5 text-slate-400">Stored privately in this browser — export or back up to R2 for cross-device sync</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold text-slate-200">GitHub Repository</td>
                        <td className="py-2.5 pr-3 font-mono text-slate-300">~1 GB soft repo cap</td>
                        <td className="py-2.5 pr-3">Source code, <code>README.md</code>, compact CC0 WAV samples, &amp; JSON text bundles</td>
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
                    what: 'Built-in browser APIs for synthesizing live cinematography sound previews and grabbing JPG keyframes from local MP4 clips.',
                    why: 'Works 100% offline inside your browser—zero cloud upload wait, zero storage fees, and zero paid API key required!',
                  },
                  {
                    term: 'HTML5 <audio> + IndexedDB Vault',
                    role: 'Genuine WAV Playback & Local Audio Storage',
                    what: 'Plays 157 bundled CC0 PCM WAV clips with synchronized interactive waveforms and stores your uploaded MP3/WAV/OGG audio files inside the browser IndexedDB database.',
                    why: 'Keeps heavy audio files out of Firestore (avoiding the 1 MB document limit) while giving instant click-to-seek playback and 6-layer multi-track mixing.',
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

          {chapter === 'audio_design_library' && (
            <>
              <header className="border-b border-slate-800/90 pb-5 space-y-3">
                <p className="font-mono text-xs text-amber-400">CHAPTER 06 · SOUND STUDIO HANDBOOK</p>
                <h1 className="mt-1 text-2xl font-semibold text-slate-100 tracking-normal">
                  Audio Design Library &amp; Cinematic Sound Mixing
                </h1>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Sound carries half of a film&apos;s emotion—a great shot with flat audio feels
                  unfinished, while layered ambience, crisp foley, and controlled reverb instantly
                  make AI-generated clips feel theatrical. The{' '}
                  <strong className="text-slate-200">Audio Design Library</strong> is a complete
                  beginner-to-pro cinema sound workstation built directly into ShotScript Studio.
                </p>

                {onOpenAudioLibrary && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenAudioLibrary('in_this_video')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors"
                    >
                      Open Used in This Video Audit
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAudioLibrary('layering')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-medium text-xs transition-colors"
                    >
                      Open 6-Layer Mixing Studio
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAudioLibrary('overview')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium text-xs transition-colors"
                    >
                      Browse All 11 Categories
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </header>

              {/* Visual 3-Plate Showcase */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    visual: {
                      plate: 'score_quad' as const,
                      quadrant: 'tl' as const,
                      alt: 'Orchestral strings and cinematic film score studio',
                    },
                    tag: '11 CATEGORIES · 169 REFERENCES',
                    title: 'Visual Audio Encyclopedia',
                    desc: 'Score, Cinematic SFX, Foley, Ambience, Voice, Horror, Spiritual/Divine, Transitions, Processing, Dynamics, and Spatial Audio.',
                  },
                  {
                    visual: {
                      plate: 'spiritual_horror_quad' as const,
                      quadrant: 'tr' as const,
                      alt: 'Ancient stone temple corridor illuminated by oil lamps for 6-layer sound design',
                    },
                    tag: '6-LAYER MIXING STUDIO',
                    title: 'Interactive Temple Scene Mixer',
                    desc: 'Play, mute, solo, and balance 6 synchronized cinema layers in real time to hear how Dialogue, Foley, Ambience, SFX, Score, and Reverb blend.',
                  },
                  {
                    visual: {
                      plate: 'mixing_spatial_quad' as const,
                      quadrant: 'tl' as const,
                      alt: 'Cinema dubbing mixing console with faders and meters',
                    },
                    tag: 'USED IN THIS VIDEO AUDIT',
                    title: 'Automatic Film Sound Breakdown',
                    desc: 'Scans every shot in your active video package, maps detected cues to reference cards, and lets you click S01–S55 chips to jump straight to that shot.',
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    className="rounded-xl bg-[#111827] border border-slate-800/90 overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[16/10] w-full bg-slate-950 overflow-hidden">
                      <AudioVisualImage visual={card.visual} className="w-full h-full" />
                    </div>
                    <div className="p-3.5 space-y-1.5 flex-1">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
                        {card.tag}
                      </p>
                      <h2 className="text-sm font-semibold text-slate-100">{card.title}</h2>
                      <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* 8 Workspace Tabs Guide */}
              <div className="rounded-xl bg-[#111827] border border-slate-800/90 p-5 space-y-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
                    WORKSPACE MAP · 8 TABS
                  </p>
                  <h2 className="text-base font-semibold text-slate-100 mt-0.5">
                    What Each Tab Inside Audio Design Library Does
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {[
                    {
                      name: '1. Categories (11)',
                      desc: 'Visual overview cards for every cinema sound family—from Music & Film Score to Spatial Audio—with instant drill-down into Audio Explorer.',
                    },
                    {
                      name: '2. Used in This Video (Auto-Detected)',
                      desc: 'Mirrors Cinematography’s video audit: detects sound techniques across every shot in the active video package plus manually attached cues, with clickable S01 ↗ shot links.',
                    },
                    {
                      name: '3. Audio Explorer (169)',
                      desc: 'Searchable, filterable grid by category, mood, intensity, sample status, and favorites. Play waveforms, copy AI prompts, or attach any sound directly to a shot.',
                    },
                    {
                      name: '4. Terminology',
                      desc: 'Beginner-friendly sound dictionary decoding risers, braams, room tone, L-cuts, J-cuts, ducking, compression, binaural audio, and Foley.',
                    },
                    {
                      name: '5. Prompt Library (30+)',
                      desc: 'Production-ready prompts with negative/avoid tags, tempo, layering tips, and tool guidance for ElevenLabs, Stable Audio, Suno, Udio, and Google Flow Omni.',
                    },
                    {
                      name: '6. Scene Mapping (9 Genres)',
                      desc: 'Genre blueprints (Emotional, Suspense, Horror, Action, Devotional, Historical, Romantic, Nature, Documentary) showing exact Score + Foley + Ambience combinations.',
                    },
                    {
                      name: '7. Layering & Mixing Studio',
                      desc: 'Interactive 6-track cinema mixer with Master Play/Stop, solo/mute toggles, volume sliders, preset mixes, and mixing lessons.',
                    },
                    {
                      name: '8. My Audio Assets',
                      desc: 'Upload and organize your own MP3, WAV, or OGG recordings into the browser’s IndexedDB Local Vault, tag them, favorite them, and attach them to shots.',
                    },
                  ].map((tab) => (
                    <div
                      key={tab.name}
                      className="rounded-lg bg-[#090e1a] border border-slate-800 p-3 space-y-1"
                    >
                      <p className="font-semibold text-slate-100">{tab.name}</p>
                      <p className="text-slate-400 leading-relaxed">{tab.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 6-Layer Cinema Sound Stack */}
              <div className="rounded-xl bg-[#111827] border border-slate-800/90 p-5 space-y-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-teal-400">
                    PRO FILM MIXING RULE OF THUMB
                  </p>
                  <h2 className="text-base font-semibold text-slate-100 mt-0.5">
                    The 6-Layer Cinema Sound Stack (Target dB Levels)
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                        <th className="py-2 pr-3">Layer</th>
                        <th className="py-2 pr-3">Target Level</th>
                        <th className="py-2 pr-3">Cinema Purpose</th>
                        <th className="py-2">Example in Temple Scene</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 text-slate-300">
                      <tr>
                        <td className="py-2 pr-3 font-semibold text-sky-300">1. Dialogue / Voice</td>
                        <td className="py-2 pr-3 font-mono text-amber-300">-12 dB</td>
                        <td className="py-2 pr-3">Story clarity — sits cleanly on top of the mix</td>
                        <td className="py-2 text-slate-400">Whispered prayer or narration</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-semibold text-amber-300">2. Sound Effects (SFX)</td>
                        <td className="py-2 pr-3 font-mono text-amber-300">-14 dB</td>
                        <td className="py-2 pr-3">Dramatic accents, hits, chimes &amp; reveals</td>
                        <td className="py-2 text-slate-400">Brass temple bell strike + crystalline chime</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-semibold text-emerald-300">3. Foley</td>
                        <td className="py-2 pr-3 font-mono text-amber-300">-18 dB</td>
                        <td className="py-2 pr-3">Physical realism synced to hands, feet &amp; props</td>
                        <td className="py-2 text-slate-400">Bare footsteps on stone &amp; cloth rustle</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-semibold text-violet-300">4. Background Score</td>
                        <td className="py-2 pr-3 font-mono text-amber-300">-24 dB</td>
                        <td className="py-2 pr-3">Emotional glue; ducks slightly under speech</td>
                        <td className="py-2 text-slate-400">Warm tanpura &amp; soft string drone</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-semibold text-rose-300">5. Spatial Reverb / Tail</td>
                        <td className="py-2 pr-3 font-mono text-amber-300">-26 dB</td>
                        <td className="py-2 pr-3">Places all dry sounds inside the same physical room</td>
                        <td className="py-2 text-slate-400">Vast stone hall decay &amp; stereo shimmer</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-semibold text-teal-300">6. Room Tone / Ambience</td>
                        <td className="py-2 pr-3 font-mono text-amber-300">-28 dB</td>
                        <td className="py-2 pr-3">Continuous floor so edits never drop to dead silence</td>
                        <td className="py-2 text-slate-400">Night breeze &amp; distant temple hall air</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Honest Sample Coverage & Local IndexedDB Explanation */}
              <div className="rounded-xl bg-[#0F172A] border border-amber-500/30 p-5 space-y-2.5 text-xs">
                <p className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
                  HONEST AUDIO COVERAGE · ZERO FAKE PLACEHOLDERS
                </p>
                <h2 className="text-sm font-semibold text-slate-100">
                  157 Bundled CC0 WAV Samples + 12 Upload-Ready Vocal Takes
                </h2>
                <p className="text-slate-300 leading-relaxed">
                  ShotScript Studio ships <strong className="text-slate-100">157 real playable PCM WAV samples</strong>{' '}
                  across Score, SFX, Foley, Ambience, Horror, Spiritual, Transitions, Processing, Dynamics, and Spatial Audio.
                  Because genuine human acting performances (such as Whispering, Shouting, Crying, or Narration) should never be
                  faked with synthetic beeps, those <strong className="text-slate-100">12 vocal reference cards</strong> are
                  transparently labeled <code className="font-mono text-amber-300">Sample not added</code> with a one-click{' '}
                  <strong className="text-slate-100">Upload Sample</strong> button. Any MP3, WAV, or OGG file you upload is
                  saved immediately in your browser&apos;s <strong className="text-slate-100">IndexedDB Local Audio Vault</strong>{' '}
                  so it stays playable across reloads at $0 cloud cost.
                </p>
              </div>
            </>
          )}
        </article>
      </div>
    </div>
  );
}
