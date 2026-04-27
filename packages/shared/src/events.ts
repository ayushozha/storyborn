import { z } from 'zod';
import { canonEventSchema } from './canon';
import { storyCharacterSchema } from './character';
import { storyPanelSchema } from './panel';
import { storySceneSchema } from './scene';
import { videoJobSchema } from './video';
import { storyWorldSchema } from './world';

export const voiceStateSchema = z.enum([
  'idle',
  'connecting',
  'listening',
  'thinking',
  'speaking',
  'generating',
  'error'
]);

export const agentNameSchema = z.enum([
  'Director',
  'World',
  'Character',
  'Scene',
  'Panel',
  'Voice',
  'Canon',
  'Safety',
  'Video',
  'Export'
]);

export const agentActivityStateSchema = z.enum([
  'queued',
  'running',
  'waiting',
  'completed',
  'failed',
  'fallback'
]);

export const agentActivityEventSchema = z.object({
  id: z.string().min(1),
  agent: agentNameSchema,
  state: agentActivityStateSchema,
  message: z.string().min(1),
  startedAt: z.string().datetime().or(z.string().min(1)).optional(),
  completedAt: z.string().datetime().or(z.string().min(1)).optional(),
  durationMs: z.number().nonnegative().optional(),
  relatedIds: z.array(z.string()).default([])
});

export const sessionReadyPayloadSchema = z.object({
  sessionId: z.string().min(1),
  resumed: z.boolean().default(false),
  capabilities: z
    .object({
      audioInput: z.boolean().default(false),
      textInput: z.boolean().default(true),
      imageUpload: z.boolean().default(false),
      exportCard: z.boolean().default(false)
    })
    .default({})
});

export const voiceStatePayloadSchema = z.object({
  state: voiceStateSchema,
  detail: z.string().optional()
});

export const transcriptDeltaPayloadSchema = z.object({
  id: z.string().min(1),
  speaker: z.enum(['user', 'director', 'system']),
  text: z.string().min(1),
  final: z.boolean().default(false),
  timestamp: z.string().datetime().or(z.string().min(1))
});

export const exportReadyPayloadSchema = z.object({
  artifactId: z.string().min(1),
  url: z.string().url().optional(),
  json: z.unknown().optional(),
  createdAt: z.string().datetime().or(z.string().min(1))
});

export const errorPayloadSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  recoverable: z.boolean().default(true)
});

export const serverEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('session.ready'), payload: sessionReadyPayloadSchema }),
  z.object({ type: z.literal('voice.state'), payload: voiceStatePayloadSchema }),
  z.object({ type: z.literal('transcript.delta'), payload: transcriptDeltaPayloadSchema }),
  z.object({ type: z.literal('agent.activity'), payload: agentActivityEventSchema }),
  z.object({ type: z.literal('world.updated'), payload: storyWorldSchema }),
  z.object({ type: z.literal('characters.updated'), payload: z.array(storyCharacterSchema) }),
  z.object({ type: z.literal('scene.updated'), payload: storySceneSchema }),
  z.object({ type: z.literal('panel.updated'), payload: storyPanelSchema }),
  z.object({ type: z.literal('video.updated'), payload: videoJobSchema }),
  z.object({ type: z.literal('canon.updated'), payload: canonEventSchema }),
  z.object({ type: z.literal('export.ready'), payload: exportReadyPayloadSchema }),
  z.object({ type: z.literal('error'), payload: errorPayloadSchema })
]);

export const clientEventSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('session.start'),
    payload: z.object({
      resumeSessionId: z.string().optional(),
      audio: z.boolean().default(false)
    })
  }),
  z.object({ type: z.literal('session.stop'), payload: z.object({ reason: z.string().optional() }).default({}) }),
  z.object({ type: z.literal('story.direction'), payload: z.object({ text: z.string().min(1) }) }),
  z.object({
    type: z.literal('ui.response'),
    payload: z.object({ requestId: z.string().min(1), selectedOptionId: z.string().min(1) })
  }),
  z.object({
    type: z.literal('panel.regenerate'),
    payload: z.object({ panelId: z.string().min(1), reason: z.string().optional() })
  }),
  z.object({
    type: z.literal('asset.uploaded'),
    payload: z.object({
      assetId: z.string().min(1),
      url: z.string().url().or(z.string().startsWith('blob:')).or(z.string().startsWith('data:')),
      mimeType: z.string().min(1)
    })
  }),
  z.object({
    type: z.literal('voice.audio.chunk'),
    payload: z.object({
      mimeType: z.string().min(1),
      dataBase64: z.string().min(1),
      sequence: z.number().int().nonnegative()
    })
  }),
  z.object({ type: z.literal('voice.audio.end'), payload: z.object({}).default({}) }),
  z.object({
    type: z.literal('export.request'),
    payload: z.object({ format: z.enum(['card', 'json', 'trailer']) })
  })
]);

export type VoiceState = z.infer<typeof voiceStateSchema>;
export type AgentName = z.infer<typeof agentNameSchema>;
export type AgentActivityState = z.infer<typeof agentActivityStateSchema>;
export type AgentActivityEvent = z.infer<typeof agentActivityEventSchema>;
export type SessionReadyPayload = z.infer<typeof sessionReadyPayloadSchema>;
export type VoiceStatePayload = z.infer<typeof voiceStatePayloadSchema>;
export type TranscriptDeltaPayload = z.infer<typeof transcriptDeltaPayloadSchema>;
export type ExportReadyPayload = z.infer<typeof exportReadyPayloadSchema>;
export type ErrorPayload = z.infer<typeof errorPayloadSchema>;
export type ServerEvent = z.infer<typeof serverEventSchema>;
export type ClientEvent = z.infer<typeof clientEventSchema>;

export function parseServerEvent(input: unknown): ServerEvent {
  return serverEventSchema.parse(input);
}
