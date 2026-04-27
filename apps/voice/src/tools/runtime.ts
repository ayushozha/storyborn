import type { ImageProvider, LlmProvider, VideoProvider } from '@storyborn/providers';
import type { ServerEvent } from '@storyborn/shared';
import type { CanonStore } from '../canon/store.js';

export type EmitFn = (event: ServerEvent) => void;

export interface ToolContext {
  sessionId: string;
  llm: LlmProvider;
  image: ImageProvider;
  imageEdit: ImageProvider;
  video?: VideoProvider;
  canon: CanonStore;
  emit: EmitFn;
  abortSignal?: AbortSignal;
}

export type ToolMode = 'inline' | 'background';

import type { z } from 'zod';

export interface StoryTool<I extends z.ZodTypeAny, O> {
  readonly name: string;
  readonly description: string;
  readonly mode: ToolMode;
  readonly inputSchema: I;
  execute(input: z.infer<I>, ctx: ToolContext): Promise<O>;
}
