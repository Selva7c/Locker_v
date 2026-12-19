import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCKER_SHOT_PACKAGE } from '../data/lockerPackage';
import {
  buildExportFilename,
  calculatePackageStats,
  filterShots,
  formatByteSize,
  getCutTypes,
  serializePackage,
  serializeSingleShot,
  updateShotInPackage,
  validateYoutubeUrl,
} from './shotLogic';

test('Locker dataset contains all 55 sequential shots with valid prompts', () => {
  assert.equal(LOCKER_SHOT_PACKAGE.shots.length, 55);
  LOCKER_SHOT_PACKAGE.shots.forEach((shot, index) => {
    assert.equal(shot.shot_number, index + 1);
    assert.ok(shot.ai_video_prompt.length > 20);
    assert.ok(shot.duration_s > 0);
  });
});

test('filterShots filters by search query, high-risk, uncertain, and cut type', () => {
  const tuxedoMatches = filterShots(LOCKER_SHOT_PACKAGE.shots, {
    query: 'tuxedo',
    quickFilter: 'all',
    cutType: 'all',
  });
  assert.ok(tuxedoMatches.length >= 2);
  assert.ok(tuxedoMatches.some((s) => s.shot_number === 36));

  const highRisk = filterShots(LOCKER_SHOT_PACKAGE.shots, {
    query: '',
    quickFilter: 'high_risk',
    cutType: 'all',
  });
  assert.equal(highRisk.length, 6);
  assert.ok(highRisk.every((s) => s.high_risk_continuity));

  const uncertain = filterShots(LOCKER_SHOT_PACKAGE.shots, {
    query: '',
    quickFilter: 'uncertain',
    cutType: 'all',
  });
  assert.equal(uncertain.length, 3);

  const matchCuts = filterShots(LOCKER_SHOT_PACKAGE.shots, {
    query: '',
    quickFilter: 'all',
    cutType: 'Match cut',
  });
  assert.ok(matchCuts.length >= 3);
  assert.ok(matchCuts.every((s) => s.cut_type === 'Match cut'));
});

test('serializePackage outputs valid JSON for both structured and flat_prompts formats', () => {
  const structuredStr = serializePackage(LOCKER_SHOT_PACKAGE, {
    format: 'structured',
  });
  const structured = JSON.parse(structuredStr);
  assert.equal(structured.metadata.shot_count, 55);
  assert.equal(structured.shots.length, 55);
  assert.ok(structured.style_and_continuity_bible.character_locks.length >= 4);
  assert.ok(structured.master_stitch_notes.highest_risk_continuity_shots.length >= 4);

  const flatStr = serializePackage(LOCKER_SHOT_PACKAGE, {
    format: 'flat_prompts',
    filteredShots: LOCKER_SHOT_PACKAGE.shots.slice(0, 3),
  });
  const flat = JSON.parse(flatStr);
  assert.equal(Array.isArray(flat), true);
  assert.equal(flat.length, 3);
  assert.equal(flat[0].shot_number, 1);
  assert.equal(flat[0].aspect_ratio, '16:9');
  assert.ok(typeof flat[0].prompt === 'string');
});

test('serializeSingleShot wraps a single shot cleanly', () => {
  const single = JSON.parse(
    serializeSingleShot(LOCKER_SHOT_PACKAGE, LOCKER_SHOT_PACKAGE.shots[35]),
  );
  assert.equal(single.shot.shot_number, 36);
  assert.equal(single.aspect_ratio, '16:9');
});

test('buildExportFilename produces clean word-boundary JSON filenames', () => {
  assert.equal(
    buildExportFilename(LOCKER_SHOT_PACKAGE, 'structured'),
    'locker-short-ai-film-shot-reconstruction.json',
  );
  assert.equal(
    buildExportFilename(LOCKER_SHOT_PACKAGE, 'flat_prompts'),
    'locker-short-ai-film-prompts-array.json',
  );
  assert.equal(
    buildExportFilename(LOCKER_SHOT_PACKAGE, 'structured', 5),
    'locker-short-ai-film-shot-05.json',
  );
});

test('validateYoutubeUrl accepts standard, short, and embed URLs and rejects invalid ones', () => {
  const standard = validateYoutubeUrl('https://www.youtube.com/watch?v=0KWsw5KDNuk');
  assert.equal(standard.valid, true);
  assert.equal(standard.videoId, '0KWsw5KDNuk');

  const shortLink = validateYoutubeUrl('https://youtu.be/0KWsw5KDNuk?t=12');
  assert.equal(shortLink.valid, true);
  assert.equal(shortLink.normalizedUrl, 'https://www.youtube.com/watch?v=0KWsw5KDNuk');

  assert.equal(validateYoutubeUrl('').valid, false);
  assert.equal(validateYoutubeUrl('not-a-url').valid, false);
  assert.equal(validateYoutubeUrl('https://vimeo.com/123456').valid, false);
  assert.equal(validateYoutubeUrl('https://www.youtube.com/watch?v=short').valid, false);
});

test('updateShotInPackage immutably patches the targeted shot', () => {
  const updated = updateShotInPackage(LOCKER_SHOT_PACKAGE, 36, {
    ai_video_prompt: 'Updated tuxedo dissolve prompt',
  });
  assert.equal(updated.shots[35].ai_video_prompt, 'Updated tuxedo dissolve prompt');
  assert.notEqual(
    LOCKER_SHOT_PACKAGE.shots[35].ai_video_prompt,
    'Updated tuxedo dissolve prompt',
  );
});

test('calculatePackageStats, getCutTypes, and formatByteSize compute accurate metrics', () => {
  const stats = calculatePackageStats(LOCKER_SHOT_PACKAGE);
  assert.equal(stats.totalShots, 55);
  assert.equal(stats.highRiskCount, 6);
  assert.equal(stats.uncertainCount, 3);
  assert.ok(stats.totalDurationS > 400);

  const cutTypes = getCutTypes(LOCKER_SHOT_PACKAGE.shots);
  assert.ok(cutTypes.includes('Hard cut'));
  assert.ok(cutTypes.includes('Match cut'));

  assert.equal(formatByteSize('hello'), '5 B');
  assert.ok(formatByteSize('a'.repeat(2048)).endsWith('KB'));
});
