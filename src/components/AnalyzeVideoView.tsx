import { useRef, useState } from 'react';
import {
  AlertCircle,
  Film,
  Link2,
  Loader2,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { RepoFolder, ShotPackage } from '../types/shotPackage';
import { validateYoutubeUrl } from '../utils/shotLogic';

interface AnalyzeVideoViewProps {
  folders: RepoFolder[];
  existingPackages?: ShotPackage[];
  onSelectExistingPackage?: (packageId: string) => void;
  onPackageCreated: (pkg: ShotPackage) => void;
}

type InputTab = 'youtube' | 'local_file';

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read video file.'));
    reader.readAsDataURL(file);
  });
}

export function AnalyzeVideoView({
  folders,
  existingPackages = [],
  onSelectExistingPackage,
  onPackageCreated,
}: AnalyzeVideoViewProps) {
  const [tab, setTab] = useState<InputTab>('youtube');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [folderId, setFolderId] = useState('');
  const [targetSyntax, setTargetSyntax] = useState('Google Flow Omni multimodal prompt');
  const [mode, setMode] = useState('image-to-video (first-frame anchored) & text-to-video');
  const [loading, setLoading] = useState(false);
  const [jobStage, setJobStage] = useState<string>('');
  const [duplicatePkg, setDuplicatePkg] = useState<ShotPackage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const handleCancelAnalysis = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setJobStage('');
    setError('Analysis cancelled by user.');
  };

  const handleAnalyzeYoutube = async (e: React.FormEvent, bypassDuplicate = false) => {
    e.preventDefault();
    setError(null);
    setDuplicatePkg(null);
    const check = validateYoutubeUrl(youtubeUrl);
    if (!check.valid) {
      setError(check.error ?? 'Enter a valid YouTube URL.');
      return;
    }

    // Duplicate analysis prevention (saves AI tokens & preserves existing corrections)
    if (!bypassDuplicate && check.normalizedUrl) {
      const existing = existingPackages.find((p) => p.source_url === check.normalizedUrl);
      if (existing) {
        setDuplicatePkg(existing);
        return;
      }
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setJobStage('Validating YouTube link & requesting unified 6-dimension Gemini breakdown...');
    try {
      const res = await fetch('/api/analyze-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          youtubeUrl: check.normalizedUrl,
          folderId,
          targetSyntax,
          mode,
        }),
      });
      setJobStage('Parsing scenes, shots, continuity locks & evidence scores...');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Video analysis failed.');
      }
      onPackageCreated(data.package as ShotPackage);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Failed to analyze YouTube video.');
    } finally {
      abortRef.current = null;
      setLoading(false);
      setJobStage('');
    }
  };

  const handleAnalyzeLocalFile = async (e: React.FormEvent, bypassDuplicate = false) => {
    e.preventDefault();
    setError(null);
    setDuplicatePkg(null);
    if (!selectedFile) {
      setError('Choose an MP4, MOV, or WebM clip first.');
      return;
    }
    if (selectedFile.size > MAX_UPLOAD_BYTES) {
      setError(
        'Direct clip upload is limited to 20 MB to avoid browser/JSON memory bloat. For larger files, store media in Asset Library / Firebase Storage or link a public YouTube URL.',
      );
      return;
    }

    const expectedSourceUrl = `local-file://${encodeURIComponent(selectedFile.name)}`;
    if (!bypassDuplicate) {
      const existing = existingPackages.find((p) => p.source_url === expectedSourceUrl);
      if (existing) {
        setDuplicatePkg(existing);
        return;
      }
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setJobStage('Encoding clip safely for backend Gemini analysis...');
    try {
      const dataBase64 = await readFileAsBase64(selectedFile);
      if (controller.signal.aborted) return;
      setJobStage('Running unified 6-dimension video analysis on backend...');
      const res = await fetch('/api/analyze-video-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          dataBase64,
          mimeType: selectedFile.type || 'video/mp4',
          fileName: selectedFile.name,
          folderId,
          targetSyntax,
          mode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Local clip analysis failed.');
      }
      onPackageCreated(data.package as ShotPackage);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Failed to analyze uploaded video.');
    } finally {
      abortRef.current = null;
      setLoading(false);
      setJobStage('');
    }
  };

  return (
    <div className="h-full overflow-y-auto px-5 sm:px-8 py-6">
      <div className="max-w-3xl mx-auto space-y-6 pb-10">
        <div className="border-b border-slate-800/90 pb-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-400">
            Reverse-Prompt Video Engine
          </p>
          <h1 className="mt-1 text-xl font-semibold text-slate-100 tracking-normal">
            Analyze a New Video
          </h1>
          <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
            Paste any public YouTube link or upload a local MP4/MOV/WebM clip (up to 20 MB). The
            studio breaks down every cut, camera move, lighting rig, and Style Guide lock into a
            reusable package saved straight to your repository.
          </p>
        </div>

        {/* Source Tabs */}
        <div className="flex items-center gap-1 border-b border-slate-800/90">
          <button
            type="button"
            onClick={() => {
              setTab('youtube');
              setError(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors ${
              tab === 'youtube'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>YouTube URL</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('local_file');
              setError(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors ${
              tab === 'local_file'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Upload Local Clip (MP4 / MOV / WebM)</span>
          </button>
        </div>

        <form
          onSubmit={tab === 'youtube' ? handleAnalyzeYoutube : handleAnalyzeLocalFile}
          className="rounded-lg bg-[#111827] border border-slate-800/90 p-6 space-y-5"
        >
          {tab === 'youtube' ? (
            <div>
              <label
                htmlFor="analyze-yt-url"
                className="block text-xs font-medium text-slate-200 mb-1.5"
              >
                Public YouTube Video URL
              </label>
              <input
                id="analyze-yt-url"
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/70"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1.5">
                Local Video Clip (MP4, MOV, or WebM · max 20 MB)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,.mp4,.mov,.webm"
                onChange={(e) => {
                  setError(null);
                  setSelectedFile(e.target.files?.[0] ?? null);
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-md border border-dashed border-slate-700 hover:border-amber-500/60 bg-[#0B1120] px-4 py-7 text-center space-y-1.5 transition-colors"
              >
                <Film className="h-5 w-5 text-amber-400 mx-auto" aria-hidden="true" />
                <p className="text-xs font-medium text-slate-200">
                  {selectedFile
                    ? `${selectedFile.name} (${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB)`
                    : 'Click to select a local video clip'}
                </p>
                <p className="text-[11px] text-slate-500">
                  Clip is analyzed directly by the backend engine; only structured shot JSON is saved
                  to your cloud repo.
                </p>
              </button>
            </div>
          )}

          {/* Repository & Prompt Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="analyze-folder"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Save to Repository Folder
              </label>
              <select
                id="analyze-folder"
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
                className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500/70"
              >
                <option value="">Root / Uncategorized</option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="analyze-syntax"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Target Generator Syntax
              </label>
              <select
                id="analyze-syntax"
                value={targetSyntax}
                onChange={(e) => setTargetSyntax(e.target.value)}
                className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500/70"
              >
                <option value="Google Flow Omni multimodal prompt">
                  Google Flow Omni (Recommended)
                </option>
                <option value="Seedance 2.5 shot-anchored prompt">
                  Seedance 2.5
                </option>
                <option value="Muse 2 atmospheric cinema prompt">
                  Muse 2
                </option>
                <option value="Happywon structured director prompt">
                  Happywon
                </option>
                <option value="Maggi physics & continuity prompt">
                  Maggi
                </option>
                <option value="Google Veo 3 narrative cinema prompt">
                  Google Veo 3
                </option>
                <option value="Kling motion-anchored prompt">Kling</option>
                <option value="Runway Gen-4 camera-first prompt">
                  Runway Gen-4
                </option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="analyze-mode"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Generation Workflow Mode
            </label>
            <input
              id="analyze-mode"
              type="text"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500/70"
            />
          </div>

          {duplicatePkg && (
            <div className="rounded-md bg-amber-500/10 border border-amber-500/35 px-4 py-3 text-xs text-amber-200 space-y-2">
              <p>
                <strong>Already Analyzed:</strong> &ldquo;{duplicatePkg.title}&rdquo; (
                {duplicatePkg.shots.length} shots) is already in your repository. Opening it reuses
                the unified analysis package instantly without spending extra AI calls.
              </p>
              <div className="flex flex-wrap gap-2">
                {onSelectExistingPackage && (
                  <button
                    type="button"
                    onClick={() => onSelectExistingPackage(duplicatePkg.id)}
                    className="px-3 py-1 rounded bg-amber-500 text-slate-950 font-semibold"
                  >
                    Open Existing Package
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) =>
                    tab === 'youtube'
                      ? void handleAnalyzeYoutube(e, true)
                      : void handleAnalyzeLocalFile(e, true)
                  }
                  className="px-3 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200"
                >
                  Re-analyze Anyway
                </button>
              </div>
            </div>
          )}

          {jobStage && (
            <div className="rounded-md bg-sky-500/10 border border-sky-500/30 px-3.5 py-2.5 text-xs text-sky-200 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                <span>{jobStage}</span>
              </span>
              <button
                type="button"
                onClick={handleCancelAnalysis}
                className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-rose-300 hover:border-rose-400"
              >
                Cancel
              </button>
            </div>
          )}

          {error && (
            <div className="rounded-md bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <p className="text-[11px] text-slate-500">
              Longer videos may take 20–45 seconds to analyze every cut.
            </p>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Analyzing Video...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {tab === 'youtube' ? 'Analyze YouTube Video' : 'Analyze Uploaded Clip'}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
