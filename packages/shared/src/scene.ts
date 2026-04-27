import { z } from 'zod';
import { storyPanelSchema } from './panel';

export const dialogueLineSchema = z.object({
  id: z.string().min(1),
  characterId: z.string().optional(),
  speaker: z.string().min(1),
  text: z.string().min(1),
  direction: z.string().optional()
});

export const storySceneSchema = z.object({
  id: z.string().min(1),
  worldId: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  emotionalGoal: z.string().optional(),
  beats: z.array(z.string()).default([]),
  cameraDirection: z.string().optional(),
  dialogue: z.array(dialogueLineSchema).default([]),
  panels: z.array(storyPanelSchema).default([]),
  updatedAt: z.string().datetime().or(z.string().min(1)).optional()
});

export type DialogueLine = z.infer<typeof dialogueLineSchema>;
export type StoryScene = z.infer<typeof storySceneSchema>;
