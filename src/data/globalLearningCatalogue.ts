import type { FilmmakingDimension, LearningReference } from '../types/studioEcosystem';
import { CINEMATOGRAPHY_LEARNING_REFS } from './cinematographyCatalogue';
import { LIGHTING_LEARNING_REFS } from './lightingLibrary';
import { COLOR_GRADING_LEARNING_REFS } from './colorGradingLibrary';
import { CAMERA_MOVEMENT_LEARNING_REFS } from './cameraMovementLibrary';
import { EDITING_LEARNING_REFS } from './editingLibrary';
import { AUDIO_REFERENCES } from './audioReferences';

/**
 * Map core Audio Design Library references into Domain 1 LearningReference items
 * so all 6 filmmaking dimensions participate cleanly in one shared Global Learning Catalogue.
 */
const AUDIO_LEARNING_REFS: LearningReference[] = AUDIO_REFERENCES.map((ref) => ({
  id: ref.id,
  dimension: 'audio',
  category: ref.subcategory,
  code: ref.intensity.slice(0, 3).toUpperCase(),
  name: ref.name,
  definition: ref.terminology,
  simpleExplanation: ref.simpleExplanation,
  professionalExplanation: `${ref.cinematographyUseCase} Subcategory: ${ref.subcategory} · Intensity: ${ref.intensity} · Texture: ${ref.texture}.`,
  whenToUse: ref.cinematographyUseCase,
  whyFilmmakersUseIt: `Shapes ${ref.mood.toLowerCase()} emotional atmosphere and spatial depth inside the audio mix.`,
  example: ref.exampleScene,
  commonMistakes: [
    'Masking dialogue clarity by mixing SFX or score too loudly in the 1–4 kHz speech presence band.',
    'Leaving abrupt digital silence gaps instead of feathering continuous room tone across cuts.',
  ],
  aiRecreationPrompt: ref.aiPrompt,
  relatedReferenceIds: ref.relatedIds,
}));

export const GLOBAL_LEARNING_CATALOGUE: LearningReference[] = [
  ...CINEMATOGRAPHY_LEARNING_REFS,
  ...AUDIO_LEARNING_REFS,
  ...LIGHTING_LEARNING_REFS,
  ...COLOR_GRADING_LEARNING_REFS,
  ...CAMERA_MOVEMENT_LEARNING_REFS,
  ...EDITING_LEARNING_REFS,
];

export const LEARNING_REF_BY_ID: Record<string, LearningReference> = Object.fromEntries(
  GLOBAL_LEARNING_CATALOGUE.map((ref) => [ref.id, ref]),
);

export function getLearningReferencesByDimension(
  dimension: FilmmakingDimension,
): LearningReference[] {
  return GLOBAL_LEARNING_CATALOGUE.filter((r) => r.dimension === dimension);
}

export function getGlobalCatalogueCounts(): Record<FilmmakingDimension, number> {
  return {
    cinematography: CINEMATOGRAPHY_LEARNING_REFS.length,
    audio: AUDIO_LEARNING_REFS.length,
    lighting: LIGHTING_LEARNING_REFS.length,
    color_grading: COLOR_GRADING_LEARNING_REFS.length,
    camera_movement: CAMERA_MOVEMENT_LEARNING_REFS.length,
    editing: EDITING_LEARNING_REFS.length,
  };
}
