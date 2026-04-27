import { dynamicTool, type ToolSet } from 'ai';
import type { z } from 'zod';
import { updateCanonTool } from './canon.js';
import { generateCharactersTool } from './characters.js';
import { lookAtSceneTool } from './look.js';
import { generatePanelsTool, regeneratePanelsTool } from './panels.js';
import type { StoryTool, ToolContext } from './runtime.js';
import { safetyCheckTool } from './safety.js';
import { generateSceneTool } from './scene.js';
import { generateVideoMomentTool } from './video.js';
import { generateCharacterVoicesTool } from './voices.js';
import { generateWorldTool } from './world.js';

export const ALL_TOOLS: StoryTool<z.ZodTypeAny, unknown>[] = [
  generateWorldTool,
  generateCharactersTool,
  generateSceneTool,
  generatePanelsTool,
  regeneratePanelsTool,
  updateCanonTool,
  generateCharacterVoicesTool,
  generateVideoMomentTool,
  lookAtSceneTool,
  safetyCheckTool
];

/**
 * Build the AI SDK `tool` definitions for the Director model. Each tool
 * binds the per-session ToolContext via closure. Background tools fire and
 * return a sentinel quickly so the Director isn't held hostage to image
 * generation — actual completion is signalled via `agent.activity` events.
 */
export function bindToolsForDirector(ctx: ToolContext): ToolSet {
  const map: ToolSet = {};
  for (const t of ALL_TOOLS) {
    map[t.name] = dynamicTool({
      description: t.description,
      inputSchema: t.inputSchema,
      execute: async (input: unknown) => {
        const validated = t.inputSchema.parse(input);
        if (t.mode === 'background') {
          // Fire-and-forget but still observable via WS events.
          void t
            .execute(validated, ctx)
            .catch((err) =>
              ctx.emit({
                type: 'error',
                payload: {
                  code: `${t.name}_failed`,
                  message: err instanceof Error ? err.message : String(err),
                  recoverable: true
                }
              })
            );
          return { acknowledged: true, mode: 'background', tool: t.name };
        }
        // Inline: await result so the Director can react to it in the same turn.
        const result = await t.execute(validated, ctx);
        return result ?? { ok: false, tool: t.name };
      }
    });
  }
  return map;
}
