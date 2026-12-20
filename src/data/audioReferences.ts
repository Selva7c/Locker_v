import type { AudioReference } from '../types/audioLibrary';
import { AUDIO_SEEDS_PART_1, type AudioReferenceSeed } from './audioReferencesPart1';
import { AUDIO_SEEDS_PART_2 } from './audioReferencesPart2';
import { GENERATED_SAMPLE_MANIFEST } from './generatedSampleManifest';

function hydrateReference(seed: AudioReferenceSeed): AudioReference {
  const manifestEntry = GENERATED_SAMPLE_MANIFEST[seed.id];
  const hasRealSample = Boolean(manifestEntry && manifestEntry.url);

  return {
    id: seed.id,
    name: seed.name,
    categoryId: seed.categoryId,
    subcategory: seed.subcategory,
    terminology: seed.terminology,
    simpleExplanation: seed.simpleExplanation,
    cinematographyUseCase: seed.cinematographyUseCase,
    exampleScene: seed.exampleScene,
    differenceFromSimilar: seed.differenceFromSimilar,
    mood: seed.mood,
    intensity: seed.intensity,
    texture: seed.texture,
    typicalDuration: seed.typicalDuration,
    tags: seed.tags,
    visual: {
      plate: seed.plate,
      quadrant: seed.quadrant,
      alt: seed.visualAlt,
    },
    sampleAvailable: hasRealSample,
    sampleUrl: hasRealSample ? manifestEntry.url : undefined,
    sampleTitle: hasRealSample ? `${seed.name} — Studio Audio Demo` : undefined,
    sampleDurationSec: hasRealSample ? manifestEntry.durationSec : undefined,
    samplePeaks: hasRealSample ? manifestEntry.peaks : undefined,
    sampleSource: hasRealSample ? 'ShotScript Studio Sound Lab (Original PCM WAV)' : undefined,
    sampleLicense: hasRealSample ? 'CC0 1.0 Public Domain (Royalty-Free)' : undefined,
    relatedIds: seed.relatedIds,
    aiPrompt: seed.aiPrompt,
    recommendedTools: seed.recommendedTools,
  };
}

export const AUDIO_REFERENCES: AudioReference[] = [
  ...AUDIO_SEEDS_PART_1,
  ...AUDIO_SEEDS_PART_2,
].map(hydrateReference);
