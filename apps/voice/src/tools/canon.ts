import type { CanonEvent } from '@storyborn/shared';
import { z } from 'zod';
import { activity, evtCanonUpdated, evtError } from '../ws/events.js';
import type { StoryTool, ToolContext } from './runtime.js';

const inputSchema = z.object({
  eventType: z.enum([
    'world_created',
    'character_created',
    'relationship_changed',
    'fact_changed',
    'twist_added',
    'panel_regenerated',
    'episode_exported'
  ]),
  subject: z.string().min(1),
  predicate: z.string().min(1),
  object: z.string().optional(),
  description: z.string().min(1),
  source: z.enum(['user_voice', 'user_text', 'agent', 'system']).default('user_voice'),
  previousValue: z.string().optional(),
  newValue: z.string().optional(),
  affectedPanelIds: z.array(z.string()).optional(),
  affectedCharacterIds: z.array(z.string()).optional()
});

export interface UpdateCanonResult {
  event: CanonEvent;
  affectedPanelIds: string[];
  affectedCharacterIds: string[];
  canonVersion: number;
}

export const updateCanonTool: StoryTool<typeof inputSchema, UpdateCanonResult | null> = {
  name: 'update_canon',
  description:
    'Commit a canon change (relationship, twist, fact). Inline — call when the user changes a story fact.',
  mode: 'inline',
  inputSchema,
  async execute(input, ctx: ToolContext) {
    const act = activity('Canon');
    ctx.emit(act.start(`Committing canon: ${input.description}`));
    try {
      const result = ctx.canon.applyCanon(input);
      ctx.emit(evtCanonUpdated(result.event));
      ctx.emit(
        act.complete(
          result.affectedPanelIds.length
            ? `Canon v${result.canonVersion}; ${result.affectedPanelIds.length} panel(s) marked.`
            : `Canon v${result.canonVersion} committed.`
        )
      );
      await ctx.canon.save();
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      ctx.emit(act.fail(`Canon update failed: ${message}`));
      ctx.emit(evtError('canon_failed', message));
      return null;
    }
  }
};
