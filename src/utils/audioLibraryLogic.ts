import type {
  AssetCoverageReport,
  AudioExplorerFilter,
  AudioPrompt,
  AudioPromptCategory,
  AudioReference,
  AudioToolTarget,
  DetectedAudioReference,
  ShotAudioAttachment,
  UploadedSampleOverride,
} from '../types/audioLibrary';
import type { ShotItem, ShotPackage } from '../types/shotPackage';

export const DEFAULT_AUDIO_FILTER: AudioExplorerFilter = {
  query: '',
  categoryId: 'all',
  mood: 'all',
  intensity: 'all',
  availability: 'all',
  favouritesOnly: false,
  sortBy: 'category',
};

/**
 * Resolve effective playability for an AudioReference when considering
 * user-uploaded sample overrides stored in IndexedDB.
 */
export function hasEffectiveSample(
  ref: AudioReference,
  uploadedOverrides: Record<string, UploadedSampleOverride>,
): boolean {
  return Boolean(ref.sampleAvailable && ref.sampleUrl) || Boolean(uploadedOverrides[ref.id]);
}

/**
 * Filter and sort AudioReference items deterministically.
 */
export function filterAudioReferences(
  references: AudioReference[],
  filter: AudioExplorerFilter,
  favouriteIds: Set<string>,
  uploadedOverrides: Record<string, UploadedSampleOverride>,
  categoryOrderMap?: Record<string, number>,
): AudioReference[] {
  const q = filter.query.trim().toLowerCase();

  const matched = references.filter((ref) => {
    if (filter.categoryId !== 'all' && ref.categoryId !== filter.categoryId) {
      return false;
    }
    if (filter.mood !== 'all' && ref.mood !== filter.mood) {
      return false;
    }
    if (filter.intensity !== 'all' && ref.intensity !== filter.intensity) {
      return false;
    }
    if (filter.favouritesOnly && !favouriteIds.has(ref.id)) {
      return false;
    }

    const playable = hasEffectiveSample(ref, uploadedOverrides);
    if (filter.availability === 'playable' && !playable) {
      return false;
    }
    if (filter.availability === 'missing' && playable) {
      return false;
    }

    if (q) {
      const haystack = [
        ref.name,
        ref.subcategory,
        ref.terminology,
        ref.simpleExplanation,
        ref.cinematographyUseCase,
        ref.exampleScene,
        ref.texture,
        ref.mood,
        ...ref.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...matched];
  if (filter.sortBy === 'az') {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  } else if (filter.sortBy === 'za') {
    sorted.sort((a, b) => b.name.localeCompare(a.name));
  } else {
    sorted.sort((a, b) => {
      const catA = categoryOrderMap?.[a.categoryId] ?? 99;
      const catB = categoryOrderMap?.[b.categoryId] ?? 99;
      if (catA !== catB) return catA - catB;
      return a.name.localeCompare(b.name);
    });
  }
  return sorted;
}

/**
 * Filter AudioPrompt items by search query, category, AI audio tool, or favourites.
 */
export function filterAudioPrompts(
  prompts: AudioPrompt[],
  opts: {
    query: string;
    category: AudioPromptCategory | 'all';
    tool: AudioToolTarget | 'all';
    favouritesOnly: boolean;
  },
  favouritePromptIds: Set<string>,
): AudioPrompt[] {
  const q = opts.query.trim().toLowerCase();
  return prompts.filter((p) => {
    if (opts.category !== 'all' && p.category !== opts.category) return false;
    if (opts.tool !== 'all' && !p.compatibleTools.includes(opts.tool)) return false;
    if (opts.favouritesOnly && !favouritePromptIds.has(p.id)) return false;
    if (q) {
      const hay = [
        p.title,
        p.category,
        p.purpose,
        p.sceneContext,
        p.prompt,
        p.mood,
        p.instruments ?? '',
        p.texture,
        ...p.compatibleTools,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Compute live, honest Asset Coverage Report across all audio references.
 */
export function computeAssetCoverage(
  references: AudioReference[],
  uploadedOverrides: Record<string, UploadedSampleOverride>,
): AssetCoverageReport {
  const totalReferences = references.length;
  let withImages = 0;
  let withPlayableAudio = 0;
  let withGenerationPrompts = 0;

  for (const ref of references) {
    if (ref.visual && ref.visual.plate) withImages++;
    if (hasEffectiveSample(ref, uploadedOverrides)) withPlayableAudio++;
    if (ref.aiPrompt && ref.aiPrompt.trim().length > 10) withGenerationPrompts++;
  }

  return {
    totalReferences,
    withImages,
    withPlayableAudio,
    withGenerationPrompts,
    missingImages: totalReferences - withImages,
    missingAudioSamples: totalReferences - withPlayableAudio,
    missingPrompts: totalReferences - withGenerationPrompts,
  };
}

/**
 * Resolve related references by IDs cleanly.
 */
export function getRelatedReferences(
  ref: AudioReference,
  allReferences: AudioReference[],
): AudioReference[] {
  const byId = new Map(allReferences.map((item) => [item.id, item]));
  const result: AudioReference[] = [];
  for (const relId of ref.relatedIds) {
    const found = byId.get(relId);
    if (found && found.id !== ref.id) {
      result.push(found);
    }
  }
  return result;
}

/**
 * Non-breaking helper to attach an audio item to an existing ShotItem without
 * mutating or breaking any legacy ShotItem fields.
 */
export function attachAudioToShotPatch(
  shot: ShotItem,
  attachment: Omit<ShotAudioAttachment, 'id' | 'attachedAt'>,
): Partial<ShotItem> {
  const existing = shot.attached_audio ?? [];
  // Avoid exact duplicates by kind + sourceId
  if (existing.some((a) => a.kind === attachment.kind && a.sourceId === attachment.sourceId)) {
    return { attached_audio: existing };
  }
  const nextItem: ShotAudioAttachment = {
    ...attachment,
    id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    attachedAt: new Date().toISOString(),
  };
  return {
    attached_audio: [...existing, nextItem],
  };
}

/**
 * Remove a specific attached audio item from a ShotItem.
 */
export function removeAudioFromShotPatch(
  shot: ShotItem,
  attachmentId: string,
): Partial<ShotItem> {
  const existing = shot.attached_audio ?? [];
  return {
    attached_audio: existing.filter((a) => a.id !== attachmentId),
  };
}

/**
 * Format seconds cleanly as M:SS for audio players.
 */
export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Validate uploaded audio file (MP3 / WAV / OGG) before persisting.
 */
export function validateAudioUploadFile(file: {
  name: string;
  type: string;
  size: number;
}): { ok: true } | { ok: false; error: string } {
  const allowedExt = /\.(mp3|wav|ogg|m4a|webm)$/i;
  const allowedMime = /^audio\/(mpeg|mp3|wav|x-wav|wave|ogg|mp4|webm)/i;
  if (!allowedExt.test(file.name) && !allowedMime.test(file.type)) {
    return { ok: false, error: 'Unsupported file format. Please upload an MP3, WAV, or OGG audio file.' };
  }
  const maxBytes = 25 * 1024 * 1024; // 25 MB
  if (file.size <= 0) {
    return { ok: false, error: 'Selected audio file is empty.' };
  }
  if (file.size > maxBytes) {
    return { ok: false, error: 'Audio file exceeds 25 MB browser storage limit.' };
  }
  return { ok: true };
}

interface AudioDetectionRule {
  referenceId: string;
  cueLabel: string;
  pattern: RegExp;
  matchCutType?: RegExp;
}

const VIDEO_AUDIO_RULES: AudioDetectionRule[] = [
  // Music & Cinematic Score
  {
    referenceId: 'score-epic-orchestral',
    cueLabel: 'Orchestral / brass swell',
    pattern: /\b(orchestra|orchestral|brass|symphon|fanfare|swell)\b/i,
  },
  {
    referenceId: 'score-emotional-piano',
    cueLabel: 'Emotional / melancholic piano',
    pattern: /\b(piano|felt piano|soft keys|melancholic piano)\b/i,
  },
  {
    referenceId: 'score-suspense-thriller',
    cueLabel: 'Heist / suspense groove',
    pattern: /\b(heist|jazz|upright[- ]bass|suspense|thriller|groove|tense score|escalation montage)\b/i,
  },
  {
    referenceId: 'score-dark-cinematic',
    cueLabel: 'Dark brooding underscore',
    pattern: /\b(dark score|ominous|brooding|grim|noir|low cello)\b/i,
  },
  {
    referenceId: 'score-electronic',
    cueLabel: 'Electronic / club / synth music',
    pattern: /\b(electronic|synth|club bass|thumping club|vip club|neon pulse|sizzle)\b/i,
  },
  {
    referenceId: 'score-action-percussion',
    cueLabel: 'Action percussion / chase rhythm',
    pattern: /\b(percussion|drum|chase|action montage|slam finish|tactical)\b/i,
  },
  {
    referenceId: 'score-ambient',
    cueLabel: 'Ambient underscore',
    pattern: /\b(ambient score|ethereal pad|atmospheric music|soft synth pad)\b/i,
  },
  {
    referenceId: 'score-devotional',
    cueLabel: 'Devotional / sacred score',
    pattern: /\b(devotional|bhakti|hymn|sacred music|temple music)\b/i,
  },

  // Cinematic Sound Effects
  {
    referenceId: 'sfx-magic-sparkle',
    cueLabel: 'Magical chime / sparkle / dissolve',
    pattern: /\b(sparkle|shimmer|magical|crystalline chime|golden dust|wish|dissolve|fizz|crackling)\b/i,
  },
  {
    referenceId: 'sfx-whoosh',
    cueLabel: 'Whoosh / air rush',
    pattern: /\b(whoosh|swoosh|whip pan|rush of air|wind burst)\b/i,
  },
  {
    referenceId: 'sfx-boom',
    cueLabel: 'Deep bass boom / energy eruption',
    pattern: /\b(bass boom|boom|eruption|thunderous|shockwave|sub[- ]bass)\b/i,
  },
  {
    referenceId: 'sfx-cinematic-impact',
    cueLabel: 'Punchy cinematic impact / slam',
    pattern: /\b(slam|slams|impact|thud|crash|punchy|stomp)\b/i,
  },
  {
    referenceId: 'sfx-riser',
    cueLabel: 'Tension / electronic riser',
    pattern: /\b(riser|rising tension|build[- ]up|escalat)\b/i,
  },
  {
    referenceId: 'sfx-metal-clang',
    cueLabel: 'Metal locker / metallic clang',
    pattern: /\b(locker slam|metal clang|metallic|clank|latch|steel door|locker door)\b/i,
  },
  {
    referenceId: 'sfx-glass-shatter',
    cueLabel: 'Ceramic / glass shatter or clatter',
    pattern: /\b(shatter|crash of plates|ceramic clatter|clattering dish|clattering ceramic|broken glass)\b/i,
  },
  {
    referenceId: 'sfx-electric-spark',
    cueLabel: 'Flickering fluorescent / electric buzz',
    pattern: /\b(flicker|fluorescent|electric|buzz|spark|hum|crackling fizz)\b/i,
  },
  {
    referenceId: 'sfx-portal-warp',
    cueLabel: 'Supernatural portal / transformation',
    pattern: /\b(portal|warp|transform|teleport|white[- ]out|vanish)\b/i,
  },

  // Foley & Physical Sounds
  {
    referenceId: 'foley-glass-clink',
    cueLabel: 'Dish / mug / utensil clinks',
    pattern: /\b(clink|utensil|ceramic|plate|mug|cup|glass|clatter)\b/i,
  },
  {
    referenceId: 'foley-water-pouring',
    cueLabel: 'Liquid pouring / dripping pipes',
    pattern: /\b(pour|pouring|liquid|drip|dripping|water|coffee|tea|kettle)\b/i,
  },
  {
    referenceId: 'foley-chair-scrape',
    cueLabel: 'Stool / chair scrape',
    pattern: /\b(scraping chair|chair scrape|stool slides|slides a.*stool|dragged chair)\b/i,
  },
  {
    referenceId: 'foley-door-opening',
    cueLabel: 'Doorway / locker opening',
    pattern: /\b(swinging.*door|opens.*locker|door open|creak|hinge)\b/i,
  },
  {
    referenceId: 'foley-door-closing',
    cueLabel: 'Door / locker closing or slam',
    pattern: /\b(door thump|closes.*locker|locker slam|shuts|slamming)\b/i,
  },
  {
    referenceId: 'foley-footsteps-stone',
    cueLabel: 'Footsteps / walking across floor',
    pattern: /\b(footstep|walks away|walking|steps out|corridor walk|hallway)\b/i,
  },
  {
    referenceId: 'foley-running-steps',
    cueLabel: 'Running / sprint footsteps',
    pattern: /\b(runs|running|sprint|bolting|scurry|rushes)\b/i,
  },
  {
    referenceId: 'foley-paper-rustle',
    cueLabel: 'Cash bills / paper rustle',
    pattern: /\b(cash|bills|paper|receipt|envelope|money|stack of)\b/i,
  },
  {
    referenceId: 'foley-object-pickup',
    cueLabel: 'Prop pickup / key / handbag handling',
    pattern: /\b(picks up|grabs|holding|key|handbag|bag|wallet|coin|prop)\b/i,
  },
  {
    referenceId: 'foley-knocking',
    cueLabel: 'Knocking / tapping on glass or metal',
    pattern: /\b(knock|knocking|tap|tapping|rapping)\b/i,
  },
  {
    referenceId: 'foley-sword-clash',
    cueLabel: 'Sword fight / blade clash',
    pattern: /\b(sword|blade|katana|clash)\b/i,
  },

  // Environmental Ambience
  {
    referenceId: 'amb-crowd-murmur',
    cueLabel: 'Diner / club crowd chatter',
    pattern: /\b(chatter|bustling|patrons|crowd|party|club|murmur)\b/i,
  },
  {
    referenceId: 'amb-interior-home',
    cueLabel: 'Quiet interior / basement room tone',
    pattern: /\b(ambient hum|room tone|basement|booth|quiet|interior|corridor|hallway)\b/i,
  },
  {
    referenceId: 'amb-city-traffic',
    cueLabel: 'Street traffic / sirens / tires / motorbike',
    pattern: /\b(siren|screeching tires|traffic|street|alley|car|motorbike|engine|horn)\b/i,
  },
  {
    referenceId: 'amb-rain',
    cueLabel: 'Rain / wet asphalt weather',
    pattern: /\b(rain|drizzle|wet asphalt|storm|puddle)\b/i,
  },
  {
    referenceId: 'amb-temple',
    cueLabel: 'Temple / sanctuary ambience',
    pattern: /\b(temple|sanctuary|shrine|monastery|prayer hall)\b/i,
  },
  {
    referenceId: 'amb-forest',
    cueLabel: 'Forest / nature atmosphere',
    pattern: /\b(forest|woods|trees|jungle|birds|stream)\b/i,
  },

  // Dialogue & Voice
  {
    referenceId: 'voice-natural-dialogue',
    cueLabel: 'Spoken character dialogue',
    pattern: /"[^"]{3,}"|\b(dialogue|speaks|replies|asks|says|conversation|talking)\b/i,
  },
  {
    referenceId: 'voice-whisper',
    cueLabel: 'Whispered line / hush',
    pattern: /\b(whisper|whispers|whispered|hushed|mutters)\b/i,
  },
  {
    referenceId: 'voice-shouting',
    cueLabel: 'Shouting / yelling / scream',
    pattern: /\b(shout|shouts|yell|yells|scream|screams|bellows)\b/i,
  },
  {
    referenceId: 'voice-crowd-dialogue',
    cueLabel: 'Crowd voices / cheering',
    pattern: /\b(crowd|cheers|gasps|patrons|overlapping voices)\b/i,
  },

  // Horror, Tension & Supernatural
  {
    referenceId: 'horror-clock-ticking',
    cueLabel: 'Clock ticking / 9-hour countdown',
    pattern: /\b(clock|ticks|ticking|09:00|08:59|nine hours|countdown|watch dial)\b/i,
  },
  {
    referenceId: 'horror-heartbeat-pulse',
    cueLabel: 'Heartbeat / panic pulse',
    pattern: /\b(heartbeat|pulse|panic|devastation|trembling|dread)\b/i,
  },
  {
    referenceId: 'horror-paranormal-hum',
    cueLabel: 'Eerie fluorescent / supernatural hum',
    pattern: /\b(hum|eerie|paranormal|haunted|ghost|supernatural|glowing locker)\b/i,
  },

  // Spiritual & Divine
  {
    referenceId: 'spirit-divine-chime',
    cueLabel: 'Wind chimes / crystalline chime',
    pattern: /\b(wind chimes|chime|chimes|bell|celestial)\b/i,
  },
  {
    referenceId: 'spirit-temple-bell',
    cueLabel: 'Temple bell resonance',
    pattern: /\b(temple bell|bronze bell|sanctum bell)\b/i,
  },

  // Audio Transitions (driven by cut_type + audio transition mentions)
  {
    referenceId: 'trans-hard-cut',
    cueLabel: 'Hard audio/picture cut',
    pattern: /\b(hard cut)\b/i,
    matchCutType: /^hard cut$/i,
  },
  {
    referenceId: 'trans-crossfade',
    cueLabel: 'Dissolve / smooth crossfade',
    pattern: /\b(crossfade|dissolve|smooth blend)\b/i,
    matchCutType: /dissolve|fade/i,
  },
  {
    referenceId: 'trans-whoosh-transition',
    cueLabel: 'Whip-pan / whoosh transition',
    pattern: /\b(whip[- ]pan|whoosh transition|snap transition)\b/i,
    matchCutType: /whip/i,
  },
  {
    referenceId: 'trans-sound-bridge',
    cueLabel: 'Match-cut audio bridge',
    pattern: /\b(sound bridge|match cut|audio bridge)\b/i,
    matchCutType: /match cut/i,
  },
  {
    referenceId: 'trans-j-cut',
    cueLabel: 'J-Cut (audio leads picture)',
    pattern: /\b(j[- ]cut|audio leads)\b/i,
    matchCutType: /j[- ]cut/i,
  },
  {
    referenceId: 'trans-l-cut',
    cueLabel: 'L-Cut (audio trails picture)',
    pattern: /\b(l[- ]cut|audio trails)\b/i,
    matchCutType: /l[- ]cut/i,
  },
  {
    referenceId: 'trans-silence-drop',
    cueLabel: 'Stunned silence / audio drop',
    pattern: /\b(stunned silence|dead silence|silence drop|falls silent)\b/i,
  },
];

/**
 * Automatically audit a ShotPackage to detect which Audio Design Library
 * references appear in the active video's shots (plus any manually attached cues).
 */
export function detectVideoAudio(
  pkg: ShotPackage,
  references: AudioReference[],
): DetectedAudioReference[] {
  const refById = new Map(references.map((r) => [r.id, r]));
  const totalShots = Math.max(1, pkg.shots.length);

  const buckets = new Map<
    string,
    {
      shotSet: Set<number>;
      cues: Set<string>;
      detected: boolean;
      attached: boolean;
    }
  >();

  const ensureBucket = (id: string) => {
    let bucket = buckets.get(id);
    if (!bucket) {
      bucket = { shotSet: new Set(), cues: new Set(), detected: false, attached: false };
      buckets.set(id, bucket);
    }
    return bucket;
  };

  for (const shot of pkg.shots) {
    const text = [
      shot.observation,
      shot.ai_video_prompt,
      shot.subject_action_and_physics,
      shot.camera_motion,
    ]
      .filter(Boolean)
      .join(' ');

    for (const rule of VIDEO_AUDIO_RULES) {
      if (!refById.has(rule.referenceId)) continue;
      const cutHit = rule.matchCutType ? rule.matchCutType.test(shot.cut_type || '') : false;
      const textHit = rule.pattern.test(text);
      if (cutHit || textHit) {
        const b = ensureBucket(rule.referenceId);
        b.shotSet.add(shot.shot_number);
        b.cues.add(rule.cueLabel);
        b.detected = true;
      }
    }

    // Also count any manually attached Audio Design Library references on this shot
    for (const att of shot.attached_audio ?? []) {
      if (att.kind === 'reference' && refById.has(att.sourceId)) {
        const b = ensureBucket(att.sourceId);
        b.shotSet.add(shot.shot_number);
        b.cues.add('Attached to shot cue sheet');
        b.attached = true;
      }
    }
  }

  // Also check Style Guide audio baseline for film-wide sound beds not already matched on individual shots
  const baseline = pkg.style_guide?.audio_score_sfx_baseline ?? '';
  if (baseline.trim().length > 0 && pkg.shots.length > 0) {
    const firstShotNum = pkg.shots[0].shot_number;
    for (const rule of VIDEO_AUDIO_RULES) {
      if (rule.matchCutType) continue; // skip cut-type rules for style baseline
      if (!refById.has(rule.referenceId)) continue;
      if (rule.pattern.test(baseline) && !buckets.has(rule.referenceId)) {
        const b = ensureBucket(rule.referenceId);
        b.shotSet.add(firstShotNum);
        b.cues.add(`Style Guide baseline · ${rule.cueLabel}`);
        b.detected = true;
      }
    }
  }

  const results: DetectedAudioReference[] = [];
  for (const [refId, bucket] of buckets.entries()) {
    const reference = refById.get(refId);
    if (!reference) continue;
    const shotNumbers = Array.from(bucket.shotSet).sort((a, b) => a - b);
    const percentage = Math.min(100, Math.round((shotNumbers.length / totalShots) * 100));
    const detectionSource: DetectedAudioReference['detectionSource'] =
      bucket.detected && bucket.attached
        ? 'both'
        : bucket.attached
          ? 'attached'
          : 'detected';

    results.push({
      reference,
      shotNumbers,
      percentage,
      matchedCues: Array.from(bucket.cues),
      detectionSource,
    });
  }

  // Sort by shot count descending, then alphabetically
  results.sort((a, b) => {
    if (b.shotNumbers.length !== a.shotNumbers.length) {
      return b.shotNumbers.length - a.shotNumbers.length;
    }
    return a.reference.name.localeCompare(b.reference.name);
  });

  return results;
}
