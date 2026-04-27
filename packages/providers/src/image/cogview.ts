import { fetch } from 'undici';
import type { EditOpts, PanelOpts, PanelResult } from './types.js';

/**
 * Z.AI CogView-4 image generation. Direct HTTPS to bigmodel.cn (the AI SDK
 * doesn't expose CogView yet). Reference: spec.md §6.3 stack A.
 */
export interface CogViewProviderOptions {
  apiKeys: string[];
  baseURL?: string;
  model?: string;
  editModel?: string;
}

interface CogViewResponse {
  created?: number;
  data?: { url: string }[];
  error?: { message?: string; code?: string };
}

export class CogViewProvider {
  readonly name = 'cogview' as const;
  private readonly keys: string[];
  private readonly baseURL: string;
  private readonly model: string;
  private readonly editModel: string;
  private cursor = 0;

  constructor(opts: CogViewProviderOptions) {
    if (!opts.apiKeys.length) throw new Error('CogViewProvider requires at least one API key');
    this.keys = opts.apiKeys;
    this.baseURL = (opts.baseURL ?? 'https://open.bigmodel.cn/api/paas/v4/').replace(/\/$/, '/');
    this.model = opts.model ?? 'cogview-4-250304';
    this.editModel = opts.editModel ?? this.model;
  }

  toJSON() {
    return {
      name: this.name,
      keyCount: this.keys.length,
      baseURL: this.baseURL,
      model: this.model,
      editModel: this.editModel
    };
  }

  private nextKey() {
    const key = this.keys[this.cursor % this.keys.length];
    this.cursor++;
    return key;
  }

  private composePrompt(prompt: string, opts: PanelOpts | undefined) {
    const parts = [prompt.trim()];
    if (opts?.visualPromptSuffix) parts.push(opts.visualPromptSuffix.trim());
    return parts.filter(Boolean).join(' · ');
  }

  async generatePanel(prompt: string, opts: PanelOpts = {}): Promise<PanelResult> {
    const start = Date.now();
    const composed = this.composePrompt(prompt, opts);
    const body: Record<string, unknown> = {
      model: this.model,
      prompt: composed,
      size: opts.size ?? '1024x1024'
    };
    if (opts.seed !== undefined) body.seed = opts.seed;
    if (opts.guidanceScale !== undefined) body.guidance = opts.guidanceScale;
    Object.assign(body, opts.providerOptions ?? {});

    try {
      const res = await fetch(`${this.baseURL}images/generations`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${this.nextKey()}`,
          'content-type': 'application/json'
        },
        body: JSON.stringify(body)
      });
      const json = (await res.json()) as CogViewResponse;
      if (!res.ok || !json.data?.[0]?.url) {
        return {
          status: 'failed',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error:
            json.error?.message ?? `CogView responded ${res.status} ${res.statusText}`
        };
      }
      return {
        status: 'ready',
        imageUrl: json.data[0].url,
        prompt: composed,
        model: this.model,
        durationMs: Date.now() - start
      };
    } catch (err) {
      return {
        status: 'failed',
        prompt: composed,
        model: this.model,
        durationMs: Date.now() - start,
        error: err instanceof Error ? err.message : String(err)
      };
    }
  }

  async editPanel(
    prompt: string,
    sourceImage: string,
    opts: EditOpts = {}
  ): Promise<PanelResult> {
    const start = Date.now();
    const composed = this.composePrompt(prompt, opts);
    const body: Record<string, unknown> = {
      model: this.editModel,
      prompt: composed,
      image: sourceImage,
      size: opts.size ?? '1024x1024'
    };
    Object.assign(body, opts.providerOptions ?? {});

    try {
      const res = await fetch(`${this.baseURL}images/edits`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${this.nextKey()}`,
          'content-type': 'application/json'
        },
        body: JSON.stringify(body)
      });
      // CogView image-edit endpoint may not be enabled for all models.
      if (res.status === 404 || res.status === 405) {
        return {
          status: 'unsupported',
          prompt: composed,
          model: this.editModel,
          durationMs: Date.now() - start,
          error: 'CogView edit endpoint unavailable for this model'
        };
      }
      const json = (await res.json()) as CogViewResponse;
      if (!res.ok || !json.data?.[0]?.url) {
        return {
          status: 'failed',
          prompt: composed,
          model: this.editModel,
          durationMs: Date.now() - start,
          error: json.error?.message ?? `CogView edit responded ${res.status}`
        };
      }
      return {
        status: 'ready',
        imageUrl: json.data[0].url,
        prompt: composed,
        model: this.editModel,
        durationMs: Date.now() - start
      };
    } catch (err) {
      return {
        status: 'failed',
        prompt: composed,
        model: this.editModel,
        durationMs: Date.now() - start,
        error: err instanceof Error ? err.message : String(err)
      };
    }
  }
}
