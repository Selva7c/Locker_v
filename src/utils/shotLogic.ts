import type {
  ExportFormat,
  ShotFilterState,
  ShotItem,
  ShotPackage,
} from '../types/shotPackage';

export interface SerializeOptions {
  format: ExportFormat;
  filteredShots?: ShotItem[];
}

export interface PackageStats {
  totalShots: number;
  highRiskCount: number;
  uncertainCount: number;
  averageDurationS: number;
  totalDurationS: number;
}

export function filterShots(
  shots: ShotItem[],
  filter: ShotFilterState,
): ShotItem[] {
  const normalizedQuery = filter.query.trim().toLowerCase();

  return shots.filter((shot) => {
    if (filter.quickFilter === 'high_risk' && !shot.high_risk_continuity) {
      return false;
    }
    if (filter.quickFilter === 'uncertain' && shot.uncertain_flags.length === 0) {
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
  const sumDuration = pkg.shots.reduce((acc, s) => acc + s.duration_s, 0);
  const averageDurationS =
    totalShots > 0 ? Math.round((sumDuration / totalShots) * 10) / 10 : 0;

  return {
    totalShots,
    highRiskCount,
    uncertainCount,
    averageDurationS,
    totalDurationS: Math.round(sumDuration * 10) / 10,
  };
}

export function serializePackage(
  pkg: ShotPackage,
  options: SerializeOptions,
): string {
  const shotsToExport = options.filteredShots ?? pkg.shots;

  if (options.format === 'flat_prompts') {
    const flatPayload = shotsToExport.map((shot) => ({
      shot_number: shot.shot_number,
      timecode: `${shot.start_time}-${shot.end_time}`,
      duration_s: shot.duration_s,
      cut_type: shot.cut_type,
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
    style_and_continuity_bible: pkg.style_and_continuity_bible,
    shots: shotsToExport,
    master_stitch_notes: pkg.master_stitch_notes,
  };

  return JSON.stringify(structuredPayload, null, 2);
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
    format === 'flat_prompts' ? 'prompts-array' : 'shot-reconstruction';
  return `${slug}-${suffix}.json`;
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
      error: 'Enter a valid URL starting with https:// (for example, https://www.youtube.com/watch?v=...)',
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
