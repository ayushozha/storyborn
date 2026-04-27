import { z } from 'zod';

export const characterRoleSchema = z.enum(['hero', 'rival', 'mentor', 'villain', 'side']);

export const characterRelationshipSchema = z.object({
  targetCharacterId: z.string().min(1),
  label: z.string().min(1),
  canonVersion: z.number().int().nonnegative().optional()
});

export const storyCharacterSchema = z.object({
  id: z.string().min(1),
  worldId: z.string().min(1),
  name: z.string().min(1),
  role: characterRoleSchema,
  visualDescription: z.string().min(1),
  visualPromptSuffix: z.string().optional(),
  personality: z.string().optional(),
  secret: z.string().optional(),
  motivation: z.string().min(1),
  voiceStyle: z.string().min(1),
  relationships: z.array(characterRelationshipSchema).default([])
});

export type CharacterRole = z.infer<typeof characterRoleSchema>;
export type CharacterRelationship = z.infer<typeof characterRelationshipSchema>;
export type StoryCharacter = z.infer<typeof storyCharacterSchema>;
