import { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import type {
  ExportFormat,
  ShotItem,
  ShotPackage,
} from '../types/shotPackage';
import {
  buildExportFilename,
  formatByteSize,
  serializePackage,
} from '../utils/shotLogic';

interface JsonExportViewProps {
  pkg: ShotPackage;
  filteredShots: ShotItem[];
  exportFormat: ExportFormat;
  copiedKey: string | null;
  onChangeFormat: (format: ExportFormat) => void;
  onCopyJson: (content: string) => void;
  onDownloadJson: (filename: string, content: string) => void;
}

export function JsonExportView({
  pkg,
  filteredShots,
  exportFormat,
  copiedKey,
  onChangeFormat,
  onCopyJson,
  onDownloadJson,
}: JsonExportViewProps) {
  const [onlyFiltered, setOnlyFiltered] = useState(false);

  const isFilterSubset = filteredShots.length < pkg.shots.length;
  const activeShots = onlyFiltered && isFilterSubset ? filteredShots : pkg.shots;

  const jsonOutput = useMemo(
    () =>
      serializePackage(pkg, {
        format: exportFormat,
        filteredShots: activeShots,
      }),
    [pkg, exportFormat, activeShots],
  );

  const filename = useMemo(
    () => buildExportFilename(pkg, exportFormat),
    [pkg, exportFormat],
  );

  const byteSize = useMemo(() => formatByteSize(jsonOutput), [jsonOutput]);
  const lineCount = useMemo(() => jsonOutput.split('\n').length, [jsonOutput]);

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 sm:px-6 py-4 border-b border-slate-800/90 bg-[#0D1424] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-50 tracking-normal">
            Downloadable JSON Output
          </h1>
          <p className="mt-1 text-xs font-mono tabular-nums text-slate-400">
            {filename} · {activeShots.length} shots ·{' '}
            {lineCount.toLocaleString()} lines · {byteSize}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex items-center p-0.5 rounded-md bg-[#111827] border border-slate-800"
            role="group"
            aria-label="JSON export schema format"
          >
            <button
              type="button"
              onClick={() => onChangeFormat('structured')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                exportFormat === 'structured'
                  ? 'bg-slate-800 text-slate-50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Structured Package
            </button>
            <button
              type="button"
              onClick={() => onChangeFormat('flat_prompts')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                exportFormat === 'flat_prompts'
                  ? 'bg-slate-800 text-slate-50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Flat Prompts Array
            </button>
          </div>

          {isFilterSubset && (
            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={onlyFiltered}
                onChange={(e) => setOnlyFiltered(e.target.checked)}
                className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-amber-400 focus:ring-amber-400"
              />
              <span>Filtered shots only ({filteredShots.length})</span>
            </label>
          )}

          <button
            type="button"
            onClick={() => onCopyJson(jsonOutput)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-slate-700/80 bg-[#111827] text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {copiedKey === 'full-json' ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            )}
            <span>Copy JSON</span>
          </button>

          <button
            type="button"
            onClick={() => onDownloadJson(filename, jsonOutput)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save {exportFormat === 'flat_prompts' ? 'Flat' : 'Structured'} .json</span>
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto p-4 sm:p-6 bg-[#0B1120]">
        <pre
          data-testid="json-code-preview"
          className="p-5 rounded-md bg-[#111827] border border-slate-800 text-xs font-mono leading-relaxed text-slate-200 whitespace-pre-wrap break-words select-all"
        >
          <code>{jsonOutput}</code>
        </pre>
      </div>
    </div>
  );
}
