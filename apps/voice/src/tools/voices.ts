import { z } from 'zod';
import { generateJsonObject } from '../lib/json-llm.js';
import { activity, evtError } from '../ws/events.js';
import type { StoryTool, ToolContext } from './runtime.js';

const inputSchema = z.object({
  emphasis: z.string().optional()
});

const outputSchema = z.object({
  narrator: z.object({
    voiceStyle: z.string(),
    delivery: z.string(),
    emotionalTags: z.array(z.string()).default([])
  }),
  characters: z.array(
    z.object({
      characterName: z.string(),
      voiceStyle: z.string(),
      delivery: z.string(),
      emotionalTags: z.array(z.string()).default([])
    })
  ),
  performanceScript: z.array(
    z.object({
      speakerName: z.string(),
      text: z.string(),
      direction: z.string()
    })
  )
});

export type VoiceDirectionResult = z.infer<typeof outputSchema>;

const SYSTEM = `You are STORYBORN's Voice Agent. Produce narration direction and per-character voice direction. Keep delivery cinematic, present-tense, performance-ready. The narrator should not over-explain.`;

export const generateCharacterVoicesTool: StoryTool<
  typeof inputSchema,
  VoiceDirectionResult | null
> = {
  name: 'generate_character_voices',
  description:
    'Produce voice direction for the narrator and active cast for the current scene. Background.',
  mode: 'background',
  inputSchema,
  async execute(input, ctx: ToolContext) {
    const act = activity('Voice');
    const scene = ctx.canon.getScene();
    const cast = ctx.canon.getCharacters();
    if (!scene) {
      ctx.emit(act.fail('Need a scene before authoring voice direction.'));
      return null;
    }
    ctx.emit(act.start(`Authoring voice direction for "${scene.title}".`));
    try {
      const generated = await generateJsonObject(ctx.llm, {
        system: SYSTEM,
        prompt: [
          `Scene: ${scene.title} — ${scene.summary}`,
          `Emotional goal: ${scene.emotionalGoal ?? 'unspecified'}`,
          `Cast voices: ${cast.map((c) => `${c.name} (${c.voiceStyle})`).join('; ')}`,
          `Existing dialogue: ${scene.dialogue
            .map((d) => `${d.speaker}: "${d.text}"`)
            .join(' | ')}`,
          input.emphasis ? `Director emphasis: ${input.emphasis}` : ''
        ]
          .filter(Boolean)
          .join('\n'),
        schema: outputSchema,
        schemaName: 'VoiceDirection',
        modelTier: 'background',
        temperature: 0.75
      });
      ctx.emit(act.complete('Voice direction ready.'));
      return generated;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      ctx.emit(act.fail(`Voice direction failed: ${message}`));
      ctx.emit(evtError('voices_failed', message));
      return null;
    }
  }
};
