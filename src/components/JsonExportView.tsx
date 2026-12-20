import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileCode2,
  FolderArchive,
  HardDrive,
  Upload,
} from 'lucide-react';
import type {
  ExportFormat,
  RepoFolder,
  ShotItem,
  ShotPackage,
} from '../types/shotPackage';
import {
  buildExportFilename,
  buildGitHubReadmeMarkdown,
  estimateRepoStorageBytes,
  formatByteSize,
  sanitizeSlug,
  serializeBulkExport,
  serializePackage,
  validateImportedJson,
} from '../utils/shotLogic';

interface JsonExportViewProps {
  pkg: ShotPackage;
  allPackages: ShotPackage[];
  folders: RepoFolder[];
  activeFolderFilter: string;
  filteredShots: ShotItem[];
  exportFormat: ExportFormat;
  copiedKey: string | null;
  onChangeFormat: (format: ExportFormat) => void;
  onCopyJson: (content: string) => void;
  onDownloadJson: (filename: string, content: string, label?: string) => void;
  onImportPackages: (packages: ShotPackage[], folderId: string) => void;
}

export function JsonExportView({
  pkg,
  allPackages,
  folders,
  activeFolderFilter,
  filteredShots,
  exportFormat,
  copiedKey,
  onChangeFormat,
  onCopyJson,
  onDownloadJson,
  onImportPackages,
}: JsonExportViewProps) {
  const [filteredOnly, setFilteredOnly] = useState(false);
  const [importText, setImportText] = useState('');
  const [importFolderId, setImportFolderId] = useState(
    activeFolderFilter !== 'all' && activeFolderFilter !== 'uncategorized'
      ? activeFolderFilter
      : '',
  );
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const jsonString = useMemo(
    () =>
      serializePackage(pkg, {
        format: exportFormat,
        filteredShots: filteredOnly ? filteredShots : undefined,
      }),
    [pkg, exportFormat, filteredOnly, filteredShots],
  );

  const filename = useMemo(
    () => buildExportFilename(pkg, exportFormat),
    [pkg, exportFormat],
  );

  const storageReport = useMemo(
    () => estimateRepoStorageBytes(allPackages),
    [allPackages],
  );

  const byteSize = useMemo(() => formatByteSize(jsonString), [jsonString]);
  const lineCount = useMemo(() => jsonString.split('\n').length, [jsonString]);

  const handleRunImport = (raw: string) => {
    setImportError(null);
    setImportSuccess(null);
    const result = validateImportedJson(raw);
    if (!result.ok) {
      setImportError(result.error);
      return;
    }
    onImportPackages(result.packages, importFolderId);
    setImportText('');
    setImportSuccess(
      result.mode === 'bundle'
        ? `Imported ${result.packages.length} video packages from bundle.`
        : `Imported "${result.packages[0].title}" (${result.packages[0].shots.length} shots).`,
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      handleRunImport(text);
    } catch {
      setImportError('Could not read the selected JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleBulkExportRepo = () => {
    const content = serializeBulkExport(allPackages, 'Full ShotScript Repository');
    onDownloadJson(
      `shotscript-repo-bundle.json`,
      content,
      `Full repo bundle (${allPackages.length} videos)`,
    );
  };

  const handleExportGitHubReadme = () => {
    const md = buildGitHubReadmeMarkdown(allPackages, folders);
    onDownloadJson('README.md', md, 'GitHub Repository README.md');
  };

  const handleExportFolder = (folderId: string) => {
    const folder = folders.find((f) => f.id === folderId);
    const scoped = allPackages.filter((p) => p.folder_id === folderId);
    if (!folder || scoped.length === 0) return;
    const content = serializeBulkExport(scoped, `Folder: ${folder.name}`);
    onDownloadJson(
      `shotscript-folder-${sanitizeSlug(folder.name)}.json`,
      content,
      `Folder "${folder.name}" (${scoped.length} videos)`,
    );
  };

  return (
    <div className="h-full overflow-y-auto px-5 sm:px-8 py-6">
      <div className="max-w-5xl mx-auto space-y-6 pb-14">
        <div className="border-b border-slate-800/90 pb-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-400">
            Cloud Storage Health · GitHub Backup · JSON Pipeline
          </p>
          <h1 className="mt-1 text-xl font-semibold text-slate-100 tracking-normal">
            JSON &amp; GitHub Repository Export
          </h1>
          <p className="mt-1.5 text-sm text-slate-400 max-w-3xl leading-relaxed">
            Keep your Cloud Firestore repository lightweight and export GitHub-ready bundles
            (<code className="text-amber-300">README.md</code> +{' '}
            <code className="text-amber-300">shotscript-repo-bundle.json</code>) anytime to
            archive in GitHub.
          </p>
        </div>

        {/* Cloud Storage Health Meter + GitHub Archive Pack */}
        <section className="rounded-xl bg-[#111827] border border-slate-800/90 p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <HardDrive className="h-4 w-4 text-emerald-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  Cloud Storage Footprint &amp; GitHub Archive Pack
                </h2>
              </div>
              <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                YouTube shot clips stream directly from YouTube timestamps (<strong>0 KB stored</strong>).
                Only your lightweight JSON prompts &amp; compressed thumbnails live in Cloud Firestore
                (total repository size:{' '}
                <span className="font-mono text-emerald-400">
                  {(storageReport.totalBytes / 1024).toFixed(1)} KB
                </span>
                ).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExportGitHubReadme}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-700 hover:border-amber-500/60 bg-[#0B1120] text-xs font-medium text-slate-200 transition-colors"
              >
                <FileCode2 className="h-3.5 w-3.5 text-amber-400" />
                <span>Download GitHub README.md</span>
              </button>
              <button
                type="button"
                onClick={handleBulkExportRepo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export GitHub JSON Bundle</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {storageReport.perPackage.map((item) => (
              <div
                key={item.id}
                className="rounded-lg bg-[#0B1120] border border-slate-800 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-200 truncate">{item.title}</span>
                  <span className="font-mono text-[11px] text-slate-400 shrink-0">
                    {(item.bytes / 1024).toFixed(1)} KB
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      item.pctOfLimit > 75 ? 'bg-rose-400' : 'bg-emerald-400'
                    }`}
                    style={{ width: `${Math.max(4, item.pctOfLimit)}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500 font-mono">
                  {item.pctOfLimit}% of 450 KB doc budget · Clips: 0 KB
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Import & Bulk Export Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Import JSON */}
          <section className="rounded-xl bg-[#111827] border border-slate-800/90 p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-100">Import JSON Package</h2>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-md border border-slate-700 hover:border-amber-500/60 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap"
              >
                Upload .json File
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="import-folder-select" className="text-slate-400 shrink-0">
                Save into folder:
              </label>
              <select
                id="import-folder-select"
                value={importFolderId}
                onChange={(e) => setImportFolderId(e.target.value)}
                className="flex-1 rounded-md bg-[#0B1120] border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500/70"
              >
                <option value="">Root / No Folder</option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.parent_id ? `↳ ${f.name}` : f.name}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              rows={3}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Or paste exported ShotScript JSON or bundle JSON here..."
              className="w-full rounded-md bg-[#0B1120] border border-slate-800 px-3 py-2 text-xs font-mono text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/70"
            />

            {importError && (
              <p className="text-xs text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{importError}</span>
              </p>
            )}
            {importSuccess && (
              <p className="text-xs text-emerald-400 flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{importSuccess}</span>
              </p>
            )}

            <button
              type="button"
              disabled={!importText.trim()}
              onClick={() => handleRunImport(importText)}
              className="px-3.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-100 disabled:opacity-50 transition-colors"
            >
              Import Pasted JSON
            </button>
          </section>

          {/* Bulk Folder Backup */}
          <section className="rounded-xl bg-[#111827] border border-slate-800/90 p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <FolderArchive className="h-4 w-4 text-teal-400" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-100">
                Export Individual Folders
              </h2>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Export any folder as a self-contained JSON bundle to commit into GitHub or share with
              collaborators.
            </p>

            <div className="space-y-2 pt-1 max-h-44 overflow-y-auto">
              {folders.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Create folders in the sidebar to export folder-specific bundles.
                </p>
              ) : (
                folders.map((folder) => {
                  const count = allPackages.filter((p) => p.folder_id === folder.id).length;
                  return (
                    <button
                      key={folder.id}
                      type="button"
                      disabled={count === 0}
                      onClick={() => handleExportFolder(folder.id)}
                      className="w-full flex items-center justify-between px-3.5 py-2 rounded-md bg-[#0B1120] border border-slate-800 hover:border-slate-700 text-xs text-slate-300 disabled:opacity-40 transition-colors"
                    >
                      <span className="truncate">
                        {folder.parent_id ? `↳ ${folder.name}` : folder.name} ({count}{' '}
                        {count === 1 ? 'video' : 'videos'})
                      </span>
                      <Download className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    </button>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* Active Package JSON Inspector */}
        <section className="rounded-xl bg-[#111827] border border-slate-800/90 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800/90 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div
                className="inline-flex flex-wrap rounded-md bg-[#0B1120] border border-slate-800 p-0.5"
                role="group"
                aria-label="JSON export format"
              >
                <button
                  type="button"
                  onClick={() => onChangeFormat('structured')}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    exportFormat === 'structured'
                      ? 'bg-slate-800 text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Structured Studio JSON
                </button>
                <button
                  type="button"
                  onClick={() => onChangeFormat('video_attributes')}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    exportFormat === 'video_attributes'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Video Attributes (v21 Schema)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeFormat('flat_prompts')}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    exportFormat === 'flat_prompts'
                      ? 'bg-slate-800 text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Flat Prompts Array
                </button>
              </div>

              {filteredShots.length !== pkg.shots.length && (
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filteredOnly}
                    onChange={(e) => setFilteredOnly(e.target.checked)}
                    className="rounded border-slate-700 bg-[#0B1120] text-amber-500"
                  />
                  <span>Filtered shots only ({filteredShots.length})</span>
                </label>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-slate-500 tabular-nums hidden sm:inline">
                {byteSize} · {lineCount} lines
              </span>
              <button
                type="button"
                onClick={() => onCopyJson(jsonString)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-700 hover:border-slate-600 text-xs font-medium text-slate-200 transition-colors"
              >
                {copiedKey === 'full-json' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onDownloadJson(filename, jsonString)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-100 transition-colors"
              >
                <Download className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Download .json</span>
              </button>
            </div>
          </div>

          <pre className="p-4 text-xs font-mono text-slate-300 max-h-[420px] overflow-y-auto whitespace-pre-wrap break-words leading-relaxed bg-[#0B1120]">
            {jsonString}
          </pre>
        </section>
      </div>
    </div>
  );
}
