import { createImageProvider, createLlmProvider, createVideoProvider } from '@storyborn/providers';
import { describe, expect, it } from 'vitest';

describe('createLlmProvider', () => {
  it('throws when zai is selected without keys', () => {
    expect(() => createLlmProvider({ llmProvider: 'zai' })).toThrow(/zai/);
  });
  it('builds a ZaiProvider with at least one key', () => {
    const p = createLlmProvider({ llmProvider: 'zai', zai: { apiKeys: ['k1'] } });
    expect(p.name).toBe('zai');
  });
  it('throws when google is selected without key', () => {
    expect(() => createLlmProvider({ llmProvider: 'google' })).toThrow(/GOOGLE_API_KEY/);
  });
  it('throws when openai is selected without key', () => {
    expect(() => createLlmProvider({ llmProvider: 'openai' })).toThrow(/OPENAI_API_KEY/);
  });
});

describe('createVideoProvider', () => {
  it('throws when Seedance is selected without credentials', () => {
    expect(() => createVideoProvider({ videoProvider: 'seedance' })).toThrow(/SEEDANCE_API_KEY/);
  });

  it('builds Seedance with ordered keys without leaking them through JSON', () => {
    const p = createVideoProvider({
      videoProvider: 'seedance',
      seedance: { apiKeys: ['fal_secret_1', 'fal_secret_2'] }
    });
    expect(p.name).toBe('seedance');
    expect(JSON.stringify(p)).not.toContain('fal_secret');
  });
});

describe('createImageProvider', () => {
  it('throws when each provider is selected without its credentials', () => {
    expect(() => createImageProvider({ imageProvider: 'cogview' })).toThrow();
    expect(() => createImageProvider({ imageProvider: 'gemini' })).toThrow();
    expect(() => createImageProvider({ imageProvider: 'openai' })).toThrow();
    expect(() => createImageProvider({ imageProvider: 'replicate' })).toThrow(
      /REPLICATE_API_TOKEN/
    );
    expect(() => createImageProvider({ imageProvider: 'huggingface' })).toThrow(
      /HUGGINGFACE_API_KEY/
    );
    expect(() => createImageProvider({ imageProvider: 'velda' })).toThrow(
      /VELDA_GPU_ENDPOINT/
    );
  });

  it('builds CogView with ZAI keys', () => {
    const p = createImageProvider({
      imageProvider: 'cogview',
      cogview: { apiKeys: ['k1'] }
    });
    expect(p.name).toBe('cogview');
  });

  it('Replicate provider reports its own name (shared schema now lists it)', () => {
    const p = createImageProvider({
      imageProvider: 'replicate',
      replicate: { apiToken: 't' }
    });
    expect(p.name).toBe('replicate');
    expect(p.internalName).toBe('replicate');
  });

  it('HuggingFace provider reports its own name', () => {
    const p = createImageProvider({
      imageProvider: 'huggingface',
      huggingface: { apiKey: 'h' }
    });
    expect(p.name).toBe('huggingface');
    expect(p.internalName).toBe('huggingface');
  });
});
