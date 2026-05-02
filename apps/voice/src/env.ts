import { config as loadDotenv } from 'dotenv';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { ImageProviderId, VideoProviderId } from '@storyborn/providers';
import type { LlmProviderName } from '@storyborn/shared';

/* Load .env from CWD upward through ancestors (workspace root) so the voice
   server picks up the repo .env regardless of where pnpm launches it from. */
function loadDotenvAncestors() {
  const seen = new Set<string>();
  let dir = process.cwd();
  while (!seen.has(dir)) {
    seen.add(dir);
    const candidate = resolve(dir, '.env');
    if (existsSync(candidate)) loadDotenv({ path: candidate, override: false });
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
}

loadDotenvAncestors();
loadDotenv({ path: resolve(process.cwd(), 'apps/voice/.env'), override: false });

/* =========================================================
   Strict env loader. Never returns or logs secret values
   directly — getters expose only the *shape* (counts, names)
   for diagnostics. Secrets are passed straight to provider
   constructors.
   ========================================================= */

export type AppEnv = ReturnType<typeof loadEnv>;

class EnvError extends Error {
  constructor(message: string, readonly details: Record<string, unknown> = {}) {
    super(message);
    this.name = 'EnvError';
  }
}

function readZaiKeys(): string[] {
  const ordered = [
    process.env.ZAI_API_KEY_1,
    process.env.ZAI_API_KEY_2,
    process.env.ZAI_API_KEY_3,
    process.env.ZAI_API_KEY_4,
    process.env.ZAI_API_KEY,
    process.env.ZAI_API_KEY_5
  ].filter((k): k is string => typeof k === 'string' && k.trim().length > 0);
  // dedupe while preserving order
  const seen = new Set<string>();
  const out: string[] = [];
  for (const k of ordered) {
    if (!seen.has(k)) {
      seen.add(k);
      out.push(k);
    }
  }
  return out;
}

function readSeedanceKeys(): string[] {
  const ordered = [
    process.env.SEEDANCE_API_KEY_1,
    process.env.SEEDANCE_API_KEY_2,
    process.env.SEEDANCE_API_KEY_3,
    process.env.SEEDANCE_API_KEY_4,
    process.env.SEEDANCE_API_KEY,
    process.env.SEEDDANCE_API_KEY_1,
    process.env.SEEDDANCE_API_KEY_2,
    process.env.SEEDDANCE_API_KEY_3,
    process.env.SEEDDANCE_API_KEY_4,
    process.env.FAL_KEY
  ].filter((k): k is string => typeof k === 'string' && k.trim().length > 0);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const k of ordered) {
    if (!seen.has(k)) {
      seen.add(k);
      out.push(k);
    }
  }
  return out;
}

function pickEnum<T extends string>(value: string | undefined, allowed: readonly T[], fallback: T): T {
  if (!value) return fallback;
  if ((allowed as readonly string[]).includes(value)) return value as T;
  throw new EnvError(`Invalid env value`, { allowed, received: value });
}

function readModelList(...values: (string | undefined)[]): string[] | undefined {
  const models = values
    .flatMap((value) => (value ?? '').split(','))
    .map((value) => value.trim())
    .filter(Boolean);
  return models.length ? [...new Set(models)] : undefined;
}

const LLM_PROVIDERS = ['zai', 'google', 'openai'] as const;
const IMAGE_PROVIDERS = [
  'cogview',
  'gemini',
  'openai',
  'replicate',
  'huggingface',
  'velda'
] as const;
const VIDEO_PROVIDERS = ['none', 'seedance'] as const;

export function loadEnv() {
  const port = Number.parseInt(process.env.PORT ?? process.env.VOICE_WS_PORT ?? '9900', 10);
  if (!Number.isFinite(port) || port <= 0) {
    throw new EnvError('PORT must be a positive integer', { received: process.env.PORT });
  }

  const llmProvider = pickEnum(process.env.LLM_PROVIDER, LLM_PROVIDERS, 'zai') as LlmProviderName;
  const imageProvider = pickEnum(
    process.env.IMAGE_PROVIDER,
    IMAGE_PROVIDERS,
    'cogview'
  ) as ImageProviderId;
  const imageEditProvider = pickEnum(
    process.env.IMAGE_EDIT_PROVIDER,
    IMAGE_PROVIDERS,
    imageProvider
  ) as ImageProviderId;
  const seedanceKeys = readSeedanceKeys();
  const videoProvider = pickEnum(
    process.env.VIDEO_PROVIDER,
    VIDEO_PROVIDERS,
    seedanceKeys.length ? 'seedance' : 'none'
  ) as VideoProviderId | 'none';

  const zaiKeys = readZaiKeys();
  const googleApiKey = process.env.GOOGLE_API_KEY?.trim() || undefined;
  const openaiApiKey = process.env.OPENAI_API_KEY?.trim() || undefined;
  const replicateApiToken = process.env.REPLICATE_API_TOKEN?.trim() || undefined;
  const huggingfaceApiKey = process.env.HUGGINGFACE_API_KEY?.trim() || undefined;
  const veldaEndpoint = process.env.VELDA_GPU_ENDPOINT?.trim() || undefined;
  const veldaApiKey = process.env.VELDA_GPU_API_KEY?.trim() || undefined;

  const replicateModel = process.env.REPLICATE_MODEL?.trim() || undefined;
  const huggingfaceModel = process.env.HUGGINGFACE_MODEL?.trim() || undefined;
  const cogviewModel = process.env.COGVIEW_MODEL?.trim() || undefined;
  const openaiImageModel = process.env.OPENAI_IMAGE_MODEL?.trim() || undefined;
  const seedanceModel = process.env.SEEDANCE_MODEL?.trim() || undefined;
  const seedanceBaseURL = process.env.SEEDANCE_QUEUE_BASE_URL?.trim() || undefined;
  const zaiModel = process.env.ZAI_MODEL?.trim() || undefined;
  const zaiDirectorModels = readModelList(process.env.ZAI_MODEL_DIRECTOR, zaiModel);
  const zaiBackgroundModels = readModelList(process.env.ZAI_MODEL_BACKGROUND, zaiModel);
  const zaiVisualModels = readModelList(process.env.ZAI_MODEL_VISUAL, zaiModel);
  const zaiBaseURL =
    process.env.ZAI_BASE_URL?.trim() || process.env.ZHIPU_BASE_URL?.trim() || undefined;
  const cogviewBaseURL =
    process.env.COGVIEW_BASE_URL?.trim() || process.env.ZHIPU_IMAGE_BASE_URL?.trim() || undefined;

  const canonStorePath =
    process.env.CANON_STORE_PATH?.trim() || '.storyborn/canon-store.json';
  const databasePath =
    process.env.STORYBORN_DB_PATH?.trim() || '.storyborn/storyborn.sqlite';

  /* ---------- enforce that the SELECTED providers have credentials ---------- */
  const missing: string[] = [];

  if (llmProvider === 'zai' && zaiKeys.length === 0) missing.push('ZAI_API_KEY_1..5');
  if (llmProvider === 'google' && !googleApiKey) missing.push('GOOGLE_API_KEY');
  if (llmProvider === 'openai' && !openaiApiKey) missing.push('OPENAI_API_KEY');

  for (const slot of [imageProvider, imageEditProvider]) {
    if (slot === 'cogview' && zaiKeys.length === 0) missing.push('ZAI_API_KEY_1..5 (cogview)');
    if (slot === 'gemini' && !googleApiKey) missing.push('GOOGLE_API_KEY (image=gemini)');
    if (slot === 'openai' && !openaiApiKey) missing.push('OPENAI_API_KEY (image=openai)');
    if (slot === 'replicate' && !replicateApiToken) missing.push('REPLICATE_API_TOKEN');
    if (slot === 'huggingface' && !huggingfaceApiKey) missing.push('HUGGINGFACE_API_KEY');
    if (slot === 'velda' && !veldaEndpoint) missing.push('VELDA_GPU_ENDPOINT');
  }
  if (videoProvider === 'seedance' && seedanceKeys.length === 0) {
    missing.push('SEEDANCE_API_KEY_1..4');
  }

  if (missing.length > 0) {
    throw new EnvError(`Missing required environment variables: ${[...new Set(missing)].join(', ')}`);
  }

  return Object.freeze({
    port,
    llmProvider,
    imageProvider,
    imageEditProvider,
    videoProvider,
    canonStorePath,
    databasePath,

    // Secrets — DO NOT log these directly. Pass to provider constructors only.
    secrets: Object.freeze({
      zaiKeys,
      googleApiKey,
      openaiApiKey,
      replicateApiToken,
      huggingfaceApiKey,
      veldaEndpoint,
      veldaApiKey,
      seedanceKeys
    }),

    // Public knobs
    models: Object.freeze({
      replicate: replicateModel,
      huggingface: huggingfaceModel,
      cogview: cogviewModel,
      openaiImage: openaiImageModel,
      seedance: seedanceModel,
      seedanceBaseURL,
      zaiBaseURL,
      zaiDirectorModels,
      zaiBackgroundModels,
      zaiVisualModels,
      cogviewBaseURL
    }),

    // Voice transport gating — voice path activates only when
    // GOOGLE_API_KEY is present for Gemini Live.
    voice: Object.freeze({
      transport: googleApiKey ? ('gemini-live' as const) : ('disabled' as const)
    }),

    /** Diagnostic snapshot — safe to log. Never includes secret material. */
    snapshot() {
      return {
        port,
        llmProvider,
        imageProvider,
        imageEditProvider,
        videoProvider,
        zaiKeyCount: zaiKeys.length,
        seedanceKeyCount: seedanceKeys.length,
        google: Boolean(googleApiKey),
        openai: Boolean(openaiApiKey),
        replicate: Boolean(replicateApiToken),
        huggingface: Boolean(huggingfaceApiKey),
        velda: Boolean(veldaEndpoint),
        voiceTransport: googleApiKey ? 'gemini-live' : 'disabled',
        databasePath,
        zaiModels: {
          director: zaiDirectorModels,
          background: zaiBackgroundModels,
          visual: zaiVisualModels
        }
      };
    }
  });
}

export { EnvError };
