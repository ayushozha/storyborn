import { type StoryPanel } from '@storyborn/shared';
import { z } from 'zod';
import { newPanelId, newSpeechBubbleId } from '../ids.js';
import { generateJsonObject } from '../lib/json-llm.js';
import { activity, evtError, evtPanelUpdated } from '../ws/events.js';
import type { StoryTool, ToolContext } from './runtime.js';

/* =========================================================
   generate_panels — produces 4 prompt blueprints from the
   current scene + cast and renders them in parallel.
   regenerate_panels — accepts panelIds + canon diff and
   either edits or regenerates each affected panel.
   ========================================================= */

const generateInputSchema = z.object({
  count: z.number().int().min(1).max(8).default(4),
  size: z
    .enum(['512x512', '768x768', '1024x1024', '1024x1280', '1280x1024'])
    .default('1024x1024')
});

const planSchema = z
  .object({
    panels: z
      .array(
        z
          .object({
            order: z.number().optional(),
            layout: z.string().optional(),
            cameraAngle: z.string().optional(),
            camera: z.string().optional(),
            mood: z.string().optional().nullable(),
            prompt: z.string().optional(),
            description: z.string().optional(),
            scene: z.string().optional(),
            caption: z.string().optional().nullable(),
            speechBubbles: z
              .array(
                z
                  .object({
                    speakerName: z.string().optional().nullable(),
                    speaker: z.string().optional().nullable(),
                    character: z.string().optional().nullable(),
                    text: z.string().optional(),
                    line: z.string().optional(),
                    x: z.number().optional(),
                    y: z.number().optional()
                  })
                  .passthrough()
              )
              .optional()
              .default([])
          })
          .passthrough()
      )
      .min(1)
  })
  .passthrough();

const LAYOUTS = ['full', 'half', 'third', 'quarter'] as const;
const ANGLES = ['wide', 'medium', 'close', 'extreme-close', 'over-shoulder'] as const;
function pickLayout(v: string | undefined, fallback: (typeof LAYOUTS)[number]) {
  const t = v?.toLowerCase();
  return (LAYOUTS as readonly string[]).includes(t ?? '')
    ? (t as (typeof LAYOUTS)[number])
    : fallback;
}
function pickAngle(v: string | undefined, fallback: (typeof ANGLES)[number]) {
  const t = v?.toLowerCase();
  if (t && (ANGLES as readonly string[]).includes(t)) return t as (typeof ANGLES)[number];
  if (t?.includes('wide')) return 'wide';
  if (t?.includes('extreme')) return 'extreme-close';
  if (t?.includes('close')) return 'close';
  if (t?.includes('over')) return 'over-shoulder';
  if (t?.includes('medium') || t?.includes('mid')) return 'medium';
  return fallback;
}

const SYSTEM = `You are STORYBORN's Panel Agent. Translate the scene into the requested number of manhwa panels. Each panel's prompt must be a single, self-contained image prompt with concrete sensory detail (lighting, framing, posture, props). Always re-state character visual descriptors in each prompt where the character appears so image generation stays consistent. Speech bubbles must be short and rendered in lower-case unless emphasis matters.`;

export const generatePanelsTool: StoryTool<typeof generateInputSchema, StoryPanel[] | null> = {
  name: 'generate_panels',
  description: 'Generate the manhwa panels for the active scene. Background.',
  mode: 'background',
  inputSchema: generateInputSchema,
  async execute(input, ctx: ToolContext) {
    const act = activity('Panel');
    const world = ctx.canon.getWorld();
    const scene = ctx.canon.getScene();
    const cast = ctx.canon.getCharacters();
    if (!world || !scene) {
      ctx.emit(act.fail('Need world and scene before generating panels.'));
      return null;
    }

    ctx.emit(act.start(`Drafting ${input.count} panel prompts for "${scene.title}".`));

    try {
      const plan = await generateJsonObject(ctx.llm, {
        system: SYSTEM,
        prompt: [
          `World: ${world.title} (${world.tone})`,
          `Visual style: ${world.visualStyle ?? 'cinematic manhwa'}`,
          `Scene: ${scene.title} — ${scene.summary}`,
          `Beats: ${scene.beats.join(' / ')}`,
          `Camera direction: ${scene.cameraDirection ?? 'cinematic, wide-to-close progression'}`,
          `Cast & visual descriptors:`,
          ...cast.map(
            (c) => `- ${c.name} (${c.role}): ${c.visualDescription} | suffix: ${c.visualPromptSuffix ?? ''}`
          ),
          `Dialogue lines: ${scene.dialogue.map((d) => `${d.speaker}: "${d.text}"`).join(' | ')}`,
          `Produce ${input.count} panels in order with layouts and camera variety.`
        ].join('\n'),
        schema: planSchema,
        schemaName: 'PanelPlan',
        modelTier: 'background',
        temperature: 0.8
      });

      // Lock down panel records and emit pending events so UI renders skeletons.
      const speakerByName = new Map(cast.map((c) => [c.name.toLowerCase(), c.id]));
      const visualSuffix = cast
        .map((c) => c.visualPromptSuffix)
        .filter((s): s is string => typeof s === 'string' && s.length > 0)
        .join(' · ');

      const drafts: StoryPanel[] = plan.panels
        .map((p, i) => ({ ...p, _idx: i }))
        .sort((a, b) => (a.order ?? a._idx + 1) - (b.order ?? b._idx + 1))
        .slice(0, input.count)
        .map((p, i) => {
          const promptText =
            p.prompt?.trim() || p.description?.trim() || p.scene?.trim() || `Panel ${i + 1}`;
          const angle = pickAngle(p.cameraAngle ?? p.camera, i === 0 ? 'wide' : 'close');
          const layout = pickLayout(p.layout, 'half');
          return {
            id: newPanelId(),
            sceneId: scene.id,
            order: typeof p.order === 'number' && p.order > 0 ? Math.floor(p.order) : i + 1,
            layout,
            status: 'queued' as const,
            prompt: promptText,
            caption: p.caption?.trim() || undefined,
            cameraAngle: angle,
            mood: p.mood?.trim() || 'cinematic',
            speechBubbles: (p.speechBubbles ?? [])
              .map((b) => {
                const text = b.text?.trim() || b.line?.trim();
                if (!text) return null;
                const speakerRaw =
                  b.speakerName?.trim() ||
                  b.speaker?.trim() ||
                  b.character?.trim() ||
                  '';
                return {
                  id: newSpeechBubbleId(),
                  characterId: speakerRaw
                    ? speakerByName.get(speakerRaw.toLowerCase())
                    : undefined,
                  text,
                  x: typeof b.x === 'number' && b.x >= 0 && b.x <= 1 ? b.x : 0.5,
                  y: typeof b.y === 'number' && b.y >= 0 && b.y <= 1 ? b.y : 0.2
                };
              })
              .filter((b): b is NonNullable<typeof b> => b !== null)
          };
        });

      for (const d of drafts) {
        ctx.canon.upsertPanel(d);
        ctx.emit(evtPanelUpdated(d));
      }

      // Render all panels in parallel.
      const results = await Promise.all(
        drafts.map(async (panel) => {
          const generating: StoryPanel = { ...panel, status: 'generating' };
          ctx.canon.upsertPanel(generating);
          ctx.emit(evtPanelUpdated(generating));

          const r = await ctx.image.generatePanel(panel.prompt ?? '', {
            size: input.size,
            visualPromptSuffix: visualSuffix
          });
          const updated: StoryPanel =
            r.status === 'ready'
              ? {
                  ...panel,
                  status: 'ready',
                  imageUrl: r.imageUrl,
                  provider: ctx.image.name === 'mock' ? undefined : ctx.image.name,
                  modelId: r.model,
                  generatedAt: new Date().toISOString()
                }
              : {
                  ...panel,
                  status: 'failed',
                  error: r.error ?? 'unknown image error',
                  generatedAt: new Date().toISOString()
                };
          ctx.canon.upsertPanel(updated);
          ctx.emit(evtPanelUpdated(updated));
          return updated;
        })
      );

      const ready = results.filter((p) => p.status === 'ready').length;
      ctx.emit(
        act.complete(
          ready === results.length
            ? `${ready}/${results.length} panels rendered.`
            : `${ready}/${results.length} panels rendered, ${results.length - ready} failed.`
        )
      );
      await ctx.canon.save();
      return results;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      ctx.emit(act.fail(`Panel generation failed: ${message}`));
      ctx.emit(evtError('panels_failed', message));
      return null;
    }
  }
};

/* ----------------------- regenerate ----------------------- */

const regenerateInputSchema = z.object({
  panelIds: z.array(z.string().min(1)).min(1),
  canonDiff: z.string().optional().describe('Plain-language description of the canon change.'),
  preferEdit: z.boolean().default(true)
});

export const regeneratePanelsTool: StoryTool<
  typeof regenerateInputSchema,
  StoryPanel[] | null
> = {
  name: 'regenerate_panels',
  description: 'Regenerate the supplied panels using the latest canon state. Background.',
  mode: 'background',
  inputSchema: regenerateInputSchema,
  async execute(input, ctx: ToolContext) {
    const act = activity('Panel');
    const world = ctx.canon.getWorld();
    const scene = ctx.canon.getScene();
    if (!world || !scene) {
      ctx.emit(act.fail('Need world and scene before regenerating panels.'));
      return null;
    }
    const cast = ctx.canon.getCharacters();
    const visualSuffix = cast
      .map((c) => c.visualPromptSuffix)
      .filter((s): s is string => typeof s === 'string' && s.length > 0)
      .join(' · ');

    const panels = input.panelIds
      .map((id) => ctx.canon.getPanel(id))
      .filter((p): p is NonNullable<typeof p> => p !== undefined);

    if (panels.length === 0) {
      ctx.emit(act.fail('None of the requested panel IDs exist.'));
      return null;
    }

    ctx.emit(act.start(`Regenerating ${panels.length} panel(s).`));

    const promptSchema = z
      .object({
        prompt: z.string().optional(),
        description: z.string().optional(),
        scene: z.string().optional(),
        caption: z.string().optional().nullable(),
        speechBubbles: z
          .array(
            z
              .object({
                speakerName: z.string().optional().nullable(),
                speaker: z.string().optional().nullable(),
                character: z.string().optional().nullable(),
                text: z.string().optional(),
                line: z.string().optional(),
                x: z.number().optional(),
                y: z.number().optional()
              })
              .passthrough()
          )
          .optional()
          .default([])
      })
      .passthrough();

    try {
      const speakerByName = new Map(cast.map((c) => [c.name.toLowerCase(), c.id]));

      const results = await Promise.all(
        panels.map(async (existing) => {
          // Re-author the prompt with canon awareness.
          const rewritten = await generateJsonObject(ctx.llm, {
            system: SYSTEM,
            prompt: [
              `Rewrite ONE panel prompt to honour the latest canon.`,
              `World: ${world.title} (${world.tone})`,
              `Scene: ${scene.title} — ${scene.summary}`,
              `Cast: ${cast
                .map(
                  (c) =>
                    `${c.name} (${c.role}) — ${c.visualDescription} | secret: ${c.secret ?? 'none'}`
                )
                .join('; ')}`,
              `Existing panel prompt: ${existing.prompt ?? ''}`,
              `Existing speech bubbles: ${existing.speechBubbles
                .map((b) => `(${b.text})`)
                .join(' ')}`,
              input.canonDiff ? `Canon change: ${input.canonDiff}` : '',
              `Order: ${existing.order} of scene. Camera: ${existing.cameraAngle ?? ''}, mood: ${existing.mood ?? ''}.`
            ]
              .filter(Boolean)
              .join('\n'),
            schema: promptSchema,
            schemaName: 'PanelRewrite',
            modelTier: 'background',
            temperature: 0.7
          });

          const regenerating: StoryPanel = { ...existing, status: 'regenerating' };
          ctx.canon.upsertPanel(regenerating);
          ctx.emit(evtPanelUpdated(regenerating));

          const newPrompt =
            rewritten.prompt?.trim() ||
            rewritten.description?.trim() ||
            rewritten.scene?.trim() ||
            existing.prompt ||
            '';

          let r;
          if (input.preferEdit && existing.imageUrl) {
            r = await ctx.imageEdit.editPanel(newPrompt, existing.imageUrl, {
              visualPromptSuffix: visualSuffix
            });
            if (r.status === 'unsupported') {
              r = await ctx.image.generatePanel(newPrompt, {
                visualPromptSuffix: visualSuffix
              });
            }
          } else {
            r = await ctx.image.generatePanel(newPrompt, {
              visualPromptSuffix: visualSuffix
            });
          }
          const updated: StoryPanel =
            r.status === 'ready'
              ? {
                  ...existing,
                  prompt: newPrompt,
                  caption: rewritten.caption?.trim() ?? existing.caption,
                  speechBubbles: (rewritten.speechBubbles ?? [])
                    .map((b) => {
                      const text = b.text?.trim() || b.line?.trim();
                      if (!text) return null;
                      const speakerRaw =
                        b.speakerName?.trim() ||
                        b.speaker?.trim() ||
                        b.character?.trim() ||
                        '';
                      return {
                        id: newSpeechBubbleId(),
                        characterId: speakerRaw
                          ? speakerByName.get(speakerRaw.toLowerCase())
                          : undefined,
                        text,
                        x: typeof b.x === 'number' && b.x >= 0 && b.x <= 1 ? b.x : 0.5,
                        y: typeof b.y === 'number' && b.y >= 0 && b.y <= 1 ? b.y : 0.2
                      };
                    })
                    .filter((b): b is NonNullable<typeof b> => b !== null),
                  status: 'ready',
                  imageUrl: r.imageUrl,
                  provider: ctx.image.name === 'mock' ? undefined : ctx.image.name,
                  modelId: r.model,
                  generatedAt: new Date().toISOString(),
                  error: undefined
                }
              : {
                  ...existing,
                  status: 'failed',
                  error: r.error ?? 'image regeneration failed',
                  generatedAt: new Date().toISOString()
                };

          ctx.canon.upsertPanel(updated);
          ctx.emit(evtPanelUpdated(updated));
          return updated;
        })
      );

      const ready = results.filter((p) => p.status === 'ready').length;
      ctx.emit(act.complete(`${ready}/${results.length} panels regenerated.`));
      await ctx.canon.save();
      return results;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      ctx.emit(act.fail(`Panel regeneration failed: ${message}`));
      ctx.emit(evtError('panels_regenerate_failed', message));
      return null;
    }
  }
};
