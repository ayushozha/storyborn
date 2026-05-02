import { type StoryCharacter } from '@storyborn/shared';
import { z } from 'zod';
import { newCharacterId } from '../ids.js';
import { generateJsonObject } from '../lib/json-llm.js';
import { activity, evtCharactersUpdated, evtError } from '../ws/events.js';
import type { StoryTool, ToolContext } from './runtime.js';

const inputSchema = z.object({
  focus: z
    .string()
    .optional()
    .describe('Optional emphasis from Director: "loneliness", "revenge", etc.'),
  count: z.number().int().min(2).max(8).default(4)
});

/* Forgiving wire shape — GLM uses inconsistent field names. */
const llmCharacterSchema = z
  .object({
    name: z.string().min(1),
    role: z.union([z.enum(['hero', 'rival', 'mentor', 'villain', 'side']), z.string()]),
    visualDescription: z.string().optional().nullable(),
    visualPromptSuffix: z.string().optional().nullable(),
    appearance: z.string().optional().nullable(),
    description: z.string().optional().nullable(),
    personality: z.string().optional().nullable(),
    motivation: z.string().optional().nullable(),
    secret: z.string().optional().nullable(),
    voiceStyle: z.string().optional().nullable(),
    voice: z.string().optional().nullable(),
    relationships: z
      .array(
        z.union([
          z.string(),
          z
            .object({
              targetName: z.string().optional(),
              target: z.string().optional(),
              name: z.string().optional(),
              label: z.string().optional(),
              relationship: z.string().optional(),
              type: z.string().optional()
            })
            .passthrough()
        ])
      )
      .optional()
      .default([])
  })
  .passthrough();

const characterCollectionSchema = z
  .union([z.array(llmCharacterSchema), z.record(llmCharacterSchema), llmCharacterSchema])
  .transform((value) => {
    if (Array.isArray(value)) return value;
    if ('name' in value) return [value];
    return Object.values(value);
  });

const llmSchema = z.preprocess((value) => {
  if (Array.isArray(value)) return { cast: value };
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if (!record.cast && !record.characters && !record.ensemble) {
      const values = Object.values(record);
      if (
        values.length &&
        values.every((item) => item && typeof item === 'object' && 'name' in item)
      ) {
        return { cast: values };
      }
    }
  }
  return value;
}, z
  .object({
    cast: characterCollectionSchema.optional(),
    characters: characterCollectionSchema.optional(),
    ensemble: characterCollectionSchema.optional()
  })
  .passthrough()
  .transform((v) => {
    const merged = v.cast ?? v.characters ?? v.ensemble ?? [];
    return { cast: merged };
  })
  .pipe(z.object({ cast: z.array(llmCharacterSchema).min(1) })));

const ROLE_FALLBACKS = ['hero', 'rival', 'mentor', 'villain', 'side'] as const;
function normalizeRole(role: string | undefined): (typeof ROLE_FALLBACKS)[number] {
  const v = role?.toLowerCase().trim();
  if (!v) return 'side';
  if (ROLE_FALLBACKS.includes(v as (typeof ROLE_FALLBACKS)[number]))
    return v as (typeof ROLE_FALLBACKS)[number];
  if (v.includes('protag') || v.includes('hero') || v.includes('lead')) return 'hero';
  if (v.includes('antag') || v.includes('villain') || v.includes('rival')) return 'villain';
  if (v.includes('mentor') || v.includes('master') || v.includes('teach')) return 'mentor';
  return 'side';
}

const SYSTEM = `You are STORYBORN's Character Agent. Cast a small ensemble that fits the world. Each character must have a clear visualPromptSuffix (1-2 sentences of visual descriptors usable as a prompt suffix for image generation; eg. "tall, white robes, undercut hair, scar across left brow"). Voices must be distinct (eg. "low, monastic, frayed at the edges"). Avoid clichés.`;

export const generateCharactersTool: StoryTool<
  typeof inputSchema,
  StoryCharacter[] | null
> = {
  name: 'generate_characters',
  description: 'Cast the principal characters for the active world. Background.',
  mode: 'background',
  inputSchema,
  async execute(input, ctx: ToolContext) {
    const act = activity('Character');
    const world = ctx.canon.getWorld();
    if (!world) {
      ctx.emit(act.fail('Cannot cast characters before world is set.'));
      return null;
    }
    ctx.emit(act.start(`Casting ${input.count} characters for "${world.title}".`));
    try {
      const generated = await generateJsonObject(ctx.llm, {
        system: SYSTEM,
        prompt: [
          `World title: ${world.title}`,
          `Logline: ${world.logline}`,
          `Tone: ${world.tone}`,
          `Visual style: ${world.visualStyle ?? 'unspecified'}`,
          `Rules: ${world.rules.join('; ')}`,
          input.focus ? `Director emphasis: ${input.focus}` : '',
          `Produce ${input.count} characters. Roles must include at least one hero and one villain.`
        ]
          .filter(Boolean)
          .join('\n'),
        schema: llmSchema,
        schemaName: 'CharacterCast',
        modelTier: 'background',
        temperature: 0.9,
        maxOutputTokens: 5000
      });

      // Two-pass: first assign IDs, then resolve relationship targets by name.
      const provisional: StoryCharacter[] = generated.cast.map((c) => {
        const visualDescription =
          c.visualDescription?.trim() ||
          c.appearance?.trim() ||
          c.description?.trim() ||
          c.visualPromptSuffix?.trim() ||
          `${c.name}, ${c.role}`;
        const visualPromptSuffix = c.visualPromptSuffix?.trim() || visualDescription;
        return {
          id: newCharacterId(),
          worldId: world.id,
          name: c.name,
          role: normalizeRole(c.role),
          visualDescription,
          visualPromptSuffix,
          personality: c.personality?.trim() || undefined,
          motivation: c.motivation?.trim() || `Pursue what ${c.name} cannot let go of.`,
          secret: c.secret?.trim() || undefined,
          voiceStyle: c.voiceStyle?.trim() || c.voice?.trim() || 'cinematic',
          relationships: []
        };
      });
      const byName = new Map(provisional.map((p) => [p.name.toLowerCase(), p.id]));

      const finalCast: StoryCharacter[] = provisional.map((p, i) => {
        const raw = generated.cast[i];
        return {
          ...p,
          relationships: (raw.relationships ?? [])
            .map((r) => {
              const rawTarget =
                typeof r === 'string'
                  ? r
                  : r.targetName ?? r.target ?? r.name ?? '';
              const rawLabel =
                typeof r === 'string'
                  ? 'connected_to'
                  : r.label ?? r.relationship ?? r.type ?? 'connected_to';
              const targetId = byName.get(rawTarget.toLowerCase().trim());
              if (!targetId) return null;
              return {
                targetCharacterId: targetId,
                label: rawLabel.trim() || 'connected_to',
                canonVersion: ctx.canon.getCanonVersion()
              };
            })
            .filter((r): r is NonNullable<typeof r> => r !== null)
        };
      });

      const { full } = ctx.canon.upsertCharacters(finalCast);
      ctx.emit(evtCharactersUpdated(full));
      ctx.emit(act.complete(`Cast of ${full.length} characters ready.`));
      await ctx.canon.save();
      return full;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      ctx.emit(act.fail(`Character generation failed: ${message}`));
      ctx.emit(evtError('characters_failed', message));
      return null;
    }
  }
};
