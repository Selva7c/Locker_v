import { useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, Sparkles } from 'lucide-react';
import type { ShotPackage } from '../types/shotPackage';
import { validateYoutubeUrl } from '../utils/shotLogic';

interface AnalyzeVideoViewProps {
  onPackageCreated: (pkg: ShotPackage) => void;
}

const SYNTAX_OPTIONS = [
  'General / Seedance 2.0 compatible',
  'Veo / Gemini Omni',
  'Kling 1.6 / 2.0',
  'Runway Gen-3 / Gen-4',
];

const MODE_OPTIONS = [
  'image-to-video (first-frame anchored) & text-to-video',
  'image-to-video (first-frame anchored)',
  'text-to-video',
  'motion-control',
];

export function AnalyzeVideoView({ onPackageCreated }: AnalyzeVideoViewProps) {
  const [url, setUrl] = useState('');
  const [targetSyntax, setTargetSyntax] = useState(SYNTAX_OPTIONS[0]);
  const [mode, setMode] = useState(MODE_OPTIONS[0]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setApiError(null);

    const check = validateYoutubeUrl(url);
    if (!check.valid || !check.normalizedUrl) {
      setValidationError(check.error ?? 'Enter a valid YouTube link.');
      return;
    }

    setValidationError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/analyze-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          youtubeUrl: check.normalizedUrl,
          targetSyntax,
          mode,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Video analysis failed with status ${response.status}. Please try again.`,
        );
      }

      if (!data?.package) {
        throw new Error('Server returned an incomplete reconstruction package.');
      }

      onPackageCreated(data.package as ShotPackage);
      setUrl('');
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'Unable to analyze that video right now. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="max-w-2xl space-y-6">
        <div className="pb-4 border-b border-slate-800/90">
          <h1 className="text-lg font-semibold text-slate-50 tracking-normal">
            Analyze Another YouTube Video
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Paste a public YouTube link to generate a new shot-by-shot Style &amp; Continuity Bible and downloadable JSON prompt package.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label
              htmlFor="youtube-url-input"
              className="block text-xs font-semibold text-slate-200 mb-1.5"
            >
              YouTube Video URL
            </label>
            <input
              id="youtube-url-input"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="https://www.youtube.com/watch?v=..."
              disabled={loading}
              aria-invalid={validationError ? 'true' : undefined}
              className="w-full h-10 rounded-md bg-[#111827] border border-slate-700/80 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 disabled:opacity-60"
            />
            {validationError && (
              <p
                role="alert"
                className="mt-2 flex items-center gap-1.5 text-xs text-red-400"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{validationError}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="target-syntax-select"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
              >
                Target Generator Syntax
              </label>
              <select
                id="target-syntax-select"
                value={targetSyntax}
                onChange={(e) => setTargetSyntax(e.target.value)}
                disabled={loading}
                className="w-full h-10 rounded-md bg-[#111827] border border-slate-700/80 px-3 text-sm text-slate-100 focus:outline-none focus:border-amber-400 disabled:opacity-60"
              >
                {SYNTAX_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="generation-mode-select"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
              >
                Generation Mode
              </label>
              <select
                id="generation-mode-select"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                disabled={loading}
                className="w-full h-10 rounded-md bg-[#111827] border border-slate-700/80 px-3 text-sm text-slate-100 focus:outline-none focus:border-amber-400 disabled:opacity-60"
              >
                {MODE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {apiError && (
            <div
              role="alert"
              className="p-3.5 rounded-md bg-red-950/40 border border-red-800/70 text-xs text-red-300 flex items-start gap-2.5"
            >
              <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{apiError}</span>
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Analyzing video cuts...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Generate Shot JSON</span>
                </>
              )}
            </button>
            <span className="text-xs text-slate-500">
              Long videos can take 30–90 seconds to inspect end-to-end.
            </span>
          </div>
        </form>

        {loading && (
          <div className="pt-4 border-t border-slate-800/80 space-y-2.5" aria-busy="true">
            <p className="text-xs font-medium text-slate-400">
              Extracting Style &amp; Continuity Bible and splitting cuts...
            </p>
            <div className="h-10 rounded-md bg-[#111827] border border-slate-800 animate-pulse" />
            <div className="h-10 rounded-md bg-[#111827] border border-slate-800 animate-pulse" />
            <div className="h-10 rounded-md bg-[#111827] border border-slate-800 animate-pulse" />
          </div>
        )}
      </div>
    </div>
  );
}
