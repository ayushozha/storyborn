import { z } from 'zod';

export const canonEventTypeSchema = z.enum([
  'world_created',
  'character_created',
  'relationship_changed',
  'fact_changed',
  'twist_added',
  'panel_regenerated',
  'episode_exported'
]);

export const canonSourceSchema = z.enum(['user_voice', 'user_text', 'agent', 'system']);

export const canonEventSchema = z.object({
  id: z.string().min(1),
  worldId: z.string().min(1),
  version: z.number().int().positive(),
  eventType: canonEventTypeSchema,
  subject: z.string().min(1),
  predicate: z.string().min(1),
  object: z.string().optional(),
  description: z.string().min(1),
  source: canonSourceSchema,
  previousValue: z.string().optional(),
  newValue: z.string().optional(),
  affectedPanelIds: z.array(z.string()).default([]),
  affectedCharacterIds: z.array(z.string()).default([]),
  timestamp: z.string().datetime().or(z.string().min(1))
});

export type CanonEventType = z.infer<typeof canonEventTypeSchema>;
export type CanonEvent = z.infer<typeof canonEventSchema>;
