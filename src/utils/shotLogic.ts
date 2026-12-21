import type {
  AudioStyleTechnicals,
  ChatSuggestedShot,
  DialogueVoiceGuide,
  ExportFormat,
  GeneratorTarget,
  MediaQuadrant,
  RepoFolder,
  ShotDialogueLine,
  ShotFilterState,
  ShotItem,
  ShotPackage,
  ShotStatus,
  SparseShotAttributes,
  StyleGuide,
} from '../types/shotPackage.ts';

export interface SerializeOptions {
  format: ExportFormat;
  filteredShots?: ShotItem[];
}

export interface PackageStats {
  totalShots: number;
  highRiskCount: number;
  uncertainCount: number;
  approvedCount: number;
  needsRegenCount: number;
  draftCount: number;
  averageDurationS: number;
  totalDurationS: number;
}

export interface GlobalSearchMatch {
  id: string;
  packageId: string;
  packageTitle: string;
  matchType: 'shot' | 'style_guide';
  shotNumber?: number;
  timecode?: string;
  title: string;
  excerpt: string;
}

export interface DetectedTechnique {
  id: string;
  category: 'shot_size' | 'camera_angle' | 'camera_motion' | 'lighting' | 'lens' | 'cut_type';
  name: string;
  whyUsed: string;
  shotNumbers: number[];
  percentage: number;
}

export interface ShotAnalytics {
  pacingBuckets: Array<{ label: string; count: number; percentage: number }>;
  cutDistribution: Array<{ label: string; count: number; percentage: number }>;
  statusBreakdown: {
    draft: number;
    needs_regen: number;
    approved: number;
  };
  shortestShot: { shotNumber: number; durationS: number } | null;
  longestShot: { shotNumber: number; durationS: number } | null;
}

export function getShotStatus(shot: ShotItem): ShotStatus {
  if (shot.status === 'approved' || shot.status === 'needs_regen' || shot.status === 'draft') {
    return shot.status;
  }
  return 'draft';
}

export function filterShots(
  shots: ShotItem[],
  filter: ShotFilterState,
): ShotItem[] {
  const normalizedQuery = filter.query.trim().toLowerCase();

  return shots.filter((shot) => {
    const status = getShotStatus(shot);
    if (filter.quickFilter === 'high_risk' && !shot.high_risk_continuity) {
      return false;
    }
    if (filter.quickFilter === 'uncertain' && shot.uncertain_flags.length === 0) {
      return false;
    }
    if (filter.quickFilter === 'draft' && status !== 'draft') {
      return false;
    }
    if (filter.quickFilter === 'needs_regen' && status !== 'needs_regen') {
      return false;
    }
    if (filter.quickFilter === 'approved' && status !== 'approved') {
      return false;
    }
    if (
      filter.cutType &&
      filter.cutType !== 'all' &&
      shot.cut_type.toLowerCase() !== filter.cutType.toLowerCase()
    ) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      `shot ${shot.shot_number}`,
      shot.start_time,
      shot.end_time,
      shot.cut_type,
      status,
      shot.observation,
      shot.framing_and_lens,
      shot.camera_motion,
      shot.subject_action_and_physics,
      shot.ai_video_prompt,
      shot.negative_avoid,
      shot.keyframe_note,
      ...shot.uncertain_flags,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function getCutTypes(shots: ShotItem[]): string[] {
  const unique = new Set<string>();
  for (const shot of shots) {
    if (shot.cut_type.trim()) {
      unique.add(shot.cut_type.trim());
    }
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b));
}

export function calculatePackageStats(pkg: ShotPackage): PackageStats {
  const totalShots = pkg.shots.length;
  const highRiskCount = pkg.shots.filter((s) => s.high_risk_continuity).length;
  const uncertainCount = pkg.shots.filter(
    (s) => s.uncertain_flags.length > 0,
  ).length;
  let approvedCount = 0;
  let needsRegenCount = 0;
  let draftCount = 0;
  for (const s of pkg.shots) {
    const st = getShotStatus(s);
    if (st === 'approved') approvedCount += 1;
    else if (st === 'needs_regen') needsRegenCount += 1;
    else draftCount += 1;
  }
  const sumDuration = pkg.shots.reduce((acc, s) => acc + s.duration_s, 0);
  const averageDurationS =
    totalShots > 0 ? Math.round((sumDuration / totalShots) * 10) / 10 : 0;

  return {
    totalShots,
    highRiskCount,
    uncertainCount,
    approvedCount,
    needsRegenCount,
    draftCount,
    averageDurationS,
    totalDurationS: Math.round(sumDuration * 10) / 10,
  };
}

export function serializePackage(
  pkg: ShotPackage,
  options: SerializeOptions,
): string {
  const shotsToExport = options.filteredShots ?? pkg.shots;

  if (options.format === 'video_attributes') {
    return JSON.stringify(buildVideoAttributesExport(pkg, shotsToExport), null, 2);
  }

  if (options.format === 'flat_prompts') {
    const flatPayload = shotsToExport.map((shot) => ({
      shot_number: shot.shot_number,
      timecode: `${shot.start_time}-${shot.end_time}`,
      duration_s: shot.duration_s,
      cut_type: shot.cut_type,
      status: getShotStatus(shot),
      aspect_ratio: pkg.aspect_ratio,
      target_syntax: pkg.target_generator_syntax,
      prompt: shot.ai_video_prompt,
      negative_prompt: shot.negative_avoid,
      camera_motion: shot.camera_motion,
      framing_and_lens: shot.framing_and_lens,
      keyframe_note: shot.keyframe_note,
    }));
    return JSON.stringify(flatPayload, null, 2);
  }

  const structuredPayload = {
    metadata: {
      id: pkg.id,
      folder_id: pkg.folder_id ?? '',
      thumbnail_url: pkg.thumbnail_url ?? '',
      title: pkg.title,
      source_url: pkg.source_url,
      aspect_ratio: pkg.aspect_ratio,
      total_runtime: pkg.total_runtime_label,
      total_duration_s: pkg.total_duration_s,
      shot_count: shotsToExport.length,
      target_generator_syntax: pkg.target_generator_syntax,
      mode: pkg.mode,
      exported_at: pkg.created_at,
    },
    style_guide: pkg.style_guide,
    shots: shotsToExport,
    master_stitch_notes: pkg.master_stitch_notes,
  };

  return JSON.stringify(structuredPayload, null, 2);
}

export function serializeBulkExport(
  packages: ShotPackage[],
  label = 'Full ShotScript Repository',
): string {
  return JSON.stringify(
    {
      type: 'shotscript_bundle',
      version: 2,
      label,
      exported_at: new Date().toISOString(),
      package_count: packages.length,
      packages,
    },
    null,
    2,
  );
}

export function serializeSingleShot(pkg: ShotPackage, shot: ShotItem): string {
  return JSON.stringify(
    {
      project_title: pkg.title,
      source_url: pkg.source_url,
      aspect_ratio: pkg.aspect_ratio,
      target_generator_syntax: pkg.target_generator_syntax,
      shot,
    },
    null,
    2,
  );
}

export function buildExportFilename(
  pkg: ShotPackage,
  format: ExportFormat,
  shotNumber?: number,
): string {
  const words = pkg.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  let slug = '';
  for (const word of words) {
    const candidate = slug ? `${slug}-${word}` : word;
    if (candidate.length > 28 && slug.length > 0) break;
    slug = candidate;
  }
  if (!slug) slug = 'shot-package';

  if (typeof shotNumber === 'number') {
    const padded = String(shotNumber).padStart(2, '0');
    return `${slug}-shot-${padded}.json`;
  }

  const suffix =
    format === 'flat_prompts'
      ? 'prompts-array'
      : format === 'video_attributes'
        ? 'video-attributes-v21'
        : 'shot-reconstruction';
  return `${slug}-${suffix}.json`;
}

export function sanitizeSlug(input: string, fallback = 'export'): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  return cleaned || fallback;
}

export function validateYoutubeUrl(rawUrl: string): {
  valid: boolean;
  videoId?: string;
  normalizedUrl?: string;
  error?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter a YouTube video URL to analyze.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error:
        'Enter a valid URL starting with https:// (for example, https://www.youtube.com/watch?v=...)',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, error: 'Only http and https YouTube URLs are supported.' };
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  let videoId = '';

  if (host === 'youtube.com' || host === 'm.youtube.com') {
    if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v') ?? '';
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/')[2] ?? '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/')[2] ?? '';
    }
  } else if (host === 'youtu.be') {
    videoId = parsed.pathname.slice(1).split('/')[0] ?? '';
  } else {
    return {
      valid: false,
      error: 'URL must be a youtube.com or youtu.be video link.',
    };
  }

  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
    return {
      valid: false,
      error: 'Could not find a valid 11-character YouTube video ID in that link.',
    };
  }

  return {
    valid: true,
    videoId,
    normalizedUrl: `https://www.youtube.com/watch?v=${videoId}`,
  };
}

export function updateShotInPackage(
  pkg: ShotPackage,
  shotNumber: number,
  patch: Partial<ShotItem>,
): ShotPackage {
  return {
    ...pkg,
    shots: pkg.shots.map((shot) =>
      shot.shot_number === shotNumber ? { ...shot, ...patch } : shot,
    ),
  };
}

export function formatByteSize(text: string): string {
  const bytes = new TextEncoder().encode(text).length;
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function isMediaQuadrant(val: unknown): val is MediaQuadrant {
  return val === 'tl' || val === 'tr' || val === 'bl' || val === 'br' || val === 'full';
}

function normalizeStyleGuide(raw: unknown): StyleGuide {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    visual_medium_and_render_look: String(obj.visual_medium_and_render_look ?? ''),
    color_palette_and_contrast: String(obj.color_palette_and_contrast ?? ''),
    lighting_rig_and_key_direction: String(obj.lighting_rig_and_key_direction ?? ''),
    environment_set_locks: Array.isArray(obj.environment_set_locks)
      ? obj.environment_set_locks.map((item, idx) => {
          const rec = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          return {
            id: String(rec.id ?? `env-${idx + 1}`),
            name: String(rec.name ?? `Environment ${idx + 1}`),
            description: String(rec.description ?? ''),
            image_url: typeof rec.image_url === 'string' ? rec.image_url : undefined,
            image_quadrant: isMediaQuadrant(rec.image_quadrant) ? rec.image_quadrant : undefined,
          };
        })
      : [],
    character_locks: Array.isArray(obj.character_locks)
      ? obj.character_locks.map((item, idx) => {
          const rec = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          return {
            id: String(rec.id ?? `char-${idx + 1}`),
            name: String(rec.name ?? `Character ${idx + 1}`),
            description: String(rec.description ?? ''),
            image_url: typeof rec.image_url === 'string' ? rec.image_url : undefined,
            image_quadrant: isMediaQuadrant(rec.image_quadrant) ? rec.image_quadrant : undefined,
            voice_profile: typeof rec.voice_profile === 'string' ? rec.voice_profile : undefined,
          };
        })
      : [],
    audio_score_sfx_baseline: String(obj.audio_score_sfx_baseline ?? ''),
    audio_technicals:
      obj.audio_technicals && typeof obj.audio_technicals === 'object'
        ? (obj.audio_technicals as AudioStyleTechnicals)
        : undefined,
  };
}

export function normalizeShotPackage(raw: unknown): ShotPackage | null {
  if (!raw || typeof raw !== 'object') return null;
  const rec = raw as Record<string, unknown>;
  const meta =
    rec.metadata && typeof rec.metadata === 'object'
      ? (rec.metadata as Record<string, unknown>)
      : rec;

  const rawShots = Array.isArray(rec.shots) ? rec.shots : null;
  if (!rawShots || rawShots.length === 0) return null;

  const rawStyle = rec.style_guide ?? rec.style_and_continuity_bible;
  const rawStitch =
    rec.master_stitch_notes && typeof rec.master_stitch_notes === 'object'
      ? (rec.master_stitch_notes as Record<string, unknown>)
      : {};

  const shots: ShotItem[] = rawShots.map((item, idx) => {
    const s = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    const rawStatus = s.status;
    const status: ShotStatus =
      rawStatus === 'approved' || rawStatus === 'needs_regen' || rawStatus === 'draft'
        ? rawStatus
        : 'draft';

    return {
      shot_number: Number(s.shot_number) || idx + 1,
      start_time: String(s.start_time ?? '00:00'),
      end_time: String(s.end_time ?? '00:03'),
      duration_s: Number(s.duration_s) > 0 ? Number(s.duration_s) : 3,
      cut_type: String(s.cut_type ?? 'Hard cut'),
      observation: String(s.observation ?? ''),
      framing_and_lens: String(s.framing_and_lens ?? ''),
      camera_motion: String(s.camera_motion ?? ''),
      subject_action_and_physics: String(s.subject_action_and_physics ?? ''),
      ai_video_prompt: String(s.ai_video_prompt ?? s.prompt ?? ''),
      negative_avoid: String(s.negative_avoid ?? s.negative_prompt ?? ''),
      keyframe_note: String(s.keyframe_note ?? 'None.'),
      high_risk_continuity: Boolean(s.high_risk_continuity),
      uncertain_flags: Array.isArray(s.uncertain_flags)
        ? s.uncertain_flags.map((f) => String(f))
        : [],
      status,
      attributes:
        s.attributes && typeof s.attributes === 'object'
          ? (s.attributes as SparseShotAttributes)
          : undefined,
      keyframe_image_url:
        typeof s.keyframe_image_url === 'string' ? s.keyframe_image_url : undefined,
      attached_audio: Array.isArray(s.attached_audio)
        ? (s.attached_audio as ShotItem['attached_audio'])
        : undefined,
    };
  });

  const totalDuration =
    Number(meta.total_duration_s) ||
    Math.round(shots.reduce((acc, s) => acc + s.duration_s, 0) * 10) / 10;

  const rawId = String(meta.id ?? `pkg-${Date.now()}`)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);

  return {
    id: rawId || `pkg-${Date.now()}`,
    folder_id: typeof meta.folder_id === 'string' ? meta.folder_id : '',
    thumbnail_url: typeof meta.thumbnail_url === 'string' ? meta.thumbnail_url : undefined,
    title: String(meta.title ?? 'Imported Video Package').slice(0, 180),
    source_url: String(meta.source_url ?? ''),
    aspect_ratio: String(meta.aspect_ratio ?? '16:9'),
    total_duration_s: totalDuration,
    total_runtime_label: String(
      meta.total_runtime_label ?? meta.total_runtime ?? formatSecondsAsTimecode(totalDuration),
    ),
    target_generator_syntax: String(
      meta.target_generator_syntax ?? 'General / Seedance 2.0 compatible',
    ),
    mode: String(meta.mode ?? 'image-to-video (first-frame anchored) & text-to-video'),
    created_at: String(meta.created_at ?? meta.exported_at ?? new Date().toISOString()),
    project_metadata:
      rec.project_metadata && typeof rec.project_metadata === 'object'
        ? (rec.project_metadata as ShotPackage['project_metadata'])
        : undefined,
    style_guide: normalizeStyleGuide(rawStyle),
    shots,
    master_stitch_notes: {
      transitions_and_pacing_summary: String(rawStitch.transitions_and_pacing_summary ?? ''),
      highest_risk_continuity_shots: Array.isArray(rawStitch.highest_risk_continuity_shots)
        ? rawStitch.highest_risk_continuity_shots.map((note) => {
            const n = (note && typeof note === 'object' ? note : {}) as Record<string, unknown>;
            return {
              shot_numbers: Array.isArray(n.shot_numbers)
                ? n.shot_numbers.map((num) => Number(num)).filter((num) => Number.isFinite(num))
                : [],
              title: String(n.title ?? 'Continuity Risk'),
              reason: String(n.reason ?? ''),
            };
          })
        : [],
    },
  };
}

export function formatSecondsAsTimecode(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function validateImportedJson(
  rawText: string,
):
  | { ok: true; packages: ShotPackage[]; mode: 'single' | 'bundle' }
  | { ok: false; error: string } {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: 'JSON input is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'File is not valid JSON. Check brackets and commas.' };
  }

  if (
    parsed &&
    typeof parsed === 'object' &&
    'type' in parsed &&
    (parsed as Record<string, unknown>).type === 'shotscript_bundle' &&
    Array.isArray((parsed as Record<string, unknown>).packages)
  ) {
    const rawList = (parsed as Record<string, unknown>).packages as unknown[];
    const normalized = rawList
      .map((item) => normalizeShotPackage(item))
      .filter((item): item is ShotPackage => item !== null);
    if (normalized.length === 0) {
      return { ok: false, error: 'Bundle file contained no valid shot packages.' };
    }
    return { ok: true, packages: normalized, mode: 'bundle' };
  }

  const single = normalizeShotPackage(parsed);
  if (!single) {
    return {
      ok: false,
      error:
        'JSON does not match a ShotScript package (expected a "shots" array with shot items).',
    };
  }
  return { ok: true, packages: [single], mode: 'single' };
}

export function searchAcrossPackages(
  packages: ShotPackage[],
  query: string,
): GlobalSearchMatch[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  const matches: GlobalSearchMatch[] = [];

  for (const pkg of packages) {
    // Search style guide locks
    const styleFields: Array<{ title: string; text: string }> = [
      { title: 'Visual Medium & Render Look', text: pkg.style_guide.visual_medium_and_render_look },
      { title: 'Color Palette & Contrast', text: pkg.style_guide.color_palette_and_contrast },
      { title: 'Lighting Rig & Key Direction', text: pkg.style_guide.lighting_rig_and_key_direction },
      { title: 'Audio Score & SFX Baseline', text: pkg.style_guide.audio_score_sfx_baseline },
      ...pkg.style_guide.character_locks.map((c) => ({
        title: `Character Lock: ${c.name}`,
        text: `${c.name} ${c.description}`,
      })),
      ...pkg.style_guide.environment_set_locks.map((e) => ({
        title: `Environment Lock: ${e.name}`,
        text: `${e.name} ${e.description}`,
      })),
    ];

    for (const field of styleFields) {
      if (field.text.toLowerCase().includes(normalized)) {
        matches.push({
          id: `${pkg.id}-sg-${field.title}`,
          packageId: pkg.id,
          packageTitle: pkg.title,
          matchType: 'style_guide',
          title: field.title,
          excerpt: field.text.slice(0, 180),
        });
      }
    }

    // Search shots
    for (const shot of pkg.shots) {
      const haystack = [
        `shot ${shot.shot_number}`,
        shot.observation,
        shot.framing_and_lens,
        shot.camera_motion,
        shot.subject_action_and_physics,
        shot.ai_video_prompt,
        shot.negative_avoid,
        shot.cut_type,
      ]
        .join(' ')
        .toLowerCase();

      if (haystack.includes(normalized)) {
        matches.push({
          id: `${pkg.id}-shot-${shot.shot_number}`,
          packageId: pkg.id,
          packageTitle: pkg.title,
          matchType: 'shot',
          shotNumber: shot.shot_number,
          timecode: `${shot.start_time}–${shot.end_time}`,
          title: `Shot ${String(shot.shot_number).padStart(2, '0')} · ${shot.cut_type}`,
          excerpt: shot.ai_video_prompt || shot.observation,
        });
      }
    }
  }

  return matches.slice(0, 60);
}

export interface GeneratorOption {
  id: GeneratorTarget;
  label: string;
  shortLabel: string;
  badge: string;
  tip: string;
}

export const GENERATOR_OPTIONS: GeneratorOption[] = [
  {
    id: 'flow_omni',
    label: 'Google Flow Omni',
    shortLabel: 'Flow Omni',
    badge: 'NEW',
    tip: 'Multimodal scene + character lock + audio & camera-beat timeline format for Google Flow Omni.',
  },
  {
    id: 'seedance_25',
    label: 'Seedance 2.5',
    shortLabel: 'Seedance 2.5',
    badge: '2.5',
    tip: 'Bracketed shot timing, explicit lens/camera rig, physics cues, and negative guardrails.',
  },
  {
    id: 'muse_2',
    label: 'Muse 2',
    shortLabel: 'Muse 2',
    badge: '2.0',
    tip: 'Story-first atmospheric lighting, expressive subject motion, and smooth continuity directives.',
  },
  {
    id: 'happywon',
    label: 'Happywon',
    shortLabel: 'Happywon',
    badge: 'NEW',
    tip: 'Structured visual subject + framing + lighting + duration prompt block.',
  },
  {
    id: 'maggi',
    label: 'Maggi',
    shortLabel: 'Maggi',
    badge: 'NEW',
    tip: 'Physics-accurate motion & first/end-frame anchor continuity directive.',
  },
  {
    id: 'veo',
    label: 'Google Veo',
    shortLabel: 'Veo',
    badge: 'PRO',
    tip: 'Cinematic scene, camera motion, physics, and native audio cues for Google Veo.',
  },
  {
    id: 'kling',
    label: 'Kling',
    shortLabel: 'Kling',
    badge: 'CLI',
    tip: 'Descriptive motion prompt with --neg, --ar, and --duration parameter flags.',
  },
  {
    id: 'runway',
    label: 'Runway Gen-4',
    shortLabel: 'Runway',
    badge: 'GEN-4',
    tip: 'Concise camera-motion-first directive tuned for Runway Gen-4.',
  },
];

export function convertPromptForGenerator(
  pkg: ShotPackage,
  shot: ShotItem,
  target: GeneratorTarget,
  includeStyleGuide: boolean,
): string {
  const styleBlock = includeStyleGuide
    ? `Style Lock: ${pkg.style_guide.visual_medium_and_render_look} Palette: ${pkg.style_guide.color_palette_and_contrast} Lighting: ${pkg.style_guide.lighting_rig_and_key_direction}`
    : '';

  const core = shot.ai_video_prompt.trim();
  const neg = shot.negative_avoid.trim();
  const shotTag = `Shot ${String(shot.shot_number).padStart(2, '0')}`;

  if (target === 'flow_omni') {
    return [
      `[Google Flow Omni · ${shotTag} · ${shot.start_time}–${shot.end_time} (${shot.duration_s}s) · ${pkg.aspect_ratio}]`,
      styleBlock ? `Global Continuity Lock: ${styleBlock}` : '',
      `Visual Scene: ${core}`,
      `Camera & Lens Rig: ${shot.framing_and_lens} | Movement: ${shot.camera_motion}`,
      `Action & Physics Beat: ${shot.subject_action_and_physics}`,
      `Anchor Frame: ${shot.keyframe_note}`,
      `Sound & Atmosphere: ${pkg.style_guide.audio_score_sfx_baseline}`,
      neg ? `Exclude / Avoid: ${neg}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (target === 'seedance_25') {
    return [
      styleBlock,
      `[Seedance 2.5 | ${shotTag} | ${shot.duration_s}s | ${pkg.aspect_ratio}]`,
      core,
      `Camera: ${shot.framing_and_lens} | Motion: ${shot.camera_motion}`,
      `Action Physics: ${shot.subject_action_and_physics}`,
      `Keyframe Anchor: ${shot.keyframe_note}`,
      neg ? `Avoid: ${neg}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (target === 'muse_2') {
    return [
      `[Muse 2 Cinematic Scene · ${shot.duration_s}s · ${pkg.aspect_ratio}]`,
      styleBlock ? `Aesthetic & Mood: ${styleBlock}` : '',
      `Story Beat: ${core}`,
      `Cinematography: ${shot.framing_and_lens}. Camera glides with ${shot.camera_motion}.`,
      `Performance & Motion: ${shot.subject_action_and_physics}`,
      neg ? `Do not render: ${neg}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (target === 'happywon') {
    return [
      `[Happywon Director Prompt · ${shotTag} · ${pkg.aspect_ratio}]`,
      styleBlock ? `Visual Style: ${styleBlock}` : '',
      `Subject & Environment: ${core}`,
      `Lens & Framing: ${shot.framing_and_lens}`,
      `Camera Path: ${shot.camera_motion}`,
      `Motion Rhythm (${shot.duration_s}s): ${shot.subject_action_and_physics}`,
      neg ? `Negative Guardrails: ${neg}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (target === 'maggi') {
    return [
      `[Maggi Continuity Shot · ${shotTag} · ${shot.duration_s}s]`,
      styleBlock ? `Reference Look: ${styleBlock}` : '',
      `Primary Action: ${core}`,
      `Physical Motion & Continuity: ${shot.subject_action_and_physics}`,
      `Camera Rig: ${shot.framing_and_lens} — ${shot.camera_motion}`,
      `First/End Frame Lock: ${shot.keyframe_note}`,
      neg ? `Suppress Artifacts: ${neg}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (target === 'veo') {
    return [
      styleBlock ? `Global visual continuity: ${styleBlock}` : '',
      `Scene & Subject: ${core}`,
      `Cinematography: ${shot.framing_and_lens}. Camera movement: ${shot.camera_motion}.`,
      `Motion & Physics: ${shot.subject_action_and_physics}`,
      `Audio & Timing: ${shot.duration_s} seconds, ${pkg.aspect_ratio} widescreen. ${pkg.style_guide.audio_score_sfx_baseline}`,
      neg ? `Constraints (do not include): ${neg}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (target === 'kling') {
    return [
      styleBlock,
      `${core} Camera movement: ${shot.camera_motion}. Framing: ${shot.framing_and_lens}.`,
      neg ? `--neg ${neg}` : '',
      `--ar ${pkg.aspect_ratio} --duration ${Math.min(10, Math.max(5, Math.round(shot.duration_s)))}s`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  // Runway Gen-4 style: concise motion-first directive
  return [
    styleBlock ? `Visual Look: ${styleBlock}` : '',
    `${shot.camera_motion} ${shot.framing_and_lens}. ${core}`,
    `Subject motion: ${shot.subject_action_and_physics}`,
    neg ? `Exclude: ${neg}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

interface DetectionRule {
  id: string;
  category: DetectedTechnique['category'];
  name: string;
  whyUsed: string;
  pattern: RegExp;
  field: 'framing' | 'motion' | 'lighting' | 'cut';
}

const CINEMATOGRAPHY_RULES: DetectionRule[] = [
  // Shot sizes
  {
    id: 'size-ecu',
    category: 'shot_size',
    name: 'Extreme Close-Up (ECU / Macro)',
    whyUsed: 'Isolates tiny clues (clock digits, cracked phone, widening eyes) to spike tension or reveal key story rules.',
    pattern: /\b(extreme close-up|ecu|macro)\b/i,
    field: 'framing',
  },
  {
    id: 'size-cu',
    category: 'shot_size',
    name: 'Close-Up (CU)',
    whyUsed: 'Locks viewer attention onto facial expressions or tactile prop details with minimal distraction.',
    pattern: /\b(?<!extreme )(?<!medium )close-up\b/i,
    field: 'framing',
  },
  {
    id: 'size-mcu',
    category: 'shot_size',
    name: 'Medium Close-Up (MCU)',
    whyUsed: 'Balances readable emotion with wardrobe/gesture cues—the workhorse framing for character dialogue.',
    pattern: /\bmedium close-up\b|\bmcu\b/i,
    field: 'framing',
  },
  {
    id: 'size-ms',
    category: 'shot_size',
    name: 'Medium Shot (MS)',
    whyUsed: 'Shows body language, props, and interaction space from the waist up.',
    pattern: /\bmedium shot\b|\bmedium\s+(side|aisle|mirror|two-shot|dining)/i,
    field: 'framing',
  },
  {
    id: 'size-ws',
    category: 'shot_size',
    name: 'Wide / Establishing Shot (WS)',
    whyUsed: 'Establishes geography, architectural mood, and how small or isolated a character feels in the space.',
    pattern: /\b(wide|establishing|medium-wide|exterior wide)\b/i,
    field: 'framing',
  },
  {
    id: 'size-pov',
    category: 'shot_size',
    name: 'First-Person / Interior POV',
    whyUsed: 'Places the viewer directly inside the object or character viewpoint (like looking out from inside locker #13).',
    pattern: /\bpov\b|interior locker|point of view/i,
    field: 'framing',
  },
  {
    id: 'size-ots',
    category: 'shot_size',
    name: 'Over-the-Shoulder (OTS)',
    whyUsed: 'Connects two subjects spatially in conversation or reveals what a character is discovering.',
    pattern: /\bover-the-shoulder\b|\bots\b/i,
    field: 'framing',
  },
  // Camera Angles
  {
    id: 'angle-eye',
    category: 'camera_angle',
    name: 'Eye-Level Neutral Angle',
    whyUsed: 'Creates natural empathy by placing the audience on equal footing with the protagonist.',
    pattern: /\beye-level\b/i,
    field: 'framing',
  },
  {
    id: 'angle-low',
    category: 'camera_angle',
    name: 'Low-Angle Shot',
    whyUsed: 'Tilts upward to give characters, vehicles, or dramatic moments extra scale, power, or comedic energy.',
    pattern: /\blow[- ]angle\b|\blow-slung\b/i,
    field: 'framing',
  },
  {
    id: 'angle-high',
    category: 'camera_angle',
    name: 'High-Angle / Overhead',
    whyUsed: 'Looks downward to map busy spaces (diner floor, crowds) or emphasize vulnerability.',
    pattern: /\bhigh[- ]angle\b|\boverhead\b|\bbird'?s[- ]eye\b/i,
    field: 'framing',
  },
  {
    id: 'angle-dutch',
    category: 'camera_angle',
    name: 'Dutch / Canted Tilt',
    whyUsed: 'Tilts the horizon line to signal psychological unease, chaos, or comedic panic.',
    pattern: /\bdutch\b|\bcanted\b|\btilted horizon\b/i,
    field: 'framing',
  },
  // Camera Movements
  {
    id: 'move-static',
    category: 'camera_motion',
    name: 'Static Lock-Off',
    whyUsed: 'Holds the frame rock-steady so physical comedy, dialogue timing, and VFX reads cleanly without camera clutter.',
    pattern: /\bstatic\b|\block-off\b/i,
    field: 'motion',
  },
  {
    id: 'move-push',
    category: 'camera_motion',
    name: 'Slow Push-In / Dolly In',
    whyUsed: 'Gradually tightens emotional intimacy or builds quiet suspense toward a realization.',
    pattern: /\bpush-in\b|\bdolly in\b/i,
    field: 'motion',
  },
  {
    id: 'move-track',
    category: 'camera_motion',
    name: 'Tracking / Follow Dolly',
    whyUsed: 'Rides alongside sprinting characters or accelerating cars to inject kinetic momentum.',
    pattern: /\btracking\b|\bbackward dolly\b|\blateral\b/i,
    field: 'motion',
  },
  {
    id: 'move-whip',
    category: 'camera_motion',
    name: 'Whip Pan / Snap-Zoom',
    whyUsed: 'Creates kinetic shock, comedic punctuation, or seamless high-energy transitions.',
    pattern: /\bwhip pan\b|\bsnap-zoom\b|\bpan\b/i,
    field: 'motion',
  },
  {
    id: 'move-handheld',
    category: 'camera_motion',
    name: 'Handheld Jolt / Sway',
    whyUsed: 'Adds tactile immediacy, bus vibration, or sudden startled shock.',
    pattern: /\bhandheld\b|\bmicro-shake\b|\bjolt\b|\bsway\b/i,
    field: 'motion',
  },
  {
    id: 'move-crane',
    category: 'camera_motion',
    name: 'Crane / Vertical Tilt',
    whyUsed: 'Sweeps vertically through architecture or tracks rising action for scale and time-lapse transitions.',
    pattern: /\bcrane\b|\btilt\b|\borbit\b/i,
    field: 'motion',
  },
  // Lighting Setups
  {
    id: 'light-fluorescent',
    category: 'lighting',
    name: 'Overhead Industrial Fluorescent (4800K)',
    whyUsed: 'Gives damp corridors and basement rooms a gritty, institutional cool-teal mood.',
    pattern: /\bfluorescent\b|\b4800k\b|\bteal\b/i,
    field: 'lighting',
  },
  {
    id: 'light-practical',
    category: 'lighting',
    name: 'Warm Practical Key (2700K–3000K)',
    whyUsed: 'Uses visible lamps, pendant fixtures, or desk lights to evoke comfort, nostalgia, and intimacy.',
    pattern: /\b2700k\b|\b3000k\b|\b2400k\b|\bpendant\b|\bdesk lamp\b|\bcandle|\bwarm amber\b/i,
    field: 'lighting',
  },
  {
    id: 'light-neon',
    category: 'lighting',
    name: 'High-Contrast Neon & Volumetric Spill',
    whyUsed: 'Separates magical wish activations, wealth montages, and chaotic night streets from everyday scenes.',
    pattern: /\bneon\b|\bvolumetric\b|\bmagenta\b|\bcyan\b|\bgolden rim\b|\bsparkle\b|\bbloom\b/i,
    field: 'lighting',
  },
  {
    id: 'light-moon-rim',
    category: 'lighting',
    name: 'Night Rim / Moonlight & Wet Speculars',
    whyUsed: 'Carves silhouettes out of dark night alleys using cool blue edge light and wet pavement reflections.',
    pattern: /\bmoonlight\b|\bnight\b|\brim\b|\bwet\b/i,
    field: 'lighting',
  },
  // Lenses & DOF
  {
    id: 'lens-wide',
    category: 'lens',
    name: 'Wide-Angle Lens (24mm–28mm)',
    whyUsed: 'Exaggerates depth and speed during sprints, car chases, and grand establishing rooms.',
    pattern: /\b(24mm|28mm)\b/i,
    field: 'framing',
  },
  {
    id: 'lens-standard',
    category: 'lens',
    name: 'Standard Cinema Lens (35mm–50mm)',
    whyUsed: 'Mirrors natural human vision for grounded storytelling and clean character proportions.',
    pattern: /\b(35mm|50mm)\b/i,
    field: 'framing',
  },
  {
    id: 'lens-tele',
    category: 'lens',
    name: 'Telephoto / Macro Lens (85mm+)',
    whyUsed: 'Compresses space and melts backgrounds into creamy bokeh for emotional beats and tiny props.',
    pattern: /\b(85mm|100mm|macro)\b/i,
    field: 'framing',
  },
];

export function detectVideoCinematography(pkg: ShotPackage): DetectedTechnique[] {
  const total = Math.max(1, pkg.shots.length);
  const detected: DetectedTechnique[] = [];

  for (const rule of CINEMATOGRAPHY_RULES) {
    const matchedShots: number[] = [];
    for (const shot of pkg.shots) {
      let text = '';
      if (rule.field === 'framing') {
        text = `${shot.framing_and_lens} ${shot.ai_video_prompt}`;
      } else if (rule.field === 'motion') {
        text = `${shot.camera_motion} ${shot.ai_video_prompt}`;
      } else if (rule.field === 'lighting') {
        text = `${shot.ai_video_prompt} ${shot.observation}`;
      } else {
        text = shot.cut_type;
      }

      if (rule.pattern.test(text)) {
        matchedShots.push(shot.shot_number);
      }
    }

    if (matchedShots.length > 0) {
      detected.push({
        id: rule.id,
        category: rule.category,
        name: rule.name,
        whyUsed: rule.whyUsed,
        shotNumbers: matchedShots,
        percentage: Math.round((matchedShots.length / total) * 100),
      });
    }
  }

  // Also add actual cut types present
  const cutMap = new Map<string, number[]>();
  for (const shot of pkg.shots) {
    const key = shot.cut_type.trim() || 'Hard cut';
    const existing = cutMap.get(key) ?? [];
    existing.push(shot.shot_number);
    cutMap.set(key, existing);
  }
  for (const [cutLabel, shotNumbers] of cutMap.entries()) {
    detected.push({
      id: `cut-${cutLabel.toLowerCase().replace(/\s+/g, '-')}`,
      category: 'cut_type',
      name: cutLabel,
      whyUsed:
        cutLabel.toLowerCase().includes('match')
          ? 'Links two shots across matching shapes, motion, or interior/exterior reveals seamlessly.'
          : cutLabel.toLowerCase().includes('whip')
            ? 'Uses fast camera motion blur to hide a cut and amplify surprise.'
            : cutLabel.toLowerCase().includes('dissolve')
              ? 'Signals passage of time or dreamlike tonal shifts smoothly.'
              : 'Clean instantaneous transition that drives rhythmic narrative momentum.',
      shotNumbers,
      percentage: Math.round((shotNumbers.length / total) * 100),
    });
  }

  return detected.sort((a, b) => b.shotNumbers.length - a.shotNumbers.length);
}

export function computeShotAnalytics(pkg: ShotPackage): ShotAnalytics {
  const total = Math.max(1, pkg.shots.length);
  const buckets = [
    { label: 'Rapid (< 2s)', count: 0 },
    { label: 'Brisk (2–5s)', count: 0 },
    { label: 'Standard (5–10s)', count: 0 },
    { label: 'Extended (> 10s)', count: 0 },
  ];

  const cutCounts = new Map<string, number>();
  const statusBreakdown = { draft: 0, needs_regen: 0, approved: 0 };
  let shortestShot: { shotNumber: number; durationS: number } | null = null;
  let longestShot: { shotNumber: number; durationS: number } | null = null;

  for (const shot of pkg.shots) {
    if (shot.duration_s < 2) buckets[0].count += 1;
    else if (shot.duration_s <= 5) buckets[1].count += 1;
    else if (shot.duration_s <= 10) buckets[2].count += 1;
    else buckets[3].count += 1;

    const cut = shot.cut_type.trim() || 'Hard cut';
    cutCounts.set(cut, (cutCounts.get(cut) ?? 0) + 1);

    const status = getShotStatus(shot);
    statusBreakdown[status] += 1;

    if (!shortestShot || shot.duration_s < shortestShot.durationS) {
      shortestShot = { shotNumber: shot.shot_number, durationS: shot.duration_s };
    }
    if (!longestShot || shot.duration_s > longestShot.durationS) {
      longestShot = { shotNumber: shot.shot_number, durationS: shot.duration_s };
    }
  }

  return {
    pacingBuckets: buckets.map((b) => ({
      label: b.label,
      count: b.count,
      percentage: Math.round((b.count / total) * 100),
    })),
    cutDistribution: Array.from(cutCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([label, count]) => ({
        label,
        count,
        percentage: Math.round((count / total) * 100),
      })),
    statusBreakdown,
    shortestShot,
    longestShot,
  };
}

// ==================== VISUAL MEDIA & TIMECODE HELPERS ====================

export function parseTimecodeToSeconds(tc: string): number {
  const cleaned = tc.trim();
  if (!cleaned) return 0;
  const parts = cleaned.split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return 0;
  if (parts.length === 3) {
    return Math.floor(parts[0] * 3600 + parts[1] * 60 + parts[2]);
  }
  if (parts.length === 2) {
    return Math.floor(parts[0] * 60 + parts[1]);
  }
  return Math.floor(parts[0] ?? 0);
}

export function getYoutubeVideoId(url: string): string | null {
  const res = validateYoutubeUrl(url);
  return res.valid && res.videoId ? res.videoId : null;
}

export function getYoutubeThumbnailUrl(url: string): string | null {
  const id = getYoutubeVideoId(url);
  if (!id) return null;
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function getYoutubeClipEmbedUrl(
  url: string,
  startTime: string,
  endTime: string,
): string | null {
  const id = getYoutubeVideoId(url);
  if (!id) return null;
  const startSec = Math.max(0, parseTimecodeToSeconds(startTime));
  const rawEnd = parseTimecodeToSeconds(endTime);
  const endSec = rawEnd > startSec ? rawEnd : startSec + 3;
  return `https://www.youtube.com/embed/${id}?start=${startSec}&end=${endSec}&autoplay=1&rel=0&modestbranding=1`;
}

export function getPackageCoverUrl(pkg: ShotPackage): string | null {
  if (pkg.thumbnail_url && pkg.thumbnail_url.trim()) {
    return pkg.thumbnail_url.trim();
  }
  return getYoutubeThumbnailUrl(pkg.source_url);
}

// ==================== VISUAL SHOT TECHNIQUE MATCHING ====================

export interface ShotVisualKeys {
  shotSizeId: string;
  angleId: string;
  motionId: string;
  lightingId: string;
  lensId: string;
  cutId: string;
}

export function getShotVisualKeys(shot: ShotItem): ShotVisualKeys {
  const framingText = `${shot.framing_and_lens} ${shot.ai_video_prompt}`.toLowerCase();
  const motionText = `${shot.camera_motion} ${shot.ai_video_prompt}`.toLowerCase();
  const lightText = `${shot.ai_video_prompt} ${shot.observation}`.toLowerCase();
  const cutText = shot.cut_type.toLowerCase();

  let shotSizeId = 'size-ms';
  if (/\b(extreme close-up|ecu|macro)\b/.test(framingText)) shotSizeId = 'size-ecu';
  else if (/\bpov\b|interior locker|point of view/.test(framingText)) shotSizeId = 'size-pov';
  else if (/\bover-the-shoulder\b|\bots\b/.test(framingText)) shotSizeId = 'size-ots';
  else if (/\btwo-shot\b/.test(framingText)) shotSizeId = 'size-two';
  else if (/\bmedium close-up\b|\bmcu\b/.test(framingText)) shotSizeId = 'size-mcu';
  else if (/\bclose-up\b/.test(framingText)) shotSizeId = 'size-cu';
  else if (/\bextreme wide\b|\bews\b/.test(framingText)) shotSizeId = 'size-ews';
  else if (/\bmedium[- ]wide\b|\bmws\b/.test(framingText)) shotSizeId = 'size-mws';
  else if (/\b(wide|establishing)\b/.test(framingText)) shotSizeId = 'size-ws';

  let angleId = 'angle-eye';
  if (/\bdutch\b|\bcanted\b|\btilted\b/.test(framingText)) angleId = 'angle-dutch';
  else if (/\bbird'?s[- ]eye\b|\btop-down\b|\b90[- ]degree\b|\boverhead\b/.test(framingText))
    angleId = 'angle-bird';
  else if (/\bworm'?s[- ]eye\b|\bground[- ]level\b/.test(framingText)) angleId = 'angle-worm';
  else if (/\bhigh[- ]angle\b/.test(framingText)) angleId = 'angle-high';
  else if (/\blow[- ]angle\b|\blow[- ]slung\b/.test(framingText)) angleId = 'angle-low';

  let motionId = 'move-static';
  if (/\bwhip pan\b|\bsnap-zoom\b/.test(motionText)) motionId = 'move-whip';
  else if (/\borbit\b|\barc\b/.test(motionText)) motionId = 'move-orbit';
  else if (/\bcrane\b|\bjib\b|\bvertical\b/.test(motionText)) motionId = 'move-crane';
  else if (/\btracking\b|\blateral\b|\bbackward dolly\b|\bfollow\b/.test(motionText))
    motionId = 'move-track';
  else if (/\bpush-in\b|\bdolly in\b/.test(motionText)) motionId = 'move-push';
  else if (/\bhandheld\b|\bsway\b|\bjolt\b|\bmicro-shake\b/.test(motionText))
    motionId = 'move-handheld';

  let lightingId = 'light-practical';
  if (/\bneon\b|\bmagenta\b|\bcyan\b/.test(lightText)) lightingId = 'light-neon';
  else if (/\bvolumetric\b|\bsparkle\b|\bbloom\b|\bgod ray\b|\bgolden particle/.test(lightText))
    lightingId = 'light-volumetric';
  else if (/\bfluorescent\b|\b4800k\b|\bteal\b|\bbasement\b|\blocker/.test(lightText))
    lightingId = 'light-fluorescent';
  else if (/\bmoonlight\b|\bnight\b|\brim\b|\balley\b|\bwet\b/.test(lightText))
    lightingId = 'light-moon-rim';
  else if (/\bnoir\b|\bshadow\b|\bchiaroscuro\b/.test(lightText)) lightingId = 'light-lowkey';
  else if (/\bdaylight\b|\bsunlight\b|\bhigh-key\b/.test(lightText)) lightingId = 'light-highkey';

  let lensId = 'lens-standard';
  if (/\b(24mm|28mm|wide-angle)\b/.test(framingText)) lensId = 'lens-wide';
  else if (/\b(85mm|100mm|macro|telephoto)\b/.test(framingText)) lensId = 'lens-tele';

  let cutId = 'cut-hard';
  if (cutText.includes('match')) cutId = 'cut-match';
  else if (cutText.includes('whip')) cutId = 'cut-whip';
  else if (cutText.includes('dissolve') || cutText.includes('fade')) cutId = 'cut-dissolve';

  return { shotSizeId, angleId, motionId, lightingId, lensId, cutId };
}

// ==================== STYLE GUIDE VISUAL EXTRACTORS ====================

export interface ColorSwatch {
  name: string;
  hex: string;
  mood: string;
}

const COLOR_DICTIONARY: Array<{ pattern: RegExp; swatch: ColorSwatch }> = [
  { pattern: /\bteal\b/i, swatch: { name: 'Desaturated Teal', hex: '#2A5B63', mood: 'Damp / Thriller' } },
  { pattern: /\bmoss\b|\bolive\b/i, swatch: { name: 'Moss Green', hex: '#4B644A', mood: 'Grit / Basement' } },
  { pattern: /\bcharcoal\b|\bslate\b/i, swatch: { name: 'Slate Charcoal', hex: '#27303F', mood: 'Shadow Base' } },
  { pattern: /\bamber\b/i, swatch: { name: 'Warm Amber', hex: '#D97706', mood: 'Cozy / Practical' } },
  { pattern: /\bmustard\b|\bgold/i, swatch: { name: 'Mustard Gold', hex: '#EAB308', mood: 'Retro / Wealth' } },
  { pattern: /\bpastel pink\b|\bpink\b/i, swatch: { name: 'Pastel Pink', hex: '#F472B6', mood: 'Diner Accent' } },
  { pattern: /\bcrimson\b|\bred\b/i, swatch: { name: 'Crimson Red', hex: '#DC2626', mood: 'Urgency / Power' } },
  { pattern: /\bmagenta\b/i, swatch: { name: 'Neon Magenta', hex: '#D946EF', mood: 'Magic / VIP' } },
  { pattern: /\bviolet\b|\bpurple\b/i, swatch: { name: 'Deep Violet', hex: '#7C3AED', mood: 'Night Glow' } },
  { pattern: /\bcyan\b|\bblue\b/i, swatch: { name: 'Electric Cyan', hex: '#06B6D4', mood: 'Cool Highlight' } },
  { pattern: /\bemerald\b|\bgreen\b/i, swatch: { name: 'Emerald', hex: '#10B981', mood: 'Accent' } },
  { pattern: /\borange\b|\bcopper\b/i, swatch: { name: 'Burnt Orange', hex: '#EA580C', mood: 'Warm Key' } },
];

export function extractColorSwatches(paletteText: string): ColorSwatch[] {
  const found: ColorSwatch[] = [];
  for (const item of COLOR_DICTIONARY) {
    if (item.pattern.test(paletteText)) {
      found.push(item.swatch);
    }
    if (found.length >= 8) break;
  }
  if (found.length === 0) {
    return [
      { name: 'Slate Shadow', hex: '#1E293B', mood: 'Base Tone' },
      { name: 'Warm Key', hex: '#F59E0B', mood: 'Primary Light' },
      { name: 'Cool Fill', hex: '#38BDF8', mood: 'Ambient Bounce' },
      { name: 'Highlight', hex: '#F8FAFC', mood: 'Specular Peak' },
    ];
  }
  return found;
}

export interface KelvinMarker {
  kelvin: number;
  label: string;
  hex: string;
  positionPct: number;
}

export function extractKelvinMarkers(lightingText: string): KelvinMarker[] {
  const markers: KelvinMarker[] = [];
  const seen = new Set<number>();

  const add = (kelvin: number, label: string, hex: string) => {
    if (seen.has(kelvin)) return;
    seen.add(kelvin);
    const clamped = Math.min(7000, Math.max(2000, kelvin));
    const positionPct = Math.round(((clamped - 2000) / 5000) * 100);
    markers.push({ kelvin, label, hex, positionPct });
  };

  const regex = /(\d{4})\s*k\b/gi;
  let match: RegExpExecArray | null = regex.exec(lightingText);
  while (match !== null) {
    const k = Number(match[1]);
    if (k >= 1800 && k <= 9000) {
      const hex = k < 3100 ? '#F59E0B' : k < 4500 ? '#FDE68A' : k < 5400 ? '#5EEAD4' : '#60A5FA';
      const label = k < 3100 ? 'Warm Practical' : k < 4500 ? 'Tungsten' : k < 5400 ? 'Fluorescent' : 'Cool Daylight';
      add(k, label, hex);
    }
    match = regex.exec(lightingText);
  }

  if (/\bcandle/i.test(lightingText)) add(2200, 'Candlelight', '#F97316');
  if (/\bpendant|desk lamp|warm\b/i.test(lightingText) && !seen.has(2700))
    add(2700, 'Warm Lamp', '#F59E0B');
  if (/\bfluorescent\b/i.test(lightingText) && !seen.has(4800))
    add(4800, 'Overhead Tube', '#5EEAD4');
  if (/\bmoonlight|cool blue\b/i.test(lightingText)) add(6500, 'Night Rim', '#60A5FA');

  if (markers.length === 0) {
    add(2700, 'Warm Key', '#F59E0B');
    add(5600, 'Balanced Fill', '#93C5FD');
  }

  return markers.sort((a, b) => a.kelvin - b.kelvin);
}

// ==================== NESTED FOLDER TREE & DRAG-DROP GUARDS ====================

export function getFolderDescendantIds(
  folders: RepoFolder[],
  folderId: string,
): Set<string> {
  const result = new Set<string>();
  const queue = [folderId];
  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const f of folders) {
      if (f.parent_id === current && !result.has(f.id)) {
        result.add(f.id);
        queue.push(f.id);
      }
    }
  }
  return result;
}

export function canMoveFolder(
  folders: RepoFolder[],
  sourceId: string,
  targetParentId: string,
): boolean {
  if (!sourceId) return false;
  if (sourceId === targetParentId) return false;
  if (!targetParentId) return true; // moving to root is always valid
  const descendants = getFolderDescendantIds(folders, sourceId);
  return !descendants.has(targetParentId);
}

// ==================== STORAGE METER & GITHUB REPO PACK ====================

export function estimateRepoStorageBytes(packages: ShotPackage[]): {
  totalBytes: number;
  perPackage: Array<{ id: string; title: string; bytes: number; pctOfLimit: number }>;
} {
  const DOC_SOFT_LIMIT = 450 * 1024; // 450 KB safe budget under Firestore 1 MB cap
  let totalBytes = 0;
  const perPackage = packages.map((pkg) => {
    const bytes = new TextEncoder().encode(JSON.stringify(pkg)).length;
    totalBytes += bytes;
    return {
      id: pkg.id,
      title: pkg.title,
      bytes,
      pctOfLimit: Math.min(100, Math.round((bytes / DOC_SOFT_LIMIT) * 100)),
    };
  });
  return { totalBytes, perPackage };
}

export function buildGitHubReadmeMarkdown(
  packages: ShotPackage[],
  folders: RepoFolder[],
): string {
  const folderNameById = new Map(folders.map((f) => [f.id, f.name]));
  const lines = [
    '# ShotScript Studio — AI Video Prompt Repository',
    '',
    `Exported on ${new Date().toISOString().slice(0, 10)} · **${packages.length} video package(s)** across **${folders.length} folder(s)**.`,
    '',
    '## Repository Catalog',
    '',
    '| Video Title | Folder | Shots | Runtime | Source URL |',
    '| :--- | :--- | :---: | :---: | :--- |',
    ...packages.map((pkg) => {
      const folder = pkg.folder_id ? folderNameById.get(pkg.folder_id) ?? 'Unfiled' : 'Unfiled';
      const safeTitle = pkg.title.replace(/\|/g, '-');
      const link = pkg.source_url.startsWith('http') ? `[Watch Video](${pkg.source_url})` : pkg.source_url;
      return `| ${safeTitle} | ${folder} | ${pkg.shots.length} | ${pkg.total_runtime_label} | ${link} |`;
    }),
    '',
    '## How to Use with GitHub',
    '1. Commit this `README.md` alongside `shotscript-repo-bundle.json` in your GitHub repository.',
    '2. Keep heavy MP4 clips & high-res reference frames in Object Storage (Cloudflare R2 / Firebase Storage / S3) or stream YouTube timestamps directly so your Git repository stays lightning fast.',
    '3. Re-import `shotscript-repo-bundle.json` anytime inside ShotScript Studio → **Export JSON**.',
    '',
  ];
  return lines.join('\n');
}

// ==================== AUDIO & ELEVENLABS EXTRACTORS ====================

export interface ShotAudioBreakdown {
  dialogueLines: ShotDialogueLine[];
  sfxCues: string[];
  ambienceCues: string[];
  musicCues: string[];
  elevenLabsSfxPrompt: string;
  elevenLabsVoiceTip: string;
  recommendedPreset:
    | 'heist_jazz'
    | 'basement_ambience'
    | 'wish_chime'
    | 'dissolve_fizz'
    | 'foley_pack'
    | 'dialogue_sample';
}

export function extractShotAudioBreakdown(shot: ShotItem): ShotAudioBreakdown {
  const combined = `${shot.observation} ${shot.ai_video_prompt}`;
  const lower = combined.toLowerCase();

  // 1. Dialogue lines (prefer structured attributes, fallback to quoted lines)
  const dialogueLines: ShotDialogueLine[] = [];
  if (shot.attributes?.dialogue && shot.attributes.dialogue.length > 0) {
    dialogueLines.push(...shot.attributes.dialogue);
  } else {
    const quoteRegex = /"([^"]{3,140})"/g;
    let m: RegExpExecArray | null = quoteRegex.exec(shot.observation);
    while (m !== null) {
      const line = m[1].trim();
      // Skip non-dialogue labels like "9 hours" or "Cinema Studio 4"
      if (
        !/^(9 hours|cinema studio|generate|tips)$/i.test(line) &&
        !/^\d{2}:\d{2}/.test(line)
      ) {
        const speaker = /\bguard|watchman\b/i.test(shot.observation) &&
          /nobody|rounds|shift|nine hours/i.test(line)
          ? 'Old Guard'
          : /\bfemale|cashier|worker\b/i.test(shot.observation) &&
              /there you go|bag|everything/i.test(line)
            ? 'Supporting Female Cast'
            : 'Joon';
        dialogueLines.push({
          speaker,
          text: line,
          language: 'en',
          delivery: /whisper/i.test(lower)
            ? 'hushed whisper'
            : /sigh|weary|sorrow/i.test(lower)
              ? 'soft weary sigh'
              : /deadpan|calm/i.test(lower)
                ? 'dry deadpan'
                : 'expressive conversational',
          lip_sync_required: true,
        });
      }
      m = quoteRegex.exec(shot.observation);
    }
  }

  // 2. SFX cues
  const sfxSet = new Set<string>(shot.attributes?.sound_effects ?? []);
  const sfxMatch = combined.match(/([^.,;]+?\bSFX\b)/gi);
  if (sfxMatch) {
    for (const raw of sfxMatch) {
      const clean = raw.replace(/\bSFX\b/gi, '').replace(/^[,;\s+]+/, '').trim();
      if (clean.length > 2) sfxSet.add(clean);
    }
  }
  const sfxKeywords: Array<[RegExp, string]> = [
    [/ceramic|dish|plate clatter/i, 'Ceramic plate clatter'],
    [/pour|liquid|coffee stream/i, 'Hot liquid pour into ceramic mug'],
    [/chair|stool|scrape/i, 'Chair legs scraping on tile'],
    [/spark|zap|snap/i, 'Sharp plastic snap & electric zap'],
    [/chime|whoosh|sparkle/i, 'Crystalline magical chime + low whoosh'],
    [/dissolve|fizz|ember|ash/i, 'Crackling golden-dust dissolve fizz'],
    [/slam|latch|creak/i, 'Metal locker latch click & door slam'],
    [/tire|screech|engine roar/i, 'Engine rev & screeching tires'],
    [/slap/i, 'Punchy comic slap crack'],
    [/footstep|splash/i, 'Wet tile footsteps'],
    [/camera flash|shutter/i, 'Smartphone camera shutter bursts'],
  ];
  for (const [re, label] of sfxKeywords) {
    if (re.test(lower) && sfxSet.size < 5) sfxSet.add(label);
  }

  // 3. Ambience cues
  const ambienceSet = new Set<string>();
  if (shot.attributes?.ambient_sound) ambienceSet.add(shot.attributes.ambient_sound);
  if (/fluorescent|hum|room tone|basement/i.test(lower))
    ambienceSet.add('60Hz overhead fluorescent hum & damp basement room tone');
  if (/diner|chatter|utensil/i.test(lower))
    ambienceSet.add('Warm retro diner muffled chatter & silverware clinks');
  if (/alley|hvac|city|night|traffic/i.test(lower))
    ambienceSet.add('Night alley HVAC steam drone & distant city traffic');
  if (/rain|window/i.test(lower)) ambienceSet.add('Soft night rain patter against glass');
  if (/bus|engine/i.test(lower)) ambienceSet.add('Low idling night-bus engine rumble');

  // 4. Music cues
  const musicSet = new Set<string>();
  if (shot.attributes?.background_music?.description) {
    musicSet.add(shot.attributes.background_music.description);
  }
  if (/jazz|bass|brass|snare|heist|chase drums/i.test(lower))
    musicSet.add('Playful heist-jazz brass & upright-bass groove (118 BPM)');
  if (/piano|melancholic|poignant/i.test(lower))
    musicSet.add('Sparse melancholic solo piano cue');
  if (/string|orchestral|harp|romantic/i.test(lower))
    musicSet.add('Warm romantic strings & gentle harp swell');
  if (/electronic|synth|riser/i.test(lower))
    musicSet.add('Punchy modern electronic synth riser');
  if (/lo-fi|groove/i.test(lower)) musicSet.add('Relaxed upbeat lo-fi headphone groove');

  // 5. Recommended audio synth preset
  let recommendedPreset: ShotAudioBreakdown['recommendedPreset'] = 'foley_pack';
  if (/chime|whoosh|wish|magic/i.test(lower)) recommendedPreset = 'wish_chime';
  else if (/dissolve|fizz|ash|golden dust|disintegrat/i.test(lower))
    recommendedPreset = 'dissolve_fizz';
  else if (/jazz|brass|upright|snare|chase|heist|montage/i.test(lower))
    recommendedPreset = 'heist_jazz';
  else if (/basement|fluorescent|alley|pipe|hum/i.test(lower))
    recommendedPreset = 'basement_ambience';
  else if (dialogueLines.length > 0) recommendedPreset = 'dialogue_sample';

  const sfxList = Array.from(sfxSet);
  const ambienceList = Array.from(ambienceSet);
  const musicList = Array.from(musicSet);

  const elevenLabsSfxPrompt = sfxList.length
    ? `${sfxList.join(', ')}, crisp cinematic foley, clean studio mix, ${Math.min(10, Math.max(2, Math.round(shot.duration_s)))} seconds`
    : `${ambienceList[0] ?? 'Subtle cinematic interior room tone'}, clean studio mix, ${Math.min(10, Math.max(2, Math.round(shot.duration_s)))} seconds`;

  const elevenLabsVoiceTip = dialogueLines.length
    ? `Speaker: ${dialogueLines[0].speaker} · Delivery: ${dialogueLines[0].delivery ?? 'natural'} · ElevenLabs Stability 45%, Similarity 80%, Style 35%.`
    : 'No spoken dialogue in this shot — keep Dialogue bus muted and prioritize crisp foley & ambience.';

  return {
    dialogueLines,
    sfxCues: sfxList,
    ambienceCues: ambienceList,
    musicCues: musicList,
    elevenLabsSfxPrompt,
    elevenLabsVoiceTip,
    recommendedPreset,
  };
}

export function extractStyleAudioBlueprint(pkg: ShotPackage): AudioStyleTechnicals {
  const existing = pkg.style_guide.audio_technicals;
  if (existing && existing.voice_profiles && existing.voice_profiles.length > 0) {
    return existing;
  }

  const base = pkg.style_guide.audio_score_sfx_baseline || '';
  const lower = base.toLowerCase();

  // Extract spoken lines per character from shots as fallback samples
  const sampleLines: string[] = [];
  for (const shot of pkg.shots) {
    const bd = extractShotAudioBreakdown(shot);
    for (const line of bd.dialogueLines) {
      sampleLines.push(`${line.speaker}: "${line.text}"`);
    }
    if (sampleLines.length >= 6) break;
  }

  const voiceProfiles: DialogueVoiceGuide[] = pkg.style_guide.character_locks.map((c, idx) => ({
    character_name: c.name,
    voice_type:
      c.voice_profile ??
      (idx === 0
        ? 'Expressive young adult, energetic mid-tenor'
        : idx === 1
          ? 'Weathered baritone, dry calm pacing'
          : 'Clear contemporary studio voice'),
    delivery: idx === 1 ? 'Dry deadpan, unhurried pauses' : 'Natural, animated emotional range',
    pitch: idx === 1 ? 'Low-Medium' : 'Medium',
    pace: idx === 1 ? 'Slow (0.85x)' : 'Medium-Brisk (1.05x)',
    elevenlabs_prompt: `ElevenLabs Voice Design: ${c.name} — ${c.voice_profile ?? 'clean cinematic character voice'}, studio close-mic clarity, Stability 48%, Similarity 80%, Style Exaggeration 30%.`,
    sample_line:
      sampleLines[idx] ??
      `"Let's lock the timing on this shot before the scene changes."`,
  }));

  return {
    music_genre: /jazz/i.test(lower)
      ? 'Playful Heist-Jazz & Cinematic Piano'
      : /synth|electronic/i.test(lower)
        ? 'Modern Electronic Synth Score'
        : 'Cinematic Hybrid Score',
    music_mood: /playful|heist/i.test(lower)
      ? 'Playful, scheming escalation shifting to bittersweet nostalgia'
      : 'Cinematic, atmospheric, emotionally driven',
    tempo_bpm: /jazz|heist/i.test(lower) ? 118 : 96,
    instruments: /jazz/i.test(lower)
      ? ['Muted Brass', 'Upright Double Bass', 'Brushed Snare', 'Solo Felt Piano', 'Wind Chimes']
      : ['Cinematic Strings', 'Analog Synth Pad', 'Acoustic Percussion', 'Solo Piano'],
    ambience_bed:
      base ||
      'Quiet room tone, subtle environmental air, and grounded location atmosphere.',
    foley_signature: [
      'Ceramic plate clatter & mug pours',
      'Metallic locker latch click & door slam',
      'High-pitched crystalline wish chime + low sub whoosh',
      'Crackling golden-dust 9-hour dissolve fizz',
      'Screeching tires, wet footsteps & distant sirens',
    ],
    mix_levels: {
      dialogue_db: '0 dB (Lead Clarity)',
      sfx_db: '-6 dB (Punchy Foley)',
      music_db: '-14 dB (Under Dialogue)',
      ambience_db: '-22 dB (Room Bed)',
    },
    voice_profiles: voiceProfiles,
  };
}

// ==================== SPARSE VIDEO_ATTRIBUTES.JSON (V21) EXPORTER ====================

function parseFocalLengthMm(text: string): number | undefined {
  const m = text.match(/\b(\d{2,3})\s*mm\b/i);
  if (!m) return undefined;
  const n = Number(m[1]);
  return Number.isFinite(n) && n >= 10 && n <= 400 ? n : undefined;
}

function parseKelvin(text: string): number | undefined {
  const m = text.match(/\b(\d{4})\s*k\b/i);
  if (!m) return undefined;
  const n = Number(m[1]);
  return Number.isFinite(n) && n >= 1800 && n <= 9000 ? n : undefined;
}

export function buildVideoAttributesExport(
  pkg: ShotPackage,
  filteredShots?: ShotItem[],
): Record<string, unknown> {
  const shots = filteredShots ?? pkg.shots;
  const audioBlueprint = extractStyleAudioBlueprint(pkg);

  const sparseShots = shots.map((shot) => {
    const attr = shot.attributes ?? {};
    const visualKeys = getShotVisualKeys(shot);
    const audioBd = extractShotAudioBreakdown(shot);
    const focalMm = attr.camera?.focal_length_mm ?? parseFocalLengthMm(shot.framing_and_lens);
    const kelvin =
      attr.lighting?.colour_temperature_k ??
      parseKelvin(`${shot.ai_video_prompt} ${pkg.style_guide.lighting_rig_and_key_direction}`);

    const entry: Record<string, unknown> = {
      shot_id: `SH_${String(shot.shot_number).padStart(3, '0')}`,
      shot_number: shot.shot_number,
      start_time: shot.start_time,
      end_time: shot.end_time,
      duration_seconds: shot.duration_s,
      evidence_classification: attr.evidence_classification ?? 'observed',
    };

    if (typeof attr.observation_confidence === 'number') {
      entry.observation_confidence = attr.observation_confidence;
    }
    if (attr.scene_id) entry.scene_id = attr.scene_id;
    if (attr.scene_title) entry.scene_title = attr.scene_title;
    if (attr.location_type) entry.location_type = attr.location_type;
    if (attr.time_of_day) entry.time_of_day = attr.time_of_day;
    if (attr.weather) entry.weather = attr.weather;
    if (attr.scene_mood) entry.scene_mood = attr.scene_mood;

    // Camera block (only populated attributes)
    const camera: Record<string, unknown> = {
      shot_type: attr.camera?.shot_type ?? visualKeys.shotSizeId.replace('size-', '').toUpperCase(),
      camera_angle: attr.camera?.camera_angle ?? visualKeys.angleId.replace('angle-', ''),
      framing_and_lens_note: shot.framing_and_lens,
      movement_type: attr.camera?.movement_type ?? shot.camera_motion,
    };
    if (focalMm) camera.focal_length_mm = focalMm;
    if (attr.camera?.depth_of_field) camera.depth_of_field = attr.camera.depth_of_field;
    if (attr.camera?.stabilization) camera.stabilization = attr.camera.stabilization;
    if (attr.camera?.composition_rule) camera.composition_rule = attr.camera.composition_rule;
    entry.camera = camera;

    // Lighting block (only when relevant lighting details exist)
    const lighting: Record<string, unknown> = {};
    if (attr.lighting?.lighting_type) lighting.lighting_type = attr.lighting.lighting_type;
    if (attr.lighting?.key_source) lighting.key_source = attr.lighting.key_source;
    if (kelvin) lighting.colour_temperature_k = kelvin;
    if (attr.lighting?.colour_temperature) lighting.colour_temperature = attr.lighting.colour_temperature;
    if (attr.lighting?.contrast) lighting.contrast = attr.lighting.contrast;
    if (attr.lighting?.lighting_mood) lighting.lighting_mood = attr.lighting.lighting_mood;
    if (Object.keys(lighting).length > 0) entry.lighting = lighting;

    // Subjects (only when specified)
    if (attr.subjects && attr.subjects.length > 0) {
      entry.subjects = attr.subjects;
    }

    // Props (only when present)
    if (attr.props && attr.props.length > 0) {
      entry.props = attr.props;
    }

    // Audio & Dialogue (sparse — only include present layers)
    const audio: Record<string, unknown> = {};
    if (audioBd.dialogueLines.length > 0) {
      audio.dialogue = audioBd.dialogueLines;
      audio.elevenlabs_voice_guide = audioBd.elevenLabsVoiceTip;
    }
    if (audioBd.sfxCues.length > 0) {
      audio.sound_effects = audioBd.sfxCues;
      audio.elevenlabs_sfx_prompt = audioBd.elevenLabsSfxPrompt;
    }
    if (audioBd.ambienceCues.length > 0) {
      audio.ambient_sound = audioBd.ambienceCues.join('; ');
    }
    if (audioBd.musicCues.length > 0) {
      audio.background_music = attr.background_music ?? {
        description: audioBd.musicCues.join('; '),
      };
    }
    if (Object.keys(audio).length > 0) entry.audio = audio;

    // On-screen text (only when present)
    if (attr.detected_text && attr.detected_text.length > 0) {
      entry.text_and_graphics = { detected_text: attr.detected_text };
    }

    // Editing
    entry.editing = {
      in_transition: attr.editing?.in_transition ?? shot.cut_type,
      ...(attr.editing?.out_transition ? { out_transition: attr.editing.out_transition } : {}),
      ...(attr.editing?.match_cut ? { match_cut: true } : {}),
      ...(attr.editing?.slow_motion ? { slow_motion: true } : {}),
    };

    // Continuity (only when high risk or notes present)
    if (shot.high_risk_continuity || attr.continuity || shot.keyframe_note !== 'None.') {
      entry.continuity = {
        high_risk: shot.high_risk_continuity,
        keyframe_anchor: shot.keyframe_note,
        ...(attr.continuity ?? {}),
      };
    }

    // Prompts (Section 20)
    entry.prompts = {
      action_and_physics: shot.subject_action_and_physics,
      video_generation_prompt: shot.ai_video_prompt,
      negative_prompt: shot.negative_avoid,
    };

    if (shot.uncertain_flags.length > 0) {
      entry.uncertain_flags = shot.uncertain_flags;
    }

    return entry;
  });

  return {
    schema_version: 'video_attributes_v21_sparse',
    project: {
      project_id: pkg.id,
      video_title: pkg.title,
      source_url: pkg.source_url,
      duration_seconds: pkg.total_duration_s,
      runtime_label: pkg.total_runtime_label,
      aspect_ratio: pkg.aspect_ratio,
      resolution: pkg.project_metadata?.resolution ?? '1920x1080',
      frame_rate: pkg.project_metadata?.frame_rate ?? 24,
      video_format: pkg.project_metadata?.video_format ?? 'mp4',
      audio_available: pkg.project_metadata?.audio_available ?? true,
      target_generator_syntax: pkg.target_generator_syntax,
      visual_style_lock: pkg.style_guide.visual_medium_and_render_look,
      color_palette: pkg.style_guide.color_palette_and_contrast,
      lighting_rig: pkg.style_guide.lighting_rig_and_key_direction,
      audio_blueprint: audioBlueprint,
      characters: pkg.style_guide.character_locks.map((c) => ({
        character_id: c.id,
        name: c.name,
        description: c.description,
        ...(c.voice_profile ? { voice_profile: c.voice_profile } : {}),
      })),
      environments: pkg.style_guide.environment_set_locks.map((e) => ({
        environment_id: e.id,
        name: e.name,
        description: e.description,
      })),
    },
    shots: sparseShots,
    master_stitch_notes: pkg.master_stitch_notes,
  };
}

// ==================== CROSS-VIDEO AI DIRECTOR SHOT SEARCH ====================

export function searchShotsForAiDirector(
  packages: ShotPackage[],
  query: string,
  limit = 6,
): ChatSuggestedShot[] {
  const stopWords = new Set([
    'the',
    'and',
    'for',
    'with',
    'that',
    'this',
    'from',
    'what',
    'which',
    'how',
    'can',
    'you',
    'show',
    'give',
    'tell',
    'about',
    'best',
    'shot',
    'shots',
    'video',
    'scene',
    'please',
    'explain',
  ]);
  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9\u0b80-\u0bff\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !stopWords.has(t));

  // Map common Tamil cinematography terms to English search stems
  const tamilMap: Record<string, string[]> = {
    'லைட்டிங்': ['lighting', 'light', 'neon', 'fluorescent', '2700k'],
    'கேமரா': ['camera', 'lens', 'dolly', 'push-in', 'tracking'],
    'ஆடியோ': ['audio', 'sfx', 'jazz', 'chime', 'dialogue'],
    'மியூசிக்': ['music', 'jazz', 'piano', 'brass'],
    'குளோஸ்': ['close-up', 'ecu', 'macro'],
    'லாக்': ['locker', 'keyframe'],
    'டயலாக்': ['dialogue', 'whisper', 'sigh'],
  };
  const expandedTokens = new Set<string>(tokens);
  for (const t of tokens) {
    for (const [k, vals] of Object.entries(tamilMap)) {
      if (t.includes(k)) vals.forEach((v) => expandedTokens.add(v));
    }
  }

  const scored: Array<{ score: number; item: ChatSuggestedShot }> = [];

  for (const pkg of packages) {
    for (const shot of pkg.shots) {
      const text = [
        pkg.title,
        `shot ${shot.shot_number}`,
        shot.observation,
        shot.framing_and_lens,
        shot.camera_motion,
        shot.subject_action_and_physics,
        shot.ai_video_prompt,
        shot.cut_type,
        shot.keyframe_note,
      ]
        .join(' ')
        .toLowerCase();

      let score = 0;
      const matchedTerms: string[] = [];
      for (const token of expandedTokens) {
        if (text.includes(token)) {
          score += token.length >= 4 ? 3 : 1;
          matchedTerms.push(token);
        }
      }
      if (shot.high_risk_continuity && /risk|continuity|hard|vfx|dissolve|clone/.test(query.toLowerCase())) {
        score += 4;
      }

      if (score > 0) {
        scored.push({
          score,
          item: {
            packageId: pkg.id,
            packageTitle: pkg.title,
            shotNumber: shot.shot_number,
            timecode: `${shot.start_time}–${shot.end_time}`,
            reason: `${shot.framing_and_lens.slice(0, 60)}${matchedTerms.length ? ` · matches: ${matchedTerms.slice(0, 3).join(', ')}` : ''}`,
          },
        });
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);
  if (scored.length > 0) {
    return scored.slice(0, limit).map((s) => s.item);
  }

  // Fallback: top high-risk / iconic shots across videos so AI always has concrete examples
  const fallback: ChatSuggestedShot[] = [];
  for (const pkg of packages) {
    const picks = pkg.shots.filter((s) => s.high_risk_continuity).slice(0, 2);
    const chosen = picks.length > 0 ? picks : pkg.shots.slice(0, 2);
    for (const s of chosen) {
      fallback.push({
        packageId: pkg.id,
        packageTitle: pkg.title,
        shotNumber: s.shot_number,
        timecode: `${s.start_time}–${s.end_time}`,
        reason: s.framing_and_lens.slice(0, 80),
      });
    }
  }
  return fallback.slice(0, limit);
}

// ==================== VISUAL PROMPT BUILDER ASSEMBLER ====================

export interface VisualPromptSelection {
  subject: string;
  location: string;
  action: string;
  shotSizeKeyword: string;
  angleKeyword: string;
  motionKeyword: string;
  lightingKeyword: string;
  styleKeyword: string;
  audioKeyword: string;
  durationS: number;
  aspectRatio: string;
}

export function assembleVisualPrompt(
  sel: VisualPromptSelection,
  target: GeneratorTarget,
): string {
  const subject = sel.subject.trim() || 'Young protagonist with expressive features';
  const location = sel.location.trim() || 'atmospheric cinematic interior';
  const action = sel.action.trim() || 'pauses and turns slowly toward a glowing clue';

  const coreScene = `${sel.shotSizeKeyword}, ${sel.angleKeyword}. ${subject} in ${location}, ${action}. ${sel.lightingKeyword}. ${sel.styleKeyword}.`;

  if (target === 'flow_omni') {
    return [
      `[Google Flow Omni · ${sel.durationS}s · ${sel.aspectRatio}]`,
      `Visual Scene: ${coreScene}`,
      `Camera Movement: ${sel.motionKeyword}`,
      `Audio & Mood: ${sel.audioKeyword}`,
      `Avoid: Flickering geometry, extra fingers, inconsistent wardrobe.`,
    ].join('\n');
  }
  if (target === 'seedance_25') {
    return [
      `[Seedance 2.5 | ${sel.durationS}s | ${sel.aspectRatio}]`,
      coreScene,
      `Camera Motion: ${sel.motionKeyword}`,
      `Sound & Atmosphere: ${sel.audioKeyword}`,
      `Avoid: Warped faces, jittery motion, flickering shadows.`,
    ].join('\n');
  }
  if (target === 'muse_2') {
    return [
      `[Muse 2 Cinematic Scene · ${sel.durationS}s · ${sel.aspectRatio}]`,
      `Story Beat: ${coreScene}`,
      `Camera Flow: ${sel.motionKeyword}`,
      `Audio Vibe: ${sel.audioKeyword}`,
    ].join('\n');
  }
  if (target === 'happywon') {
    return [
      `[Happywon Director Prompt · ${sel.aspectRatio}]`,
      `Subject & Setting: ${subject} in ${location}`,
      `Action (${sel.durationS}s): ${action}`,
      `Framing & Lighting: ${sel.shotSizeKeyword}, ${sel.angleKeyword}, ${sel.lightingKeyword}`,
      `Camera Path: ${sel.motionKeyword}`,
      `Style & Audio: ${sel.styleKeyword}. ${sel.audioKeyword}`,
    ].join('\n');
  }
  if (target === 'maggi') {
    return [
      `[Maggi Continuity Shot · ${sel.durationS}s]`,
      `Primary Action: ${coreScene}`,
      `Camera Rig: ${sel.motionKeyword}`,
      `Audio Cue: ${sel.audioKeyword}`,
    ].join('\n');
  }
  if (target === 'kling') {
    return `${coreScene} Camera movement: ${sel.motionKeyword}. ${sel.audioKeyword}\n--neg flickering shadows, extra limbs, warped face\n--ar ${sel.aspectRatio} --duration ${Math.min(10, Math.max(5, Math.round(sel.durationS)))}s`;
  }
  if (target === 'runway') {
    return `${sel.motionKeyword}. ${coreScene}`;
  }
  // Veo
  return [
    `Scene & Subject: ${coreScene}`,
    `Camera Movement: ${sel.motionKeyword}`,
    `Audio & Timing: ${sel.durationS}s, ${sel.aspectRatio}. ${sel.audioKeyword}`,
  ].join('\n');
}


