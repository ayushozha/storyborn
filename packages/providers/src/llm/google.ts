import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateObject, generateText, type LanguageModel } from 'ai';
import type { z } from 'zod';
import type {
  GenerateObjectInput,
  GenerateTextInput,
  GenerateTextOutput,
  ModelTier
} from './types.js';

const MODEL_BY_TIER: Record<ModelTier, string> = {
  director: 'gemini-2.5-pro',
  background: 'gemini-2.5-flash',
  visual: 'gemini-2.5-flash'
};

export interface GoogleProviderOptions {
  apiKey: string;
}

export class GoogleProvider {
  readonly name = 'google' as const;
  private readonly client: ReturnType<typeof createGoogleGenerativeAI>;

  constructor(opts: GoogleProviderOptions) {
    if (!opts.apiKey) {
      throw new Error('GoogleProvider requires GOOGLE_API_KEY');
    }
    this.client = createGoogleGenerativeAI({ apiKey: opts.apiKey });
  }

  toJSON() {
    return { name: this.name };
  }

  private modelFor(tier: ModelTier | undefined) {
    return this.client(MODEL_BY_TIER[tier ?? 'background']);
  }

  _modelForTier(tier: ModelTier): LanguageModel {
    return this.modelFor(tier) as LanguageModel;
  }

  async generateText(input: GenerateTextInput): Promise<GenerateTextOutput> {
    const result = await generateText({
      model: this.modelFor(input.modelTier),
      system: input.system,
      prompt: input.prompt,
      temperature: input.temperature ?? 0.8,
      maxOutputTokens: input.maxOutputTokens
    });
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
    const result = await generateObject({
      model: this.modelFor(input.modelTier),
      schema: input.schema,
      schemaName: input.schemaName,
      schemaDescription: input.schemaDescription,
      system: input.system,
      prompt: input.prompt,
      temperature: input.temperature ?? 0.7
    });
    return result.object;
  }
}
