import type {
  AIModelConfig,
  CharacterProfile,
  EnvironmentProfile,
  FilmProject,
  GeneratedModelPrompt,
  OriginalShot,
} from '../types/studioEcosystem';
import type { ShotItem, ShotPackage } from '../types/shotPackage';

/**
 * Configurable AI Filmmaking Model Registry (Section 15).
 * Capabilities vary by provider and are kept transparently configurable.
 * None of these third-party generation endpoints are falsely claimed as externally runtime-tested.
 */
export const DEFAULT_AI_MODEL_REGISTRY: AIModelConfig[] = [
  {
    id: 'google_veo',
    provider: 'Google DeepMind',
    modelName: 'Google Veo (Veo 2 / Veo 3 Family)',
    capabilities: [
      'Cinematic text-to-video',
      'Image-to-video keyframe anchoring',
      'Camera choreography adherence',
      'Native synchronized dialogue & SFX audio (model-tier dependent)',
    ],
    supportedInputTypes: ['text', 'image', 'keyframes'],
    generationModes: ['Text-to-Video', 'First-Frame Image-to-Video', 'First + Last Frame Interpolation'],
    promptTemplate:
      '{{mainPrompt}}\nCamera & Lens: {{camera}}\nLighting & Color: {{lighting}}\nCharacters: {{characters}}\nEnvironment: {{environment}}\nAudio & Dialogue: {{audio}}\nReference Anchors: {{references}}\nAvoid: {{negative}}',
    negativePromptSupport: true,
    aspectRatios: ['16:9', '9:16'],
    durationLimits: '5–8 seconds per clip (varies by tier)',
    referenceImageSupport: true,
    referenceVideoSupport: false,
    audioCapabilities: 'Supports descriptive ambient, SFX, and spoken dialogue prompts on audio-enabled Veo tiers.',
    limitations: [
      'Complex multi-character handoffs beyond 8 seconds increase continuity drift.',
      'Requires explicit wardrobe and lighting locks across consecutive clips.',
    ],
    documentationUrl: 'https://deepmind.google/technologies/veo/',
    runtimeVerified: false,
    verificationNote: 'Prompt formatter configured from public model guidance; external third-party video API generation is not connected in this workspace.',
  },
  {
    id: 'google_flow',
    provider: 'Google Labs',
    modelName: 'Google Flow (Filmmaking Workspace / Omni)',
    capabilities: [
      'Scene-builder timeline chaining',
      'Character & asset ingredient consistency',
      'Camera control directives',
      'Audio & beat pacing alignment',
    ],
    supportedInputTypes: ['text', 'image', 'keyframes', 'audio'],
    generationModes: ['Ingredients-to-Video', 'Frames-to-Video', 'Extend Shot'],
    promptTemplate:
      '[Google Flow · {{modeTag}}]\nScene Beat: {{mainPrompt}}\nIngredients / Characters: {{characters}}\nSet / Environment: {{environment}}\nCamera & Motion: {{camera}}\nLighting & Look: {{lighting}}\nSoundscape: {{audio}}\nKeyframe & Reference Guidance: {{references}}\nExclude: {{negative}}',
    negativePromptSupport: true,
    aspectRatios: ['16:9', '9:16'],
    durationLimits: '5–8 seconds per beat with shot extension',
    referenceImageSupport: true,
    referenceVideoSupport: true,
    audioCapabilities: 'Supports environmental ambience, Foley, and voice cues integrated into scene extensions.',
    limitations: [
      'Ingredient locking works best with clean, well-lit neutral character reference sheets.',
      'Rapid whip-pans or morph VFX require start + end keyframe anchors.',
    ],
    documentationUrl: 'https://labs.google/flow',
    runtimeVerified: false,
    verificationNote: 'Prompt syntax structured for Google Flow workflows; external Flow execution is not invoked from this app.',
  },
  {
    id: 'seedance',
    provider: 'ByteDance / Seed',
    modelName: 'Seedance (2.0 / 2.5 Family)',
    capabilities: [
      'Multi-shot narrative pacing',
      'Expressive physics & fluid subject movement',
      'Explicit camera rig keywords',
    ],
    supportedInputTypes: ['text', 'image', 'keyframes'],
    generationModes: ['Text-to-Video', 'Image-to-Video', 'First/End Frame Anchor'],
    promptTemplate:
      '[Seedance | {{modeTag}}]\n{{mainPrompt}}\nCamera: {{camera}}\nLighting: {{lighting}}\nSubjects: {{characters}}\nSetting: {{environment}}\nReference Frame: {{references}}\nAvoid: {{negative}}',
    negativePromptSupport: true,
    aspectRatios: ['16:9', '9:16', '1:1', '4:3'],
    durationLimits: '5–10 seconds per clip',
    referenceImageSupport: true,
    referenceVideoSupport: false,
    audioCapabilities: 'Visual-first generation; pair with dedicated audio/SFX pass in post or Audio Design Library.',
    limitations: [
      'Audio generation support depends on deployment tier—keep sound design notes separate for post-production.',
    ],
    documentationUrl: 'https://seed.bytedance.com/',
    runtimeVerified: false,
    verificationNote: 'Structured prompt formatter only; external Seedance API has not been called or tested from this server.',
  },
  {
    id: 'kling',
    provider: 'Kuaishou',
    modelName: 'Kling AI Video',
    capabilities: [
      'Physical motion fidelity',
      'First and end keyframe interpolation',
      'Explicit parameter flags (--neg, --ar, --duration)',
    ],
    supportedInputTypes: ['text', 'image', 'keyframes'],
    generationModes: ['Text-to-Video', 'Image-to-Video', 'Motion Brush / Keyframes'],
    promptTemplate:
      '{{mainPrompt}} Camera: {{camera}}. Lighting: {{lighting}}. Characters: {{characters}}. Setting: {{environment}}.\n--neg {{negative}}\n# Ref: {{references}} | Audio Post Note: {{audio}}',
    negativePromptSupport: true,
    aspectRatios: ['16:9', '9:16', '1:1'],
    durationLimits: '5s or 10s clips',
    referenceImageSupport: true,
    referenceVideoSupport: false,
    audioCapabilities: 'Optional SFX generation on select tiers; verify audio separately during assembly.',
    limitations: [
      'Very long prompts can dilute primary motion cues—lead with subject and physical movement.',
    ],
    documentationUrl: 'https://klingai.com/',
    runtimeVerified: false,
    verificationNote: 'Formatted per documented Kling prompt style; external Kling API is not integrated.',
  },
  {
    id: 'runway',
    provider: 'Runway',
    modelName: 'Runway Gen-4 / Gen-3 Alpha',
    capabilities: [
      'Camera-motion-first prompt response',
      'Consistent character & location reference images',
      'Video-to-video style transfer',
    ],
    supportedInputTypes: ['text', 'image', 'video'],
    generationModes: ['Image-to-Video', 'Text-to-Video', 'Video-to-Video'],
    promptTemplate:
      '{{camera}}. {{mainPrompt}} {{characters}} inside {{environment}}. {{lighting}}.\nReference Guide: {{references}}\nAudio Note (separate pass): {{audio}}',
    negativePromptSupport: false,
    aspectRatios: ['16:9', '9:16', '2.39:1', '1:1'],
    durationLimits: '5s or 10s clips',
    referenceImageSupport: true,
    referenceVideoSupport: true,
    audioCapabilities: 'Video-first pipeline; use separate dialogue/Foley tracks during film assembly.',
    limitations: [
      'Avoid negative phrasing ("no blur", "do not show") directly inside Runway prompts—describe positive visual states instead.',
    ],
    documentationUrl: 'https://runwayml.com/',
    runtimeVerified: false,
    verificationNote: 'Follows positive-only phrasing guidance for Runway; external Runway API is not connected.',
  },
];

export interface PromptAssemblyContext {
  mode: 'recreation' | 'original';
  storyContext?: string;
  sceneContext?: string;
  shotDescription: string;
  action: string;
  cinematography: string;
  cameraMovement: string;
  lighting: string;
  colorGrading: string;
  audio: string;
  continuity: string;
  characters: CharacterProfile[];
  environment?: EnvironmentProfile;
  referenceNotes: string;
  negativePrompt: string;
}

export function buildContextFromOriginalShot(
  project: FilmProject,
  shot: OriginalShot,
): PromptAssemblyContext {
  const scene = project.story.scenes.find((s) => s.id === shot.sceneId);
  const chars = project.characters.filter(
    (c) => shot.characterIds.includes(c.id) || (shot.characterIds.length === 0 && c.lockedForPrompts),
  );
  const env = project.environments.find((e) => e.id === shot.environmentId) ?? project.environments[0];
  const lighting =
    shot.styleOverrides?.lightingLanguage ||
    shot.lighting ||
    project.styleGuide.lightingLanguage;
  const color =
    shot.styleOverrides?.colorPalette ||
    shot.colorMood ||
    project.styleGuide.colorPalette;

  return {
    mode: 'original',
    storyContext: `${project.title} (${project.story.genre}): ${project.story.logline}`.trim(),
    sceneContext: scene ? `${scene.slugline} — ${scene.summary}` : shot.title,
    shotDescription: shot.description || shot.title,
    action: shot.videoPrompt || shot.description,
    cinematography: `${shot.shotSize}, ${shot.cameraAngle}, ${shot.lensChoice}`,
    cameraMovement: shot.cameraMovement,
    lighting,
    colorGrading: color,
    audio: [shot.dialogue ? `Dialogue: ${shot.dialogue}` : '', shot.audioRequirements]
      .filter(Boolean)
      .join(' | ') || project.styleGuide.audioIdentity,
    continuity: [shot.continuityNotes, project.styleGuide.continuityRules].filter(Boolean).join(' '),
    characters: chars,
    environment: env,
    referenceNotes: shot.keyframeNote || 'Use locked character & environment reference sheets.',
    negativePrompt:
      shot.negativePrompt || 'Identity drift, extra fingers, flickering geometry, unintended text.',
  };
}

export function buildContextFromReferenceShot(
  pkg: ShotPackage,
  shot: ShotItem,
): PromptAssemblyContext {
  return {
    mode: 'recreation',
    storyContext: `Reference Study: ${pkg.title} (${pkg.aspect_ratio}, ${pkg.total_runtime_label})`,
    sceneContext: shot.attributes?.scene_title || `Shot ${shot.shot_number} (${shot.start_time}–${shot.end_time})`,
    shotDescription: shot.observation,
    action: shot.subject_action_and_physics,
    cinematography: shot.framing_and_lens,
    cameraMovement: shot.camera_motion,
    lighting: pkg.style_guide.lighting_rig_and_key_direction,
    colorGrading: pkg.style_guide.color_palette_and_contrast,
    audio: pkg.style_guide.audio_score_sfx_baseline,
    continuity: shot.keyframe_note,
    characters: pkg.style_guide.character_locks.map((c) => ({
      id: c.id,
      name: c.name,
      role: 'Reference Lock',
      description: c.description,
      appearance: c.description,
      ageRange: '',
      hair: '',
      clothing: '',
      accessories: '',
      bodyProportions: '',
      distinctiveFeatures: '',
      personality: '',
      voiceProfile: c.voice_profile ?? '',
      referenceImageUrls: c.image_url ? [c.image_url] : [],
      designApproved: true,
      lockedForPrompts: true,
      updatedAt: pkg.created_at,
    })),
    environment: pkg.style_guide.environment_set_locks[0]
      ? {
          id: pkg.style_guide.environment_set_locks[0].id,
          name: pkg.style_guide.environment_set_locks[0].name,
          location: pkg.style_guide.environment_set_locks[0].name,
          architecture: pkg.style_guide.environment_set_locks[0].description,
          layout: '',
          materials: '',
          colorPalette: pkg.style_guide.color_palette_and_contrast,
          lighting: pkg.style_guide.lighting_rig_and_key_direction,
          timeOfDay: shot.attributes?.time_of_day ?? '',
          props: shot.attributes?.props ?? [],
          referenceImageUrls: [],
          designApproved: true,
          updatedAt: pkg.created_at,
        }
      : undefined,
    referenceNotes: shot.keyframe_note || 'Anchor first frame cleanly from studied reference timing.',
    negativePrompt: shot.negative_avoid || 'Flickering textures, warped hands, broken continuity.',
  };
}

export function generatePromptForModel(
  model: AIModelConfig,
  ctx: PromptAssemblyContext,
): GeneratedModelPrompt {
  const characterInstructions =
    ctx.characters.length > 0
      ? ctx.characters
          .map((c) =>
            [
              `${c.name} [LOCKED]`,
              c.appearance,
              c.hair ? `Hair: ${c.hair}` : '',
              c.clothing ? `Wardrobe: ${c.clothing}` : '',
              c.accessories ? `Accessories: ${c.accessories}` : '',
              c.distinctiveFeatures ? `Details: ${c.distinctiveFeatures}` : '',
            ]
              .filter(Boolean)
              .join('; '),
          )
          .join(' | ')
      : 'No locked character profile selected.';

  const environmentInstructions = ctx.environment
    ? [
        ctx.environment.name,
        ctx.environment.location,
        ctx.environment.architecture,
        ctx.environment.materials ? `Materials: ${ctx.environment.materials}` : '',
        ctx.environment.timeOfDay ? `Time: ${ctx.environment.timeOfDay}` : '',
      ]
        .filter(Boolean)
        .join(', ')
    : ctx.sceneContext || 'Cinematic environment matching scene tone.';

  const cameraInstructions = `${ctx.cinematography}. Camera Movement: ${ctx.cameraMovement}.`;
  const lightingInstructions = `Lighting: ${ctx.lighting}. Color Grading: ${ctx.colorGrading}.`;
  const audioInstructions = model.audioCapabilities.toLowerCase().includes('separate')
    ? `Post-production audio guidance (not generated natively): ${ctx.audio}`
    : ctx.audio;
  const referenceInstructions = `${ctx.referenceNotes}${ctx.continuity ? ` Continuity: ${ctx.continuity}` : ''}`;

  const modeTag = ctx.mode === 'original' ? 'ORIGINAL FILM PRODUCTION' : 'REFERENCE RECREATION STUDY';
  const mainPrompt = `${ctx.shotDescription}. Action: ${ctx.action}.`;
  const negativePrompt = model.negativePromptSupport
    ? ctx.negativePrompt
    : '(Provider prefers positive visual phrasing rather than negative prompt lists.)';

  const formattedPrompt = model.promptTemplate
    .replace(/\{\{modeTag\}\}/g, modeTag)
    .replace(/\{\{mainPrompt\}\}/g, mainPrompt)
    .replace(/\{\{camera\}\}/g, cameraInstructions)
    .replace(/\{\{lighting\}\}/g, lightingInstructions)
    .replace(/\{\{characters\}\}/g, characterInstructions)
    .replace(/\{\{environment\}\}/g, environmentInstructions)
    .replace(/\{\{audio\}\}/g, audioInstructions)
    .replace(/\{\{references\}\}/g, referenceInstructions)
    .replace(/\{\{negative\}\}/g, negativePrompt);

  return {
    providerId: model.id,
    providerName: model.provider,
    modelName: model.modelName,
    mode: ctx.mode,
    mainPrompt,
    negativePrompt,
    cameraInstructions,
    lightingInstructions,
    characterInstructions,
    environmentInstructions,
    audioInstructions,
    referenceInstructions,
    formattedPrompt,
  };
}
