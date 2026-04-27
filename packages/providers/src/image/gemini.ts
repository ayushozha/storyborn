import { fetch } from 'undici';
import type { EditOpts, PanelOpts, PanelResult } from './types.js';

/**
 * Gemini 2.5 Flash Image (`gemini-2.5-flash-image`) — Google's
 * production multimodal image model. Used as the §6.3 stack B fallback when
 * CogView output is weak or for higher-fidelity character-reference edits.
 */
export interface GeminiImageProviderOptions {
  apiKey: string;
  model?: string;
}

interface GeminiPart {
  text?: string;
  inlineData?: { mimeType: string; data: string };
}

interface GeminiResponse {
  candidates?: { content?: { parts?: GeminiPart[] } }[];
  error?: { message?: string };
}

export class GeminiImageProvider {
  readonly name = 'gemini' as const;
  private readonly key: string;
  private readonly model: string;

  constructor(opts: GeminiImageProviderOptions) {
    if (!opts.apiKey) throw new Error('GeminiImageProvider requires GOOGLE_API_KEY');
    this.key = opts.apiKey;
    this.model = opts.model ?? 'gemini-2.5-flash-image';
  }

  toJSON() {
    return { name: this.name, model: this.model };
  }

  private composePrompt(prompt: string, opts: PanelOpts | undefined) {
    const parts = [prompt.trim()];
    if (opts?.visualPromptSuffix) parts.push(opts.visualPromptSuffix.trim());
    return parts.filter(Boolean).join(' · ');
  }

  private async call(parts: GeminiPart[], promptText: string, started: number): Promise<PanelResult> {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.key}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: { responseModalities: ['IMAGE'] }
        })
      });
      const json = (await res.json()) as GeminiResponse;
      if (!res.ok) {
        return {
          status: 'failed',
          prompt: promptText,
          model: this.model,
          durationMs: Date.now() - started,
          error: json.error?.message ?? `Gemini ${res.status}`
        };
      }
      const inline = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
      if (!inline?.inlineData) {
        return {
          status: 'failed',
          prompt: promptText,
          model: this.model,
          durationMs: Date.now() - started,
          error: 'Gemini returned no image part'
        };
      }
      const mime = inline.inlineData.mimeType ?? 'image/png';
      return {
        status: 'ready',
        imageUrl: `data:${mime};base64,${inline.inlineData.data}`,
        prompt: promptText,
        model: this.model,
        durationMs: Date.now() - started
      };
    } catch (err) {
      return {
        status: 'failed',
        prompt: promptText,
        model: this.model,
        durationMs: Date.now() - started,
        error: err instanceof Error ? err.message : String(err)
      };
    }
  }

  async generatePanel(prompt: string, opts: PanelOpts = {}): Promise<PanelResult> {
    const composed = this.composePrompt(prompt, opts);
    const parts: GeminiPart[] = [{ text: composed }];
    if (opts.referenceImage) {
      const inline = await this.toInlineData(opts.referenceImage);
      if (inline) parts.push(inline);
    }
    return this.call(parts, composed, Date.now());
  }

  async editPanel(prompt: string, sourceImage: string, opts: EditOpts = {}): Promise<PanelResult> {
    const composed = this.composePrompt(prompt, opts);
    const parts: GeminiPart[] = [{ text: composed }];
    const inline = await this.toInlineData(sourceImage);
    if (!inline) {
      return {
        status: 'failed',
        prompt: composed,
        model: this.model,
        durationMs: 0,
        error: 'GeminiImageProvider could not load source image'
      };
    }
    parts.push(inline);
    return this.call(parts, composed, Date.now());
  }

  private async toInlineData(image: string): Promise<GeminiPart | undefined> {
    if (image.startsWith('data:')) {
      const match = /^data:([^;]+);base64,(.*)$/.exec(image);
      if (!match) return undefined;
      return { inlineData: { mimeType: match[1], data: match[2] } };
    }
    try {
      const res = await fetch(image);
      if (!res.ok) return undefined;
      const buf = Buffer.from(await res.arrayBuffer());
      const mime = res.headers.get('content-type') ?? 'image/png';
      return { inlineData: { mimeType: mime, data: buf.toString('base64') } };
    } catch {
      return undefined;
    }
  }
}
