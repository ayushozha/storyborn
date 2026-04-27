import { z } from 'zod';

/**
 * Logical model "tier" — the provider chooses which concrete model to use
 * for each role (Director / background agents / visual reasoning) based on
 * routing rules in spec.md §6.2.
 */
export type ModelTier = 'director' | 'background' | 'visual';

export interface GenerateTextInput {
  system?: string;
  prompt: string;
  temperature?: number;
  maxOutputTokens?: number;
  modelTier?: ModelTier;
}

export interface GenerateTextOutput {
  text: string;
  finishReason?: string;
  usage?: { promptTokens?: number; completionTokens?: number };
}

export interface GenerateObjectInput<T extends z.ZodTypeAny> {
  system?: string;
  prompt: string;
  schema: T;
  schemaName?: string;
  schemaDescription?: string;
  temperature?: number;
  modelTier?: ModelTier;
}
