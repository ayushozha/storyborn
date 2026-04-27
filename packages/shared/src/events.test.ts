import { describe, expect, it } from 'vitest';
import { clientEventSchema, parseServerEvent } from './events';

describe('shared event contracts', () => {
  it('accepts panel updates from a real open-source image provider', () => {
    const event = parseServerEvent({
      type: 'panel.updated',
      payload: {
        id: 'panel-1',
        sceneId: 'scene-1',
        order: 1,
        layout: 'quarter',
        status: 'ready',
        imageUrl: 'https://assets.example.com/panel-1.png',
        speechBubbles: [],
        provider: 'comfyui',
        modelId: 'operator-selected-anime-model'
      }
    });

    if (event.type !== 'panel.updated') {
      throw new Error('Expected panel.updated event.');
    }
    expect(event.payload.provider).toBe('comfyui');
  });

  it('rejects empty story directions before they reach the server', () => {
    const result = clientEventSchema.safeParse({
      type: 'story.direction',
      payload: { text: '' }
    });

    expect(result.success).toBe(false);
  });
});
