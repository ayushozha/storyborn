import { type StoryScene } from '@storyborn/shared';
import { z } from 'zod';
import { newDialogueId, newSceneId } from '../ids.js';
import { generateJsonObject } from '../lib/json-llm.js';
import { activity, evtError, evtSceneUpdated } from '../ws/events.js';
import type { StoryTool, ToolContext } from './runtime.js';

const inputSchema = z.object({
  premise: z.string().optional().describe('Director-provided scene premise.'),
  emotionalGoal: z.string().optional()
});

/* GLM returns wildly different shapes for "scene"; we accept aliases at every
 * level and normalize after parsing. */
const beatItemSchema = z.union([
  z.string(),
  z
    .object({
      text: z.string().optional(),
      description: z.string().optional(),
      beat: z.string().optional(),
      summary: z.string().optional(),
      action: z.string().optional(),
      camera: z.string().optional(),
      cameraDirection: z.string().optional()
    })
    .passthrough()
]);

const llmSchema = z
  .object({
    title: z.string().optional(),
    name: z.string().optional(),
    sceneTitle: z.string().optional(),
    location: z.string().optional(),
    summary: z.string().optional(),
    description: z.string().optional(),
    synopsis: z.string().optional(),
    emotionalGoal: z.string().optional().nullable(),
    beats: z.union([z.array(beatItemSchema), z.string()]).optional(),
    panels: z.union([z.array(beatItemSchema), z.string()]).optional(),
    cameraDirection: z.string().optional().nullable(),
    dialogue: z
      .array(
        z
          .object({
            speakerName: z.string().optional().nullable(),
            speaker: z.string().optional().nullable(),
            character: z.string().optional().nullable(),
            name: z.string().optional().nullable(),
            text: z.string().optional(),
            line: z.string().optional(),
            direction: z.string().optional().nullable()
          })
          .passthrough()
      )
      .optional()
      .default([]),
    cliffhanger: z.string().optional()
  })
  .passthrough();

function normalizeBeat(item: z.infer<typeof beatItemSchema>): string | null {
  if (typeof item === 'string') return item.trim() || null;
  const text =
    item.text?.trim() ||
    item.beat?.trim() ||
    item.description?.trim() ||
    item.summary?.trim() ||
    item.action?.trim();
  return text || null;
}

const SYSTEM = `You are STORYBORN's Scene Agent. Compose a single 4-panel scene that opens the episode. Beats must be specific (not "they meet" — "they meet on the rain-glassed rooftop"). Dialogue must be voice-friendly: short lines, present tense, no exposition dumps.`;

export const generateSceneTool: StoryTool<typeof inputSchema, StoryScene | null> = {
  name: 'generate_scene',
  description: 'Compose the opening scene for the active world & cast. Background.',
  mode: 'background',
  inputSchema,
  async execute(input, ctx: ToolContext) {
    const act = activity('Scene');
    const world = ctx.canon.getWorld();
    const cast = ctx.canon.getCharacters();
    if (!world || cast.length === 0) {
      ctx.emit(act.fail('Need world and characters before composing the scene.'));
      return null;
    }
    ctx.emit(act.start(`Composing scene for "${world.title}".`));

    try {
      const generated = await generateJsonObject(ctx.llm, {
        system: SYSTEM,
        prompt: [
          `World: ${world.title}`,
          `Logline: ${world.logline}`,
          `Tone: ${world.tone}`,
          `Cast: ${cast
            .map((c) => `${c.name} (${c.role}) — ${c.motivation}`)
            .join('; ')}`,
          input.premise ? `Director premise: ${input.premise}` : '',
          input.emotionalGoal ? `Emotional goal: ${input.emotionalGoal}` : '',
          'Produce one Scene JSON. Use cast NAMES as speakerName. 4 beats minimum.'
        ]
          .filter(Boolean)
          .join('\n'),
        schema: llmSchema,
        schemaName: 'Scene',
        modelTier: 'background',
        temperature: 0.85
      });

      const speakerByName = new Map(cast.map((c) => [c.name.toLowerCase(), c.id]));
      const dialogue = generated.dialogue
        .map((d) => {
          const speakerRaw =
            d.speakerName?.trim() ||
            d.speaker?.trim() ||
            d.character?.trim() ||
            d.name?.trim() ||
            '';
          const text = d.text?.trim() || d.line?.trim();
          if (!text) return null;
          return {
            id: newDialogueId(),
            speaker: speakerRaw || 'narrator',
            characterId: speakerRaw
              ? speakerByName.get(speakerRaw.toLowerCase())
              : undefined,
            text,
            direction: d.direction ?? undefined
          };
        })
        .filter((d): d is NonNullable<typeof d> => d !== null);

      const beatsRaw = Array.isArray(generated.beats)
        ? generated.beats
        : typeof generated.beats === 'string'
          ? [generated.beats]
          : Array.isArray(generated.panels)
            ? generated.panels
            : [];
      const beats = beatsRaw
        .map(normalizeBeat)
        .filter((b): b is string => b !== null && b.length > 0);

      const title =
        generated.title?.trim() ||
        generated.name?.trim() ||
        generated.sceneTitle?.trim() ||
        generated.location?.trim() ||
        `${world.title} — Opening`;
      const summary =
        generated.summary?.trim() ||
        generated.description?.trim() ||
        generated.synopsis?.trim() ||
        beats[0] ||
        `Opening beat in ${world.title}.`;

      const scene: StoryScene = {
        id: newSceneId(),
        worldId: world.id,
        title,
        summary,
        emotionalGoal: generated.emotionalGoal?.trim() || 'cinematic clarity',
        beats:
          beats.length > 0
            ? beats
            : ['establishing wide', 'inciting choice', 'reversal', 'cliffhanger close'],
        cameraDirection:
          generated.cameraDirection?.trim() || 'cinematic, wide → close progression',
        dialogue,
        panels: [],
        updatedAt: new Date().toISOString()
      };

      ctx.canon.setScene(scene);
      ctx.emit(evtSceneUpdated(scene));
      ctx.emit(act.complete(`Scene "${scene.title}" ready.`));
      await ctx.canon.save();
      return scene;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      ctx.emit(act.fail(`Scene generation failed: ${message}`));
      ctx.emit(evtError('scene_failed', message));
      return null;
    }
  }
};
