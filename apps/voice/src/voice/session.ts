import { logger } from '../logger.js';
import type { ToolContext } from '../tools/runtime.js';
import { ALL_TOOLS } from '../tools/registry.js';
import { evtTranscriptDelta, evtVoiceState } from '../ws/events.js';

/**
 * Bodhi VoiceSession wrapper. Voice runs in parallel with the text Director
 * — both write into the same ToolContext, so canon and panel state stay
 * coherent regardless of input modality. Activated only when GOOGLE_API_KEY
 * is present (Bodhi requires Gemini Live).
 *
 * NOTE: Bodhi owns its own WebSocket port. The frontend may connect to that
 * port for raw audio when voice is enabled. The text-only WS (`apps/voice
 * server.ts`) on PORT remains the primary control channel and event stream.
 */
export interface VoiceLaneOptions {
  ctx: ToolContext;
  googleApiKey: string;
  port: number;
  geminiModel?: string;
  systemInstructions: string;
}

export interface VoiceLane {
  start(): Promise<void>;
  stop(): Promise<void>;
}

export async function createVoiceLane(opts: VoiceLaneOptions): Promise<VoiceLane> {
  // Lazy import: don't pull Bodhi into hot path or test runtime.
  const bodhi = await import('bodhi-realtime-agent');
  const { VoiceSession } = bodhi;

  // Map our StoryTool[] → Bodhi tool descriptors.
  const tools = ALL_TOOLS.map((t) => ({
    name: t.name,
    description: t.description,
    parameters: t.inputSchema,
    execute: async (args: unknown) => {
      const validated = t.inputSchema.parse(args);
      if (t.mode === 'background') {
        void t.execute(validated, opts.ctx).catch((err) =>
          opts.ctx.emit({
            type: 'error',
            payload: {
              code: `${t.name}_failed`,
              message: err instanceof Error ? err.message : String(err),
              recoverable: true
            }
          })
        );
        return { acknowledged: true, mode: 'background', tool: t.name };
      }
      const result = await t.execute(validated, opts.ctx);
      return result ?? { ok: false, tool: t.name };
    }
  }));

  // Bodhi VoiceSessionConfig is large; we pass the supported subset.
  const session = new (VoiceSession as unknown as new (cfg: Record<string, unknown>) => {
    start: () => Promise<void>;
    close: (reason?: string) => Promise<void>;
    eventBus?: { on: (ev: string, cb: (data: unknown) => void) => void };
  })({
    sessionId: opts.ctx.sessionId,
    userId: opts.ctx.sessionId,
    apiKey: opts.googleApiKey,
    geminiModel: opts.geminiModel ?? 'gemini-2.5-flash',
    port: opts.port,
    agents: [
      {
        name: 'director',
        instructions: opts.systemInstructions,
        tools
      }
    ],
    initialAgent: 'director'
  });

  // Forward Bodhi events into our WS event stream when the bus is exposed.
  try {
    session.eventBus?.on('transcription.user', (raw: unknown) => {
      const text = typeof raw === 'string' ? raw : (raw as { text?: string }).text ?? '';
      if (text) opts.ctx.emit(evtTranscriptDelta('user', text, true));
    });
    session.eventBus?.on('transcription.assistant', (raw: unknown) => {
      const text = typeof raw === 'string' ? raw : (raw as { text?: string }).text ?? '';
      if (text) opts.ctx.emit(evtTranscriptDelta('director', text, true));
    });
    session.eventBus?.on('session.state', (raw: unknown) => {
      const state = (raw as { state?: string }).state;
      if (state === 'connecting') opts.ctx.emit(evtVoiceState('connecting'));
      if (state === 'listening') opts.ctx.emit(evtVoiceState('listening'));
      if (state === 'speaking') opts.ctx.emit(evtVoiceState('speaking'));
      if (state === 'idle') opts.ctx.emit(evtVoiceState('idle'));
    });
  } catch (err) {
    logger.warn(
      { err: (err as Error).message },
      'Bodhi event bus subscription failed; voice events may not surface'
    );
  }

  return {
    async start() {
      await session.start();
      opts.ctx.emit(evtVoiceState('idle', `Bodhi voice on :${opts.port}`));
      logger.info({ port: opts.port }, 'bodhi voice lane started');
    },
    async stop() {
      await session.close('shutdown').catch(() => undefined);
      opts.ctx.emit(evtVoiceState('idle', 'voice closed'));
    }
  };
}
