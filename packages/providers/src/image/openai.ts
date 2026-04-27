import { fetch, FormData } from 'undici';
import type { EditOpts, PanelOpts, PanelResult } from './types.js';

/**
 * OpenAI image generation (gpt-image-1). Last-resort fallback per spec §6.3
 * stack C — kept production-grade so the demo has a survival lane.
 */
export interface OpenAIImageProviderOptions {
  apiKey: string;
  model?: string;
  baseURL?: string;
}

interface OpenAIImageResponse {
  data?: { url?: string; b64_json?: string }[];
  error?: { message?: string };
}

export class OpenAIImageProvider {
  readonly name = 'openai' as const;
  private readonly key: string;
  private readonly model: string;
  private readonly baseURL: string;

  constructor(opts: OpenAIImageProviderOptions) {
    if (!opts.apiKey) throw new Error('OpenAIImageProvider requires OPENAI_API_KEY');
    this.key = opts.apiKey;
    this.model = opts.model ?? 'gpt-image-2';
    this.baseURL = (opts.baseURL ?? 'https://api.openai.com/v1').replace(/\/$/, '');
  }

  toJSON() {
    return { name: this.name, model: this.model, baseURL: this.baseURL };
  }

  private composePrompt(prompt: string, opts: PanelOpts | undefined) {
    const parts = [prompt.trim()];
    if (opts?.visualPromptSuffix) parts.push(opts.visualPromptSuffix.trim());
    return parts.filter(Boolean).join(' · ');
  }

  private mapSize(size: PanelOpts['size']): string {
    switch (size) {
      case '1024x1280':
        return '1024x1536';
      case '1280x1024':
        return '1536x1024';
      case '512x512':
      case '768x768':
      case '1024x1024':
      default:
        return '1024x1024';
    }
  }

  async generatePanel(prompt: string, opts: PanelOpts = {}): Promise<PanelResult> {
    const start = Date.now();
    const composed = this.composePrompt(prompt, opts);
    try {
      const res = await fetch(`${this.baseURL}/images/generations`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${this.key}`,
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          model: this.model,
          prompt: composed,
          size: this.mapSize(opts.size),
          n: 1
        })
      });
      const json = (await res.json()) as OpenAIImageResponse;
      if (!res.ok) {
        return {
          status: 'failed',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error: json.error?.message ?? `OpenAI ${res.status}`
        };
      }
      const first = json.data?.[0];
      const url =
        first?.url ?? (first?.b64_json ? `data:image/png;base64,${first.b64_json}` : undefined);
      if (!url) {
        return {
          status: 'failed',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error: 'OpenAI returned no image'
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
    try {
      const buf = await this.fetchImageBuffer(sourceImage);
      if (!buf) {
        return {
          status: 'failed',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error: 'Could not load source image for edit'
        };
      }
      const form = new FormData();
      form.set('model', this.model);
      form.set('prompt', composed);
      form.set('size', this.mapSize(opts.size));
      const blob = new Blob([new Uint8Array(buf)], { type: 'image/png' });
      form.set('image', blob, 'source.png');

      const res = await fetch(`${this.baseURL}/images/edits`, {
        method: 'POST',
        headers: { authorization: `Bearer ${this.key}` },
        body: form
      });
      const json = (await res.json()) as OpenAIImageResponse;
      if (!res.ok) {
        return {
          status: 'failed',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error: json.error?.message ?? `OpenAI edit ${res.status}`
        };
      }
      const first = json.data?.[0];
      const url =
        first?.url ?? (first?.b64_json ? `data:image/png;base64,${first.b64_json}` : undefined);
      if (!url) {
        return {
          status: 'failed',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error: 'OpenAI edit returned no image'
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

  private async fetchImageBuffer(image: string): Promise<Buffer | undefined> {
    if (image.startsWith('data:')) {
      const match = /^data:[^;]+;base64,(.*)$/.exec(image);
      if (!match) return undefined;
      return Buffer.from(match[1], 'base64');
    }
    try {
      const res = await fetch(image);
      if (!res.ok) return undefined;
      return Buffer.from(await res.arrayBuffer());
    } catch {
      return undefined;
    }
  }
}
