import type { ImageProviderName } from '@storyborn/shared';
import { CogViewProvider, type CogViewProviderOptions } from './cogview.js';
import { FallbackImageProvider } from './fallback.js';
import { GeminiImageProvider, type GeminiImageProviderOptions } from './gemini.js';
import { HuggingFaceProvider, type HuggingFaceProviderOptions } from './huggingface.js';
import { MockImageProvider } from './mock.js';
import { OpenAIImageProvider, type OpenAIImageProviderOptions } from './openai.js';
import { ReplicateProvider, type ReplicateProviderOptions } from './replicate.js';
import { VeldaImageProvider, type VeldaImageProviderOptions } from './velda.js';
import type { EditOpts, PanelOpts, PanelResult } from './types.js';

export * from './types.js';
export {
  CogViewProvider,
  GeminiImageProvider,
  OpenAIImageProvider,
  ReplicateProvider,
  HuggingFaceProvider,
  VeldaImageProvider,
  MockImageProvider,
  FallbackImageProvider
};

/**
 * Common surface for every image provider. Tools call this; we never branch
 * on provider identity inside agent code.
 */
export interface ImageProvider {
  /**
   * Schema-compatible name reported to the frontend. The OSS-backed
 * providers report their concrete backend names when the shared schema
 * supports them.
   */
  readonly name: ImageProviderName | 'mock';
  /** Concrete backend identifier, useful in logs / tests. */
  readonly internalName?: string;
  generatePanel(prompt: string, opts?: PanelOpts): Promise<PanelResult>;
  editPanel(prompt: string, sourceImage: string, opts?: EditOpts): Promise<PanelResult>;
}

/**
 * The literal set the voice server's env layer accepts — superset of the
 * shared `imageProviderName` enum because it includes our OSS variants.
 */
export type ImageProviderId =
  | 'cogview'
  | 'gemini'
  | 'openai'
  | 'replicate'
  | 'huggingface'
  | 'velda';

export interface ImageProviderFactoryEnv {
  imageProvider: ImageProviderId;
  cogview?: CogViewProviderOptions;
  gemini?: GeminiImageProviderOptions;
  openai?: OpenAIImageProviderOptions;
  replicate?: ReplicateProviderOptions;
  huggingface?: HuggingFaceProviderOptions;
  velda?: VeldaImageProviderOptions;
}

export function createImageProvider(env: ImageProviderFactoryEnv): ImageProvider {
  switch (env.imageProvider) {
    case 'cogview':
      if (!env.cogview) throw new Error('IMAGE_PROVIDER=cogview requires ZAI keys');
      return new CogViewProvider(env.cogview);
    case 'gemini':
      if (!env.gemini) throw new Error('IMAGE_PROVIDER=gemini requires GOOGLE_API_KEY');
      return new GeminiImageProvider(env.gemini);
    case 'openai':
      if (!env.openai) throw new Error('IMAGE_PROVIDER=openai requires OPENAI_API_KEY');
      return new OpenAIImageProvider(env.openai);
    case 'replicate':
      if (!env.replicate)
        throw new Error('IMAGE_PROVIDER=replicate requires REPLICATE_API_TOKEN');
      return new ReplicateProvider(env.replicate);
    case 'huggingface':
      if (!env.huggingface)
        throw new Error('IMAGE_PROVIDER=huggingface requires HUGGINGFACE_API_KEY');
      return new HuggingFaceProvider(env.huggingface);
    case 'velda':
      if (!env.velda) throw new Error('IMAGE_PROVIDER=velda requires VELDA_GPU_ENDPOINT');
      return new VeldaImageProvider(env.velda);
  }
}
