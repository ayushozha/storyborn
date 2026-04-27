import { fetch } from 'undici';
import type { EditOpts, PanelOpts, PanelResult } from './types.js';

/**
 * Replicate-hosted open-source anime/manhwa diffusion models.
 *
 * Default model: `cagliostrolab/animagine-xl-3.1` — open-weight (CC-BY-4.0)
 * SDXL fine-tune purpose-built for anime/manhwa style. Switchable via
 * `REPLICATE_MODEL` env to any other open model on Replicate, e.g.
 *   `bytedance/sdxl-lightning-4step` for cheap quick passes,
 *   `lucataco/animagine-xl-3.1` mirror,
 *   `bingbangboom-lab/flux-dreamscape` for cinematic.
 */
export interface ReplicateProviderOptions {
  apiToken: string;
  /** `<owner>/<name>` or `<owner>/<name>:<version>` */
  model?: string;
  /** for img2img / panel edit. Same model unless overridden. */
  editModel?: string;
  baseURL?: string;
}

interface ReplicatePrediction {
  id: string;
  status:
    | 'starting'
    | 'processing'
    | 'succeeded'
    | 'failed'
    | 'canceled';
  output?: string | string[] | null;
  error?: string | null;
  urls?: { get?: string; cancel?: string };
}

const POLL_INTERVAL_MS = 800;
const POLL_TIMEOUT_MS = 90_000;

export class ReplicateProvider {
  readonly name = 'replicate' as const;
  readonly internalName = 'replicate' as const;
  private readonly token: string;
  private readonly model: string;
  private readonly editModel: string;
  private readonly baseURL: string;

  constructor(opts: ReplicateProviderOptions) {
    if (!opts.apiToken) throw new Error('ReplicateProvider requires REPLICATE_API_TOKEN');
    this.token = opts.apiToken;
    this.model = opts.model ?? 'cagliostrolab/animagine-xl-3.1';
    this.editModel = opts.editModel ?? this.model;
    this.baseURL = opts.baseURL ?? 'https://api.replicate.com/v1';
  }

  toJSON() {
    return {
      name: this.name,
      model: this.model,
      editModel: this.editModel,
      baseURL: this.baseURL
    };
  }

  private composePrompt(prompt: string, opts: PanelOpts | undefined) {
    const parts = ['masterpiece, best quality, very aesthetic, manhwa, cinematic'];
    parts.push(prompt.trim());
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

  private async pollPrediction(getUrl: string, deadline: number): Promise<ReplicatePrediction> {
    while (Date.now() < deadline) {
      const res = await fetch(getUrl, {
        headers: { authorization: `Bearer ${this.token}` }
      });
      const json = (await res.json()) as ReplicatePrediction;
      if (json.status === 'succeeded' || json.status === 'failed' || json.status === 'canceled') {
        return json;
      }
      await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
    }
    throw new Error('Replicate prediction timed out');
  }

  private async runModel(
    model: string,
    input: Record<string, unknown>
  ): Promise<ReplicatePrediction> {
    const [ownerAndName, version] = model.split(':');
    const path = version
      ? `${this.baseURL}/predictions`
      : `${this.baseURL}/models/${ownerAndName}/predictions`;
    const body: Record<string, unknown> = { input };
    if (version) body.version = version;

    const res = await fetch(path, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${this.token}`,
        'content-type': 'application/json',
        prefer: 'wait=60'
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Replicate ${res.status}: ${txt}`);
    }
    const initial = (await res.json()) as ReplicatePrediction;
    if (
      initial.status === 'succeeded' ||
      initial.status === 'failed' ||
      initial.status === 'canceled'
    ) {
      return initial;
    }
    if (!initial.urls?.get) {
      throw new Error('Replicate prediction missing poll URL');
    }
    return this.pollPrediction(initial.urls.get, Date.now() + POLL_TIMEOUT_MS);
  }

  private firstUrl(out: ReplicatePrediction['output']): string | undefined {
    if (!out) return undefined;
    if (typeof out === 'string') return out;
    return out[0];
  }

  async generatePanel(prompt: string, opts: PanelOpts = {}): Promise<PanelResult> {
    const start = Date.now();
    const composed = this.composePrompt(prompt, opts);
    const { width, height } = this.mapSize(opts.size);
    const input: Record<string, unknown> = {
      prompt: composed,
      negative_prompt:
        opts.negativePrompt ??
        'lowres, bad anatomy, bad hands, missing fingers, extra digit, watermark, signature, blurry',
      width,
      height,
      num_inference_steps: 28,
      guidance_scale: opts.guidanceScale ?? 7
    };
    if (opts.seed !== undefined) input.seed = opts.seed;
    Object.assign(input, opts.providerOptions ?? {});

    try {
      const pred = await this.runModel(this.model, input);
      if (pred.status !== 'succeeded') {
        return {
          status: 'failed',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error: pred.error ?? `Replicate prediction ${pred.status}`
        };
      }
      const url = this.firstUrl(pred.output);
      if (!url) {
        return {
          status: 'failed',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error: 'Replicate succeeded but returned no output URL'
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
    const input: Record<string, unknown> = {
      prompt: composed,
      image: sourceImage,
      negative_prompt: opts.negativePrompt,
      width,
      height,
      prompt_strength: 0.62,
      num_inference_steps: 30,
      guidance_scale: opts.guidanceScale ?? 7
    };
    if (opts.seed !== undefined) input.seed = opts.seed;
    Object.assign(input, opts.providerOptions ?? {});

    try {
      const pred = await this.runModel(this.editModel, input);
      if (pred.status !== 'succeeded') {
        return {
          status: 'failed',
          prompt: composed,
          model: this.editModel,
          durationMs: Date.now() - start,
          error: pred.error ?? `Replicate edit ${pred.status}`
        };
      }
      const url = this.firstUrl(pred.output);
      if (!url) {
        return {
          status: 'failed',
          prompt: composed,
          model: this.editModel,
          durationMs: Date.now() - start,
          error: 'Replicate succeeded but returned no output URL'
        };
      }
      return {
        status: 'ready',
        imageUrl: url,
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
