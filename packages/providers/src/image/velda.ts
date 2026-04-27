import { fetch } from 'undici';
import type { EditOpts, PanelOpts, PanelResult } from './types.js';

/**
 * Velda AI GPU endpoint — generic ComfyUI / Flux / SDXL HTTP runner.
 * Spec.md §6.3 stack D: backup quality lane. The endpoint is expected to
 * accept `{ prompt, negative_prompt, width, height, ... }` and return either
 * `{ image_url }` or `{ image_b64 }`.
 */
export interface VeldaImageProviderOptions {
  endpoint: string;
  apiKey?: string;
  model?: string;
}

interface VeldaResponse {
  image_url?: string;
  image_b64?: string;
  error?: string;
}

export class VeldaImageProvider {
  readonly name = 'velda' as const;
  readonly internalName = 'velda' as const;
  private readonly endpoint: string;
  private readonly apiKey?: string;
  private readonly model: string;

  constructor(opts: VeldaImageProviderOptions) {
    if (!opts.endpoint) throw new Error('VeldaImageProvider requires VELDA_GPU_ENDPOINT');
    this.endpoint = opts.endpoint.replace(/\/$/, '');
    this.apiKey = opts.apiKey;
    this.model = opts.model ?? 'sdxl';
  }

  toJSON() {
    return { name: this.name, endpoint: this.endpoint, model: this.model };
  }

  private composePrompt(prompt: string, opts: PanelOpts | undefined) {
    const parts = [prompt.trim()];
    if (opts?.visualPromptSuffix) parts.push(opts.visualPromptSuffix.trim());
    return parts.filter(Boolean).join(', ');
  }

  private mapSize(size: PanelOpts['size']): { width: number; height: number } {
    switch (size) {
      case '512x512':
        return { width: 512, height: 512 };
      case '768x768':
        return { width: 768, height: 768 };
      case '1024x1280':
        return { width: 1024, height: 1280 };
      case '1280x1024':
        return { width: 1280, height: 1024 };
      case '1024x1024':
      default:
        return { width: 1024, height: 1024 };
    }
  }

  async generatePanel(prompt: string, opts: PanelOpts = {}): Promise<PanelResult> {
    const start = Date.now();
    const composed = this.composePrompt(prompt, opts);
    const { width, height } = this.mapSize(opts.size);
    try {
      const headers: Record<string, string> = { 'content-type': 'application/json' };
      if (this.apiKey) headers.authorization = `Bearer ${this.apiKey}`;
      const res = await fetch(`${this.endpoint}/generate`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: this.model,
          prompt: composed,
          negative_prompt: opts.negativePrompt,
          width,
          height,
          guidance_scale: opts.guidanceScale ?? 7,
          seed: opts.seed,
          ...(opts.providerOptions ?? {})
        })
      });
      const json = (await res.json()) as VeldaResponse;
      if (!res.ok) {
        return {
          status: 'failed',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error: json.error ?? `Velda ${res.status}`
        };
      }
      const url =
        json.image_url ?? (json.image_b64 ? `data:image/png;base64,${json.image_b64}` : undefined);
      if (!url) {
        return {
          status: 'failed',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error: 'Velda returned no image'
        };
      }
      return {
        status: 'ready',
        imageUrl: url,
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
    const { width, height } = this.mapSize(opts.size);
    try {
      const headers: Record<string, string> = { 'content-type': 'application/json' };
      if (this.apiKey) headers.authorization = `Bearer ${this.apiKey}`;
      const res = await fetch(`${this.endpoint}/edit`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: this.model,
          prompt: composed,
          image: sourceImage,
          negative_prompt: opts.negativePrompt,
          width,
          height,
          ...(opts.providerOptions ?? {})
        })
      });
      if (res.status === 404 || res.status === 405) {
        return {
          status: 'unsupported',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error: 'Velda endpoint has no /edit route'
        };
      }
      const json = (await res.json()) as VeldaResponse;
      if (!res.ok) {
        return {
          status: 'failed',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error: json.error ?? `Velda edit ${res.status}`
        };
      }
      const url =
        json.image_url ?? (json.image_b64 ? `data:image/png;base64,${json.image_b64}` : undefined);
      if (!url) {
        return {
          status: 'failed',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error: 'Velda edit returned no image'
        };
      }
      return {
        status: 'ready',
        imageUrl: url,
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
}
