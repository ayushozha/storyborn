import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EnvError, loadEnv } from '../src/env.js';

const KEYS = [
  'PORT',
  'LLM_PROVIDER',
  'IMAGE_PROVIDER',
  'IMAGE_EDIT_PROVIDER',
  'ZAI_API_KEY',
  'ZAI_API_KEY_1',
  'ZAI_API_KEY_2',
  'ZAI_API_KEY_3',
  'ZAI_API_KEY_4',
  'ZAI_API_KEY_5',
  'GOOGLE_API_KEY',
  'OPENAI_API_KEY',
  'REPLICATE_API_TOKEN',
  'HUGGINGFACE_API_KEY',
  'VELDA_GPU_ENDPOINT',
  'VELDA_GPU_API_KEY',
  'VIDEO_PROVIDER',
  'SEEDANCE_API_KEY',
  'SEEDANCE_API_KEY_1',
  'SEEDANCE_API_KEY_2',
  'SEEDANCE_API_KEY_3',
  'SEEDANCE_API_KEY_4',
  'SEEDDANCE_API_KEY_1',
  'SEEDDANCE_API_KEY_2',
  'SEEDDANCE_API_KEY_3',
  'SEEDDANCE_API_KEY_4',
  'FAL_KEY'
];

let snapshot: Record<string, string | undefined>;

beforeEach(() => {
  snapshot = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
  for (const k of KEYS) delete process.env[k];
});

afterEach(() => {
  for (const k of KEYS) {
    if (snapshot[k] === undefined) delete process.env[k];
    else process.env[k] = snapshot[k];
  }
});

describe('loadEnv', () => {
  it('throws EnvError when LLM_PROVIDER=zai but no ZAI keys', () => {
    process.env.LLM_PROVIDER = 'zai';
    process.env.IMAGE_PROVIDER = 'replicate';
    process.env.REPLICATE_API_TOKEN = 'rep_test';
    expect(() => loadEnv()).toThrow(EnvError);
  });

  it('throws EnvError when IMAGE_PROVIDER=replicate but no token', () => {
    process.env.LLM_PROVIDER = 'zai';
    process.env.ZAI_API_KEY_1 = 'zk_test';
    process.env.IMAGE_PROVIDER = 'replicate';
    expect(() => loadEnv()).toThrow(/REPLICATE_API_TOKEN/);
  });

  it('loads zai+cogview happily with ZAI_API_KEY_1', () => {
    process.env.LLM_PROVIDER = 'zai';
    process.env.IMAGE_PROVIDER = 'cogview';
    process.env.ZAI_API_KEY_1 = 'zk_test';
    const env = loadEnv();
    expect(env.llmProvider).toBe('zai');
    expect(env.imageProvider).toBe('cogview');
    expect(env.imageEditProvider).toBe('cogview');
    expect(env.snapshot().zaiKeyCount).toBe(1);
    expect(env.snapshot().voiceTransport).toBe('disabled');
  });

  it('enables voice when GOOGLE_API_KEY is set', () => {
    process.env.LLM_PROVIDER = 'zai';
    process.env.IMAGE_PROVIDER = 'cogview';
    process.env.ZAI_API_KEY_1 = 'zk_test';
    process.env.GOOGLE_API_KEY = 'gk_test';
    const env = loadEnv();
    expect(env.voice.transport).toBe('gemini-live');
  });

  it('rejects unknown provider value', () => {
    process.env.LLM_PROVIDER = 'unknownprov';
    expect(() => loadEnv()).toThrow(EnvError);
  });

  it('snapshot does not contain raw secret values', () => {
    process.env.LLM_PROVIDER = 'zai';
    process.env.IMAGE_PROVIDER = 'cogview';
    process.env.ZAI_API_KEY_1 = 'zk_super_secret';
    process.env.GOOGLE_API_KEY = 'gk_super_secret';
    const snap = loadEnv().snapshot();
    expect(JSON.stringify(snap)).not.toContain('zk_super_secret');
    expect(JSON.stringify(snap)).not.toContain('gk_super_secret');
  });

  it('loads Seedance video keys only when video is selected', () => {
    process.env.LLM_PROVIDER = 'zai';
    process.env.IMAGE_PROVIDER = 'cogview';
    process.env.ZAI_API_KEY_1 = 'zk_test';
    process.env.VIDEO_PROVIDER = 'seedance';
    process.env.SEEDANCE_API_KEY_1 = 'fal_test_1';
    process.env.SEEDANCE_API_KEY_2 = 'fal_test_2';
    const env = loadEnv();
    expect(env.videoProvider).toBe('seedance');
    expect(env.snapshot().seedanceKeyCount).toBe(2);
    expect(JSON.stringify(env.snapshot())).not.toContain('fal_test');
  });
});
