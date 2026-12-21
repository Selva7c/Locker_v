import type { EvidenceClassification, ShotItem, ShotPackage } from './shotPackage';

export const STUDIO_SCHEMA_VERSION = 3;

export type FilmmakingDimension =
  | 'cinematography'
  | 'audio'
  | 'lighting'
  | 'color_grading'
  | 'camera_movement'
  | 'editing';

export const FILMMAKING_DIMENSIONS: ReadonlyArray<{
  id: FilmmakingDimension;
  label: string;
  shortLabel: string;
  accent: string;
}> = [
  { id: 'cinematography', label: 'Cinematography', shortLabel: 'Cinema', accent: 'amber' },
  { id: 'audio', label: 'Audio Design', shortLabel: 'Audio', accent: 'teal' },
  { id: 'lighting', label: 'Lighting Design', shortLabel: 'Lighting', accent: 'violet' },
  { id: 'color_grading', label: 'Color Grading', shortLabel: 'Color', accent: 'rose' },
  { id: 'camera_movement', label: 'Camera Movement', shortLabel: 'Motion', accent: 'sky' },
  { id: 'editing', label: 'Editing & Transitions', shortLabel: 'Editing', accent: 'emerald' },
];

// ============================================================================
// DOMAIN 1: GLOBAL LEARNING CATALOGUE (Shared across all projects & videos)
// ============================================================================

export interface LearningReference {
  id: string;
  dimension: FilmmakingDimension;
  category: string;
  name: string;
  code?: string;
  definition: string;
  simpleExplanation: string;
  professionalExplanation: string;
  whenToUse: string;
  whenNotToUse?: string;
  whyFilmmakersUseIt: string;
  example: string;
  commonMistakes: string[];
  aiRecreationPrompt: string;
  relatedReferenceIds: string[];
  // Optional dimension-specific structured pedagogy
  lightingMeta?: {
    sourceDirection: string;
    keyFillBackRatio: string;
    shadowCharacteristics: string;
    colorTemperatureK: string;
    diagramType: string;
  };
  colorMeta?: {
    paletteHexes: string[];
    contrastProfile: string;
    workflowSteps: string[];
    beforeFilterCss: string;
    afterFilterCss: string;
  };
  movementMeta?: {
    howPerformed: string;
    direction: string;
    speed: string;
    intensity: 'Low' | 'Medium' | 'High' | 'Variable';
    visualEffect: string;
    emotionalEffect: string;
    motionDiagramType: string;
  };
  editingMeta?: {
    timelineDiagramType: string;
    pacingEffect: string;
    audioBridgeTip?: string;
  };
  visualPlateKey?: string;
  visualQuadrant?: 'tl' | 'tr' | 'bl' | 'br' | 'full';
}

// ============================================================================
// DOMAIN 2: UNIFIED VIDEO ANALYSIS PACKAGE (Independent per Reference Video)
// ============================================================================

export type FindingApprovalStatus = 'pending' | 'approved' | 'corrected' | 'flagged';

export interface FindingCorrection {
  findingId: string;
  videoId: string;
  correctedTechniqueName?: string;
  userNote?: string;
  approvalStatus: FindingApprovalStatus;
  updatedAt: string;
}

export type VideoCorrectionsMap = Record<string, Record<string, FindingCorrection>>;

export interface TechnicalFinding {
  id: string;
  videoId: string;
  sceneId: string;
  shotId: string;
  shotNumber: number;
  dimension: FilmmakingDimension;
  techniqueName: string;
  description: string;
  explanation: string;
  whyUsed: string;
  emotionalEffect: string;
  timecode: string;
  evidence: string;
  confidenceScore: number; // 0.0 - 1.0
  classification: Exclude<EvidenceClassification, 'generated'>;
  learningRefId: string;
  aiRecreationPrompt: string;
  userCorrection?: string;
  approvalStatus: FindingApprovalStatus;
}

export interface VideoScene {
  sceneId: string;
  sceneNumber: number;
  title: string;
  description: string;
  startTimecode: string;
  endTimecode: string;
  location: string;
  interiorExterior: 'INT' | 'EXT' | 'INT/EXT' | 'UNKNOWN';
  timeOfDay: string;
  environment: string;
  charactersPresent: string[];
  props: string[];
  mood: string;
  lightingSummary: string;
  audioSummary: string;
  shotNumbers: number[];
}

export interface UnifiedShotAnalysis {
  shotId: string;
  shotNumber: number;
  sceneId: string;
  startTimecode: string;
  endTimecode: string;
  durationS: number;
  description: string;
  subject: string;
  action: string;
  composition: string;
  framing: string;
  shotSize: string;
  cameraAngle: string;
  lensEstimate: string;
  depthOfField: string;
  focusCharacteristics: string;
  cameraMovement: string;
  lighting: string;
  colorGrading: string;
  audio: string;
  editingAndTransitions: string;
  continuityRequirements: string;
  keyframeReference: string;
  aiRecreationPrompt: string;
  negativePrompt: string;
  reviewStatus: ShotItem['status'];
  findingsByDimension: Record<FilmmakingDimension, TechnicalFinding[]>;
  learningRefIds: string[];
}

export interface VideoAnalysisPackage {
  schemaVersion: number;
  videoId: string;
  title: string;
  sourceUrl: string;
  durationS: number;
  runtimeLabel: string;
  resolution: string;
  aspectRatio: string;
  frameRate: number | null;
  audioAvailable: boolean;
  overallVisualStyle: string;
  overallCinematographyStyle: string;
  colorPalette: string;
  lightingCharacteristics: string;
  soundDesignCharacteristics: string;
  characters: Array<{ id: string; name: string; description: string; voiceProfile?: string }>;
  environments: Array<{ id: string; name: string; description: string }>;
  props: string[];
  continuitySummary: string;
  aiModelVersion: string;
  analysisDate: string;
  analysisLimitations: string[];
  scenes: VideoScene[];
  shots: UnifiedShotAnalysis[];
  findings: TechnicalFinding[];
  findingsByDimension: Record<FilmmakingDimension, TechnicalFinding[]>;
  sourcePackageRefId: string;
}

// ============================================================================
// DOMAIN 3: ORIGINAL FILM CREATION & PRODUCTION WORKSPACE
// ============================================================================

export type ProductionStatus =
  | 'planned'
  | 'in_progress'
  | 'generated'
  | 'review_required'
  | 'approved'
  | 'rejected'
  | 'finalised';

export type NarrativeStructureType =
  | 'three_act'
  | 'five_act'
  | 'heros_journey'
  | 'save_the_cat'
  | 'nonlinear'
  | 'short_film_arc';

export interface StoryRevision {
  id: string;
  label: string;
  createdAt: string;
  logline: string;
  synopsis: string;
  screenplay: string;
  notes?: string;
}

export interface StorySceneBreakdown {
  id: string;
  sceneNumber: number;
  slugline: string;
  interiorExterior: 'INT' | 'EXT' | 'INT/EXT';
  location: string;
  timeOfDay: string;
  summary: string;
  conflict: string;
  emotionalBeat: string;
  characters: string[];
  props: string[];
  estimatedDurationS: number;
}

export interface StoryDevelopment {
  title: string;
  language: 'en' | 'ta' | 'ta-en';
  genre: string;
  theme: string;
  logline: string;
  premise: string;
  synopsis: string;
  mainConflict: string;
  characterMotivations: string;
  characterArcs: string;
  narrativeStructure: NarrativeStructureType;
  beginning: string;
  middle: string;
  ending: string;
  plotPoints: string[];
  climax: string;
  resolution: string;
  scenes: StorySceneBreakdown[];
  screenplay: string;
  revisions: StoryRevision[];
  updatedAt: string;
}

export interface OriginalShot {
  id: string;
  origin: 'original_film';
  sceneId: string;
  shotNumber: number;
  orderIndex: number;
  title: string;
  description: string;
  shotSize: string;
  cameraAngle: string;
  cameraMovement: string;
  lensChoice: string;
  lighting: string;
  colorMood: string;
  characterIds: string[];
  characterPositions: string;
  environmentId?: string;
  environmentSummary: string;
  propIds: string[];
  propsSummary: string;
  dialogue: string;
  audioRequirements: string;
  transitionIn: string;
  transitionOut: string;
  durationS: number;
  visualReferenceAssetIds: string[];
  keyframeImageUrl?: string;
  keyframeNote: string;
  imagePrompt: string;
  videoPrompt: string;
  negativePrompt: string;
  status: ProductionStatus;
  styleOverrides?: Partial<{
    visualIdentity: string;
    colorPalette: string;
    lightingLanguage: string;
    cameraLanguage: string;
  }>;
  continuityNotes: string;
  linkedLearningRefIds: string[];
  updatedAt: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  description: string;
  appearance: string;
  ageRange: string;
  hair: string;
  clothing: string;
  accessories: string;
  bodyProportions: string;
  distinctiveFeatures: string;
  personality: string;
  voiceProfile: string;
  referenceImageUrls: string[];
  designApproved: boolean;
  lockedForPrompts: boolean;
  updatedAt: string;
}

export interface EnvironmentProfile {
  id: string;
  name: string;
  location: string;
  architecture: string;
  layout: string;
  materials: string;
  colorPalette: string;
  lighting: string;
  timeOfDay: string;
  props: string[];
  referenceImageUrls: string[];
  designApproved: boolean;
  updatedAt: string;
}

export interface PropProfile {
  id: string;
  name: string;
  identity: string;
  appearance: string;
  material: string;
  color: string;
  dimensions: string;
  ownership: string;
  sceneIds: string[];
  continuityRequirements: string;
  updatedAt: string;
}

export type ContinuityCategory =
  | 'appearance'
  | 'wardrobe'
  | 'props'
  | 'environment'
  | 'lighting'
  | 'screen_direction'
  | 'character_position'
  | 'object_position'
  | 'weather'
  | 'time_of_day';

export interface ContinuityReportItem {
  id: string;
  sourceDomain: 'original_film' | 'reference_video';
  category: ContinuityCategory;
  severity: 'info' | 'warning' | 'critical';
  shotIds: string[];
  shotNumbers: number[];
  title: string;
  detail: string;
  recommendation: string;
  approvalStatus: 'open' | 'approved' | 'resolved';
  createdAt: string;
}

export interface ProductionTask {
  id: string;
  title: string;
  department:
    | 'Direction'
    | 'Camera'
    | 'Lighting'
    | 'Audio'
    | 'Art & Props'
    | 'Wardrobe'
    | 'VFX'
    | 'AI Generation'
    | 'Editing';
  status: ProductionStatus;
  linkedShotIds: string[];
  dueDate?: string;
  notes: string;
}

export interface ScheduleDay {
  id: string;
  dayNumber: number;
  label: string;
  date?: string;
  location: string;
  sceneIds: string[];
  callNotes: string;
}

export interface ProductionPlan {
  overview: string;
  targetReleaseFormat: string;
  aspectRatio: string;
  estimatedTotalDurationS: number;
  scheduleDays: ScheduleDay[];
  wardrobeRequirements: string;
  lightingRequirements: string;
  cameraRequirements: string;
  audioRequirements: string;
  vfxRequirements: string;
  requiredAssetsNotes: string;
  notes: string;
  tasks: ProductionTask[];
  updatedAt: string;
}

export interface OriginalStyleGuide {
  visualIdentity: string;
  colorPalette: string;
  lightingLanguage: string;
  cinematographyStyle: string;
  cameraLanguage: string;
  audioIdentity: string;
  continuityRules: string;
  genreAndMood: string;
  aiGenerationInstructions: string;
  updatedAt: string;
}

export interface PromptVersion {
  id: string;
  createdAt: string;
  mode: 'recreation' | 'original';
  providerId: string;
  label: string;
  mainPrompt: string;
  negativePrompt: string;
  formattedPrompt: string;
}

export interface PromptTemplate {
  id: string;
  name: string;
  mode: 'recreation' | 'original';
  providerId: string;
  description: string;
  templateBody: string;
  negativeTemplate: string;
  tags: string[];
  createdAt: string;
}

export interface AIModelConfig {
  id: string;
  provider: string;
  modelName: string;
  capabilities: string[];
  supportedInputTypes: Array<'text' | 'image' | 'video' | 'audio' | 'keyframes'>;
  generationModes: string[];
  promptTemplate: string;
  negativePromptSupport: boolean;
  aspectRatios: string[];
  durationLimits: string;
  referenceImageSupport: boolean;
  referenceVideoSupport: boolean;
  audioCapabilities: string;
  limitations: string[];
  documentationUrl: string;
  runtimeVerified: boolean;
  verificationNote: string;
  isCustom?: boolean;
}

export interface GeneratedModelPrompt {
  providerId: string;
  providerName: string;
  modelName: string;
  mode: 'recreation' | 'original';
  mainPrompt: string;
  negativePrompt: string;
  cameraInstructions: string;
  lightingInstructions: string;
  characterInstructions: string;
  environmentInstructions: string;
  audioInstructions: string;
  referenceInstructions: string;
  formattedPrompt: string;
}

export type StudioAssetType =
  | 'image'
  | 'video_reference'
  | 'audio'
  | 'foley'
  | 'music'
  | 'lut'
  | 'character_reference'
  | 'environment_reference'
  | 'prop_reference'
  | 'storyboard_image'
  | 'keyframe'
  | 'prompt_template'
  | 'production_document';

export interface StudioAsset {
  id: string;
  name: string;
  type: StudioAssetType;
  category: string;
  tags: string[];
  isFavorite: boolean;
  projectId?: string;
  videoId?: string;
  shotId?: string;
  shotNumber?: number;
  mimeType: string;
  fileSizeBytes: number;
  source: string;
  license: string;
  notes: string;
  storageBackend: 'indexeddb' | 'firebase_storage' | 'external_url';
  storagePath?: string;
  externalUrl?: string;
  createdAt: string;
}

export interface FilmProject {
  id: string;
  schemaVersion: number;
  title: string;
  loglineSummary: string;
  status: ProductionStatus;
  linkedReferenceVideoIds: string[];
  story: StoryDevelopment;
  originalShots: OriginalShot[];
  characters: CharacterProfile[];
  environments: EnvironmentProfile[];
  props: PropProfile[];
  continuityReports: ContinuityReportItem[];
  productionPlan: ProductionPlan;
  styleGuide: OriginalStyleGuide;
  promptTemplates: PromptTemplate[];
  promptVersions: PromptVersion[];
  createdAt: string;
  updatedAt: string;
}

export interface StudioWorkspaceBundleV3 {
  type: 'shotscript_studio_ecosystem_v3';
  schemaVersion: number;
  exportedAt: string;
  referencePackages: ShotPackage[];
  filmProjects: FilmProject[];
  videoCorrections: VideoCorrectionsMap;
  assetsMetadata: StudioAsset[];
}
