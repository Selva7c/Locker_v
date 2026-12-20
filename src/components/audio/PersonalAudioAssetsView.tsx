import { useMemo, useRef, useState } from 'react';
import { FolderHeart, Link2, Search, Star, Trash2, Upload } from 'lucide-react';
import type { AudioCategory, PersonalAudioAsset } from '../../types/audioLibrary';
import { validateAudioUploadFile } from '../../utils/audioLibraryLogic';
import { AudioSamplePlayer } from './AudioSamplePlayer';

interface PersonalAudioAssetsViewProps {
  categories: AudioCategory[];
  assets: PersonalAudioAsset[];
  assetUrls: Record<string, string>;
  activeShotLabel?: string;
  onUploadPersonalAsset: (
    file: File,
    details: {
      name: string;
      categoryId: PersonalAudioAsset['categoryId'];
      tags: string[];
      notes: string;
    },
  ) => Promise<void>;
  onToggleFavoriteAsset: (asset: PersonalAudioAsset) => Promise<void>;
  onDeleteAsset: (assetId: string) => Promise<void>;
  onAttachAssetToShot?: (asset: PersonalAudioAsset, objectUrl?: string) => void;
}

export function PersonalAudioAssetsView({
  categories,
  assets,
  assetUrls,
  activeShotLabel,
  onUploadPersonalAsset,
  onToggleFavoriteAsset,
  onDeleteAsset,
  onAttachAssetToShot,
}: PersonalAudioAssetsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<PersonalAudioAsset['categoryId']>('custom');
  const [tagsInput, setTagsInput] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [favOnly, setFavOnly] = useState(false);

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>(categories.map((c) => [c.id, c.shortName]));
    map.set('custom', 'Custom Upload');
    return map;
  }, [categories]);

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assets.filter((a) => {
      if (favOnly && !a.favorite) return false;
      if (!q) return true;
      const hay = [a.name, a.notes, categoryNameById.get(a.categoryId) ?? '', ...a.tags]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [assets, searchQuery, favOnly, categoryNameById]);

  const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFormError(null);
    const check = validateAudioUploadFile(file);
    if (!check.ok) {
      setFormError(check.error);
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    if (!name.trim()) {
      setName(file.name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!selectedFile) {
      setFormError('Please select an MP3, WAV, or OGG audio file first.');
      return;
    }
    setSaving(true);
    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await onUploadPersonalAsset(selectedFile, {
        name: name.trim() || selectedFile.name.replace(/\.[^.]+$/, ''),
        categoryId,
        tags,
        notes: notes.trim(),
      });
      setSelectedFile(null);
      setName('');
      setTagsInput('');
      setNotes('');
    } catch {
      setFormError('Could not save audio asset into local browser storage.');
    } finally {
      setSaving(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Upload Form */}
      <section className="rounded-xl bg-[#0F172A] border border-slate-800 p-5 space-y-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
            <FolderHeart className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Personal Audio Asset Vault (IndexedDB Persistent)</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Upload your own ElevenLabs voice takes, Suno/Udio scores, recorded foley, or field
            ambience (MP3, WAV, OGG). Files persist locally in your browser’s IndexedDB and can be
            played, tagged, favourited, or attached directly to shots.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg"
                onChange={handleSelectFile}
                className="hidden"
                aria-label="Choose personal audio file"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-full min-h-[42px] px-3 py-2 rounded-md bg-[#0B1120] border border-dashed border-slate-700 hover:border-amber-500/60 text-xs text-slate-200 flex items-center justify-center gap-2 transition-colors"
              >
                <Upload className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {selectedFile
                    ? `${selectedFile.name} (${formatBytes(selectedFile.size)})`
                    : 'Choose MP3 / WAV / OGG File'}
                </span>
              </button>
            </div>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Clip title (e.g. Hero Whisper Take 2)"
              aria-label="Audio clip title"
              className="md:col-span-4 rounded-md bg-[#0B1120] border border-slate-800 focus:border-amber-500/70 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />

            <select
              aria-label="Audio clip category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value as PersonalAudioAsset['categoryId'])}
              className="md:col-span-4 rounded-md bg-[#0B1120] border border-slate-800 focus:border-amber-500/70 px-3 py-2 text-xs text-slate-200 focus:outline-none"
            >
              <option value="custom">Custom / General</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Tags (comma-separated, e.g. elevenlabs, tamil, temple)"
              aria-label="Audio clip tags"
              className="md:col-span-5 rounded-md bg-[#0B1120] border border-slate-800 focus:border-amber-500/70 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />

            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Mixing or scene notes (optional)"
              aria-label="Audio clip notes"
              className="md:col-span-5 rounded-md bg-[#0B1120] border border-slate-800 focus:border-amber-500/70 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />

            <button
              type="submit"
              disabled={saving}
              className="md:col-span-2 px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Audio'}
            </button>
          </div>

          {formError && (
            <p role="alert" className="text-xs text-rose-400">
              {formError}
            </p>
          )}
        </form>
      </section>

      {/* Search & Library List */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search
              className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your uploaded audio files..."
              aria-label="Search personal audio assets"
              className="w-full rounded-md bg-[#0F172A] border border-slate-800 focus:border-amber-500/70 pl-8 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFavOnly((v) => !v)}
              aria-pressed={favOnly}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                favOnly
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                  : 'bg-[#0F172A] border-slate-800 text-slate-300'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${favOnly ? 'fill-amber-400 text-amber-400' : ''}`}
                aria-hidden="true"
              />
              <span>Favourites</span>
            </button>
            <span className="font-mono text-xs tabular-nums text-slate-400">
              {filteredAssets.length} {filteredAssets.length === 1 ? 'clip' : 'clips'}
            </span>
          </div>
        </div>

        {filteredAssets.length === 0 ? (
          <div className="rounded-xl bg-[#0F172A] border border-dashed border-slate-800 p-8 text-center space-y-1">
            <p className="text-sm font-medium text-slate-200">
              {assets.length === 0 ? 'No personal audio files uploaded yet' : 'No matching personal clips'}
            </p>
            <p className="text-xs text-slate-400">
              {assets.length === 0
                ? 'Upload MP3, WAV, or OGG stems above to build your personal studio audio vault.'
                : 'Try adjusting your search or disabling the Favourites filter.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredAssets.map((asset) => {
              const url = assetUrls[asset.id];
              return (
                <article
                  key={asset.id}
                  className="rounded-xl bg-[#0F172A] border border-slate-800 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
                        {categoryNameById.get(asset.categoryId) ?? 'Custom'} ·{' '}
                        {formatBytes(asset.sizeBytes)}
                      </p>
                      <h3 className="text-sm font-semibold text-slate-100 truncate mt-0.5">
                        {asset.name}
                      </h3>
                      {asset.notes && (
                        <p className="text-xs text-slate-400 mt-1 leading-snug">{asset.notes}</p>
                      )}
                      {asset.tags.length > 0 && (
                        <p className="font-mono text-[10px] text-slate-500 mt-1">
                          Tags: {asset.tags.join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteAsset(asset)}
                        aria-label={asset.favorite ? `Unstar ${asset.name}` : `Star ${asset.name}`}
                        className={`p-1.5 rounded-md border transition-colors ${
                          asset.favorite
                            ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                            : 'bg-[#0B1120] border-slate-800 text-slate-400 hover:text-amber-300'
                        }`}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${asset.favorite ? 'fill-amber-400' : ''}`}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteAsset(asset.id)}
                        aria-label={`Delete ${asset.name}`}
                        className="p-1.5 rounded-md bg-[#0B1120] border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <AudioSamplePlayer
                    sampleAvailable={Boolean(url)}
                    sampleUrl={url}
                    sampleTitle={asset.name}
                    sampleDurationSec={asset.durationSec}
                    isUserUpload
                    uploadedFileName={asset.name}
                    compact
                  />

                  {onAttachAssetToShot && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => onAttachAssetToShot(asset, url)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0B1120] hover:bg-slate-800 border border-slate-700 text-xs font-medium text-emerald-300 transition-colors"
                      >
                        <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {activeShotLabel ? `Attach to ${activeShotLabel}` : 'Attach to Shot'}
                        </span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
