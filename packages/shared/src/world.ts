import { z } from 'zod';

export const storyWorldSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  genre: z.array(z.string()).default([]),
  tone: z.string().min(1),
  logline: z.string().min(1),
  rules: z.array(z.string()).default([]),
  factions: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        description: z.string().min(1)
      })
    )
    .default([]),
  locations: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        description: z.string().min(1)
      })
    )
    .default([]),
  visualStyle: z.string().optional(),
  canonVersion: z.number().int().nonnegative(),
  createdAt: z.string().datetime().or(z.string().min(1))
});

export type StoryWorld = z.infer<typeof storyWorldSchema>;
