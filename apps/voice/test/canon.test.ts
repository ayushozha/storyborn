import type { StoryCharacter, StoryPanel, StoryWorld } from '@storyborn/shared';
import { describe, expect, it } from 'vitest';
import { CanonStore } from '../src/canon/store.js';

function world(): StoryWorld {
  return {
    id: 'world_x',
    title: 'Future Seoul',
    genre: ['cyberpunk', 'noir'],
    tone: 'rain, neon, gospel choir',
    logline: 'A failed prince becomes a hacker monk in future Seoul.',
    rules: ['no royals on the surface', 'monks own the network'],
    factions: [],
    locations: [],
    visualStyle: 'cinematic manhwa',
    canonVersion: 0,
    createdAt: new Date().toISOString()
  };
}

function characters(): StoryCharacter[] {
  return [
    {
      id: 'char_p',
      worldId: 'world_x',
      name: 'Prince',
      role: 'hero',
      visualDescription: 'tall, white robes, undercut hair',
      visualPromptSuffix: 'tall, white robes, undercut hair',
      motivation: 'revenge',
      voiceStyle: 'low, monastic',
      relationships: []
    },
    {
      id: 'char_v',
      worldId: 'world_x',
      name: 'Villain',
      role: 'villain',
      visualDescription: 'cropped black hair, scarred jaw',
      visualPromptSuffix: 'cropped black hair, scarred jaw',
      motivation: 'reign',
      voiceStyle: 'metallic, cold',
      relationships: []
    }
  ];
}

function panels(): StoryPanel[] {
  return [
    {
      id: 'panel_1',
      sceneId: 'scene_1',
      order: 1,
      layout: 'half',
      status: 'ready',
      prompt: 'Prince stands on rooftop with neon halo.',
      speechBubbles: [
        { id: 'b1', text: 'I will end this.', x: 0.5, y: 0.2, characterId: 'char_p' }
      ]
    },
    {
      id: 'panel_2',
      sceneId: 'scene_1',
      order: 2,
      layout: 'half',
      status: 'ready',
      prompt: 'Villain emerges from rain, scar visible.',
      speechBubbles: [
        { id: 'b2', text: 'You first.', x: 0.5, y: 0.2, characterId: 'char_v' }
      ]
    },
    {
      id: 'panel_3',
      sceneId: 'scene_1',
      order: 3,
      layout: 'half',
      status: 'ready',
      prompt: 'Two figures locked in glance, halo flickers.',
      speechBubbles: []
    }
  ];
}

describe('CanonStore', () => {
  it('starts at canon version 0 and bumps on apply', () => {
    const store = new CanonStore();
    expect(store.getCanonVersion()).toBe(0);
    store.setWorld(world());
    const result = store.applyCanon({
      eventType: 'twist_added',
      subject: 'Villain',
      predicate: 'secret_sibling_of',
      object: 'Prince',
      description: 'Villain is secretly the prince’s sister.',
      source: 'user_voice',
      newValue: 'sister'
    });
    expect(store.getCanonVersion()).toBe(1);
    expect(result.canonVersion).toBe(1);
    expect(result.event.eventType).toBe('twist_added');
  });

  it('marks affected panels by subject/object string match', () => {
    const store = new CanonStore();
    store.setWorld(world());
    store.upsertCharacters(characters());
    for (const p of panels()) store.upsertPanel(p);
    const result = store.applyCanon({
      eventType: 'twist_added',
      subject: 'Villain',
      predicate: 'secret_sibling_of',
      object: 'Prince',
      description: 'Villain is secretly the prince’s sister.',
      source: 'user_voice'
    });
    expect(new Set(result.affectedPanelIds)).toEqual(
      new Set(['panel_1', 'panel_2'])
    );
    expect(store.getPanel('panel_1')?.status).toBe('regenerating');
    expect(store.getPanel('panel_3')?.status).toBe('ready');
  });

  it('honors explicit affected panel override', () => {
    const store = new CanonStore();
    store.setWorld(world());
    for (const p of panels()) store.upsertPanel(p);
    const result = store.applyCanon({
      eventType: 'fact_changed',
      subject: 'Mood',
      predicate: 'is',
      description: 'Lonelier.',
      source: 'agent',
      affectedPanelIds: ['panel_3']
    });
    expect(result.affectedPanelIds).toEqual(['panel_3']);
    expect(store.getPanel('panel_1')?.status).toBe('ready');
  });

  it('writes the relationship change into the subject character', () => {
    const store = new CanonStore();
    store.setWorld(world());
    store.upsertCharacters(characters());
    store.applyCanon({
      eventType: 'twist_added',
      subject: 'Villain',
      predicate: 'secret_sibling_of',
      object: 'Prince',
      description: 'Sister twist',
      source: 'user_voice',
      newValue: 'is the prince’s sister'
    });
    const villain = store.getCharacters().find((c) => c.id === 'char_v');
    expect(villain?.secret).toBe('is the prince’s sister');
    expect(villain?.relationships?.[0]?.targetCharacterId).toBe('char_p');
    expect(villain?.relationships?.[0]?.label).toBe('secret_sibling_of');
  });

  it('upsertCharacters reports added vs updated', () => {
    const store = new CanonStore();
    store.setWorld(world());
    const initial = store.upsertCharacters(characters());
    expect(initial.added.length).toBe(2);
    expect(initial.updated.length).toBe(0);
    const next = store.upsertCharacters([{ ...characters()[0], motivation: 'forgiveness' }]);
    expect(next.updated).toEqual(['char_p']);
    expect(store.getCharacters().find((c) => c.id === 'char_p')?.motivation).toBe(
      'forgiveness'
    );
  });
});
