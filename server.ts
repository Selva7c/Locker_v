import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { validateYoutubeUrl } from './src/utils/shotLogic';
import type { ShotPackage } from './src/types/shotPackage';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const SHOT_PACKAGE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    aspect_ratio: { type: 'string' },
    total_duration_s: { type: 'number' },
    total_runtime_label: { type: 'string' },
    style_and_continuity_bible: {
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
    'style_and_continuity_bible',
    'shots',
    'master_stitch_notes',
  ],
};

function createGeminiClient() {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/analyze-video', async (req, res) => {
    const rawUrl = typeof req.body?.youtubeUrl === 'string' ? req.body.youtubeUrl : '';
    const targetSyntax =
      typeof req.body?.targetSyntax === 'string' && req.body.targetSyntax.trim()
        ? req.body.targetSyntax.trim().slice(0, 120)
        : 'General / Seedance 2.0 compatible';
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

    const prompt = [
      'You are a senior AI film director and reverse-prompt engineer.',
      'Analyze this video from start to finish and output a structured shot-by-shot reconstruction package strictly matching the JSON schema.',
      'Rules:',
      '- Describe only what is visually and audibly observable; never claim recovered original prompts or seeds.',
      '- Split on every meaningful cut, camera change, or beat transition.',
      '- Keep character wardrobe, face/build, lighting, and set attributes locked via style_and_continuity_bible.',
      '- Avoid vague buzzwords unless paired with concrete lens, lighting, surface, and motion cues.',
      '- If any segment is obscured, blurred, or too fast to verify, include a concise note in uncertain_flags rather than guessing.',
      `Target generator syntax: ${targetSyntax}`,
      `Generation mode: ${mode}`,
    ].join('\n');

    const ai = createGeminiClient();
    const models = ['gemini-3.5-flash-lite', 'gemini-helium', 'gemini-4-hydrogen'];
    let lastError: unknown = null;

    for (const model of models) {
      try {
        const interaction = await ai.interactions.create({
          model,
          input: [
            {
              type: 'video',
              uri: check.normalizedUrl,
            } as unknown as { type: 'text'; text: string },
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
        const shotPackage: ShotPackage = {
          id: `yt-${check.videoId}-${Date.now()}`,
          title: parsed.title || `YouTube Video (${check.videoId})`,
          source_url: check.normalizedUrl,
          aspect_ratio: parsed.aspect_ratio || '16:9',
          total_duration_s: Number(parsed.total_duration_s) || 0,
          total_runtime_label: parsed.total_runtime_label || '00:00',
          target_generator_syntax: targetSyntax,
          mode,
          created_at: new Date().toISOString(),
          style_and_continuity_bible: parsed.style_and_continuity_bible,
          shots: Array.isArray(parsed.shots) ? parsed.shots : [],
          master_stitch_notes: parsed.master_stitch_notes,
        };

        res.json({ package: shotPackage, model });
        return;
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

    const status =
      typeof lastError === 'object' && lastError !== null && 'status' in lastError
        ? Number((lastError as { status?: number }).status)
        : 500;
    const message =
      lastError instanceof Error
        ? lastError.message
        : 'Video analysis service temporarily unavailable.';

    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: message,
    });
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
