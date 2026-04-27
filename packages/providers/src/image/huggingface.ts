import { fetch } from 'undici';
import type { EditOpts, PanelOpts, PanelResult } from './types.js';

/**
 * Hugging Face Inference API — open-source SDXL anime models.
 *
 * Default model: `cagliostrolab/animagine-xl-3.1`. Override via env
 * `HUGGINGFACE_MODEL`. Other strong open-source picks:
 *   - `Linaqruf/animagine-xl`
 *   - `stablediffusionapi/anything-v5`
 *   - `cagliostrolab/animagine-xl-4.0` (newer)
 *
 * HF Inference returns raw image bytes; we encode to a `data:` URL so the
 * frontend can render without additional storage.
 */
export interface HuggingFaceProviderOptions {
  apiKey: string;
  model?: string;
  baseURL?: string;
}

export class HuggingFaceProvider {
  readonly name = 'huggingface' as const;
  readonly internalName = 'huggingface' as const;
  private readonly token: string;
  private readonly model: string;
  private readonly baseURL: string;

  constructor(opts: HuggingFaceProviderOptions) {
    if (!opts.apiKey) throw new Error('HuggingFaceProvider requires HUGGINGFACE_API_KEY');
    this.token = opts.apiKey;
    this.model = opts.model ?? 'cagliostrolab/animagine-xl-3.1';
    this.baseURL = opts.baseURL ?? 'https://api-inference.huggingface.co/models';
  }

  toJSON() {
    return { name: this.name, model: this.model, baseURL: this.baseURL };
  }

  private composePrompt(prompt: string, opts: PanelOpts | undefined) {
    const parts = ['masterpiece, best quality, manhwa, cinematic lighting'];
    parts.push(prompt.trim());
    if (opts?.visualPromptSuffix) parts.push(opts.visualPromptSuffix.trim());
    return parts.filter(Boolean).join(', ');
  }

  async generatePanel(prompt: string, opts: PanelOpts = {}): Promise<PanelResult> {
    const start = Date.now();
    const composed = this.composePrompt(prompt, opts);
    const body: Record<string, unknown> = {
      inputs: composed,
      parameters: {
        negative_prompt:
          opts.negativePrompt ??
          'lowres, bad anatomy, bad hands, missing fingers, extra digit, watermark, blurry',
        guidance_scale: opts.guidanceScale ?? 7,
        num_inference_steps: 28,
        ...(opts.seed !== undefined ? { seed: opts.seed } : {})
      },
      options: { wait_for_model: true, use_cache: false },
      ...(opts.providerOptions ?? {})
    };

    try {
      const res = await fetch(`${this.baseURL}/${this.model}`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${this.token}`,
          'content-type': 'application/json',
          accept: 'image/png'
        },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        return {
          status: 'failed',
          prompt: composed,
          model: this.model,
          durationMs: Date.now() - start,
          error: `HuggingFace ${res.status}: ${txt.slice(0, 200)}`
        };
      }

      const buffer = Buffer.from(await res.arrayBuffer());
      const dataUrl = `data:image/png;base64,${buffer.toString('base64')}`;
      return {
        status: 'ready',
        imageUrl: dataUrl,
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
    _sourceImage: string,
    opts: EditOpts = {}
  ): Promise<PanelResult> {
    // Plain HF Inference txt2img path doesn't expose a stable img2img surface
    // for every SDXL model — caller will fall back to regenerating the panel.
    return {
      status: 'unsupported',
      prompt: this.composePrompt(prompt, opts),
      model: this.model,
      durationMs: 0,
      error: 'HuggingFaceProvider does not implement edit; regenerate instead'
    };
  }
}
