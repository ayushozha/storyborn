import { type StoryWorld } from '@storyborn/shared';
import { z } from 'zod';
import { newWorldId } from '../ids.js';
import { generateJsonObject } from '../lib/json-llm.js';
import { activity, evtError, evtWorldUpdated } from '../ws/events.js';
import type { StoryTool, ToolContext } from './runtime.js';

const inputSchema = z.object({
  seed: z.string().min(1).describe('User story idea to seed the world.'),
  tone: z.string().optional(),
  constraints: z.array(z.string()).optional(),
  visualReferences: z.array(z.string()).optional()
});

/* ------- Forgiving wire schema -------
 * GLM-4.6's freeform JSON varies in shape every call. We accept strings,
 * objects, missing arrays, etc., then normalize to the canonical world
 * shape after parsing. The canonical shape is enforced by
 * `storyWorldSchema` when we call `ctx.canon.setWorld`.
 */
const factionOrLocationItem = z.union([
  z.string(),
  z
    .object({
      id: z.string().optional().nullable(),
      name: z.string().optional(),
      title: z.string().optional(),
      description: z.string().optional().nullable(),
      summary: z.string().optional().nullable()
    })
    .passthrough()
]);

const llmSchema = z
  .object({
    title: z.string().optional(),
    name: z.string().optional(),
    worldTitle: z.string().optional(),
    genre: z
      .union([z.array(z.string()), z.string()])
      .optional()
      .transform((v) => (Array.isArray(v) ? v.filter(Boolean) : v ? [v] : [])),
    genres: z.union([z.array(z.string()), z.string()]).optional(),
    tone: z.string().optional().default(''),
    mood: z.string().optional(),
    logline: z.string().optional(),
    summary: z.string().optional(),
    pitch: z.string().optional(),
    description: z.string().optional(),
    rules: z.union([z.array(z.string()), z.string()]).optional().transform((v) =>
      Array.isArray(v) ? v.filter(Boolean) : v ? [v] : []
    ),
    factions: z.array(factionOrLocationItem).optional().default([]),
    locations: z.array(factionOrLocationItem).optional().default([]),
    visualStyle: z.string().optional().default(''),
    style: z.string().optional()
  })
  .passthrough();

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 40) || 'x';

function deriveTitle(seed: string): string {
  const words = seed.split(/[\s,.!?]+/).filter(Boolean);
  const head = words.slice(0, 4).join(' ');
  return head ? head.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Untitled World';
}

function extractList(v: string | string[] | undefined): string[] | undefined {
  if (!v) return undefined;
  if (Array.isArray(v)) return v.filter(Boolean);
  return [v];
}

function normalizeNamedItems(
  raw: z.infer<typeof factionOrLocationItem>[],
  prefix: string
) {
  return raw
    .map((item, i) => {
      if (typeof item === 'string') {
        const trimmed = item.trim();
        if (!trimmed) return null;
        return {
          id: `${prefix}-${slugify(trimmed)}-${i + 1}`,
          name: trimmed,
          description: trimmed
        };
      }
      const name = item.name?.trim() || item.title?.trim();
      if (!name) return null;
      const description = (item.description ?? item.summary ?? name).trim() || name;
      return {
        id: item.id?.trim() || `${prefix}-${slugify(name)}-${i + 1}`,
        name,
        description
      };
    })
    .filter((x): x is { id: string; name: string; description: string } => x !== null);
}

const SYSTEM = `You are STORYBORN's World Agent. Translate a single user idea into the structured world bible required by the schema. Be cinematic and decisive. Use 1-3 genres, 4-6 rules, 2-3 factions, 2-4 locations. Prefer concrete sensory detail over generic fantasy. Do not invent or paraphrase the user's words back at them.`;

export const generateWorldTool: StoryTool<typeof inputSchema, StoryWorld | null> = {
  name: 'generate_world',
  description: 'Build the story world bible from the user seed. Background.',
  mode: 'background',
  inputSchema,
  async execute(input, ctx: ToolContext) {
    const act = activity('World');
    ctx.emit(act.start(`Building world from: "${input.seed.slice(0, 80)}"`));
    try {
      const tonePrompt = input.tone ? `Tone hint: ${input.tone}.` : '';
      const constraintPrompt = input.constraints?.length
        ? `Hard constraints: ${input.constraints.join('; ')}.`
        : '';
      const refsPrompt = input.visualReferences?.length
        ? `Visual references: ${input.visualReferences.join(', ')}.`
        : '';

      const generated = await generateJsonObject(ctx.llm, {
        system: SYSTEM,
        prompt: [
          `User seed: ${input.seed}`,
          tonePrompt,
          constraintPrompt,
          refsPrompt,
          'Produce one StoryWorld JSON object that satisfies every required field.'
        ]
          .filter(Boolean)
          .join('\n\n'),
        schema: llmSchema,
        schemaName: 'StoryWorld',
        modelTier: 'background',
        temperature: 0.85
      });

      const factions = normalizeNamedItems(generated.factions ?? [], 'fac');
      const locations = normalizeNamedItems(generated.locations ?? [], 'loc');

      const title =
        generated.title?.trim() ||
        generated.name?.trim() ||
        generated.worldTitle?.trim() ||
        deriveTitle(input.seed);
      const logline =
        generated.logline?.trim() ||
        generated.summary?.trim() ||
        generated.pitch?.trim() ||
        generated.description?.trim() ||
        input.seed.split(/[.!?]/)[0]?.trim() ||
        input.seed.slice(0, 240);
      const genre =
        generated.genre.length > 0
          ? generated.genre
          : extractList(generated.genres) ?? ['cinematic manhwa'];

      const world: StoryWorld = ctx.canon.setWorld({
        id: newWorldId(),
        title,
        genre,
        tone: generated.tone?.trim() || generated.mood?.trim() || 'cinematic',
        logline,
        rules: generated.rules.length > 0 ? generated.rules : ['canon evolves with the audience'],
        factions,
        locations,
        visualStyle:
          generated.visualStyle?.trim() || generated.style?.trim() || 'cinematic manhwa',
        canonVersion: ctx.canon.getCanonVersion(),
        createdAt: new Date().toISOString()
      });

      ctx.emit(evtWorldUpdated(world));
      ctx.emit(act.complete(`World "${world.title}" ready.`));
      await ctx.canon.save();
      return world;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      ctx.emit(act.fail(`World generation failed: ${message}`));
      ctx.emit(evtError('world_failed', message));
      return null;
    }
  }
};
