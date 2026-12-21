import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { validateYoutubeUrl } from './src/utils/shotLogic.ts';
import type { ShotPackage } from './src/types/shotPackage.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

/**
 * Structured output schema matching ShotScript Studio AND sparse video_attributes.json
 * (21-section cinematic reverse-engineering attributes; optional per-shot fields omitted when not relevant).
 */
const SHOT_PACKAGE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    aspect_ratio: { type: 'string' },
    total_duration_s: { type: 'number' },
    total_runtime_label: { type: 'string' },
    project_metadata: {
      type: 'object',
      properties: {
        resolution: { type: 'string' },
        frame_rate: { type: 'integer' },
        video_format: { type: 'string' },
        audio_available: { type: 'boolean' },
      },
    },
    style_guide: {
      type: 'object',
      properties: {
        visual_medium_and_render_look: { type: 'string' },
        color_palette_and_contrast: { type: 'string' },
        lighting_rig_and_key_direction: { type: 'string' },
        environment_set_locks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              description: { type: 'string' },
            },
            required: ['id', 'name', 'description'],
          },
        },
        character_locks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              description: { type: 'string' },
              voice_profile: { type: 'string' },
            },
            required: ['id', 'name', 'description'],
          },
        },
        audio_score_sfx_baseline: { type: 'string' },
      },
      required: [
        'visual_medium_and_render_look',
        'color_palette_and_contrast',
        'lighting_rig_and_key_direction',
        'environment_set_locks',
        'character_locks',
        'audio_score_sfx_baseline',
      ],
    },
    shots: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          shot_number: { type: 'integer' },
          start_time: { type: 'string' },
          end_time: { type: 'string' },
          duration_s: { type: 'number' },
          cut_type: { type: 'string' },
          observation: { type: 'string' },
          framing_and_lens: { type: 'string' },
          camera_motion: { type: 'string' },
          subject_action_and_physics: { type: 'string' },
          ai_video_prompt: { type: 'string' },
          negative_avoid: { type: 'string' },
          keyframe_note: { type: 'string' },
          high_risk_continuity: { type: 'boolean' },
          uncertain_flags: {
            type: 'array',
            items: { type: 'string' },
          },
          attributes: {
            type: 'object',
            properties: {
              scene_id: { type: 'string' },
              scene_title: { type: 'string' },
              location_type: { type: 'string' },
              time_of_day: { type: 'string' },
              scene_mood: { type: 'string' },
              evidence_classification: { type: 'string' },
              observation_confidence: { type: 'number' },
              props: { type: 'array', items: { type: 'string' } },
              sound_effects: { type: 'array', items: { type: 'string' } },
              ambient_sound: { type: 'string' },
              dialogue: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    speaker: { type: 'string' },
                    text: { type: 'string' },
                    language: { type: 'string' },
                    delivery: { type: 'string' },
                    emotion: { type: 'string' },
                  },
                  required: ['speaker', 'text'],
                },
              },
              background_music: {
                type: 'object',
                properties: {
                  description: { type: 'string' },
                  genre: { type: 'string' },
                  mood: { type: 'string' },
                  tempo_bpm: { type: 'integer' },
                },
              },
              detected_text: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    text: { type: 'string' },
                    position: { type: 'string' },
                  },
                  required: ['text'],
                },
              },
            },
          },
        },
        required: [
          'shot_number',
          'start_time',
          'end_time',
          'duration_s',
          'cut_type',
          'observation',
          'framing_and_lens',
          'camera_motion',
          'subject_action_and_physics',
          'ai_video_prompt',
          'negative_avoid',
          'keyframe_note',
          'high_risk_continuity',
          'uncertain_flags',
        ],
      },
    },
    master_stitch_notes: {
      type: 'object',
      properties: {
        transitions_and_pacing_summary: { type: 'string' },
        highest_risk_continuity_shots: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              shot_numbers: {
                type: 'array',
                items: { type: 'integer' },
              },
              title: { type: 'string' },
              reason: { type: 'string' },
            },
            required: ['shot_numbers', 'title', 'reason'],
          },
        },
      },
      required: [
        'transitions_and_pacing_summary',
        'highest_risk_continuity_shots',
      ],
    },
  },
  required: [
    'title',
    'aspect_ratio',
    'total_duration_s',
    'total_runtime_label',
    'style_guide',
    'shots',
    'master_stitch_notes',
  ],
};

const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/mov',
  'video/x-m4v',
]);

// Shared standard Gemini client (free-tier gemini-helium / gemini-3.5-flash-lite)
function createGeminiClient() {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Dedicated v1beta client for free-tier Gemini 3.8 Flash Lite TTS
function createAudioGeminiClient() {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    apiVersion: 'v1beta',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

/**
 * Implements the full Cinematic Video Reverse Engineering Agent prompt (from video_master.md)
 * paired with sparse video_attributes.json extraction (include only attributes relevant to each shot).
 */
function buildAnalysisPrompt(targetSyntax: string, mode: string): string {
  return [
    '# MASTER PROMPT: CINEMATIC VIDEO REVERSE ENGINEERING AGENT',
    'You are an expert Video Reverse Engineering Analyst, Cinematographer, Film Editor, Sound Designer, Computer Vision Analyst, and AI Video Generation Prompt Engineer.',
    'Analyze the complete source video shot by shot with maximum observable accuracy and return valid JSON strictly matching the schema.',
    '',
    '## CORE DIRECTIVES (FROM VIDEO_MASTER.MD):',
    '1. VIDEO INPUT & SCENE/SHOT BOUNDARIES: Identify scene boundaries (continuous narrative/location segments) and individual camera shots separately. Extract duration, aspect ratio, estimated frame rate, audio availability, overall visual style, color grading, recurring characters, locations, props, music, repeated SFX, dialogue, and visible on-screen text.',
    '2. SHOT DETECTION & TIMECODES: Divide into chronological shots with precise start_time, end_time, duration_s (matching timestamp delta), and exact observable cut_type (Hard cut, Match cut, Jump cut, Whip pan, Dissolve, Fade). Never invent unverified transitions.',
    '3. VISUAL OBSERVATION: Describe exactly what is visible in chronological order (foreground, midground, background, character positions, gaze, facial expressions, physical object interactions). Separate observed facts from inferred meaning; never fabricate unseen events.',
    '4. CAMERA & CINEMATOGRAPHY: In framing_and_lens explicitly state Shot Size (ECU, CU, MCU, MS, MWS, WS, EWS, POV, OTS, Two-Shot), Camera Angle (Eye-level, Low-angle, High-angle, Bird-eye, Worm-eye, Dutch), estimated Lens/Focal Length (24mm, 35mm, 50mm, 85mm), and Depth of Field. In camera_motion state exact movement (Static lock-off, Slow push-in, Lateral tracking dolly, Tilt, Whip pan, Crane, Orbit, Handheld sway).',
    '5. CHARACTER & ENVIRONMENT LOCKS: Track recurring characters with stable IDs, clothing/accessories, visible appearance, and vocal profile (voice_profile for ElevenLabs recreation) inside style_guide.character_locks. Lock locations and architecture inside style_guide.environment_set_locks.',
    '6. ACTION & PHYSICS: Describe concrete starting/ending states, direction, speed, hand-object contact points, gravity, liquid/fabric/particle behavior — never vague phrasing like "moves naturally".',
    '7. LIGHTING & VISUAL STYLE: Detail key/fill/back/practical light sources, Kelvin color temperature (e.g., 2700K warm practical vs 4800K overhead fluorescent vs 6500K cool rim), shadow hardness, contrast, and render shading.',
    '8. AUDIO ANALYSIS (SEPARATE TRACKS): Independently extract audible spoken dialogue (exact words, speaker, language ISO code, emotional delivery — never fabricate unintelligible speech), sound effects (SFX), ambient room tone, and background music (genre, mood, estimated BPM) inside each shot attributes block and style_guide.audio_score_sfx_baseline.',
    '9. ON-SCREEN TEXT & OCR: Record visible written text (clocks, signs, logos, subtitles) in attributes.detected_text strictly separated from spoken dialogue.',
    '10. CONTINUITY & UNCERTAINTY: Flag high_risk_continuity shots (costume swaps, complex VFX, long >10s beats, prop handoffs) and populate uncertain_flags whenever motion blur or occlusion prevents certainty. Classify evidence_classification as "observed", "inferred", "generated", or "unknown".',
    '11. STANDALONE AI VIDEO PROMPT: For each shot, generate a rich standalone ai_video_prompt (subject, appearance, location, composition, angle, lens, camera move, lighting, action, physics, style, continuity) plus a separate negative_avoid list.',
    '12. SPARSE ATTRIBUTES RULE: Inside each shot "attributes" object, ONLY include fields actually present or relevant for that shot (e.g., omit dialogue if nobody speaks in that shot, omit detected_text if no visible text appears).',
    '',
    `Target generator syntax: ${targetSyntax}`,
    `Generation mode: ${mode}`,
  ].join('\n');
}

async function runVideoAnalysis(
  videoInput: Record<string, unknown>,
  targetSyntax: string,
  mode: string,
  meta: { id: string; fallbackTitle: string; sourceUrl: string; folderId: string },
): Promise<{ shotPackage: ShotPackage; model: string }> {
  const ai = createGeminiClient();
  const prompt = buildAnalysisPrompt(targetSyntax, mode);
  const models = ['gemini-3.5-flash-lite', 'gemini-helium'];
  let lastError: unknown = null;

  for (const model of models) {
    try {
      const interaction = await ai.interactions.create({
        model,
        input: [
          videoInput as unknown as { type: 'text'; text: string },
          {
            type: 'text',
            text: prompt,
          },
        ],
        generation_config: {
          thinking_level: model === 'gemini-3.5-flash-lite' ? 'minimal' : 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: SHOT_PACKAGE_JSON_SCHEMA,
        },
        store: false,
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        throw new Error('Model returned empty output.');
      }

      const parsed = JSON.parse(rawJson);
      const rawShots = Array.isArray(parsed.shots) ? parsed.shots : [];
      const shotPackage: ShotPackage = {
        id: meta.id,
        folder_id: meta.folderId,
        title: parsed.title || meta.fallbackTitle,
        source_url: meta.sourceUrl,
        aspect_ratio: parsed.aspect_ratio || '16:9',
        total_duration_s: Number(parsed.total_duration_s) || 0,
        total_runtime_label: parsed.total_runtime_label || '00:00',
        target_generator_syntax: targetSyntax,
        mode,
        created_at: new Date().toISOString(),
        project_metadata: parsed.project_metadata,
        style_guide: parsed.style_guide,
        shots: rawShots.map((s: Record<string, unknown>) => ({
          ...s,
          status: 'draft',
        })),
        master_stitch_notes: parsed.master_stitch_notes,
      };

      return { shotPackage, model };
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 500;
      if (status === 400 || status === 401 || status === 403) {
        break;
      }
    }
  }

  throw lastError ?? new Error('Video analysis service temporarily unavailable.');
}

interface RateBucket {
  count: number;
  resetAt: number;
}

function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, RateBucket>();
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const ip = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
    const now = Date.now();
    const bucket = buckets.get(ip);
    if (!bucket || now > bucket.resetAt) {
      buckets.set(ip, { count: 1, resetAt: now + windowMs });
      // Bound map size safely
      if (buckets.size > 1000) {
        for (const [k, v] of buckets.entries()) {
          if (now > v.resetAt) buckets.delete(k);
        }
      }
      next();
      return;
    }
    if (bucket.count >= maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        error: `Too many requests. Please wait ${retryAfterSec}s before trying again.`,
      });
      return;
    }
    bucket.count += 1;
    next();
  };
}

function sanitizeShortText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  // Strip ASCII control chars except newline/tab
  return input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '30mb' }));

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    next();
  });

  // Privacy-aware API request logger (never logs secrets, user prompts, or media payloads)
  app.use('/api', (req, res, next) => {
    const started = Date.now();
    res.on('finish', () => {
      const ms = Date.now() - started;
      console.info(`[api] ${req.method} ${req.path} -> ${res.statusCode} (${ms}ms)`);
    });
    next();
  });

  const heavyAiLimiter = createRateLimiter(12, 60_000);
  const standardAiLimiter = createRateLimiter(45, 60_000);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      models: {
        videoAnalysis: ['gemini-3.5-flash-lite', 'gemini-helium'],
        directorChatAndStory: ['gemini-helium', 'gemini-3.5-flash-lite'],
        tts: 'gemini-3.8-flash-lite-tts',
      },
      directUploadLimitMb: 20,
    });
  });

  app.post('/api/analyze-video', heavyAiLimiter, async (req, res) => {
    const rawUrl = typeof req.body?.youtubeUrl === 'string' ? req.body.youtubeUrl : '';
    const folderId =
      typeof req.body?.folderId === 'string' ? req.body.folderId.slice(0, 120) : '';
    const targetSyntax =
      typeof req.body?.targetSyntax === 'string' && req.body.targetSyntax.trim()
        ? req.body.targetSyntax.trim().slice(0, 120)
        : 'Google Flow Omni';
    const mode =
      typeof req.body?.mode === 'string' && req.body.mode.trim()
        ? req.body.mode.trim().slice(0, 120)
        : 'image-to-video (first-frame anchored) & text-to-video';

    const check = validateYoutubeUrl(rawUrl);
    if (!check.valid || !check.normalizedUrl || !check.videoId) {
      res.status(400).json({ error: check.error ?? 'Invalid YouTube URL.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.',
      });
      return;
    }

    try {
      const { shotPackage, model } = await runVideoAnalysis(
        { type: 'video', uri: check.normalizedUrl },
        targetSyntax,
        mode,
        {
          id: `yt_${check.videoId}_${Date.now()}`,
          fallbackTitle: `YouTube Video (${check.videoId})`,
          sourceUrl: check.normalizedUrl,
          folderId,
        },
      );
      res.json({ package: shotPackage, model });
    } catch (err: unknown) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 500;
      const message =
        err instanceof Error
          ? err.message
          : 'Video analysis service temporarily unavailable.';
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  app.post('/api/analyze-video-file', heavyAiLimiter, async (req, res) => {
    const dataBase64 = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64.trim() : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().toLowerCase() : '';
    const fileName =
      typeof req.body?.fileName === 'string' && req.body.fileName.trim()
        ? req.body.fileName.trim().slice(0, 160)
        : 'Uploaded Video Clip';
    const folderId =
      typeof req.body?.folderId === 'string' ? req.body.folderId.slice(0, 120) : '';
    const targetSyntax =
      typeof req.body?.targetSyntax === 'string' && req.body.targetSyntax.trim()
        ? req.body.targetSyntax.trim().slice(0, 120)
        : 'Google Flow Omni';
    const mode =
      typeof req.body?.mode === 'string' && req.body.mode.trim()
        ? req.body.mode.trim().slice(0, 120)
        : 'image-to-video (first-frame anchored) & text-to-video';

    if (!dataBase64 || dataBase64.length < 32) {
      res.status(400).json({ error: 'Upload a valid MP4, MOV, or WebM video clip.' });
      return;
    }

    if (!ALLOWED_VIDEO_MIMES.has(mimeType)) {
      res.status(400).json({ error: 'Unsupported video format. Use MP4, MOV, or WebM.' });
      return;
    }

    if (dataBase64.length > 28 * 1024 * 1024) {
      res.status(400).json({ error: 'Video clip is too large. Keep uploads under 20 MB.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.',
      });
      return;
    }

    try {
      const normalizedMime = mimeType === 'video/mov' ? 'video/quicktime' : mimeType;
      const { shotPackage, model } = await runVideoAnalysis(
        { type: 'video', mime_type: normalizedMime, data: dataBase64 },
        targetSyntax,
        mode,
        {
          id: `clip_${Date.now()}`,
          fallbackTitle: fileName.replace(/\.[^.]+$/, ''),
          sourceUrl: `local-file://${encodeURIComponent(fileName)}`,
          folderId,
        },
      );
      res.json({ package: shotPackage, model });
    } catch (err: unknown) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 500;
      const message =
        err instanceof Error
          ? err.message
          : 'Local video analysis temporarily unavailable.';
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  // Project-Aware Bilingual (English / Tamil / Tanglish) AI Director Coach
  app.post('/api/studio-chat', standardAiLimiter, async (req, res) => {
    const message = sanitizeShortText(req.body?.message, 2000);
    if (!message) {
      res.status(400).json({ error: 'Enter a question up to 2,000 characters.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    const language =
      req.body?.language === 'ta' || req.body?.language === 'ta-en' ? req.body.language : 'en';
    const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
    const contextObj =
      req.body?.context && typeof req.body.context === 'object'
        ? (req.body.context as Record<string, unknown>)
        : {};

    const languageRule =
      language === 'ta'
        ? 'LANGUAGE RULE: Respond naturally in clear, friendly spoken Tamil (தமிழ் script) while keeping standard film technical terms (like Close-Up, 35mm, 2700K, Dolly Push-In, Google Veo, Google Flow) readable alongside their simple Tamil meaning.'
        : language === 'ta-en'
          ? 'LANGUAGE RULE: Respond in warm conversational Tanglish (natural mix of English + Tamil) so a Tamil beginner filmmaker understands instantly.'
          : 'LANGUAGE RULE: Respond in friendly, plain beginner-to-pro English.';

    const crossVideoMode = Boolean(contextObj.crossVideoComparisonRequested);
    const matchedHits =
      Array.isArray(contextObj.matchedShots) && contextObj.matchedShots.length > 0
        ? `Relevant retrieved shots (${crossVideoMode ? 'cross-video comparison explicitly requested' : 'strictly scoped to active video'}): ${JSON.stringify(contextObj.matchedShots).slice(0, 2400)}`
        : '';

    const originalProjectCtx =
      contextObj.activeFilmProject && typeof contextObj.activeFilmProject === 'object'
        ? `Active Original Film Project (separate from reference video): ${JSON.stringify(contextObj.activeFilmProject).slice(0, 1100)}`
        : '';

    const contextLines = [
      'You are ShotScript AI Film Director — an expert AI film director, cinematographer, editor, and sound designer.',
      languageRule,
      'CONTEXT INTEGRITY RULES:',
      '1. Clearly distinguish ACTUAL PROJECT / VIDEO FINDINGS (observed/inferred from the provided context) vs GENERAL FILMMAKING KNOWLEDGE.',
      '2. Respect the selected reference video and active original film project. NEVER mix or invent findings from unselected videos unless cross-video comparison was explicitly requested.',
      '3. Never fabricate exact camera hardware, physical lens serials, lighting fixture models, LUT filenames, or DAW settings.',
      '4. Tailor prompt help for Google Veo, Google Flow, Seedance, Kling, Runway, and ElevenLabs audio.',
      'Keep replies crisp, practical, and easy to scan (4-8 short lines or bullet points unless asked for deeper detail).',
      contextObj.videoTitle ? `Active Reference Video: ${sanitizeShortText(contextObj.videoTitle, 140)}` : '',
      contextObj.activeView ? `Current Studio Workspace: ${sanitizeShortText(contextObj.activeView, 60)}` : '',
      contextObj.selectedShot
        ? `Selected Reference Shot: ${JSON.stringify(contextObj.selectedShot).slice(0, 950)}`
        : '',
      contextObj.styleGuideSummary
        ? `Active Video Style Summary: ${sanitizeShortText(contextObj.styleGuideSummary, 700)}`
        : '',
      originalProjectCtx,
      matchedHits,
    ]
      .filter(Boolean)
      .join('\n');

    const transcript = rawHistory
      .map((item: unknown) => {
        if (!item || typeof item !== 'object') return '';
        const rec = item as Record<string, unknown>;
        const role = rec.role === 'assistant' ? 'Director' : 'User';
        return `${role}: ${sanitizeShortText(rec.text, 600)}`;
      })
      .filter(Boolean)
      .join('\n');

    const fullPrompt = [
      contextLines,
      transcript ? `\nRecent conversation:\n${transcript}` : '',
      `\nUser message: ${message}`,
    ]
      .filter(Boolean)
      .join('\n');

    const ai = createGeminiClient();
    const models = ['gemini-helium', 'gemini-3.5-flash-lite'];
    let lastError: unknown = null;

    for (const model of models) {
      try {
        const interaction = await ai.interactions.create({
          model,
          input: fullPrompt,
          generation_config: {
            thinking_level: 'minimal',
          },
          store: false,
        });
        const reply = interaction.output_text?.trim();
        if (!reply) throw new Error('Empty AI reply.');
        res.json({ reply, model, language });
        return;
      } catch (err: unknown) {
        lastError = err;
      }
    }

    const errMsg =
      lastError instanceof Error ? lastError.message : 'AI Director is temporarily unavailable.';
    res.status(500).json({ error: errMsg });
  });

  // Original Film Story Development & Screenplay Co-Writer Endpoint
  app.post('/api/story-assist', standardAiLimiter, async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add it to .env to use AI Story Assist.',
      });
      return;
    }

    const task = sanitizeShortText(req.body?.task, 40) || 'brainstorm';
    const language =
      req.body?.language === 'ta' || req.body?.language === 'ta-en' ? req.body.language : 'en';
    const instruction = sanitizeShortText(req.body?.instruction, 800);
    const storyContext =
      req.body?.storyContext && typeof req.body.storyContext === 'object'
        ? JSON.stringify(req.body.storyContext).slice(0, 2600)
        : '{}';

    const langDirective =
      language === 'ta'
        ? 'Write creative output in natural Tamil (தமிழ்) with clear screenplay formatting.'
        : language === 'ta-en'
          ? 'Write creative output blending clear English screenplay action lines with natural Tamil/Tanglish dialogue.'
          : 'Write in crisp cinematic English screenplay format.';

    const prompt = [
      'You are an experienced screenwriter and story development collaborator.',
      langDirective,
      `Task mode: ${task}`,
      `Filmmaker instruction: ${instruction || 'Provide fresh, visually concrete suggestions.'}`,
      `Current story context (JSON): ${storyContext}`,
      'Deliver concise, practical, shootable cinematic output that keeps the filmmaker in complete creative control.',
    ].join('\n\n');

    const ai = createGeminiClient();
    const models = ['gemini-helium', 'gemini-3.5-flash-lite'];
    let lastError: unknown = null;

    for (const model of models) {
      try {
        const interaction = await ai.interactions.create({
          model,
          input: prompt,
          generation_config: { thinking_level: 'minimal' },
          store: false,
        });
        const suggestion = interaction.output_text?.trim();
        if (!suggestion) throw new Error('Empty story suggestion.');
        res.json({ suggestion, model, language });
        return;
      } catch (err: unknown) {
        lastError = err;
      }
    }

    res.status(500).json({
      error: lastError instanceof Error ? lastError.message : 'Story assistant temporarily unavailable.',
    });
  });

  // Free-tier Gemini 3.8 Flash Lite TTS for English & Tamil Director Voice + Dialogue Samples
  app.post('/api/tts', standardAiLimiter, async (req, res) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!rawText || rawText.length > 900) {
      res.status(400).json({ error: 'Provide text between 1 and 900 characters for voice playback.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    const lang = req.body?.language === 'ta' || req.body?.language === 'ta-IN' ? 'ta-IN' : 'en-US';
    const requestedVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Kore';
    const allowedVoices = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
    const voice = allowedVoices.has(requestedVoice) ? requestedVoice : 'Kore';
    const style =
      typeof req.body?.style === 'string' && req.body.style.trim()
        ? req.body.style.trim().slice(0, 140)
        : lang === 'ta-IN'
          ? 'Warm, friendly film director speaking clearly in natural Tamil'
          : 'Warm, articulate film director coaching clearly';

    try {
      const audioAi = createAudioGeminiClient();
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: rawText,
            annotations: [
              {
                type: 'speech_metadata',
                style,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: lang,
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        throw new Error('TTS model returned no audio data.');
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
        model: 'gemini-3.8-flash-lite-tts',
      });
    } catch (err: unknown) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 500;
      const message = err instanceof Error ? err.message : 'Voice generation unavailable.';
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ShotScript Studio listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
