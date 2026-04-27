import type {
  AgentActivityEvent,
  AgentName,
  CanonEvent,
  ServerEvent,
  StoryCharacter,
  StoryPanel,
  StoryScene,
  StoryWorld,
  VideoJob
} from '@storyborn/shared';
import { newAgentActivityId } from '../ids.js';

/* =========================================================
   Typed builders for ServerEvent. Codex's contract is
   `{ type, payload }` — no envelope wrapping. We build them
   here so call sites remain terse and type-safe.
   ========================================================= */

export const evtSessionReady = (sessionId: string, capabilities: {
  audioInput: boolean;
  textInput: boolean;
  imageUpload: boolean;
  exportCard: boolean;
}, resumed = false): ServerEvent => ({
  type: 'session.ready',
  payload: { sessionId, resumed, capabilities }
});

export const evtVoiceState = (
  state: 'idle' | 'connecting' | 'listening' | 'thinking' | 'speaking' | 'generating' | 'error',
  detail?: string
): ServerEvent => ({
  type: 'voice.state',
  payload: { state, detail }
});

export const evtTranscriptDelta = (
  speaker: 'user' | 'director' | 'system',
  text: string,
  final = false,
  id = `tr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
): ServerEvent => ({
  type: 'transcript.delta',
  payload: { id, speaker, text, final, timestamp: new Date().toISOString() }
});

export interface ActivityHandle {
  id: string;
  start(message: string): ServerEvent;
  progress(message: string): ServerEvent;
  complete(message: string, durationMs?: number): ServerEvent;
  fail(message: string): ServerEvent;
  fallback(message: string): ServerEvent;
}

export function activity(agent: AgentName, relatedIds: string[] = []): ActivityHandle {
  const id = newAgentActivityId();
  let startedAt: number | null = null;
  const make = (
    state: AgentActivityEvent['state'],
    message: string,
    overrides: Partial<AgentActivityEvent> = {}
  ): ServerEvent => ({
    type: 'agent.activity',
    payload: {
      id,
      agent,
      state,
      message,
      relatedIds,
      ...(startedAt ? { startedAt: new Date(startedAt).toISOString() } : {}),
      ...overrides
    }
  });
  return {
    id,
    start(message) {
      startedAt = Date.now();
      return make('running', message);
    },
    progress(message) {
      return make('running', message);
    },
    complete(message, durationMs) {
      const finishedAt = Date.now();
      return make('completed', message, {
        completedAt: new Date(finishedAt).toISOString(),
        durationMs: durationMs ?? (startedAt ? finishedAt - startedAt : undefined)
      });
    },
    fail(message) {
      return make('failed', message, {
        completedAt: new Date().toISOString()
      });
    },
    fallback(message) {
      return make('fallback', message);
    }
  };
}

export const evtWorldUpdated = (world: StoryWorld): ServerEvent => ({
  type: 'world.updated',
  payload: world
});

export const evtCharactersUpdated = (characters: StoryCharacter[]): ServerEvent => ({
  type: 'characters.updated',
  payload: characters
});

export const evtSceneUpdated = (scene: StoryScene): ServerEvent => ({
  type: 'scene.updated',
  payload: scene
});

export const evtPanelUpdated = (panel: StoryPanel): ServerEvent => ({
  type: 'panel.updated',
  payload: panel
});

export const evtVideoUpdated = (job: VideoJob): ServerEvent => ({
  type: 'video.updated',
  payload: job
});

export const evtCanonUpdated = (event: CanonEvent): ServerEvent => ({
  type: 'canon.updated',
  payload: event
});

export const evtError = (
  code: string,
  message: string,
  recoverable = true
): ServerEvent => ({
  type: 'error',
  payload: { code, message, recoverable }
});

export const evtExportReady = (artifactId: string, json: unknown, url?: string): ServerEvent => ({
  type: 'export.ready',
  payload: {
    artifactId,
    json,
    url,
    createdAt: new Date().toISOString()
  }
});
