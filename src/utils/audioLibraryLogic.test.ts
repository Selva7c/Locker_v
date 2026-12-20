import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { AUDIO_CATEGORIES } from '../data/audioCategories';
import { AUDIO_REFERENCES } from '../data/audioReferences';
import { AUDIO_PROMPTS, AUDIO_PROMPT_CATEGORIES } from '../data/audioPrompts';
import {
  AUDIO_MIXING_LESSONS,
  SCENE_AUDIO_MAPPINGS,
  TEMPLE_LAYERING_TRACKS,
} from '../data/audioSceneMappings';
import {
  attachAudioToShotPatch,
  computeAssetCoverage,
  DEFAULT_AUDIO_FILTER,
  detectVideoAudio,
  filterAudioPrompts,
  filterAudioReferences,
  formatAudioTime,
  getRelatedReferences,
  removeAudioFromShotPatch,
  validateAudioUploadFile,
} from './audioLibraryLogic';
import { LOCKER_SHOT_PACKAGE } from '../data/lockerPackage';

test('audio catalog contains all 11 categories and 169 unique seeded references', () => {
  assert.equal(AUDIO_CATEGORIES.length, 11);
  assert.equal(AUDIO_REFERENCES.length, 169);

  const ids = new Set(AUDIO_REFERENCES.map((r) => r.id));
  assert.equal(ids.size, 169);

  for (const cat of AUDIO_CATEGORIES) {
    const count = AUDIO_REFERENCES.filter((r) => r.categoryId === cat.id).length;
    assert.equal(count, cat.expectedCount, `Category ${cat.id} should have ${cat.expectedCount} items`);
  }
});

test('every bundled sample marked sampleAvailable actually exists as a non-empty WAV file on disk', () => {
  const playable = AUDIO_REFERENCES.filter((r) => r.sampleAvailable);
  const missing = AUDIO_REFERENCES.filter((r) => !r.sampleAvailable);

  assert.equal(playable.length, 157);
  assert.equal(missing.length, 12);

  for (const ref of playable) {
    assert.ok(ref.sampleUrl && ref.sampleUrl.startsWith('/audio/samples/'));
    const diskPath = path.resolve('public', ref.sampleUrl.replace(/^\//, ''));
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size > 1000, `${diskPath} should be a genuine non-empty WAV file`);
  }

  // Verify all 6 temple layering stems also exist on disk
  assert.equal(TEMPLE_LAYERING_TRACKS.length, 6);
  for (const track of TEMPLE_LAYERING_TRACKS) {
    const diskPath = path.resolve('public', track.sampleUrl.replace(/^\//, ''));
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size > 5000, `${diskPath} should be a genuine non-empty WAV stem`);
  }
});

test('prompt library ships 36 original prompts covering all 9 categories', () => {
  assert.equal(AUDIO_PROMPTS.length, 36);
  assert.equal(AUDIO_PROMPT_CATEGORIES.length, 9);
  for (const cat of AUDIO_PROMPT_CATEGORIES) {
    const count = AUDIO_PROMPTS.filter((p) => p.category === cat).length;
    assert.ok(count >= 4, `Prompt category ${cat} should have at least 4 prompts`);
  }
});

test('scene mappings cover all 9 genres and 6 mixing lessons', () => {
  assert.equal(SCENE_AUDIO_MAPPINGS.length, 9);
  assert.equal(AUDIO_MIXING_LESSONS.length, 6);
});

test('computeAssetCoverage accurately reports live counts and reacts to user uploads', () => {
  const baseReport = computeAssetCoverage(AUDIO_REFERENCES, {});
  assert.equal(baseReport.totalReferences, 169);
  assert.equal(baseReport.withImages, 169);
  assert.equal(baseReport.withPlayableAudio, 157);
  assert.equal(baseReport.missingAudioSamples, 12);
  assert.equal(baseReport.withGenerationPrompts, 169);
  assert.equal(baseReport.missingImages, 0);
  assert.equal(baseReport.missingPrompts, 0);

  const afterUpload = computeAssetCoverage(AUDIO_REFERENCES, {
    'voice-natural-dialogue': {
      referenceId: 'voice-natural-dialogue',
      fileName: 'hero-line.wav',
      mimeType: 'audio/wav',
      sizeBytes: 42000,
      durationSec: 2.5,
      uploadedAt: '2026-12-20T00:00:00Z',
    },
  });
  assert.equal(afterUpload.withPlayableAudio, 158);
  assert.equal(afterUpload.missingAudioSamples, 11);
});

test('filterAudioReferences supports search, category, mood, availability, favourites, and sort', () => {
  const onlyMissing = filterAudioReferences(
    AUDIO_REFERENCES,
    { ...DEFAULT_AUDIO_FILTER, availability: 'missing' },
    new Set(),
    {},
  );
  assert.equal(onlyMissing.length, 12);

  const templeSearch = filterAudioReferences(
    AUDIO_REFERENCES,
    { ...DEFAULT_AUDIO_FILTER, query: 'shankh' },
    new Set(),
    {},
  );
  assert.equal(templeSearch.length, 1);
  assert.equal(templeSearch[0].id, 'spirit-conch-shankh');

  const favOnly = filterAudioReferences(
    AUDIO_REFERENCES,
    { ...DEFAULT_AUDIO_FILTER, favouritesOnly: true, sortBy: 'az' },
    new Set(['score-epic-orchestral', 'amb-forest']),
    {},
  );
  assert.deepEqual(
    favOnly.map((r) => r.id),
    ['score-epic-orchestral', 'amb-forest'],
  );

  const za = filterAudioReferences(
    AUDIO_REFERENCES,
    { ...DEFAULT_AUDIO_FILTER, categoryId: 'spatial_audio', sortBy: 'za' },
    new Set(),
    {},
  );
  assert.equal(za.length, 10);
  assert.ok(za[0].name.localeCompare(za[za.length - 1].name) > 0);
});

test('filterAudioPrompts filters by AI tool and category accurately', () => {
  const elevenPrompts = filterAudioPrompts(
    AUDIO_PROMPTS,
    { query: '', category: 'Voice Design', tool: 'ElevenLabs', favouritesOnly: false },
    new Set(),
  );
  assert.equal(elevenPrompts.length, 4);
});

test('getRelatedReferences resolves valid related audio items', () => {
  const bell = AUDIO_REFERENCES.find((r) => r.id === 'spirit-temple-bell')!;
  const related = getRelatedReferences(bell, AUDIO_REFERENCES);
  assert.ok(related.length >= 2);
  assert.ok(related.some((r) => r.id === 'spirit-conch-shankh'));
});

test('attachAudioToShotPatch and removeAudioFromShotPatch work cleanly without mutating existing shots', () => {
  const shot1 = LOCKER_SHOT_PACKAGE.shots[0];
  const patch = attachAudioToShotPatch(shot1, {
    kind: 'reference',
    sourceId: 'spirit-temple-bell',
    title: 'Temple Bell Resonance',
    categoryLabel: 'Spiritual & Divine Audio',
    promptText: 'Bronze temple bell resonance',
    sampleUrl: '/audio/samples/spirit-temple-bell.wav',
  });
  assert.equal(patch.attached_audio?.length, 1);
  const updatedShot = { ...shot1, ...patch };
  // Prevent duplicate attach
  const dupPatch = attachAudioToShotPatch(updatedShot, {
    kind: 'reference',
    sourceId: 'spirit-temple-bell',
    title: 'Temple Bell Resonance',
    categoryLabel: 'Spiritual & Divine Audio',
  });
  assert.equal(dupPatch.attached_audio?.length, 1);

  const removed = removeAudioFromShotPatch(updatedShot, updatedShot.attached_audio![0].id);
  assert.equal(removed.attached_audio?.length, 0);
});

test('formatAudioTime and validateAudioUploadFile handle edge cases cleanly', () => {
  assert.equal(formatAudioTime(0), '0:00');
  assert.equal(formatAudioTime(65.4), '1:05');
  assert.equal(formatAudioTime(-5), '0:00');

  assert.equal(
    validateAudioUploadFile({ name: 'voice.mp3', type: 'audio/mpeg', size: 12000 }).ok,
    true,
  );
  assert.equal(
    validateAudioUploadFile({ name: 'take.wav', type: 'audio/wav', size: 48000 }).ok,
    true,
  );
  assert.equal(
    validateAudioUploadFile({ name: 'clip.ogg', type: 'audio/ogg', size: 22000 }).ok,
    true,
  );
  assert.equal(
    validateAudioUploadFile({ name: 'malware.exe', type: 'application/octet-stream', size: 5000 }).ok,
    false,
  );
  assert.equal(
    validateAudioUploadFile({ name: 'huge.wav', type: 'audio/wav', size: 30 * 1024 * 1024 }).ok,
    false,
  );
});

test('detectVideoAudio audits Locker shots across multiple categories and tracks manual attachments', () => {
  const detected = detectVideoAudio(LOCKER_SHOT_PACKAGE, AUDIO_REFERENCES);
  assert.ok(detected.length >= 15, `Expected at least 15 detected audio techniques, got ${detected.length}`);

  const categoriesFound = new Set(detected.map((d) => d.reference.categoryId));
  assert.ok(categoriesFound.has('music_score'), 'Should detect music score cues');
  assert.ok(categoriesFound.has('cinematic_sfx'), 'Should detect cinematic SFX cues');
  assert.ok(categoriesFound.has('foley'), 'Should detect foley cues');
  assert.ok(categoriesFound.has('ambience'), 'Should detect ambience cues');
  assert.ok(categoriesFound.has('dialogue_voice'), 'Should detect dialogue/voice cues');
  assert.ok(categoriesFound.has('audio_transitions'), 'Should detect audio transition cues');

  // Verify Shot 01 clattering ceramic plates maps to foley-glass-clink
  const clink = detected.find((d) => d.reference.id === 'foley-glass-clink');
  assert.ok(clink, 'Should detect Glass / Ceramic Clink');
  assert.ok(clink.shotNumbers.includes(1), 'Glass Clink should include Shot 01');

  // Verify manually attached reference shows up with detectionSource === 'attached'
  const modifiedPkg = {
    ...LOCKER_SHOT_PACKAGE,
    shots: LOCKER_SHOT_PACKAGE.shots.map((s) =>
      s.shot_number === 1
        ? {
            ...s,
            ...attachAudioToShotPatch(s, {
              kind: 'reference',
              sourceId: 'spirit-conch-shankh',
              title: 'Conch (Shankh) Sound',
              categoryLabel: 'Spiritual & Divine Audio',
            }),
          }
        : s,
    ),
  };
  const withAttached = detectVideoAudio(modifiedPkg, AUDIO_REFERENCES);
  const conch = withAttached.find((d) => d.reference.id === 'spirit-conch-shankh');
  assert.ok(conch, 'Manually attached audio reference should appear in Used in This Video');
  assert.equal(conch.detectionSource, 'attached');
  assert.deepEqual(conch.shotNumbers, [1]);
});
