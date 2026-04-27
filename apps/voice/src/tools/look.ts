import { z } from 'zod';
import { generateJsonObject } from '../lib/json-llm.js';
import { activity, evtError } from '../ws/events.js';
import type { StoryTool, ToolContext } from './runtime.js';

const inputSchema = z.object({
  imageUrl: z.string().min(1).describe('http(s) URL or data: URL of the image to inspect.'),
  instruction: z.string().min(1).describe('What the Director wants to know about it.')
});

const outputSchema = z.object({
  summary: z.string().min(1),
  recognized: z.array(z.string()).default([]),
  changes: z.array(z.string()).default([]),
  confidence: z.number().min(0).max(1)
});

export type VisualAnalysisResult = z.infer<typeof outputSchema>;

const SYSTEM = `You are STORYBORN's Visual Reasoning agent. Look at the image, identify characters / props / setting elements you can recognise from the active world, and produce a compact structured analysis. Be honest about uncertainty (set confidence < 0.6 for ambiguous interpretations).`;

export const lookAtSceneTool: StoryTool<typeof inputSchema, VisualAnalysisResult | null> = {
  name: 'look_at_scene',
  description:
    'Analyse an uploaded image or a generated panel against the current world state. Inline.',
  mode: 'inline',
  inputSchema,
  async execute(input, ctx: ToolContext) {
    const act = activity('Panel');
    const world = ctx.canon.getWorld();
    const cast = ctx.canon.getCharacters();
    ctx.emit(act.start(`Analysing image: ${input.instruction.slice(0, 80)}`));
    try {
      const generated = await generateJsonObject(ctx.llm, {
        system: SYSTEM,
        prompt: [
          `Image (URL or data URL): ${input.imageUrl}`,
          `Instruction: ${input.instruction}`,
          world ? `Active world: ${world.title} — ${world.tone}` : '',
          cast.length ? `Known cast: ${cast.map((c) => c.name).join(', ')}` : ''
        ]
          .filter(Boolean)
          .join('\n'),
        schema: outputSchema,
        schemaName: 'VisualAnalysis',
        modelTier: 'visual',
        temperature: 0.4
      });
      ctx.emit(act.complete('Visual analysis ready.'));
      return generated;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      ctx.emit(act.fail(`Visual reasoning failed: ${message}`));
      ctx.emit(evtError('visual_failed', message));
      return null;
    }
  }
};
