import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LOCKER_SHOT_PACKAGE } from '../data/lockerPackage.ts';
import type { RepoFolder } from '../types/shotPackage.ts';
import {
  assembleVisualPrompt,
  buildExportFilename,
  buildGitHubReadmeMarkdown,
  buildVideoAttributesExport,
  calculatePackageStats,
  canMoveFolder,
  computeShotAnalytics,
  convertPromptForGenerator,
  detectVideoCinematography,
  estimateRepoStorageBytes,
  extractColorSwatches,
  extractKelvinMarkers,
  extractShotAudioBreakdown,
  extractStyleAudioBlueprint,
  filterShots,
  getShotVisualKeys,
  getYoutubeClipEmbedUrl,
  getYoutubeThumbnailUrl,
  parseTimecodeToSeconds,
  searchAcrossPackages,
  searchShotsForAiDirector,
  serializeBulkExport,
  serializePackage,
  updateShotInPackage,
  validateImportedJson,
  validateYoutubeUrl,
} from './shotLogic.ts';

describe('ShotScript Studio pure logic', () => {
  it('loads all 55 shots for Locker with valid Style Guide stats', () => {
    const stats = calculatePackageStats(LOCKER_SHOT_PACKAGE);
    assert.equal(stats.totalShots, 55);
    assert.equal(stats.highRiskCount, 6);
    assert.equal(stats.uncertainCount, 3);
    assert.equal(stats.draftCount, 55);
    assert.ok(LOCKER_SHOT_PACKAGE.style_guide.character_locks.length >= 4);
  });

  it('filters shots by query, high-risk, uncertain, status, and cut type', () => {
    const highRisk = filterShots(LOCKER_SHOT_PACKAGE.shots, {
      query: '',
      quickFilter: 'high_risk',
      cutType: 'all',
    });
    assert.equal(highRisk.length, 6);

    const updated = updateShotInPackage(LOCKER_SHOT_PACKAGE, 1, { status: 'approved' });
    const approved = filterShots(updated.shots, {
      query: '',
      quickFilter: 'approved',
      cutType: 'all',
    });
    assert.equal(approved.length, 1);
    assert.equal(approved[0].shot_number, 1);

    const whipPans = filterShots(LOCKER_SHOT_PACKAGE.shots, {
      query: '',
      quickFilter: 'all',
      cutType: 'Whip pan',
    });
    assert.ok(whipPans.length >= 1);
  });

  it('serializes structured JSON using style_guide (zero legacy bible key)', () => {
    const structured = serializePackage(LOCKER_SHOT_PACKAGE, { format: 'structured' });
    assert.ok(!structured.includes('style_and_continuity_bible'));
    const parsed = JSON.parse(structured);
    assert.equal(parsed.metadata.shot_count, 55);
    assert.ok(parsed.style_guide.visual_medium_and_render_look.length > 20);
  });

  it('exports sparse video_attributes v21 schema with evidence_classification and zero empty boilerplate', () => {
    const raw = serializePackage(LOCKER_SHOT_PACKAGE, {
      format: 'video_attributes',
      filteredShots: [LOCKER_SHOT_PACKAGE.shots[0], LOCKER_SHOT_PACKAGE.shots[5]],
    });
    const parsed = JSON.parse(raw);
    assert.equal(parsed.schema_version, 'video_attributes_v21_sparse');
    assert.equal(parsed.shots.length, 2);
    assert.equal(parsed.shots[0].evidence_classification, 'observed');
    assert.equal(parsed.shots[0].camera.focal_length_mm, 35);
    // Shot 1 has no dialogue so dialogue key must not be forced onto audio
    assert.equal(parsed.shots[0].audio.dialogue, undefined);
    // Shot 6 has Joon's spoken wish dialogue + ElevenLabs voice guide
    assert.ok(Array.isArray(parsed.shots[1].audio.dialogue));
    assert.ok(parsed.shots[1].audio.elevenlabs_voice_guide.includes('Joon'));

    const direct = buildVideoAttributesExport(LOCKER_SHOT_PACKAGE);
    assert.equal((direct.shots as unknown[]).length, 55);
    assert.equal(
      buildExportFilename(LOCKER_SHOT_PACKAGE, 'video_attributes'),
      'locker-short-ai-film-video-attributes-v21.json',
    );
  });

  it('extracts per-shot audio, dialogue, SFX, and Style Guide ElevenLabs voice profiles', () => {
    const shot6Audio = extractShotAudioBreakdown(LOCKER_SHOT_PACKAGE.shots[5]);
    assert.ok(shot6Audio.dialogueLines.length >= 1);
    assert.ok(shot6Audio.dialogueLines[0].text.toLowerCase().includes('new ones'));
    assert.ok(shot6Audio.ambienceCues.length >= 1);
    assert.ok(shot6Audio.elevenLabsSfxPrompt.length > 10);

    const styleAudio = extractStyleAudioBlueprint(LOCKER_SHOT_PACKAGE);
    assert.ok((styleAudio.voice_profiles?.length ?? 0) >= 4);
    assert.ok(styleAudio.tempo_bpm && styleAudio.tempo_bpm > 0);
  });

  it('searches across multiple uploaded videos for Ask AI Director and assembles Visual Prompt Builder output', () => {
    const clonePkg = {
      ...LOCKER_SHOT_PACKAGE,
      id: 'neon-heist-demo',
      title: 'Neon Rooftop Chase',
    };
    const matches = searchShotsForAiDirector([LOCKER_SHOT_PACKAGE, clonePkg], 'fluorescent basement locker');
    assert.ok(matches.length >= 2);
    assert.ok(matches.some((m) => m.packageId === LOCKER_SHOT_PACKAGE.id));
    assert.ok(matches.some((m) => m.packageId === 'neon-heist-demo'));

    const built = assembleVisualPrompt(
      {
        subject: 'A detective in a wet trenchcoat',
        location: 'neon-lit rain alley',
        action: 'opens a glowing steel locker',
        shotSizeKeyword: 'Medium close-up',
        angleKeyword: 'Low-angle',
        motionKeyword: 'Slow dolly push-in',
        lightingKeyword: 'Cyan and magenta neon spill',
        styleKeyword: 'Neo-noir cinema',
        audioKeyword: 'Playful heist-jazz brass',
        durationS: 5,
        aspectRatio: '16:9',
      },
      'flow_omni',
    );
    assert.ok(built.includes('Google Flow Omni'));
    assert.ok(built.includes('Slow dolly push-in'));
    assert.ok(built.includes('Playful heist-jazz brass'));
  });

  it('imports single packages, legacy bible packages, and bulk bundles safely', () => {
    const exported = serializePackage(LOCKER_SHOT_PACKAGE, { format: 'structured' });
    const res1 = validateImportedJson(exported);
    assert.equal(res1.ok, true);
    if (res1.ok) {
      assert.equal(res1.mode, 'single');
      assert.equal(res1.packages[0].shots.length, 55);
    }

    const legacyJson = exported.replace('"style_guide"', '"style_and_continuity_bible"');
    const resLegacy = validateImportedJson(legacyJson);
    assert.equal(resLegacy.ok, true);
    if (resLegacy.ok) {
      assert.ok(resLegacy.packages[0].style_guide.character_locks.length >= 4);
    }

    const bundle = serializeBulkExport([LOCKER_SHOT_PACKAGE], 'Sci-Fi');
    const resBundle = validateImportedJson(bundle);
    assert.equal(resBundle.ok, true);
    if (resBundle.ok) {
      assert.equal(resBundle.mode, 'bundle');
      assert.equal(resBundle.packages.length, 1);
    }

    const invalid = validateImportedJson('{not valid json');
    assert.equal(invalid.ok, false);
  });

  it('searches across multiple video packages and Style Guide locks', () => {
    const matches = searchAcrossPackages([LOCKER_SHOT_PACKAGE], 'thermos');
    assert.ok(matches.length >= 2);
    assert.ok(matches.some((m) => m.matchType === 'style_guide'));
    assert.ok(matches.some((m) => m.matchType === 'shot'));
  });

  it('converts shot prompts for all 8 generators (Flow Omni, Seedance 2.5, Muse 2, Happywon, Maggi, Veo, Kling, Runway)', () => {
    const shot = LOCKER_SHOT_PACKAGE.shots[6];
    const flowOmni = convertPromptForGenerator(LOCKER_SHOT_PACKAGE, shot, 'flow_omni', true);
    assert.ok(flowOmni.includes('Google Flow Omni'));
    assert.ok(flowOmni.includes('Global Continuity Lock'));

    const seedance25 = convertPromptForGenerator(LOCKER_SHOT_PACKAGE, shot, 'seedance_25', true);
    assert.ok(seedance25.includes('Seedance 2.5'));

    const muse2 = convertPromptForGenerator(LOCKER_SHOT_PACKAGE, shot, 'muse_2', true);
    assert.ok(muse2.includes('Muse 2'));

    const happywon = convertPromptForGenerator(LOCKER_SHOT_PACKAGE, shot, 'happywon', false);
    assert.ok(happywon.includes('Happywon'));

    const maggi = convertPromptForGenerator(LOCKER_SHOT_PACKAGE, shot, 'maggi', false);
    assert.ok(maggi.includes('Maggi'));

    const veoWithGuide = convertPromptForGenerator(LOCKER_SHOT_PACKAGE, shot, 'veo', true);
    assert.ok(veoWithGuide.includes('Global visual continuity'));

    const klingNoGuide = convertPromptForGenerator(LOCKER_SHOT_PACKAGE, shot, 'kling', false);
    assert.ok(klingNoGuide.includes('--ar 16:9'));
    assert.ok(!klingNoGuide.includes('Style Lock:'));

    const runway = convertPromptForGenerator(LOCKER_SHOT_PACKAGE, shot, 'runway', false);
    assert.ok(runway.includes('Subject motion:'));
  });

  it('parses timecodes and builds zero-storage YouTube clip embed and thumbnail URLs', () => {
    assert.equal(parseTimecodeToSeconds('00:02'), 2);
    assert.equal(parseTimecodeToSeconds('01:35'), 95);
    assert.equal(parseTimecodeToSeconds('01:02:05'), 3725);

    const thumb = getYoutubeThumbnailUrl(LOCKER_SHOT_PACKAGE.source_url);
    assert.equal(thumb, 'https://i.ytimg.com/vi/0KWsw5KDNuk/hqdefault.jpg');

    const clipUrl = getYoutubeClipEmbedUrl(LOCKER_SHOT_PACKAGE.source_url, '00:02', '00:03');
    assert.ok(clipUrl?.includes('/embed/0KWsw5KDNuk?start=2&end=3'));
  });

  it('extracts visual color swatches, Kelvin lighting markers, and per-shot visual keys', () => {
    const swatches = extractColorSwatches(LOCKER_SHOT_PACKAGE.style_guide.color_palette_and_contrast);
    assert.ok(swatches.length >= 4);
    assert.ok(swatches.some((s) => s.name.toLowerCase().includes('teal')));

    const markers = extractKelvinMarkers(LOCKER_SHOT_PACKAGE.style_guide.lighting_rig_and_key_direction);
    assert.ok(markers.some((m) => m.kelvin === 4800));
    assert.ok(markers.some((m) => m.kelvin === 2700));

    const shot3 = LOCKER_SHOT_PACKAGE.shots[2];
    const visualKeys = getShotVisualKeys(shot3);
    assert.equal(visualKeys.shotSizeId, 'size-ws');
    assert.equal(visualKeys.angleId, 'angle-high');
    assert.equal(visualKeys.motionId, 'move-static');
    assert.equal(visualKeys.lensId, 'lens-wide');
  });

  it('prevents cycles when dragging folders into nested subfolders', () => {
    const folders: RepoFolder[] = [
      { id: 'f-root', parent_id: '', name: 'Sci-Fi', accent: 'amber', icon: 'film', created_at: '', updated_at: '' },
      { id: 'f-child', parent_id: 'f-root', name: 'Trailers', accent: 'teal', icon: 'camera', created_at: '', updated_at: '' },
      { id: 'f-grand', parent_id: 'f-child', name: 'Drafts', accent: 'sky', icon: 'folder', created_at: '', updated_at: '' },
      { id: 'f-other', parent_id: '', name: 'Commercials', accent: 'rose', icon: 'sparkles', created_at: '', updated_at: '' },
    ];

    assert.equal(canMoveFolder(folders, 'f-root', 'f-root'), false);
    assert.equal(canMoveFolder(folders, 'f-root', 'f-child'), false);
    assert.equal(canMoveFolder(folders, 'f-root', 'f-grand'), false);
    assert.equal(canMoveFolder(folders, 'f-grand', ''), true);
    assert.equal(canMoveFolder(folders, 'f-child', 'f-other'), true);
  });

  it('estimates cloud storage footprint and builds GitHub README markdown', () => {
    const storage = estimateRepoStorageBytes([LOCKER_SHOT_PACKAGE]);
    assert.ok(storage.totalBytes > 10000);
    assert.equal(storage.perPackage.length, 1);

    const readme = buildGitHubReadmeMarkdown([LOCKER_SHOT_PACKAGE], []);
    assert.ok(readme.includes('Locker'));
    assert.ok(readme.includes('shotscript-repo-bundle.json'));
  });

  it('auto-detects cinematography techniques and computes analytics on Locker', () => {
    const detected = detectVideoCinematography(LOCKER_SHOT_PACKAGE);
    assert.ok(detected.some((d) => d.category === 'shot_size'));
    assert.ok(detected.some((d) => d.category === 'camera_motion'));
    assert.ok(detected.some((d) => d.category === 'lighting'));
    assert.ok(detected.some((d) => d.category === 'lens'));

    const analytics = computeShotAnalytics(LOCKER_SHOT_PACKAGE);
    assert.equal(
      analytics.pacingBuckets.reduce((acc, b) => acc + b.count, 0),
      55,
    );
    assert.ok(analytics.shortestShot !== null);
    assert.ok(analytics.longestShot !== null);
  });

  it('validates YouTube URLs and builds word-boundary export filenames', () => {
    const ok = validateYoutubeUrl('https://youtu.be/0KWsw5KDNuk');
    assert.equal(ok.valid, true);
    assert.equal(ok.videoId, '0KWsw5KDNuk');

    const bad = validateYoutubeUrl('https://vimeo.com/123456');
    assert.equal(bad.valid, false);

    const filename = buildExportFilename(LOCKER_SHOT_PACKAGE, 'structured', 7);
    assert.equal(filename, 'locker-short-ai-film-shot-07.json');
  });
});
