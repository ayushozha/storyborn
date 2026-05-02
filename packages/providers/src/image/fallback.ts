import type { ImageProvider } from './index.js';
import type { EditOpts, PanelOpts, PanelResult } from './types.js';

export class FallbackImageProvider implements ImageProvider {
  readonly name;
  readonly internalName = 'fallback-image';
  private readonly disabledUntil = new Map<string, number>();
  private readonly cooldownMs = 5 * 60_000;

  constructor(private readonly providers: ImageProvider[]) {
    if (!providers.length) throw new Error('FallbackImageProvider requires at least one provider');
    this.name = providers[0].name;
  }

  toJSON() {
    return {
      name: this.name,
      internalName: this.internalName,
      providers: this.providers.map((provider) => provider.internalName ?? provider.name)
    };
  }

  async generatePanel(prompt: string, opts?: PanelOpts): Promise<PanelResult> {
    return await this.tryProviders(prompt, (provider) => provider.generatePanel(prompt, opts));
  }

  async editPanel(prompt: string, sourceImage: string, opts?: EditOpts): Promise<PanelResult> {
    return await this.tryProviders(prompt, (provider) => provider.editPanel(prompt, sourceImage, opts));
  }

  private async tryProviders(
    prompt: string,
    call: (provider: ImageProvider) => Promise<PanelResult>
  ) {
    const errors: string[] = [];
    const now = Date.now();
    for (const provider of this.providers) {
      const key = provider.internalName ?? provider.name;
      const disabledUntil = this.disabledUntil.get(key) ?? 0;
      if (disabledUntil > now) {
        errors.push(`${key}: skipped after recent provider failure`);
        continue;
      }
      const result = await call(provider);
      if (result.status === 'ready' || result.status === 'unsupported') {
        return result;
      }
      this.disabledUntil.set(key, Date.now() + this.cooldownMs);
      errors.push(`${key}: ${result.error ?? result.status}`);
    }
    return {
      status: 'failed' as const,
      prompt,
      model: 'fallback-image',
      durationMs: 0,
      error: `All configured real image providers failed. ${errors.join(' | ')}`
    };
  }
}
