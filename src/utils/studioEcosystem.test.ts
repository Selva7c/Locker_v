import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { LOCKER_SHOT_PACKAGE } from '../data/lockerPackage.ts';
import type { ShotPackage } from '../types/shotPackage.ts';
import {
  STUDIO_SCHEMA_VERSION,
  type FilmmakingDimension,
  type FindingCorrection,
} from '../types/studioEcosystem.ts';
import {
  GLOBAL_LEARNING_CATALOGUE,
  LEARNING_REF_BY_ID,
  getGlobalCatalogueCounts,
  getLearningReferencesByDimension,
} from '../data/globalLearningCatalogue.ts';
import {
  DEFAULT_AI_MODEL_REGISTRY,
  buildContextFromOriginalShot,
  buildContextFromReferenceShot,
  generatePromptForModel,
} from '../data/aiModelRegistry.ts';
import { HANDBOOK_CHAPTERS } from '../data/docsHandbook.ts';
import { normalizeShotPackage } from './shotLogic.ts';
import {
  createDefaultFilmProject,
  migrateFilmProject,
  migrateShotPackages,
} from './studioMigrations.ts';
import {
  clearUnifiedAnalysisCache,
  getUnifiedVideoAnalysis,
  groupFindingsForDimension,
} from './unifiedVideoAnalysis.ts';

function createSecondReferenceVideo(): ShotPackage {
  return {
    id: 'video-2-neon-chase',
    title: 'Neon Alley Chase (Reference 2)',
    source_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    total_duration_s: 24,
    total_runtime_label: '0:24',
    aspect_ratio: '2.39:1',
    target_generator_syntax: 'Google Veo',
    mode: 'reference_analysis',
    created_at: '2026-12-20T10:00:00.000Z',
    style_guide: {
      visual_medium_and_render_look: 'Anamorphic live-action nocturnal neo-noir',
      color_palette_and_contrast: 'Deep teal-and-orange high contrast with magenta neon signage (#0F2B3C, #FF6B35)',
      lighting_rig_and_key_direction: 'Chiaroscuro backlit wet asphalt with hard rim light and neon practicals (5600K cool key, 3200K sodium fill)',
      audio_score_sfx_baseline: 'Driving synth bass pulse, rain hiss ambience, heavy footsteps Foley',
      character_locks: [
        {
          id: 'v2_char_1',
          name: 'Runner',
          description: 'Soaked charcoal trench coat, silver watch',
        },
      ],
      environment_set_locks: [
        {
          id: 'v2_env_1',
          name: 'Rainy Neon Alley',
          description: 'Narrow brick corridor with puddles reflecting cyan neon signs',
        },
      ],
    },
    master_stitch_notes: {
      transitions_and_pacing_summary: 'Fast rhythmic cutting using match cuts and whip pans with J-cut audio bridges.',
      highest_risk_continuity_shots: [
        {
          shot_numbers: [1, 2],
          title: 'Wet Rain Sheen & Watch Continuity',
          reason: 'Keep rain intensity and watch dial position aligned across whip pan.',
        },
      ],
    },
    shots: [
      {
        shot_number: 1,
        start_time: '00:00',
        end_time: '00:12',
        duration_s: 12,
        cut_type: 'Whip pan',
        framing_and_lens: 'Low-angle wide shot with deep focus down the rainy alley',
        camera_motion: 'Handheld dolly tracking backward ahead of the runner',
        subject_action_and_physics: 'Runner sprints through splashing puddles',
        observation: 'Backlit silhouette bursts through steam with neon rim lighting and J-cut synth rise',
        high_risk_continuity: false,
        uncertain_flags: [],
        keyframe_note: 'Keep neon sign position screen-left',
        ai_video_prompt: 'Low-angle wide handheld tracking shot in rainy neon alley, chiaroscuro rim light, teal and orange grade.',
        negative_avoid: 'Dry pavement, daylight sky',
        status: 'approved',
      },
      {
        shot_number: 2,
        start_time: '00:12',
        end_time: '00:24',
        duration_s: 12,
        cut_type: 'Match cut',
        framing_and_lens: 'Extreme close-up (ECU) dutch angle on silver watch face',
        camera_motion: 'Quick rack focus from watch dial to approaching shadow',
        subject_action_and_physics: 'Raindrops hit glass dial as pulse accelerates',
        observation: 'Tense micro-detail reveal under hard cyan rim light',
        high_risk_continuity: true,
        uncertain_flags: [],
        keyframe_note: 'Match watch hand position from shot 1',
        ai_video_prompt: 'Extreme close-up dutch angle of silver watch with raindrops, rack focus, cyan backlight.',
        negative_avoid: 'Blurred watch face',
        status: 'draft',
      },
    ],
  };
}

describe('ShotScript Studio Ecosystem — 3-Domain Architecture & Verification', () => {
  beforeEach(() => {
    clearUnifiedAnalysisCache();
  });

  describe('1. Backward Compatibility & Regression Protection', () => {
    it('preserves attached_audio on ShotItem across normalizeShotPackage', () => {
      const withAudio: ShotPackage = {
        ...LOCKER_SHOT_PACKAGE,
        shots: LOCKER_SHOT_PACKAGE.shots.map((shot, idx) =>
          idx === 0
            ? {
                ...shot,
                attached_audio: [
                  {
                    id: 'att-1',
                    kind: 'reference',
                    sourceId: 'audio-foley-01',
                    title: 'Metal Locker Latch',
                    categoryLabel: 'Foley',
                    notes: 'Exact metallic click at 00:02',
                    attachedAt: '2026-12-21T00:00:00.000Z',
                  },
                ],
              }
            : shot,
        ),
      };

      const normalized = normalizeShotPackage(withAudio);
      assert.ok(normalized !== null);
      assert.ok(Array.isArray(normalized.shots[0].attached_audio));
      assert.equal(normalized.shots[0].attached_audio?.length, 1);
      assert.equal(normalized.shots[0].attached_audio?.[0].sourceId, 'audio-foley-01');
      assert.equal(normalized.shots[0].attached_audio?.[0].notes, 'Exact metallic click at 00:02');
      // Shot 2 had no attached_audio and should remain undefined rather than fabricating boilerplate
      assert.equal(normalized.shots[1].attached_audio, undefined);
    });

    it('migrates legacy style_and_continuity_bible packages safely via migrateShotPackages', () => {
      const legacyRaw = {
        ...LOCKER_SHOT_PACKAGE,
        id: 'legacy-pkg-1',
        style_guide: undefined,
        style_and_continuity_bible: {
          ...LOCKER_SHOT_PACKAGE.style_guide,
        },
      } as unknown as ShotPackage;

      const migrated = migrateShotPackages([legacyRaw]);
      assert.equal(migrated.length, 1);
      assert.equal(migrated[0].id, 'legacy-pkg-1');
      assert.ok(migrated[0].style_guide.visual_medium_and_render_look.length > 10);
      assert.equal(migrated[0].shots.length, 55);
    });
  });

  describe('2. Domain 1 — Global Filmmaking Learning Catalogue', () => {
    it('populates all 6 filmmaking dimensions with unique stable IDs and works with zero videos', () => {
      const counts = getGlobalCatalogueCounts();
      const dimensions: FilmmakingDimension[] = [
        'cinematography',
        'audio',
        'lighting',
        'color_grading',
        'camera_movement',
        'editing',
      ];

      for (const dim of dimensions) {
        assert.ok(counts[dim] >= 15, `Expected dimension "${dim}" to have >= 15 guides, got ${counts[dim]}`);
        const refs = getLearningReferencesByDimension(dim);
        assert.equal(refs.length, counts[dim]);
      }

      // Audio Design Library must retain all 169 educational references
      assert.equal(counts.audio, 169);

      // Every ID must be unique and indexed in LEARNING_REF_BY_ID
      const seenIds = new Set<string>();
      for (const item of GLOBAL_LEARNING_CATALOGUE) {
        assert.ok(!seenIds.has(item.id), `Duplicate learning reference ID detected: ${item.id}`);
        seenIds.add(item.id);
        assert.equal(LEARNING_REF_BY_ID[item.id]?.name, item.name);
        assert.ok(item.definition.length > 0);
        assert.ok(item.aiRecreationPrompt.length > 0);
      }
    });

    it('remains completely unchanged when switching between analyzed videos', () => {
      const beforeCount = GLOBAL_LEARNING_CATALOGUE.length;
      const beforeSnapshot = JSON.stringify(getGlobalCatalogueCounts());

      const v1 = getUnifiedVideoAnalysis(LOCKER_SHOT_PACKAGE);
      const v2 = getUnifiedVideoAnalysis(createSecondReferenceVideo());
      assert.notEqual(v1.videoId, v2.videoId);

      assert.equal(GLOBAL_LEARNING_CATALOGUE.length, beforeCount);
      assert.equal(JSON.stringify(getGlobalCatalogueCounts()), beforeSnapshot);
    });
  });

  describe('3. Domain 2 — Unified Video Analysis Caching & Strict Multi-Video Isolation', () => {
    it('analyzes a video once and returns the exact cached object across repeated library queries', () => {
      const firstPass = getUnifiedVideoAnalysis(LOCKER_SHOT_PACKAGE);
      const secondPass = getUnifiedVideoAnalysis(LOCKER_SHOT_PACKAGE);

      // Strict reference equality proves zero redundant re-analysis across all 6 Knowledge Libraries
      assert.strictEqual(firstPass, secondPass);
      assert.equal(firstPass.schemaVersion, STUDIO_SCHEMA_VERSION);
      assert.equal(firstPass.shots.length, 55);
      assert.ok(firstPass.scenes.length >= 1);
      assert.ok(firstPass.findings.length > 50);

      // All 6 dimensions are populated and consumable via groupFindingsForDimension
      const dimensions: FilmmakingDimension[] = [
        'cinematography',
        'audio',
        'lighting',
        'color_grading',
        'camera_movement',
        'editing',
      ];
      for (const dim of dimensions) {
        const grouped = groupFindingsForDimension(firstPass, dim);
        assert.ok(grouped.length >= 1, `Expected Locker video to have findings for ${dim}`);
      }

      // Honest analysis limitations must be explicitly present (never fabricates hardware/LUTs)
      assert.ok(firstPass.analysisLimitations.length >= 1);
      for (const finding of firstPass.findings) {
        assert.ok(
          finding.classification === 'observed' ||
            finding.classification === 'inferred' ||
            finding.classification === 'unknown',
        );
      }
    });

    it('strictly isolates Video 1 and Video 2 findings and human corrections with zero cross-video bleed', () => {
      const video2 = createSecondReferenceVideo();

      const v1Initial = getUnifiedVideoAnalysis(LOCKER_SHOT_PACKAGE);
      const v2Initial = getUnifiedVideoAnalysis(video2);

      assert.equal(v1Initial.videoId, LOCKER_SHOT_PACKAGE.id);
      assert.equal(v2Initial.videoId, video2.id);
      assert.equal(v1Initial.shots.length, 55);
      assert.equal(v2Initial.shots.length, 2);

      // Pick a real finding from Video 1 and apply a human correction strictly to Video 1
      const targetFinding = v1Initial.findings[0];
      assert.ok(targetFinding, 'Video 1 must have at least one finding');

      const v1Corrections: Record<string, FindingCorrection> = {
        [targetFinding.id]: {
          findingId: targetFinding.id,
          videoId: LOCKER_SHOT_PACKAGE.id,
          correctedTechniqueName: 'Custom Human Override Only For Video 1',
          approvalStatus: 'corrected',
          userNote: 'Verified by director on Locker video',
          updatedAt: '2026-12-21T00:00:00.000Z',
        },
      };

      const v1Corrected = getUnifiedVideoAnalysis(LOCKER_SHOT_PACKAGE, v1Corrections);
      const v2Unchanged = getUnifiedVideoAnalysis(video2, {});

      // Video 1 reflects the human correction and invalidated its old cache entry cleanly
      assert.notStrictEqual(v1Corrected, v1Initial);
      const correctedItem = v1Corrected.findings.find((f) => f.id === targetFinding.id);
      assert.equal(correctedItem?.techniqueName, 'Custom Human Override Only For Video 1');
      assert.equal(correctedItem?.approvalStatus, 'corrected');
      assert.equal(correctedItem?.userCorrection, 'Verified by director on Locker video');

      // Video 2 must NEVER contain Video 1's correction or findings
      assert.strictEqual(v2Unchanged, v2Initial);
      assert.ok(
        v2Unchanged.findings.every(
          (f) => f.videoId === video2.id && f.techniqueName !== 'Custom Human Override Only For Video 1',
        ),
      );
      assert.ok(v2Unchanged.findings.every((f) => f.approvalStatus === 'pending'));
    });
  });

  describe('4. Domain 3 — Original Film Production Separation & Migrations', () => {
    it('creates and migrates an Original Film Project cleanly without touching Reference Videos', () => {
      const lockerSnapshotBefore = JSON.stringify(LOCKER_SHOT_PACKAGE);
      const project = createDefaultFilmProject('Test Original Short', [LOCKER_SHOT_PACKAGE.id]);

      assert.equal(project.schemaVersion, STUDIO_SCHEMA_VERSION);
      assert.equal(project.title, 'Test Original Short');
      assert.ok(project.story.scenes.length >= 2);
      assert.ok(project.characters.length >= 1);
      assert.ok(project.environments.length >= 1);
      assert.ok(project.originalShots.length >= 1);

      // Every storyboard shot must be explicitly tagged as original_film
      for (const shot of project.originalShots) {
        assert.equal(shot.origin, 'original_film');
      }

      // Partial/corrupted project object safely migrates with defaults
      const migrated = migrateFilmProject({
        id: 'partial-proj',
        title: 'Recovered Draft',
        status: 'invalid_status' as never,
      });
      assert.ok(migrated !== null);
      assert.equal(migrated.id, 'partial-proj');
      assert.equal(migrated.title, 'Recovered Draft');
      assert.equal(migrated.status, 'in_progress');
      assert.ok(migrated.styleGuide.visualIdentity.length > 0);
      assert.ok(Array.isArray(migrated.originalShots));

      // Reference Video ShotPackage must remain completely untouched
      assert.equal(JSON.stringify(LOCKER_SHOT_PACKAGE), lockerSnapshotBefore);
    });
  });

  describe('5. AI Model Prompt Studio — Configurable Registry & Continuity Locks', () => {
    it('includes all 5 configured providers with honest runtimeVerified=false and injects character locks', () => {
      const ids = DEFAULT_AI_MODEL_REGISTRY.map((m) => m.id);
      assert.deepEqual(ids, ['google_veo', 'google_flow', 'seedance', 'kling', 'runway']);

      for (const model of DEFAULT_AI_MODEL_REGISTRY) {
        assert.equal(model.runtimeVerified, false);
        assert.ok(model.verificationNote.length > 10);
      }

      const project = createDefaultFilmProject();
      const origShot = project.originalShots[0];
      const ctx = buildContextFromOriginalShot(project, origShot);
      assert.equal(ctx.mode, 'original');
      assert.ok(ctx.characters.length >= 1);

      // Google Veo prompt injects [LOCKED] character details & negative prompt
      const veo = DEFAULT_AI_MODEL_REGISTRY.find((m) => m.id === 'google_veo')!;
      const veoOut = generatePromptForModel(veo, ctx);
      assert.equal(veoOut.mode, 'original');
      assert.ok(veoOut.characterInstructions.includes('[LOCKED]'));
      assert.ok(veoOut.formattedPrompt.includes(project.characters[0].name));
      assert.ok(veoOut.formattedPrompt.includes('Avoid:'));

      // Runway respects negativePromptSupport = false
      const runway = DEFAULT_AI_MODEL_REGISTRY.find((m) => m.id === 'runway')!;
      assert.equal(runway.negativePromptSupport, false);
      const runwayOut = generatePromptForModel(runway, ctx);
      assert.ok(runwayOut.negativePrompt.includes('positive visual phrasing'));

      // Reference recreation context keeps strict mode='recreation' separation
      const refCtx = buildContextFromReferenceShot(LOCKER_SHOT_PACKAGE, LOCKER_SHOT_PACKAGE.shots[0]);
      assert.equal(refCtx.mode, 'recreation');
      const flow = DEFAULT_AI_MODEL_REGISTRY.find((m) => m.id === 'google_flow')!;
      const flowOut = generatePromptForModel(flow, refCtx);
      assert.equal(flowOut.mode, 'recreation');
      assert.ok(flowOut.formattedPrompt.includes('REFERENCE RECREATION STUDY'));
    });
  });

  describe('6. Learn & Docs Handbook Completeness', () => {
    it('contains all 36 required chapters numbered 1 through 36 with full structured guidance', () => {
      assert.equal(HANDBOOK_CHAPTERS.length, 36);
      const ids = new Set<string>();
      HANDBOOK_CHAPTERS.forEach((chapter, index) => {
        assert.equal(chapter.number, index + 1);
        assert.ok(!ids.has(chapter.id), `Duplicate chapter ID: ${chapter.id}`);
        ids.add(chapter.id);
        assert.ok(chapter.title.length > 3);
        assert.ok(chapter.whatItDoes.length > 10);
        assert.ok(chapter.whyItExists.length > 10);
        assert.ok(chapter.mainSections.length >= 1);
        assert.ok(chapter.howToUse.length >= 1);
        assert.ok(chapter.practicalExample.length > 10);
        assert.ok(chapter.mistakesAndLimitations.length >= 1);
      });
    });
  });
});
