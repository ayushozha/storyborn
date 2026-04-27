import type { LlmProvider, ModelTier } from '@storyborn/providers';
import { z } from 'zod';
import { logger } from '../logger.js';

export interface JsonObjectInput<T extends z.ZodTypeAny> {
  system: string;
  prompt: string;
  schema: T;
  schemaName?: string;
  modelTier?: ModelTier;
  temperature?: number;
  maxOutputTokens?: number;
  /** Number of repair attempts after the first call. Default 1 to recover malformed provider JSON. */
  retries?: number;
}

/**
 * GLM models route through the AI SDK's `generateObject`, but its strict
 * schema validation frequently rejects payloads even when the surrounding
 * JSON is well-formed. This helper uses `generateText` with a hard JSON
 * instruction, extracts the first JSON object found in the response,
 * validates with Zod, and retries with the validation error fed back into
 * the prompt.
 */
export async function generateJsonObject<T extends z.ZodTypeAny>(
  llm: LlmProvider,
  opts: JsonObjectInput<T>
): Promise<z.infer<T>> {
  const retries = opts.retries ?? 1;
  const baseSystem = `${opts.system}

OUTPUT FORMAT — non-negotiable:
- Respond with EXACTLY ONE JSON object, nothing else.
- No prose, no markdown code fences, no comments, no leading or trailing text.
- Every required field must be present and non-empty.
- Strings must use ordinary double quotes; never smart quotes.`;

  let lastError: Error | undefined;
  let lastRaw: string | undefined;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const promptForAttempt =
      attempt === 0
        ? opts.prompt
        : `${opts.prompt}

Your previous response was rejected by schema validation:
${lastError?.message ?? 'unknown validation error'}

Return ONLY a corrected JSON object that satisfies every required field.`;

    let result;
    try {
      result = await llm.generateText({
        system: baseSystem,
        prompt: promptForAttempt,
        modelTier: opts.modelTier ?? 'background',
        temperature: opts.temperature ?? 0.7,
        maxOutputTokens: opts.maxOutputTokens ?? 3500
      });
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      logger.warn(
        { attempt, schemaName: opts.schemaName, err: lastError.message },
        'json-llm: generateText threw'
      );
      continue;
    }

    lastRaw = result.text;
    let extracted: unknown;
    try {
      extracted = extractJson(result.text);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      logger.warn(
        {
          attempt,
          schemaName: opts.schemaName,
          err: lastError.message,
          preview: result.text?.slice(0, 200)
        },
        'json-llm: could not locate JSON in model output'
      );
      continue;
    }

    const parsed = opts.schema.safeParse(extracted);
    if (parsed.success) return parsed.data;

    lastError = new Error(
      parsed.error.issues
        .slice(0, 6)
        .map((i) => `${i.path.join('.') || '<root>'}: ${i.message}`)
        .join('; ')
    );
    logger.warn(
      {
        attempt,
        schemaName: opts.schemaName,
        issues: parsed.error.issues.slice(0, 6).map((i) => ({
          path: i.path.join('.'),
          message: i.message
        }))
      },
      'json-llm: zod validation failed'
    );
  }

  const reason = lastError?.message ?? 'unknown';
  throw new Error(
    `generateJsonObject(${opts.schemaName ?? 'object'}) failed after ${retries + 1} attempts: ${reason}` +
      (lastRaw ? ` | last preview: ${lastRaw.slice(0, 160)}` : '')
  );
}

/**
 * Robust JSON extractor: handles fenced code blocks, leading prose, smart
 * quotes, and stray trailing commas. Returns the first balanced top-level
 * `{ … }` object as parsed JSON.
 */
function extractJson(text: string): unknown {
  const cleaned = stripFences(text)
    // Replace common smart quotes
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");

  const start = cleaned.indexOf('{');
  if (start === -1) throw new Error('No JSON object found in model output');

  let depth = 0;
  let inString = false;
  let escape = false;
  for (let i = start; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inString) {
      if (escape) escape = false;
      else if (ch === '\\') escape = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        const slice = cleaned.slice(start, i + 1);
        try {
          return JSON.parse(slice);
        } catch (err) {
          // One last forgiveness pass: drop trailing commas before } or ]
          const repaired = slice.replace(/,\s*([}\]])/g, '$1');
          return JSON.parse(repaired);
        }
      }
    }
  }
  throw new Error('Unterminated JSON object in model output');
}

function stripFences(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]+?)\s*```/i);
  return (fenced ? fenced[1] : text).trim();
}
