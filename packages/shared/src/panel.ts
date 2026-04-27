import { z } from 'zod';
import { imageProviderNameSchema } from './providers';

export const panelStatusSchema = z.enum(['empty', 'queued', 'generating', 'ready', 'regenerating', 'failed']);
export const panelLayoutSchema = z.enum(['full', 'half', 'third', 'quarter']);
export const cameraAngleSchema = z.enum(['wide', 'medium', 'close', 'extreme-close', 'over-shoulder']);

export const speechBubbleSchema = z.object({
  id: z.string().min(1),
  characterId: z.string().optional(),
  text: z.string().min(1),
  x: z.number().min(0).max(1).default(0.5),
  y: z.number().min(0).max(1).default(0.2)
});

export const storyPanelSchema = z.object({
  id: z.string().min(1),
  sceneId: z.string().min(1),
  order: z.number().int().positive(),
  layout: panelLayoutSchema,
  status: panelStatusSchema.default('ready'),
  prompt: z.string().optional(),
  imageUrl: z.string().url().or(z.string().startsWith('data:')).optional(),
  caption: z.string().optional(),
  speechBubbles: z.array(speechBubbleSchema).default([]),
  cameraAngle: cameraAngleSchema.optional(),
  mood: z.string().optional(),
  provider: imageProviderNameSchema.optional(),
  modelId: z.string().optional(),
  affectedByCanonEventId: z.string().optional(),
  generatedAt: z.string().datetime().or(z.string().min(1)).optional(),
  error: z.string().optional()
});

export type PanelStatus = z.infer<typeof panelStatusSchema>;
export type SpeechBubble = z.infer<typeof speechBubbleSchema>;
export type StoryPanel = z.infer<typeof storyPanelSchema>;
