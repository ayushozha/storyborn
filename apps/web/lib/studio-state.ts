'use client';

import type {
  AgentActivityEvent,
  CanonEvent,
  ExportReadyPayload,
  ServerEvent,
  StoryCharacter,
  StoryPanel,
  StoryScene,
  StoryWorld,
  TranscriptDeltaPayload,
  VideoJob,
  VoiceState
} from '@storyborn/shared';

export type ConnectionState = 'unconfigured' | 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'error';

export type UploadAsset = {
  assetId: string;
  name: string;
  mimeType: string;
  dataUrl: string;
  attachedAt: string;
};

export type StudioState = {
  connection: ConnectionState;
  connectionDetail?: string;
  sessionId?: string;
  voiceState: VoiceState;
  world?: StoryWorld;
  characters: StoryCharacter[];
  scene?: StoryScene;
  panels: StoryPanel[];
  videos: VideoJob[];
  canon: CanonEvent[];
  activity: AgentActivityEvent[];
  transcript: TranscriptDeltaPayload[];
  exportArtifact?: ExportReadyPayload;
  uploads: UploadAsset[];
  errors: string[];
};

export const initialStudioState: StudioState = {
  connection: 'disconnected',
  voiceState: 'idle',
  characters: [],
  panels: [],
  videos: [],
  canon: [],
  activity: [],
  transcript: [],
  uploads: [],
  errors: []
};

export type StudioAction =
  | { type: 'connection'; state: ConnectionState; detail?: string }
  | { type: 'server-event'; event: ServerEvent }
  | { type: 'upload-attached'; upload: UploadAsset }
  | { type: 'local-error'; message: string }
  | { type: 'clear-errors' };

export function studioReducer(state: StudioState, action: StudioAction): StudioState {
  switch (action.type) {
    case 'connection':
      return {
        ...state,
        connection: action.state,
        connectionDetail: action.detail
      };
    case 'upload-attached':
      return {
        ...state,
        uploads: [action.upload, ...state.uploads].slice(0, 8)
      };
    case 'local-error':
      return {
        ...state,
        errors: [action.message, ...state.errors].slice(0, 6)
      };
    case 'clear-errors':
      return {
        ...state,
        errors: []
      };
    case 'server-event':
      return applyServerEvent(state, action.event);
    default:
      return state;
  }
}

function applyServerEvent(state: StudioState, event: ServerEvent): StudioState {
  switch (event.type) {
    case 'session.ready':
      return {
        ...state,
        sessionId: event.payload.sessionId,
        connection: 'connected'
      };
    case 'voice.state':
      return {
        ...state,
        voiceState: event.payload.state
      };
    case 'transcript.delta':
      return {
        ...state,
        transcript: upsertById(state.transcript, event.payload).slice(-80)
      };
    case 'agent.activity':
      return {
        ...state,
        activity: upsertById(state.activity, event.payload).slice(0, 120)
      };
    case 'world.updated':
      return {
        ...state,
        world: event.payload
      };
    case 'characters.updated':
      return {
        ...state,
        characters: event.payload
      };
    case 'scene.updated':
      return {
        ...state,
        scene: event.payload,
        panels: mergePanels(state.panels, event.payload.panels)
      };
    case 'panel.updated':
      return {
        ...state,
        panels: mergePanels(state.panels, [event.payload])
      };
    case 'video.updated':
      return {
        ...state,
        videos: upsertById(state.videos, event.payload).sort((a, b) =>
          b.updatedAt.localeCompare(a.updatedAt)
        )
      };
    case 'canon.updated':
      return {
        ...state,
        canon: upsertById(state.canon, event.payload).sort((a, b) => b.version - a.version)
      };
    case 'export.ready':
      return {
        ...state,
        exportArtifact: event.payload
      };
    case 'error':
      return {
        ...state,
        errors: [event.payload.message, ...state.errors].slice(0, 6),
        voiceState: event.payload.recoverable ? state.voiceState : 'error'
      };
    default:
      return state;
  }
}

function upsertById<T extends { id: string }>(items: T[], next: T): T[] {
  const index = items.findIndex((item) => item.id === next.id);
  if (index === -1) {
    return [next, ...items];
  }
  const copy = [...items];
  copy[index] = next;
  return copy;
}

function mergePanels(existing: StoryPanel[], incoming: StoryPanel[]): StoryPanel[] {
  const byId = new Map(existing.map((panel) => [panel.id, panel]));
  for (const panel of incoming) {
    byId.set(panel.id, panel);
  }
  return [...byId.values()].sort((a, b) => a.order - b.order);
}
