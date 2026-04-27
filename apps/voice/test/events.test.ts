import { clientEventSchema, serverEventSchema } from '@storyborn/shared';
import { describe, expect, it } from 'vitest';
import {
  activity,
  evtCanonUpdated,
  evtCharactersUpdated,
  evtError,
  evtPanelUpdated,
  evtSceneUpdated,
  evtSessionReady,
  evtTranscriptDelta,
  evtVoiceState,
  evtWorldUpdated
} from '../src/ws/events.js';

describe('event builders', () => {
  it('session.ready validates against shared schema', () => {
    const e = evtSessionReady('sess_1', {
      audioInput: false,
      textInput: true,
      imageUpload: true,
      exportCard: true
    });
    expect(serverEventSchema.parse(e)).toEqual(e);
  });

  it('voice.state validates', () => {
    expect(serverEventSchema.parse(evtVoiceState('idle'))).toBeDefined();
    expect(serverEventSchema.parse(evtVoiceState('listening', 'mic open'))).toBeDefined();
  });

  it('transcript.delta validates', () => {
    const e = evtTranscriptDelta('user', 'hello', true);
    expect(serverEventSchema.parse(e)).toEqual(e);
  });

  it('agent.activity start/complete/fail validate', () => {
    const a = activity('World');
    const start = a.start('starting world');
    const done = a.complete('world done');
    const fail = a.fail('world failed');
    expect(serverEventSchema.parse(start)).toBeDefined();
    expect(serverEventSchema.parse(done)).toBeDefined();
    expect(serverEventSchema.parse(fail)).toBeDefined();
    if (done.type === 'agent.activity') {
      expect(done.payload.state).toBe('completed');
      expect(typeof done.payload.durationMs === 'number' || done.payload.durationMs === undefined).toBe(
        true
      );
    }
  });

  it('world / characters / scene / panel / canon updates validate', () => {
    expect(
      serverEventSchema.parse(
        evtWorldUpdated({
          id: 'w1',
          title: 't',
          genre: ['g'],
          tone: 't',
          logline: 'l',
          rules: ['r'],
          factions: [],
          locations: [],
          visualStyle: 'm',
          canonVersion: 0,
          createdAt: new Date().toISOString()
        })
      )
    ).toBeDefined();
    expect(serverEventSchema.parse(evtCharactersUpdated([]))).toBeDefined();
    expect(
      serverEventSchema.parse(
        evtSceneUpdated({
          id: 's1',
          worldId: 'w1',
          title: 's',
          summary: 's',
          beats: [],
          dialogue: [],
          panels: []
        })
      )
    ).toBeDefined();
    expect(
      serverEventSchema.parse(
        evtPanelUpdated({
          id: 'p1',
          sceneId: 's1',
          order: 1,
          layout: 'half',
          status: 'ready',
          speechBubbles: []
        })
      )
    ).toBeDefined();
    expect(
      serverEventSchema.parse(
        evtCanonUpdated({
          id: 'c1',
          worldId: 'w1',
          version: 1,
          eventType: 'twist_added',
          subject: 'Villain',
          predicate: 'secret_sibling_of',
          object: 'Prince',
          description: 'sister twist',
          source: 'user_voice',
          affectedPanelIds: [],
          affectedCharacterIds: [],
          timestamp: new Date().toISOString()
        })
      )
    ).toBeDefined();
  });

  it('error event validates', () => {
    expect(serverEventSchema.parse(evtError('bad', 'broke'))).toBeDefined();
  });

  it('clientEventSchema accepts story.direction', () => {
    expect(
      clientEventSchema.parse({
        type: 'story.direction',
        payload: { text: 'make a manhwa about a hacker monk' }
      })
    ).toBeDefined();
  });

  it('clientEventSchema rejects unknown types', () => {
    expect(() =>
      clientEventSchema.parse({ type: 'unknown.event', payload: {} })
    ).toThrow();
  });
});
