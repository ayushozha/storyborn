import type { z } from 'zod';
import type { LlmProvider } from './index.js';
import type { GenerateObjectInput, GenerateTextInput, GenerateTextOutput } from './types.js';

export class FallbackLlmProvider implements LlmProvider {
  readonly name;
  private readonly disabledUntil = new Map<string, number>();
  private readonly cooldownMs = 5 * 60_000;

  constructor(private readonly providers: LlmProvider[]) {
    if (!providers.length) throw new Error('FallbackLlmProvider requires at least one provider');
    this.name = providers[0].name;
  }

  toJSON() {
    return {
      name: this.name,
      providers: this.providers.map((provider) => provider.name)
    };
  }

  async generateText(input: GenerateTextInput): Promise<GenerateTextOutput> {
    return await this.tryProviders((provider) => provider.generateText(input));
  }

  async generateObject<T extends z.ZodTypeAny>(
    input: GenerateObjectInput<T>
  ): Promise<z.infer<T>> {
    return await this.tryProviders((provider) => provider.generateObject(input));
  }

  private async tryProviders<T>(call: (provider: LlmProvider) => Promise<T>): Promise<T> {
    const errors: string[] = [];
    const now = Date.now();
    for (const provider of this.providers) {
      const disabledUntil = this.disabledUntil.get(provider.name) ?? 0;
      if (disabledUntil > now) {
        errors.push(`${provider.name}: skipped after recent provider failure`);
        continue;
      }
      try {
        return await call(provider);
      } catch (err) {
        this.disabledUntil.set(provider.name, Date.now() + this.cooldownMs);
        errors.push(`${provider.name}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
    throw new Error(`All configured real LLM providers failed. ${errors.join(' | ')}`);
  }
}
