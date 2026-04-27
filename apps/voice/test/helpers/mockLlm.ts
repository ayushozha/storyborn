import type { GenerateObjectInput, GenerateTextInput, GenerateTextOutput, LlmProvider } from '@storyborn/providers';
import type { LlmProviderName } from '@storyborn/shared';
import type { z } from 'zod';

/**
 * Test-only LLM provider. Lets each test pre-program a queue of responses
 * keyed by call index OR by a matcher function.
 *
 * Lives in `apps/voice/test/helpers/`, NEVER in production code paths.
 */
export class MockLlmProvider implements LlmProvider {
  readonly name: LlmProviderName = 'zai';
  readonly textCalls: GenerateTextInput[] = [];
  readonly objectCalls: { input: GenerateObjectInput<z.ZodTypeAny> }[] = [];
  private nextText: GenerateTextOutput[] = [];
  private nextObject: unknown[] = [];

  queueText(...outputs: GenerateTextOutput[]) {
    this.nextText.push(...outputs);
  }
  queueObject<T>(...outputs: T[]) {
    this.nextObject.push(...outputs);
  }
  /** Convenience: queue a JSON object as a text response, for tools that
   *  use the generateJsonObject helper (which calls generateText). */
  queueJsonAsText<T>(...outputs: T[]) {
    for (const o of outputs) this.nextText.push({ text: JSON.stringify(o) });
  }

  async generateText(input: GenerateTextInput): Promise<GenerateTextOutput> {
    this.textCalls.push(input);
    const next = this.nextText.shift();
    if (!next) {
      throw new Error('MockLlmProvider.generateText: no queued response');
    }
    return next;
  }

  async generateObject<T extends z.ZodTypeAny>(
    input: GenerateObjectInput<T>
  ): Promise<z.infer<T>> {
    this.objectCalls.push({ input });
    const next = this.nextObject.shift();
    if (next === undefined) {
      throw new Error('MockLlmProvider.generateObject: no queued response');
    }
    return input.schema.parse(next);
  }
}
