import type { EditOpts, PanelOpts, PanelResult } from './types.js';

/**
 * In-process image provider for unit tests only. The voice server never
 * boots with this in production — `IMAGE_PROVIDER=mock` is rejected by
 * `apps/voice/src/env.ts`.
 *
 * It produces deterministic SVG `data:` URLs so tests can assert on the
 * shape of `panel.updated` events without hitting the network.
 */
export class MockImageProvider {
  readonly name = 'mock' as const;
  private counter = 0;
  private readonly history: { kind: 'gen' | 'edit'; prompt: string }[] = [];

  get calls(): readonly { kind: 'gen' | 'edit'; prompt: string }[] {
    return this.history;
  }

  reset() {
    this.counter = 0;
    this.history.length = 0;
  }

  async generatePanel(prompt: string, _opts: PanelOpts = {}): Promise<PanelResult> {
    this.history.push({ kind: 'gen', prompt });
    return {
      status: 'ready',
      imageUrl: this.placeholder(`P${++this.counter}`),
      prompt,
      model: 'mock-image',
      durationMs: 1
    };
  }

  async editPanel(prompt: string, _src: string, _opts: EditOpts = {}): Promise<PanelResult> {
    this.history.push({ kind: 'edit', prompt });
    return {
      status: 'ready',
      imageUrl: this.placeholder(`E${++this.counter}`),
      prompt,
      model: 'mock-image',
      durationMs: 1
    };
  }

  private placeholder(label: string): string {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><rect width='16' height='16' fill='%23000'/><text x='8' y='10' font-size='6' text-anchor='middle' fill='%23fff'>${label}</text></svg>`;
    return `data:image/svg+xml;utf8,${svg}`;
  }
}
