import type { LlmProviderName } from '@storyborn/shared';
import type { z } from 'zod';
import { GoogleProvider, type GoogleProviderOptions } from './google.js';
import { OpenAIProvider, type OpenAIProviderOptions } from './openai.js';
import { ZaiProvider, type ZaiProviderOptions } from './zai.js';
import { FallbackLlmProvider } from './fallback.js';
import type {
  GenerateObjectInput,
  GenerateTextInput,
  GenerateTextOutput,
  ModelTier
} from './types.js';

export * from './types.js';
export { ZaiProvider, GoogleProvider, OpenAIProvider, FallbackLlmProvider };

/**
 * Common surface every concrete LLM provider exposes. Tools written against
 * this interface are agnostic to which sponsor model is live.
 */
export interface LlmProvider {
  readonly name: LlmProviderName;
  generateText(input: GenerateTextInput): Promise<GenerateTextOutput>;
  generateObject<T extends z.ZodTypeAny>(
    input: GenerateObjectInput<T>
  ): Promise<z.infer<T>>;
}

export interface LlmProviderFactoryEnv {
  llmProvider: LlmProviderName;
  zai?: ZaiProviderOptions;
  google?: GoogleProviderOptions;
  openai?: OpenAIProviderOptions;
}

/**
 * Build the configured primary LLM provider. Throws fast if the selected
 * provider is missing its credentials — by design, no silent fallback.
 */
export function createLlmProvider(env: LlmProviderFactoryEnv): LlmProvider {
  switch (env.llmProvider) {
    case 'zai':
      if (!env.zai) throw new Error('LLM_PROVIDER=zai requires ZHIPU/ZAI keys');
      return new ZaiProvider(env.zai);
    case 'google':
      if (!env.google) throw new Error('LLM_PROVIDER=google requires GOOGLE_API_KEY');
      return new GoogleProvider(env.google);
    case 'openai':
      if (!env.openai) throw new Error('LLM_PROVIDER=openai requires OPENAI_API_KEY');
      return new OpenAIProvider(env.openai);
  }
}

export type { ModelTier };
