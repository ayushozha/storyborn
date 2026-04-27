import { z } from 'zod';
import { videoProviderNameSchema } from './providers';

export const videoJobStatusSchema = z.enum([
  'queued',
  'processing',
  'ready',
  'failed',
  'canceled'
]);

export const videoJobSchema = z.object({
  id: z.string().min(1),
  provider: videoProviderNameSchema,
  model: z.string().min(1),
  status: videoJobStatusSchema,
  prompt: z.string().min(1),
  requestId: z.string().optional(),
  statusUrl: z.string().url().optional(),
  responseUrl: z.string().url().optional(),
  videoUrl: z.string().url().optional(),
  createdAt: z.string().datetime().or(z.string().min(1)),
  updatedAt: z.string().datetime().or(z.string().min(1)),
  durationMs: z.number().nonnegative().optional(),
  error: z.string().optional(),
  metadata: z.record(z.unknown()).optional()
});

export type VideoJobStatus = z.infer<typeof videoJobStatusSchema>;
export type VideoJob = z.infer<typeof videoJobSchema>;
