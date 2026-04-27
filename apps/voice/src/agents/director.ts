import type { LlmProvider } from '@storyborn/providers';
import type { StoryCharacter, StoryPanel } from '@storyborn/shared';
import { logger } from '../logger.js';
import { updateCanonTool } from '../tools/canon.js';
import { generateCharactersTool } from '../tools/characters.js';
import { lookAtSceneTool } from '../tools/look.js';
import { generatePanelsTool, regeneratePanelsTool } from '../tools/panels.js';
import type { ToolContext } from '../tools/runtime.js';
import { safetyCheckTool } from '../tools/safety.js';
import { generateSceneTool } from '../tools/scene.js';
import { generateCharacterVoicesTool } from '../tools/voices.js';
import { generateWorldTool } from '../tools/world.js';
import { evtTranscriptDelta, evtVoiceState } from '../ws/events.js';
import { DIRECTOR_SYSTEM } from './instructions.js';

interface DirectorTurnInput {
  userText: string;
  transcriptId?: string;
}

type PipelineState = 'idle' | 'running';

const RETCON_PATTERNS = [
  /\bmake\b.+\bvillain\b.+\b(secretly|secret)\b.+\b(sister|sibling|brother)\b/i,
  /\b(villain|rival|shadow)\b.+\b(is|becomes|secretly)\b.+\b(sister|sibling|brother)\b/i,
  /\bsecret\s+sibling\b/i
];

/**
 * Text-driven Director path.
 *
 * This class intentionally does not seed any demo story data. It only routes
 * real user text into the real provider-backed tools and emits their typed
 * events. The rule-based retcon detector exists to keep the live demo reliable
 * without fabricating story content.
 */
export class TextDirector {
  private readonly history: { role: 'user' | 'assistant'; content: string }[] = [];
  private pipelineState: PipelineState = 'idle';

  constructor(
    private readonly llm: LlmProvider,
    private readonly ctx: ToolContext
  ) {}

  reset() {
    this.history.length = 0;
    this.pipelineState = 'idle';
  }

  async handleTurn({ userText }: DirectorTurnInput) {
    const text = userText.trim();
    if (!text) return;

    this.history.push({ role: 'user', content: text });
    this.ctx.emit(evtTranscriptDelta('user', text, true));
    this.ctx.emit(evtVoiceState('thinking', 'Director is thinking...'));

    try {
      if (this.isAssetUpload(text)) {
        await this.handleVisualReference(text);
        return await this.reply(text, 'visual reference');
      }

      const safety = await safetyCheckTool.execute({ text }, this.ctx);
      if (safety && !safety.allowed) {
        const redirect =
          safety.redirect ??
          'I can keep the cinematic intent, but I need to redirect that request safely.';
        return await this.reply(redirect, 'safety redirect');
      }

      if (this.isRetcon(text)) {
        await this.handleRetcon(text);
        return await this.reply(text, 'canon retcon');
      }

      const pipelineComplete =
        Boolean(this.ctx.canon.getWorld()) &&
        this.ctx.canon.getCharacters().length > 0 &&
        Boolean(this.ctx.canon.getScene()) &&
        this.ctx.canon.getPanels().length >= 4;
      if (pipelineComplete) {
        return await this.reply(text, 'scene direction');
      }

      this.startInitialPipeline(text);
      return await this.reply(text, 'opening seed');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      logger.error({ err: message }, 'director turn failed');
      this.ctx.emit({
        type: 'error',
        payload: { code: 'director_failed', message, recoverable: true }
      });
      this.ctx.emit(evtVoiceState('error', message.slice(0, 120)));
      return null;
    }
  }

  private async reply(userText: string, mode: string) {
    try {
      const world = this.ctx.canon.getWorld();
      const scene = this.ctx.canon.getScene();
      const cast = this.ctx.canon.getCharacters();
      const result = await this.llm.generateText({
        system: DIRECTOR_SYSTEM,
        prompt: [
          `Mode: ${mode}`,
          `User direction: ${userText}`,
          world ? `Current world: ${world.title} - ${world.logline}` : '',
          scene ? `Current scene: ${scene.title} - ${scene.summary}` : '',
          cast.length ? `Cast: ${cast.map((c) => `${c.name} (${c.role})`).join(', ')}` : '',
          'Reply in 1-2 short, voice-friendly sentences. Do not mention tool names.'
        ]
          .filter(Boolean)
          .join('\n'),
        modelTier: 'director',
        temperature: 0.85,
        maxOutputTokens: 160
      });

      const reply = result.text.trim();
      if (reply) {
        this.history.push({ role: 'assistant', content: reply });
        this.ctx.emit(evtTranscriptDelta('director', reply, true));
      }
      this.ctx.emit(evtVoiceState('idle'));
      return reply;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      logger.error({ err: message }, 'director reply failed');
      this.ctx.emit({
        type: 'error',
        payload: { code: 'director_reply_failed', message, recoverable: true }
      });
      this.ctx.emit(evtVoiceState('error', message.slice(0, 120)));
      return null;
    }
  }

  private startInitialPipeline(seed: string) {
    if (this.pipelineState === 'running') return;
    this.pipelineState = 'running';
    void this.runInitialPipeline(seed)
      .catch((err) => {
        const message = err instanceof Error ? err.message : String(err);
        logger.error({ err: message }, 'initial story pipeline failed');
        this.ctx.emit({
          type: 'error',
          payload: { code: 'story_pipeline_failed', message, recoverable: true }
        });
      })
      .finally(() => {
        this.pipelineState = 'idle';
      });
  }

  private async runInitialPipeline(seed: string) {
    const world = this.ctx.canon.getWorld() ?? (await generateWorldTool.execute({ seed }, this.ctx));
    if (!world) return;

    const existingCast = this.ctx.canon.getCharacters();
    const cast = existingCast.length ? existingCast : await generateCharactersTool.execute({ count: 4 }, this.ctx);
    if (!cast?.length) return;

    const scene = this.ctx.canon.getScene() ?? (await generateSceneTool.execute({ premise: seed }, this.ctx));
    if (!scene) return;

    const existingPanels = this.ctx.canon.getPanels();
    if (existingPanels.length >= 4) {
      await generateCharacterVoicesTool.execute({}, this.ctx);
      return;
    }

    await Promise.allSettled([
      generatePanelsTool.execute({ count: 4, size: '1024x1024' }, this.ctx),
      generateCharacterVoicesTool.execute({}, this.ctx)
    ]);
  }

  private async handleRetcon(text: string) {
    const cast = this.ctx.canon.getCharacters();
    const panels = this.ctx.canon.getPanels();
    const villain = this.findCharacter(cast, 'villain') ?? cast.find((c) => /villain|rival|shadow/i.test(c.name));
    const hero = this.findCharacter(cast, 'hero') ?? cast[0];
    const subject = villain?.name ?? 'villain';
    const object = hero?.name ?? 'protagonist';
    const affectedPanelIds = this.affectedPanelIds(panels, [subject, object]);
    const affectedCharacterIds = [villain?.id, hero?.id].filter((id): id is string => Boolean(id));

    const result = await updateCanonTool.execute(
      {
        eventType: 'twist_added',
        subject,
        predicate: 'secret_sibling_of',
        object,
        description: text,
        source: 'user_text',
        newValue: `${subject} is secretly ${object}'s sister.`,
        affectedPanelIds,
        affectedCharacterIds
      },
      this.ctx
    );

    const panelIds = result?.affectedPanelIds ?? [];
    if (panelIds.length > 0) {
      void regeneratePanelsTool
        .execute({ panelIds, canonDiff: text, preferEdit: true }, this.ctx)
        .catch((err) => {
          const message = err instanceof Error ? err.message : String(err);
          this.ctx.emit({
            type: 'error',
            payload: { code: 'retcon_regeneration_failed', message, recoverable: true }
          });
        });
    }
  }

  private async handleVisualReference(text: string) {
    const match = text.match(/\[asset uploaded\s+([^\s]+)\s+([^\]]+)]\s+(.+)$/i);
    if (!match) return;
    await lookAtSceneTool.execute(
      {
        imageUrl: match[3],
        instruction: 'Use this visual reference to ground the current Storyborn scene.'
      },
      this.ctx
    );
  }

  private isRetcon(text: string): boolean {
    return RETCON_PATTERNS.some((pattern) => pattern.test(text));
  }

  private isAssetUpload(text: string): boolean {
    return /^\[asset uploaded\s+/i.test(text);
  }

  private findCharacter(cast: StoryCharacter[], role: StoryCharacter['role']) {
    return cast.find((character) => character.role === role);
  }

  private affectedPanelIds(panels: StoryPanel[], terms: string[]) {
    const normalized = terms
      .filter(Boolean)
      .map((term) => term.toLowerCase())
      .filter((term) => !['villain', 'protagonist'].includes(term));
    const matching = panels
      .filter((panel) => {
        const haystack = [
          panel.prompt ?? '',
          panel.caption ?? '',
          ...panel.speechBubbles.map((bubble) => bubble.text)
        ]
          .join(' ')
          .toLowerCase();
        return normalized.some((term) => haystack.includes(term));
      })
      .map((panel) => panel.id);
    return matching.length ? matching : panels.map((panel) => panel.id);
  }
}
