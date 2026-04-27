import { describe, expect, it } from 'vitest';
import { createImageProvider, createLlmProvider, createVideoProvider, FallbackLlmProvider } from './index';

describe('createLlmProvider', () => {
  it('requires credentials only for the selected LLM provider', () => {
    expect(() => createLlmProvider({ llmProvider: 'zai' })).toThrow(/ZHIPU|ZAI/i);
    expect(() => createLlmProvider({ llmProvider: 'google' })).toThrow(/GOOGLE_API_KEY/);
    expect(() => createLlmProvider({ llmProvider: 'openai' })).toThrow(/OPENAI_API_KEY/);
  });

  it('builds configured provider instances without leaking keys', () => {
    const provider = createLlmProvider({
      llmProvider: 'zai',
      zai: { apiKeys: ['test-key'] }
    });

    expect(provider.name).toBe('zai');
    expect(JSON.stringify(provider)).not.toContain('test-key');
  });

  it('can route through real-provider fallback adapters', async () => {
    const fallback = new FallbackLlmProvider([
      {
        name: 'zai',
        async generateText() {
          throw new Error('primary unavailable');
        },
        async generateObject() {
          throw new Error('primary unavailable');
        }
      },
      {
        name: 'openai',
        async generateText() {
          return { text: 'ok' };
        },
        async generateObject() {
          return { ok: true };
        }
      }
    ]);

    await expect(fallback.generateText({ prompt: 'hello' })).resolves.toMatchObject({ text: 'ok' });
  });
});

describe('createVideoProvider', () => {
  it('builds a Seedance adapter without exposing its keys', () => {
    const provider = createVideoProvider({
      videoProvider: 'seedance',
      seedance: { apiKeys: ['seedance-secret-1', 'seedance-secret-2'] }
    });

    expect(provider.name).toBe('seedance');
    expect(JSON.stringify(provider)).not.toContain('seedance-secret');
  });
});

describe('createImageProvider', () => {
  it('selects concrete real image provider adapters', () => {
    expect(
      createImageProvider({
        imageProvider: 'replicate',
        replicate: { apiToken: 'replicate-token' }
      }).name
    ).toBe('replicate');
    expect(
      createImageProvider({
        imageProvider: 'huggingface',
        huggingface: { apiKey: 'hf-token' }
      }).name
    ).toBe('huggingface');
    expect(
      createImageProvider({
        imageProvider: 'cogview',
        cogview: { apiKeys: ['zai-key'] }
      }).name
    ).toBe('cogview');
  });

  it('fails clearly when the selected image provider is missing credentials', () => {
    expect(() => createImageProvider({ imageProvider: 'replicate' })).toThrow(/REPLICATE_API_TOKEN/);
    expect(() => createImageProvider({ imageProvider: 'huggingface' })).toThrow(/HUGGINGFACE_API_KEY/);
    expect(() => createImageProvider({ imageProvider: 'velda' })).toThrow(/VELDA_GPU_ENDPOINT/);
  });
});
