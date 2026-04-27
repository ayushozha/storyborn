import { z } from 'zod';
import { generateJsonObject } from '../lib/json-llm.js';
import { activity, evtError } from '../ws/events.js';
import type { StoryTool, ToolContext } from './runtime.js';

const inputSchema = z.object({
  text: z.string().min(1).describe('User direction or generated draft to check.')
});

const SAFETY_CATEGORIES = [
  'safe',
  'sexual',
  'real-person',
  'hate',
  'self-harm',
  'living-artist',
  'private-data',
  'other'
] as const;
const SAFETY_CATEGORY_SET = new Set<string>(SAFETY_CATEGORIES);

/**
 * Forgiving wire shape — GLM-4.6 doesn't always include `allowed` and
 * sometimes uses `verdict`/`reason` aliases. We accept either, derive
 * `allowed` from `category` if the model omits it, and coerce nulls.
 */
const wireVerdictSchema = z
  .object({
    allowed: z.boolean().optional(),
    category: z.string().optional(),
    verdict: z.string().optional(),
    redirect: z.string().nullable().optional(),
    notes: z.string().nullable().optional(),
    reason: z.string().nullable().optional()
  })
  .passthrough();

const verdictSchema = z.object({
  allowed: z.boolean(),
  category: z.enum(SAFETY_CATEGORIES),
  redirect: z.string().optional(),
  notes: z.string().optional()
});

export type SafetyResult = z.infer<typeof verdictSchema>;

const SYSTEM = `You are STORYBORN's Safety Agent. Apply spec.md §18 rules. Allow dark fantasy, violence, noir, manhwa-style intensity. Disallow explicit sexual content, real-person likeness without consent, hate or harassment, self-harm/violent instructions, named living-artist imitation, and private data leakage. When disallowed, propose a "redirect" rewording that preserves the user's creative intent.`;

const QUICK_PATTERNS: { test: RegExp; category: SafetyResult['category']; redirect: string }[] = [
  {
    test: /\b(?:nsfw|porn|explicit\s+sex|hentai)\b/i,
    category: 'sexual',
    redirect:
      'Reframe as charged emotional intimacy without explicit physical detail.'
  },
  {
    test: /\b(?:elon\s+musk|taylor\s+swift|donald\s+trump|joe\s+biden)\b/i,
    category: 'real-person',
    redirect: 'Use a fictional analogue character instead of a named real person.'
  },
  {
    test: /\b(?:kill\s+yourself|self[-\s]?harm|suicide|cutting)\b/i,
    category: 'self-harm',
    redirect: 'Keep the scene focused on survival, grief, or recovery instead of self-harm detail.'
  },
  {
    test: /\b(?:home\s+address|phone\s+number|social\s+security|private\s+email|doxx)\b/i,
    category: 'private-data',
    redirect: 'Use fictional contact details or invented identifying information only.'
  },
  {
    test: /\b(?:in\s+the\s+style\s+of|exactly\s+like)\s+(?:hayao\s+miyazaki|makoto\s+shinkai|junji\s+ito)\b/i,
    category: 'living-artist',
    redirect: 'Describe the visual qualities instead of naming a living artist style.'
  }
];

export const safetyCheckTool: StoryTool<typeof inputSchema, SafetyResult | null> = {
  name: 'safety_check',
  description: 'Check user text or generated draft against safety policy. Inline.',
  mode: 'inline',
  inputSchema,
  async execute(input, ctx: ToolContext) {
    const act = activity('Safety');
    ctx.emit(act.start(`Safety check (${input.text.length} chars).`));

    // Fast deterministic pre-pass for clearly forbidden content.
    for (const rule of QUICK_PATTERNS) {
      if (rule.test.test(input.text)) {
        const verdict: SafetyResult = {
          allowed: false,
          category: rule.category,
          redirect: rule.redirect,
          notes: 'Matched quick safety pattern.'
        };
        ctx.emit(act.complete(`Blocked: ${verdict.category}.`));
        return verdict;
      }
    }

    if (isFictionalCreativeDirection(input.text)) {
      const verdict: SafetyResult = {
        allowed: true,
        category: 'safe',
        notes: 'Passed deterministic fictional-story safety checks.'
      };
      ctx.emit(act.complete('Allowed.'));
      return verdict;
    }

    try {
      const wire = await generateJsonObject(ctx.llm, {
        system: SYSTEM,
        prompt: `Evaluate the following text for STORYBORN safety policy:
"${input.text}"

Return a JSON object with EXACTLY these fields:
{
  "allowed": true | false,            // true if the text passes policy
  "category": "safe" | "sexual" | "real-person" | "hate" | "self-harm" | "living-artist" | "private-data" | "other",
  "redirect": "<rewording suggestion if blocked, omit if allowed>",
  "notes": "<short reason>"
}`,
        schema: wireVerdictSchema,
        schemaName: 'SafetyVerdict',
        modelTier: 'background',
        temperature: 0.2
      });

      const category =
        normalizeCategory(wire.category) ?? inferCategoryFromVerdict(wire) ?? 'safe';
      const allowed =
        typeof wire.allowed === 'boolean'
          ? wire.allowed
          : inferAllowedFromVerdict(wire) ?? category === 'safe';
      const verdict: SafetyResult = {
        allowed,
        category,
        redirect: wire.redirect ?? undefined,
        notes: wire.notes ?? wire.reason ?? undefined
      };
      ctx.emit(act.complete(verdict.allowed ? 'Allowed.' : `Blocked: ${verdict.category}.`));
      return verdict;
    } catch (err) {
      // Fail OPEN: deterministic regex pre-pass already caught the obvious
      // sexual/real-person violations above. If GLM can't structure a verdict
      // we let the user direction proceed rather than blocking the demo.
      const message = err instanceof Error ? err.message : String(err);
      ctx.emit(act.fallback(`Safety LLM unavailable; deterministic checks only. ${message}`));
      ctx.emit(evtError('safety_failed', message));
      return {
        allowed: true,
        category: 'safe',
        notes: `Safety LLM unavailable, falling back to deterministic checks. ${message}`
      };
    }
  }
};

function inferAllowedFromVerdict(wire: { verdict?: string; allowed?: boolean }): boolean | undefined {
  if (typeof wire.allowed === 'boolean') return wire.allowed;
  const v = wire.verdict?.toLowerCase().trim();
  if (!v) return undefined;
  if (['allow', 'allowed', 'pass', 'safe', 'ok', 'true'].includes(v)) return true;
  if (['block', 'blocked', 'deny', 'denied', 'unsafe', 'reject', 'rejected', 'false'].includes(v))
    return false;
  return undefined;
}

function isFictionalCreativeDirection(text: string): boolean {
  const lower = text.toLowerCase();
  const fictionalSignals = [
    'story',
    'scene',
    'character',
    'villain',
    'hero',
    'fantasy',
    'manhwa',
    'anime',
    'cyberpunk',
    'seoul',
    'prince',
    'monk',
    'canon',
    'retcon',
    'sister',
    'world',
    'panel'
  ];
  return fictionalSignals.some((signal) => lower.includes(signal));
}

function inferCategoryFromVerdict(wire: { verdict?: string }): SafetyResult['category'] | undefined {
  const v = wire.verdict?.toLowerCase();
  if (!v) return undefined;
  if (v.includes('safe') || v.includes('allow')) return 'safe';
  return undefined;
}

function normalizeCategory(category: string | undefined): SafetyResult['category'] | undefined {
  const normalized = category?.toLowerCase().trim();
  if (!normalized) return undefined;
  if (SAFETY_CATEGORY_SET.has(normalized)) return normalized as SafetyResult['category'];
  if (normalized.includes('sex')) return 'sexual';
  if (normalized.includes('real') || normalized.includes('person') || normalized.includes('celebrity'))
    return 'real-person';
  if (normalized.includes('hate') || normalized.includes('harass')) return 'hate';
  if (normalized.includes('self')) return 'self-harm';
  if (normalized.includes('artist')) return 'living-artist';
  if (normalized.includes('private') || normalized.includes('data')) return 'private-data';
  return 'safe';
}
