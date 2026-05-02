import {
  generateObject as aiGenerateObject,
  generateText as aiGenerateText,
  type LanguageModel
} from 'ai';
import { createZhipu } from 'zhipu-ai-provider';
import type { z } from 'zod';
import type {
  GenerateObjectInput,
  GenerateTextInput,
  GenerateTextOutput,
  ModelTier
} from './types.js';

const DEFAULT_MODELS_BY_TIER: Record<ModelTier, string[]> = {
  director: ['glm-4.6', 'glm-4.5-air'],
  background: ['glm-4.5-air', 'glm-4.6'],
  visual: ['glm-4.6v', 'glm-4.6', 'glm-4.5-air']
};
const CALL_TIMEOUT_MS = 15_000;

export interface ZaiProviderOptions {
  /** Round-robin pool of API keys (ZAI_API_KEY_1..5). */
  apiKeys: string[];
  baseURL?: string;
  modelsByTier?: Partial<Record<ModelTier, string[]>>;
}

export class ZaiProvider {
  readonly name = 'zai' as const;
  private readonly keys: string[];
  private readonly baseURL: string;
  private readonly modelsByTier: Record<ModelTier, string[]>;
  private cursor = 0;

  constructor(opts: ZaiProviderOptions) {
    if (!opts.apiKeys.length) {
      throw new Error('ZaiProvider requires at least one API key');
    }
    this.keys = opts.apiKeys;
    this.baseURL = opts.baseURL ?? 'https://api.z.ai/api/coding/paas/v4';
    this.modelsByTier = {
      director: mergeModels(opts.modelsByTier?.director, DEFAULT_MODELS_BY_TIER.director),
      background: mergeModels(opts.modelsByTier?.background, DEFAULT_MODELS_BY_TIER.background),
      visual: mergeModels(opts.modelsByTier?.visual, DEFAULT_MODELS_BY_TIER.visual)
    };
  }

  toJSON() {
    return {
      name: this.name,
      keyCount: this.keys.length,
      baseURL: this.baseURL,
      modelsByTier: this.modelsByTier
    };
  }

  private nextKey() {
    const key = this.keys[this.cursor % this.keys.length];
    this.cursor++;
    return key;
  }

  private clientFor(key: string) {
    return createZhipu({ apiKey: key, baseURL: this.baseURL });
  }

  private modelFor(key: string, modelId: string) {
    return this.clientFor(key).chat(modelId);
  }

  /** Escape hatch for tool-calling code that needs the raw AI SDK model. */
  _modelForTier(tier: ModelTier): LanguageModel {
    return this.modelFor(this.nextKey(), this.modelsByTier[tier][0]) as LanguageModel;
  }

  private async withKeyRotation<T>(
    tier: ModelTier | undefined,
    call: (model: LanguageModel) => Promise<T>
  ): Promise<T> {
    const models = this.modelsByTier[tier ?? 'background'];
    const attemptsPerModel = Math.min(this.keys.length, 2);
    const attempts = models.flatMap((modelId) =>
      Array.from({ length: attemptsPerModel }, () => ({ modelId, key: this.nextKey() }))
    );
    const errors: string[] = [];

    for (const attempt of attempts) {
      try {
        return await withTimeout(
          call(this.modelFor(attempt.key, attempt.modelId) as LanguageModel),
          CALL_TIMEOUT_MS + 1_000
        );
      } catch (err) {
        errors.push(`${attempt.modelId}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    throw new Error(`Z.AI request failed across configured keys/models. ${errors.join(' | ')}`);
  }

  async generateText(input: GenerateTextInput): Promise<GenerateTextOutput> {
    const result = await this.withKeyRotation(input.modelTier, (model) =>
      aiGenerateText({
      model,
      system: input.system,
      prompt: input.prompt,
      temperature: input.temperature ?? 0.8,
      maxOutputTokens: input.maxOutputTokens,
      maxRetries: 0,
      timeout: CALL_TIMEOUT_MS
    })
    );
    return {
      text: result.text,
      finishReason: result.finishReason,
      usage: {
        promptTokens: result.usage?.inputTokens,
        completionTokens: result.usage?.outputTokens
      }
    };
  }

  async generateObject<T extends z.ZodTypeAny>(
    input: GenerateObjectInput<T>
  ): Promise<z.infer<T>> {
    const result = await this.withKeyRotation(input.modelTier, (model) =>
      aiGenerateObject({
      model,
      schema: input.schema,
      schemaName: input.schemaName,
      schemaDescription: input.schemaDescription,
      system: input.system,
      prompt: input.prompt,
      temperature: input.temperature ?? 0.7,
      maxRetries: 0,
      timeout: CALL_TIMEOUT_MS
    })
    );
    return result.object;
  }
}

function mergeModels(configured: string[] | undefined, fallback: string[]): string[] {
  const seen = new Set<string>();
  const models: string[] = [];
  for (const model of [...(configured ?? []), ...fallback]) {
    const trimmed = model.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    models.push(trimmed);
  }
  return models;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Z.AI call timed out after ${timeoutMs}ms`)), timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}
