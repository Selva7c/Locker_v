export type AudioCategoryId =
  | 'music_score'
  | 'cinematic_sfx'
  | 'foley'
  | 'ambience'
  | 'dialogue_voice'
  | 'horror_supernatural'
  | 'spiritual_divine'
  | 'audio_transitions'
  | 'audio_processing'
  | 'audio_dynamics'
  | 'spatial_audio';

export type AudioPlateKey =
  | 'score_quad'
  | 'sfx_foley_quad'
  | 'ambience_quad'
  | 'spiritual_horror_quad'
  | 'voice_quad'
  | 'mixing_spatial_quad'
  | 'legacy_music_grid';

export type AudioQuadrant = 'tl' | 'tr' | 'bl' | 'br' | 'full';

export interface AudioVisualRef {
  plate: AudioPlateKey;
  quadrant: AudioQuadrant;
  alt: string;
}

export type AudioMood =
  | 'Epic'
  | 'Emotional'
  | 'Tense'
  | 'Horror'
  | 'Spiritual'
  | 'Calm'
  | 'Energetic'
  | 'Mysterious'
  | 'Warm'
  | 'Dramatic'
  | 'Neutral';

export type AudioIntensity = 'Low' | 'Medium' | 'High' | 'Dynamic';

export type AudioToolTarget =
  | 'ElevenLabs'
  | 'Stable Audio'
  | 'Suno'
  | 'Udio'
  | 'Flow Omni';

export type AudioPromptCategory =
  | 'Background Music Generation'
  | 'Cinematic Sound Effects'
  | 'Foley Generation'
  | 'Environmental Ambience'
  | 'Voice Design'
  | 'Horror & Supernatural'
  | 'Spiritual & Devotional'
  | 'Audio Transitions'
  | 'Spatial Audio';

export type AudioLibraryTab =
  | 'overview'
  | 'in_this_video'
  | 'explorer'
  | 'terminology'
  | 'prompts'
  | 'scene_mapping'
  | 'layering'
  | 'my_assets';

export interface DetectedAudioReference {
  reference: AudioReference;
  shotNumbers: number[];
  percentage: number;
  matchedCues: string[];
  detectionSource: 'detected' | 'attached' | 'both';
}

export interface AudioCategory {
  id: AudioCategoryId;
  name: string;
  shortName: string;
  description: string;
  cinematicRole: string;
  visual: AudioVisualRef;
  accentClass: string;
  expectedCount: number;
}

export interface AudioReference {
  id: string;
  name: string;
  categoryId: AudioCategoryId;
  subcategory: string;
  terminology: string;
  simpleExplanation: string;
  cinematographyUseCase: string;
  exampleScene: string;
  differenceFromSimilar?: string;
  mood: AudioMood;
  intensity: AudioIntensity;
  texture: string;
  typicalDuration: string;
  tags: string[];
  visual: AudioVisualRef;
  /** True ONLY when a genuine bundled WAV or uploaded user sample exists */
  sampleAvailable: boolean;
  sampleUrl?: string;
  sampleTitle?: string;
  sampleDurationSec?: number;
  samplePeaks?: number[];
  sampleSource?: string;
  sampleLicense?: string;
  relatedIds: string[];
  aiPrompt: string;
  recommendedTools: AudioToolTarget[];
}

export interface AudioPrompt {
  id: string;
  title: string;
  category: AudioPromptCategory;
  purpose: string;
  sceneContext: string;
  prompt: string;
  mood: AudioMood;
  intensity: AudioIntensity;
  duration: string;
  tempo?: string;
  instruments?: string;
  texture: string;
  recommendedLayering: string;
  negativeAvoid: string;
  compatibleTools: AudioToolTarget[];
  toolGuidance: string;
}

export interface SceneAudioLayerPlan {
  layer: 'Score' | 'Ambience' | 'Foley' | 'SFX' | 'Dialogue / Voice' | 'Transitions / Spatial';
  recommendedNames: string[];
  referenceIds: string[];
  whyItWorks: string;
}

export interface SceneAudioMapping {
  id: string;
  genre:
    | 'Emotional'
    | 'Suspense'
    | 'Horror'
    | 'Action'
    | 'Devotional'
    | 'Historical'
    | 'Romantic'
    | 'Nature'
    | 'Documentary';
  tagline: string;
  summary: string;
  visual: AudioVisualRef;
  mixingPhilosophy: string;
  layers: SceneAudioLayerPlan[];
}

export interface AudioLayerTrack {
  id: string;
  layerNumber: number;
  role: 'Dialogue' | 'Foley' | 'Ambience' | 'Sound Effects' | 'Background Score' | 'Spatial Effects';
  title: string;
  description: string;
  defaultVolume: number; // 0..1
  sampleUrl: string;
  sampleDurationSec: number;
  peaks: number[];
  colorClass: string;
  mixTargetDb: string;
}

export interface AudioMixingLesson {
  id: string;
  title: string;
  subtitle: string;
  explanation: string;
  practicalTip: string;
}

export interface PersonalAudioAsset {
  id: string;
  name: string;
  categoryId: AudioCategoryId | 'custom';
  mimeType: string;
  sizeBytes: number;
  durationSec: number;
  tags: string[];
  notes: string;
  favorite: boolean;
  createdAt: string;
}

export interface UploadedSampleOverride {
  referenceId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  durationSec: number;
  uploadedAt: string;
}

export interface ShotAudioAttachment {
  id: string;
  kind: 'reference' | 'prompt' | 'personal_asset';
  sourceId: string;
  title: string;
  categoryLabel: string;
  promptText?: string;
  sampleUrl?: string;
  notes?: string;
  attachedAt: string;
}

export interface AudioExplorerFilter {
  query: string;
  categoryId: AudioCategoryId | 'all';
  mood: AudioMood | 'all';
  intensity: AudioIntensity | 'all';
  availability: 'all' | 'playable' | 'missing';
  favouritesOnly: boolean;
  sortBy: 'az' | 'za' | 'category';
}

export interface AssetCoverageReport {
  totalReferences: number;
  withImages: number;
  withPlayableAudio: number;
  withGenerationPrompts: number;
  missingImages: number;
  missingAudioSamples: number;
  missingPrompts: number;
}
