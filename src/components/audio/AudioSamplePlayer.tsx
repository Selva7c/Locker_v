import { useEffect, useId, useRef, useState } from 'react';
import {
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatAudioTime, validateAudioUploadFile } from '../../utils/audioLibraryLogic';

// Module-level coordinator so playing a new sample cleanly pauses any other active player
type StopListener = (activeId: string) => void;
const stopListeners = new Set<StopListener>();
export function notifyAudioPlayerStarted(playerId: string) {
  for (const fn of stopListeners) {
    fn(playerId);
  }
}

interface AudioSamplePlayerProps {
  sampleAvailable: boolean;
  sampleUrl?: string;
  sampleTitle?: string;
  sampleDurationSec?: number;
  peaks?: number[];
  sourceLabel?: string;
  licenseLabel?: string;
  isUserUpload?: boolean;
  uploadedFileName?: string;
  compact?: boolean;
  onUploadFile?: (file: File) => Promise<void> | void;
  onRemoveUpload?: () => Promise<void> | void;
}

const DEFAULT_PEAKS = [
  24, 38, 62, 48, 80, 92, 65, 52, 74, 88, 60, 44, 70, 84, 58, 42, 66, 78, 50, 36, 56, 72, 46, 30,
];

export function AudioSamplePlayer({
  sampleAvailable,
  sampleUrl,
  sampleTitle,
  sampleDurationSec,
  peaks,
  sourceLabel,
  licenseLabel,
  isUserUpload = false,
  uploadedFileName,
  compact = false,
  onUploadFile,
  onRemoveUpload,
}: AudioSamplePlayerProps) {
  const playerId = useId();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(sampleDurationSec ?? 0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [loop, setLoop] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const effectivePlayable = Boolean(sampleAvailable && sampleUrl);
  const bars = peaks && peaks.length > 0 ? peaks : DEFAULT_PEAKS;

  // Pause this player if another audio sample starts playing anywhere in the library
  useEffect(() => {
    const onOtherStart: StopListener = (activeId) => {
      if (activeId !== playerId && audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    };
    stopListeners.add(onOtherStart);
    return () => {
      stopListeners.delete(onOtherStart);
    };
  }, [playerId]);

  // Reset player state when sample URL changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(sampleDurationSec ?? 0);
    setAudioError(null);
  }, [sampleUrl, sampleDurationSec]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = muted ? 0 : volume;
    el.loop = loop;
  }, [volume, muted, loop]);

  const handleTogglePlay = async () => {
    const el = audioRef.current;
    if (!el || !effectivePlayable) return;
    setAudioError(null);
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
      return;
    }
    notifyAudioPlayerStarted(playerId);
    try {
      await el.play();
      setIsPlaying(true);
    } catch {
      setAudioError('Could not decode audio file in this browser.');
      setIsPlaying(false);
    }
  };

  const handleSeek = (ratio: number) => {
    const el = audioRef.current;
    if (!el || !Number.isFinite(duration) || duration <= 0) return;
    const nextTime = Math.max(0, Math.min(duration, ratio * duration));
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onUploadFile) return;
    setUploadError(null);
    const check = validateAudioUploadFile(file);
    if (!check.ok) {
      setUploadError(check.error);
      return;
    }
    setUploading(true);
    try {
      await onUploadFile(file);
    } catch {
      setUploadError('Failed to save uploaded audio file.');
    } finally {
      setUploading(false);
    }
  };

  const progressRatio = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  // Honest missing-sample UI (never renders a fake play button)
  if (!effectivePlayable) {
    return (
      <div className="rounded-lg bg-[#0B1120] border border-dashed border-slate-700/90 p-3 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-slate-300">Sample not added</p>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
              Raw human vocal take — upload your own MP3, WAV, or OGG sample to preview here.
            </p>
          </div>
          {onUploadFile && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Upload audio sample file"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-amber-500/50 text-[11px] font-medium text-amber-300 transition-colors shrink-0 disabled:opacity-60"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{uploading ? 'Saving...' : 'Upload Sample'}</span>
              </button>
            </>
          )}
        </div>
        {uploadError && (
          <p role="alert" className="text-[11px] text-rose-400">
            {uploadError}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-lg bg-[#0B1120] border border-slate-800 p-2.5 space-y-2">
      <audio
        ref={audioRef}
        src={sampleUrl}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => {
          if (!loop) {
            setIsPlaying(false);
            setCurrentTime(0);
          }
        }}
        onError={() => {
          setIsPlaying(false);
          setAudioError('Audio file could not be loaded.');
        }}
      />

      {/* Row 1: Play + Seekable Real-Peak Waveform + Time */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? `Pause ${sampleTitle ?? 'audio sample'}` : `Play ${sampleTitle ?? 'audio sample'}`}
          className={`h-8 w-8 rounded-md flex items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
            isPlaying
              ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
              : 'bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
          }`}
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5 fill-current ml-0.5" aria-hidden="true" />
          )}
        </button>

        {/* Seekable real waveform bar */}
        <div
          role="slider"
          tabIndex={0}
          aria-label={`Seek ${sampleTitle ?? 'audio'}`}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration || 100)}
          aria-valuenow={Math.round(currentTime)}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            if (rect.width > 0) {
              handleSeek((e.clientX - rect.left) / rect.width);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              handleSeek(Math.min(1, progressRatio + 0.1));
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              handleSeek(Math.max(0, progressRatio - 0.1));
            }
          }}
          className="flex-1 h-8 flex items-end gap-[2px] cursor-pointer px-1 py-1 rounded bg-[#070B14] border border-slate-800/80 min-w-0"
        >
          {bars.map((peak, idx) => {
            const barPos = (idx + 0.5) / bars.length;
            const passed = barPos <= progressRatio;
            return (
              <span
                key={idx}
                style={{ height: `${Math.max(14, Math.min(100, peak))}%` }}
                className={`flex-1 rounded-[1px] transition-colors ${
                  passed
                    ? 'bg-amber-400'
                    : isPlaying
                      ? 'bg-slate-600'
                      : 'bg-slate-700/80'
                }`}
              />
            );
          })}
        </div>

        <span className="font-mono text-[10px] tabular-nums text-slate-400 shrink-0">
          {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
        </span>
      </div>

      {/* Row 2: Volume, Loop, Source Metadata & Replace Upload */}
      <div className="flex items-center justify-between gap-2 flex-wrap text-[10px] text-slate-400">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 shrink-0"
          >
            {muted || volume === 0 ? (
              <VolumeX className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              const v = Number(e.target.value);
              setVolume(v);
              if (v > 0 && muted) setMuted(false);
            }}
            aria-label="Audio sample volume"
            className="w-16 accent-amber-400 cursor-pointer"
          />

          <button
            type="button"
            onClick={() => setLoop((l) => !l)}
            aria-label={loop ? 'Disable repeat loop' : 'Enable repeat loop'}
            aria-pressed={loop}
            title="Toggle repeat loop"
            className={`p-1 rounded transition-colors shrink-0 ${
              loop
                ? 'bg-amber-500/20 text-amber-300'
                : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800/70'
            }`}
          >
            <Repeat className="h-3 w-3" aria-hidden="true" />
          </button>

          {!compact && (
            <span className="truncate text-slate-500">
              {isUserUpload
                ? `Uploaded · ${uploadedFileName ?? 'Custom Audio'}`
                : `${sourceLabel ?? 'Studio Sound Lab'} · ${licenseLabel ?? 'CC0'}`}
            </span>
          )}
        </div>

        {onUploadFile && (
          <div className="flex items-center gap-1.5 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Replace audio sample file"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-amber-300 transition-colors"
              title="Upload your own MP3, WAV, or OGG audio clip"
            >
              <Upload className="h-3 w-3" aria-hidden="true" />
              <span>{uploading ? 'Saving...' : 'Replace'}</span>
            </button>
            {isUserUpload && onRemoveUpload && (
              <button
                type="button"
                onClick={onRemoveUpload}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800/80 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 transition-colors"
                title="Remove uploaded sample override"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        )}
      </div>

      {(audioError || uploadError) && (
        <p role="alert" className="text-[11px] text-rose-400">
          {audioError ?? uploadError}
        </p>
      )}
    </div>
  );
}
