export interface CharacterLock {
  id: string;
  name: string;
  description: string;
}

export interface EnvironmentLock {
  id: string;
  name: string;
  description: string;
}

export interface StyleAndContinuityBible {
  visual_medium_and_render_look: string;
  color_palette_and_contrast: string;
  lighting_rig_and_key_direction: string;
  environment_set_locks: EnvironmentLock[];
  character_locks: CharacterLock[];
  audio_score_sfx_baseline: string;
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

export interface ShotPackage {
  id: string;
  title: string;
  source_url: string;
  aspect_ratio: string;
  total_duration_s: number;
  total_runtime_label: string;
  target_generator_syntax: string;
  mode: string;
  created_at: string;
  style_and_continuity_bible: StyleAndContinuityBible;
  shots: ShotItem[];
  master_stitch_notes: MasterStitchNotes;
}

export type ExportFormat = 'structured' | 'flat_prompts';

export type QuickFilter = 'all' | 'high_risk' | 'uncertain';

export interface ShotFilterState {
  query: string;
  quickFilter: QuickFilter;
  cutType: string;
}

export type StudioView =
  | 'shots'
  | 'bible'
  | 'stitch'
  | 'json'
  | 'analyze';
