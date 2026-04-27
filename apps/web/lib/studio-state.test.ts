import { describe, expect, it } from 'vitest';
import type { ServerEvent, StoryPanel } from '@storyborn/shared';
import { initialStudioState, studioReducer } from './studio-state';

const timestamp = '2026-04-26T22:00:00.000Z';

function reduce(event: ServerEvent) {
  return studioReducer(initialStudioState, { type: 'server-event', event });
}

function panel(id: string, order: number, status: StoryPanel['status'] = 'ready'): StoryPanel {
  return {
    id,
    sceneId: 'scene-real',
    order,
    layout: 'quarter',
    status,
    imageUrl: `https://assets.example.com/${id}.png`,
    speechBubbles: [],
    provider: 'comfyui',
    modelId: 'operator-supplied-model'
  };
}

describe('studioReducer', () => {
  it('stores session readiness without creating seeded story content', () => {
    const state = reduce({
      type: 'session.ready',
      payload: {
        sessionId: 'session-real',
        resumed: false,
        capabilities: {
          audioInput: true,
          textInput: true,
          imageUpload: true,
          exportCard: true
        }
      }
    });

    expect(state.sessionId).toBe('session-real');
    expect(state.connection).toBe('connected');
    expect(state.panels).toHaveLength(0);
    expect(state.characters).toHaveLength(0);
  });

  it('merges real panel updates by id and keeps visual order stable', () => {
    const first = studioReducer(initialStudioState, {
      type: 'server-event',
      event: { type: 'panel.updated', payload: panel('panel-b', 2) }
    });
    const second = studioReducer(first, {
      type: 'server-event',
      event: { type: 'panel.updated', payload: panel('panel-a', 1, 'generating') }
    });
    const third = studioReducer(second, {
      type: 'server-event',
      event: { type: 'panel.updated', payload: panel('panel-a', 1, 'ready') }
    });

    expect(third.panels.map((item) => item.id)).toEqual(['panel-a', 'panel-b']);
    expect(third.panels[0]?.status).toBe('ready');
    expect(third.panels[0]?.provider).toBe('comfyui');
  });

  it('records canon retcons and marks affected panels from server events only', () => {
    const state = reduce({
      type: 'canon.updated',
      payload: {
        id: 'canon-1',
        worldId: 'world-real',
        version: 2,
        eventType: 'twist_added',
        source: 'user_text',
        subject: 'char-1',
        predicate: 'secret_sibling_of',
        object: 'char-2',
        description: 'Operator-approved relationship change.',
        affectedCharacterIds: ['char-1', 'char-2'],
        affectedPanelIds: ['panel-a'],
        timestamp
      }
    });

    expect(state.canon).toHaveLength(1);
    expect(state.canon[0]?.affectedPanelIds).toEqual(['panel-a']);
  });
});
