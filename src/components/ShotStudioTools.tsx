import { useRef, useState } from 'react';
import {
  Camera,
  Check,
  Columns2,
  Download,
  Film,
  Printer,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react';
import type { ShotItem, ShotPackage } from '../types/shotPackage';
import { getPackageCoverUrl, getShotVisualKeys, extractShotAudioBreakdown } from '../utils/shotLogic';
import { STUDIO_PLATES, VISUAL_BY_ID } from '../data/cinemaVisuals';
import { VisualCropImage } from './VisualTile';

/* ============================================================================
 * 1. BEFORE / AFTER AI TAKE COMPARISON (Side-by-Side OR Drag-Slider)
 * ============================================================================ */

interface BeforeAfterCompareProps {
  pkg: ShotPackage;
  shot: ShotItem;
}

export function BeforeAfterCompare({ pkg, shot }: BeforeAfterCompareProps) {
  const [takeUrl, setTakeUrl] = useState<string>('');
  const [takeKind, setTakeKind] = useState<'image' | 'video'>('image');
  const [viewStyle, setViewStyle] = useState<'side_by_side' | 'slider'>('side_by_side');
  const [sliderPct, setSliderPct] = useState<number>(50);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const referenceImg =
    shot.keyframe_image_url || getPackageCoverUrl(pkg) || STUDIO_PLATES.lockerStudyImg;

  const handleUploadTake = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVid = file.type.startsWith('video/');
    setTakeKind(isVid ? 'video' : 'image');
    const url = URL.createObjectURL(file);
    setTakeUrl(url);
    e.target.value = '';
  };

  return (
    <div className="rounded-xl studio-card p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold text-slate-100">
            Before / After AI Take Comparison — Shot {String(shot.shot_number).padStart(2, '0')}
          </h3>
          <p className="text-[11px] text-slate-400">
            Upload your generated take from Flow Omni, Seedance 2.5, Muse 2, or Veo to check framing &amp; continuity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            onChange={handleUploadTake}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload Generated Take</span>
          </button>

          {takeUrl && takeKind === 'image' && (
            <div className="inline-flex rounded-md border border-slate-700 bg-[#0B1120] p-0.5">
              <button
                type="button"
                onClick={() => setViewStyle('side_by_side')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] ${
                  viewStyle === 'side_by_side'
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Columns2 className="h-3 w-3" />
                <span>Split</span>
              </button>
              <button
                type="button"
                onClick={() => setViewStyle('slider')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] ${
                  viewStyle === 'slider'
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <SlidersHorizontal className="h-3 w-3" />
                <span>Wipe</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {!takeUrl ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-lg border border-slate-800 bg-[#080d18] overflow-hidden">
            <div className="px-2.5 py-1.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-300">
              <span>BEFORE · REFERENCE SHOT FRAME</span>
              <span className="text-amber-400">
                {shot.start_time}–{shot.end_time}
              </span>
            </div>
            <div className="aspect-video bg-slate-950">
              <img src={referenceImg} alt="Reference shot" className="w-full h-full object-cover" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="rounded-lg border border-dashed border-slate-700 hover:border-amber-500/70 bg-[#080d18] aspect-video flex flex-col items-center justify-center gap-2 text-center p-4 transition-colors"
          >
            <Upload className="h-6 w-6 text-amber-400" />
            <p className="text-xs font-medium text-slate-200">
              Drop or upload your AI-generated MP4 / PNG take
            </p>
            <p className="text-[11px] text-slate-500">
              Compare side-by-side or drag a wipe slider right inside the inspector
            </p>
          </button>
        </div>
      ) : viewStyle === 'slider' && takeKind === 'image' ? (
        <div className="space-y-2">
          <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-slate-700 bg-slate-950 select-none">
            <img
              src={referenceImg}
              alt="Before reference"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
            >
              <img
                src={takeUrl}
                alt="After AI generated take"
                className="w-full h-full object-cover"
              />
            </div>
            <div
              className="absolute inset-y-0 w-0.5 bg-amber-400 shadow-md"
              style={{ left: `${sliderPct}%` }}
            />
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/85 font-mono text-[10px] text-amber-300">
              AFTER (AI TAKE)
            </span>
            <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-slate-950/85 font-mono text-[10px] text-slate-200">
              BEFORE (REFERENCE)
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderPct}
            onChange={(e) => setSliderPct(Number(e.target.value))}
            aria-label="Before and after comparison wipe slider"
            className="w-full accent-amber-500 cursor-ew-resize"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-lg border border-slate-800 bg-[#080d18] overflow-hidden">
            <div className="px-2.5 py-1.5 bg-slate-900/90 border-b border-slate-800 text-[10px] font-mono text-slate-300">
              BEFORE · REFERENCE FRAME
            </div>
            <div className="aspect-video bg-slate-950">
              <img src={referenceImg} alt="Reference frame" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="rounded-lg border border-amber-500/40 bg-[#080d18] overflow-hidden">
            <div className="px-2.5 py-1.5 bg-amber-500/15 border-b border-amber-500/30 flex items-center justify-between text-[10px] font-mono text-amber-300">
              <span>AFTER · YOUR AI TAKE</span>
              <button
                type="button"
                onClick={() => setTakeUrl('')}
                className="text-slate-300 hover:text-white"
              >
                Clear
              </button>
            </div>
            <div className="aspect-video bg-slate-950">
              {takeKind === 'video' ? (
                <video src={takeUrl} controls loop className="w-full h-full object-contain" />
              ) : (
                <img src={takeUrl} alt="Generated take" className="w-full h-full object-cover" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 2. 1-CLICK KEYFRAME GRABBER (In-Browser <video> + <canvas> Frame Extractor)
 * ============================================================================ */

interface KeyframeGrabberProps {
  shot: ShotItem;
  onAttachKeyframe: (dataUrl: string) => void;
}

export function KeyframeGrabber({ shot, onAttachKeyframe }: KeyframeGrabberProps) {
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [grabbedFrames, setGrabbedFrames] = useState<
    Array<{ label: string; timeSec: number; dataUrl: string }>
  >([]);
  const [savedIndex, setSavedIndex] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoUrl(URL.createObjectURL(file));
    setGrabbedFrames([]);
    setSavedIndex(null);
    e.target.value = '';
  };

  const captureCurrentFrame = (label?: string) => {
    const vid = videoRef.current;
    if (!vid || vid.videoWidth === 0) return;
    const canvas = document.createElement('canvas');
    const maxW = 480;
    const scale = Math.min(1, maxW / vid.videoWidth);
    canvas.width = Math.round(vid.videoWidth * scale);
    canvas.height = Math.round(vid.videoHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    setGrabbedFrames((prev) => [
      {
        label: label ?? `Frame @ ${vid.currentTime.toFixed(1)}s`,
        timeSec: vid.currentTime,
        dataUrl,
      },
      ...prev.slice(0, 5),
    ]);
  };

  const seekAndGrab = (ratio: number, label: string) => {
    const vid = videoRef.current;
    if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
    const targetTime = Math.max(0.05, Math.min(vid.duration - 0.05, vid.duration * ratio));
    const onSeeked = () => {
      vid.removeEventListener('seeked', onSeeked);
      captureCurrentFrame(label);
    };
    vid.addEventListener('seeked', onSeeked);
    vid.currentTime = targetTime;
  };

  const downloadFrame = (dataUrl: string, label: string) => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `shot-${String(shot.shot_number).padStart(2, '0')}-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`;
    a.click();
  };

  return (
    <div className="rounded-xl studio-card p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold text-slate-100">
            1-Click Keyframe Grabber (Zero Cloud Upload · 100% Browser Canvas)
          </h3>
          <p className="text-[11px] text-slate-400">
            Load any local MP4/WebM/MOV clip, scrub to the exact moment, and grab crisp First / Mid / End reference frames.
          </p>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/*"
          onChange={handleVideoUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors"
        >
          <Film className="h-3.5 w-3.5" />
          <span>{videoUrl ? 'Load Another Clip' : 'Drop Local Video Clip'}</span>
        </button>
      </div>

      {!videoUrl ? (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full rounded-lg border border-dashed border-slate-700 hover:border-amber-500/70 bg-[#080d18] py-8 px-4 flex flex-col items-center justify-center gap-2 text-center transition-colors"
        >
          <Camera className="h-6 w-6 text-amber-400" />
          <p className="text-xs font-medium text-slate-200">
            Click to select a local video clip (MP4, WebM, MOV)
          </p>
          <p className="text-[11px] text-slate-500 max-w-md">
            Your video stays completely on your device. Extracted keyframes are compressed under 45 KB so they save safely to Shot {String(shot.shot_number).padStart(2, '0')} or download as JPG for Flow Omni / Seedance 2.5 first-frame anchoring.
          </p>
        </button>
      ) : (
        <div className="space-y-3">
          <div className="rounded-lg overflow-hidden border border-slate-800 bg-black aspect-video max-h-[280px] flex items-center justify-center">
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              crossOrigin="anonymous"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => captureCurrentFrame()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Grab Current Frame</span>
            </button>
            <button
              type="button"
              onClick={() => seekAndGrab(0.05, 'First Frame')}
              className="px-2.5 py-1.5 rounded-md border border-slate-700 hover:border-amber-500/50 bg-[#0B1120] text-xs text-slate-200"
            >
              Grab First Frame
            </button>
            <button
              type="button"
              onClick={() => seekAndGrab(0.5, 'Middle Frame')}
              className="px-2.5 py-1.5 rounded-md border border-slate-700 hover:border-amber-500/50 bg-[#0B1120] text-xs text-slate-200"
            >
              Grab Middle Frame
            </button>
            <button
              type="button"
              onClick={() => seekAndGrab(0.95, 'End Frame')}
              className="px-2.5 py-1.5 rounded-md border border-slate-700 hover:border-amber-500/50 bg-[#0B1120] text-xs text-slate-200"
            >
              Grab End Frame
            </button>
          </div>
        </div>
      )}

      {grabbedFrames.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {grabbedFrames.map((f, idx) => (
            <div
              key={`${f.label}-${idx}`}
              className="rounded-lg border border-slate-800 bg-[#080d18] overflow-hidden"
            >
              <img src={f.dataUrl} alt={f.label} className="w-full aspect-video object-cover" />
              <div className="p-2 space-y-1.5">
                <p className="text-[11px] font-mono text-slate-300 truncate">{f.label}</p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onAttachKeyframe(f.dataUrl);
                      setSavedIndex(idx);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-[10px] font-medium text-emerald-300"
                  >
                    {savedIndex === idx ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Saved to Shot</span>
                      </>
                    ) : (
                      <span>Attach to Shot</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadFrame(f.dataUrl, f.label)}
                    className="p-1.5 rounded border border-slate-700 hover:border-slate-500 text-slate-300"
                    title="Download JPG"
                  >
                    <Download className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 3. PRINTABLE VISUAL STORYBOARD SHEET (PDF EXPORT VIA window.print())
 * ============================================================================ */

interface StoryboardPrintModalProps {
  pkg: ShotPackage;
  shots: ShotItem[];
  onClose: () => void;
}

export function StoryboardPrintModal({
  pkg,
  shots,
  onClose,
}: StoryboardPrintModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex flex-col print-storyboard-sheet"
      role="dialog"
      aria-modal="true"
      aria-label="Printable Visual Storyboard Sheet"
    >
      {/* Modal Action Bar (Hidden when printing) */}
      <div className="shrink-0 px-5 py-3.5 border-b border-slate-800 bg-[#0F172A] flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Printable Visual Storyboard Sheet ({shots.length} shots)
          </h2>
          <p className="text-[11px] text-slate-400">
            Clean light-background director sheet ready for PDF export or studio printing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / Save as PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-700 hover:border-slate-500 text-xs text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Printable Sheet Canvas */}
      <div className="flex-1 overflow-y-auto bg-slate-100 text-slate-900 p-6 sm:p-10 print:p-0 print:bg-white">
        <div className="max-w-5xl mx-auto space-y-6">
          <header className="border-b-2 border-slate-900 pb-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-700">
                ShotScript Studio · Director Storyboard Sheet
              </p>
              <h1 className="text-2xl font-bold text-slate-900 mt-1">{pkg.title}</h1>
              <p className="text-xs text-slate-600 mt-1">
                Runtime: {pkg.total_runtime_label} · {shots.length} Shots · Aspect Ratio: {pkg.aspect_ratio} · Target: {pkg.target_generator_syntax}
              </p>
            </div>
            <div className="text-right text-xs text-slate-600 font-mono">
              <p>Audio Baseline: {pkg.style_guide.audio_technicals?.music_genre ?? 'Cinematic Score'}</p>
              <p>Generated {new Date().toLocaleDateString()}</p>
            </div>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {shots.map((shot) => {
              const keys = getShotVisualKeys(shot);
              const sizeVisual = VISUAL_BY_ID[keys.shotSizeId];
              const audio = extractShotAudioBreakdown(shot);

              return (
                <article
                  key={shot.shot_number}
                  className="print-shot-card rounded-lg border border-slate-300 bg-white overflow-hidden shadow-xs"
                >
                  <div className="px-3 py-1.5 bg-slate-900 text-white flex items-center justify-between text-[11px] font-mono">
                    <span className="font-bold text-amber-400">
                      SHOT {String(shot.shot_number).padStart(2, '0')} · {sizeVisual?.code ?? 'MS'}
                    </span>
                    <span>
                      {shot.start_time}–{shot.end_time} ({shot.duration_s}s) · {shot.cut_type}
                    </span>
                  </div>

                  <div className="grid grid-cols-12 gap-3 p-3">
                    <div className="col-span-5 space-y-1">
                      <div className="aspect-video rounded overflow-hidden border border-slate-300 bg-slate-900">
                        {shot.keyframe_image_url ? (
                          <img
                            src={shot.keyframe_image_url}
                            alt={`Shot ${shot.shot_number}`}
                            className="w-full h-full object-cover"
                          />
                        ) : sizeVisual ? (
                          <VisualCropImage
                            src={sizeVisual.imageSrc}
                            alt={sizeVisual.name}
                            quadrant={sizeVisual.quadrant}
                            className="w-full h-full"
                          />
                        ) : null}
                      </div>
                      <p className="text-[10px] font-semibold text-slate-700 leading-tight">
                        {shot.framing_and_lens}
                      </p>
                      <p className="text-[10px] text-slate-500 leading-tight">
                        Motion: {shot.camera_motion}
                      </p>
                    </div>

                    <div className="col-span-7 space-y-1.5 text-[11px]">
                      <p className="font-medium text-slate-900 leading-snug">
                        {shot.observation}
                      </p>
                      <p className="text-[10px] text-slate-600 leading-snug">
                        <strong>Prompt:</strong> {shot.ai_video_prompt}
                      </p>
                      {audio.dialogueLines.length > 0 && (
                        <p className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">
                          <strong>Dialogue:</strong> {audio.dialogueLines[0].speaker}: &ldquo;
                          {audio.dialogueLines[0].text}&rdquo;
                        </p>
                      )}
                      {audio.sfxCues.length > 0 && (
                        <p className="text-[10px] text-slate-600">
                          <strong>SFX:</strong> {audio.sfxCues.slice(0, 2).join(', ')}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
