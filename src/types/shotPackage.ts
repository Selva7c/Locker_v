import type { ShotAudioAttachment } from './audioLibrary';

export type MediaQuadrant = 'tl' | 'tr' | 'bl' | 'br' | 'full';

export interface CharacterLock {
  id: string;
  name: string;
  description: string;
  image_url?: string;
  image_quadrant?: MediaQuadrant;
  voice_profile?: string;
}

export interface EnvironmentLock {
  id: string;
  name: string;
  description: string;
  image_url?: string;
  image_quadrant?: MediaQuadrant;
}

export interface DialogueVoiceGuide {
  character_name: string;
  voice_type: string;
  delivery: string;
  pitch: string;
  pace: string;
  elevenlabs_prompt: string;
  sample_line: string;
}

export interface AudioStyleTechnicals {
  music_genre?: string;
  music_mood?: string;
  tempo_bpm?: number;
  instruments?: string[];
  ambience_bed?: string;
  foley_signature?: string[];
  mix_levels?: {
    dialogue_db: string;
    sfx_db: string;
    music_db: string;
    ambience_db: string;
  };
  voice_profiles?: DialogueVoiceGuide[];
}

export interface StyleGuide {
  visual_medium_and_render_look: string;
  color_palette_and_contrast: string;
  lighting_rig_and_key_direction: string;
  environment_set_locks: EnvironmentLock[];
  character_locks: CharacterLock[];
  audio_score_sfx_baseline: string;
  audio_technicals?: AudioStyleTechnicals;
}

export type ShotStatus = 'draft' | 'needs_regen' | 'approved';

export type EvidenceClassification = 'observed' | 'inferred' | 'generated' | 'unknown';

export interface ShotDialogueLine {
  speaker: string;
  text: string;
  language?: string;
  delivery?: string;
  emotion?: string;
  voice_type?: string;
  lip_sync_required?: boolean;
}

/**
 * Sparse per-shot attributes aligned with video_attributes.json (v21 schema)
 * plus Section 14 evidence_classification & ElevenLabs voice metadata.
 * Only fields relevant/observed for a given shot are populated.
 */
export interface SparseShotAttributes {
  scene_id?: string;
  scene_title?: string;
  location_type?: 'Interior' | 'Exterior' | 'Interior / Exterior';
  time_of_day?: string;
  weather?: string;
  scene_mood?: string;
  evidence_classification?: EvidenceClassification;
  observation_confidence?: number;
  shot_boundary_confidence?: number;
  subjects?: Array<{
    name: string;
    screen_position?: string;
    expression?: string;
    emotion?: string;
    movement?: string;
    wardrobe?: string;
  }>;
  camera?: {
    shot_type?: string;
    camera_angle?: string;
    focal_length_mm?: number;
    depth_of_field?: string;
    movement_type?: string;
    stabilization?: string;
    composition_rule?: string;
  };
  lighting?: {
    lighting_type?: string;
    key_source?: string;
    colour_temperature_k?: number;
    colour_temperature?: string;
    contrast?: string;
    lighting_mood?: string;
  };
  props?: string[];
  dialogue?: ShotDialogueLine[];
  sound_effects?: string[];
  ambient_sound?: string;
  background_music?: {
    description?: string;
    genre?: string;
    mood?: string;
    tempo_bpm?: number;
    volume?: string;
  };
  detected_text?: Array<{
    text: string;
    position?: string;
  }>;
  editing?: {
    in_transition?: string;
    out_transition?: string;
    match_cut?: boolean;
    slow_motion?: boolean;
    j_cut?: boolean;
    l_cut?: boolean;
  };
  continuity?: {
    character_identity_lock?: boolean;
    wardrobe_lock?: boolean;
    prop_continuity_lock?: boolean;
    location_lock?: boolean;
    lighting_match_required?: boolean;
    notes?: string[];
  };
}

export interface ShotItem {
  shot_number: number;
  start_time: string;
  end_time: string;
  duration_s: number;
  cut_type: string;
  observation: string;
  framing_and_lens: string;
  camera_motion: string;
  subject_action_and_physics: string;
  ai_video_prompt: string;
  negative_avoid: string;
  keyframe_note: string;
  high_risk_continuity: boolean;
  uncertain_flags: string[];
  status?: ShotStatus;
  /** Optional sparse structured attributes matching video_attributes.json */
  attributes?: SparseShotAttributes;
  /** Optional grabbed keyframe preview data URL (compressed) */
  keyframe_image_url?: string;
  /** Optional audio references, prompts, or personal assets attached from Audio Design Library */
  attached_audio?: ShotAudioAttachment[];
}

export interface HighRiskShotNote {
  shot_numbers: number[];
  title: string;
  reason: string;
}

export interface MasterStitchNotes {
  transitions_and_pacing_summary: string;
  highest_risk_continuity_shots: HighRiskShotNote[];
}

export interface ProjectAttributes {
  resolution?: string;
  frame_rate?: number;
  video_format?: string;
  audio_available?: boolean;
  audio_sample_rate?: number;
  audio_channels?: string;
}

export interface ShotPackage {
  id: string;
  folder_id?: string;
  thumbnail_url?: string;
  title: string;
  source_url: string;
  aspect_ratio: string;
  total_duration_s: number;
  total_runtime_label: string;
  target_generator_syntax: string;
  mode: string;
  created_at: string;
  project_metadata?: ProjectAttributes;
  style_guide: StyleGuide;
  shots: ShotItem[];
  master_stitch_notes: MasterStitchNotes;
}

export type FolderAccent = 'amber' | 'teal' | 'sky' | 'rose' | 'violet' | 'slate';

export type FolderIconKey =
  | 'folder'
  | 'film'
  | 'sparkles'
  | 'clapperboard'
  | 'camera'
  | 'flame'
  | 'globe'
  | 'music'
  | 'star'
  | 'rocket';

export interface RepoFolder {
  id: string;
  parent_id: string;
  name: string;
  accent: FolderAccent;
  icon: FolderIconKey;
  created_at: string;
  updated_at: string;
}

export interface PackageRevision {
  id: string;
  package_id: string;
  label: string;
  shot_count: number;
  snapshot: ShotPackage;
  created_at: string;
}

export type FavoriteCategory = 'prompt' | 'camera' | 'lighting' | 'style';

export interface FavoriteSnippet {
  id: string;
  category: FavoriteCategory;
  title: string;
  content: string;
  source_video_title: string;
  shot_number: number;
  created_at: string;
}

export type GeneratorTarget =
  | 'flow_omni'
  | 'seedance_25'
  | 'muse_2'
  | 'happywon'
  | 'maggi'
  | 'veo'
  | 'kling'
  | 'runway';

export type ExportFormat = 'structured' | 'flat_prompts' | 'video_attributes';

export type QuickFilter =
  | 'all'
  | 'high_risk'
  | 'uncertain'
  | 'draft'
  | 'needs_regen'
  | 'approved';

export interface ShotFilterState {
  query: string;
  quickFilter: QuickFilter;
  cutType: string;
}

export type StudioView =
  // A. Film Analysis & Reverse Engineering
  | 'analyze'
  | 'shots'
  | 'style_guide'
  | 'stitch'
  // B. Filmmaking Knowledge Libraries
  | 'cinematography'
  | 'audio_library'
  | 'lighting_library'
  | 'color_grading_library'
  | 'camera_movement_library'
  | 'editing_library'
  // C. Original Film Creation & Production
  | 'story_studio'
  | 'storyboard_studio'
  | 'character_continuity_studio'
  | 'production_planning_studio'
  | 'ai_model_prompt_studio'
  | 'film_assembly_studio'
  // D. Assets, Projects & Learning
  | 'asset_library'
  | 'prompt_builder'
  | 'favorites'
  | 'project_management'
  | 'json'
  | 'docs';

export type ChatLanguage = 'en' | 'ta' | 'ta-en';

export interface ChatSuggestedShot {
  packageId: string;
  packageTitle: string;
  shotNumber: number;
  timecode: string;
  reason: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  language?: ChatLanguage;
  suggestedShots?: ChatSuggestedShot[];
}
