import type { VideoJob } from '@storyborn/shared';
import { fetch } from 'undici';
import type { VideoGenerationOpts, VideoProvider } from './types.js';

export interface SeedanceVideoProviderOptions {
  apiKeys: string[];
  model?: string;
  queueBaseURL?: string;
  pollIntervalMs?: number;
  pollTimeoutMs?: number;
}

interface FalSubmitResponse {
  request_id?: string;
  response_url?: string;
  status_url?: string;
  cancel_url?: string;
  queue_position?: number;
  error?: string;
}

interface FalStatusResponse {
  status?: 'IN_QUEUE' | 'IN_PROGRESS' | 'COMPLETED';
  request_id?: string;
  response_url?: string;
  queue_position?: number;
  logs?: { message?: string; timestamp?: string }[];
  metrics?: Record<string, unknown>;
  error?: string;
  error_type?: string;
}

interface FalResultResponse {
  video?: { url?: string; content_type?: string; file_name?: string; file_size?: number };
  seed?: number;
  error?: string;
}

const DEFAULT_MODEL = 'bytedance/seedance-2.0/text-to-video';
const DEFAULT_QUEUE_BASE_URL = 'https://queue.fal.run';
const DEFAULT_POLL_INTERVAL_MS = 2_500;
const DEFAULT_POLL_TIMEOUT_MS = 10 * 60_000;

export class SeedanceVideoProvider implements VideoProvider {
  readonly name = 'seedance' as const;
  private readonly keys: string[];
  private readonly model: string;
  private readonly queueBaseURL: string;
  private readonly pollIntervalMs: number;
  private readonly pollTimeoutMs: number;
  private cursor = 0;

  constructor(opts: SeedanceVideoProviderOptions) {
    if (!opts.apiKeys.length) throw new Error('SeedanceVideoProvider requires SEEDANCE_API_KEY_1..4');
    this.keys = [...new Set(opts.apiKeys.map((key) => key.trim()).filter(Boolean))];
    if (!this.keys.length) throw new Error('SeedanceVideoProvider requires SEEDANCE_API_KEY_1..4');
    this.model = opts.model ?? DEFAULT_MODEL;
    this.queueBaseURL = (opts.queueBaseURL ?? DEFAULT_QUEUE_BASE_URL).replace(/\/$/, '');
    this.pollIntervalMs = opts.pollIntervalMs ?? DEFAULT_POLL_INTERVAL_MS;
    this.pollTimeoutMs = opts.pollTimeoutMs ?? DEFAULT_POLL_TIMEOUT_MS;
  }

  toJSON() {
    return {
      name: this.name,
      keyCount: this.keys.length,
      model: this.model,
      queueBaseURL: this.queueBaseURL
    };
  }

  async submitVideo(prompt: string, opts: VideoGenerationOpts = {}): Promise<VideoJob> {
    const startedAt = Date.now();
    const now = new Date(startedAt).toISOString();
    const model = this.pickModel(opts);
    const body = this.buildBody(prompt, opts);

    try {
      const res = await fetch(`${this.queueBaseURL}/${model}`, {
        method: 'POST',
        headers: {
          authorization: `Key ${this.nextKey()}`,
          'content-type': 'application/json'
        },
        body: JSON.stringify(body)
      });
      const json = (await res.json().catch(async () => ({ error: await res.text() }))) as FalSubmitResponse;
      if (!res.ok || !json.request_id) {
        return this.failedJob(prompt, model, now, startedAt, this.redact(json.error ?? `Seedance ${res.status}`));
      }

      return {
        id: `video_${json.request_id}`,
        provider: this.name,
        model,
        status: 'queued',
        prompt,
        requestId: json.request_id,
        statusUrl: json.status_url,
        responseUrl: json.response_url,
        createdAt: now,
        updatedAt: now,
        durationMs: Date.now() - startedAt,
        metadata: {
          queuePosition: json.queue_position,
          cancelUrl: json.cancel_url
        }
      };
    } catch (err) {
      return this.failedJob(
        prompt,
        model,
        now,
        startedAt,
        this.redact(err instanceof Error ? err.message : String(err))
      );
    }
  }

  async checkVideo(job: VideoJob): Promise<VideoJob> {
    if (job.status === 'ready' || job.status === 'failed' || job.status === 'canceled') {
      return job;
    }
    const statusUrl = job.statusUrl ?? this.statusUrl(job.model, job.requestId);
    if (!statusUrl) {
      return this.update(job, 'failed', { error: 'Seedance job is missing request/status URL' });
    }

    try {
      const res = await fetch(`${statusUrl}${statusUrl.includes('?') ? '&' : '?'}logs=1`, {
        headers: { authorization: `Key ${this.nextKey()}` }
      });
      const status = (await res.json()) as FalStatusResponse;
      if (!res.ok) {
        return this.update(job, 'failed', {
          error: this.redact(status.error ?? `Seedance status ${res.status}`)
        });
      }
      if (status.error) {
        return this.update(job, 'failed', { error: this.redact(status.error) });
      }
      if (status.status === 'IN_QUEUE') {
        return this.update(job, 'queued', {
          requestId: status.request_id ?? job.requestId,
          responseUrl: status.response_url ?? job.responseUrl,
          metadata: {
            ...(job.metadata ?? {}),
            queuePosition: status.queue_position,
            logs: status.logs
          }
        });
      }
      if (status.status === 'IN_PROGRESS') {
        return this.update(job, 'processing', {
          requestId: status.request_id ?? job.requestId,
          responseUrl: status.response_url ?? job.responseUrl,
          metadata: {
            ...(job.metadata ?? {}),
            logs: status.logs
          }
        });
      }
      if (status.status === 'COMPLETED') {
        const responseUrl = status.response_url ?? job.responseUrl;
        if (!responseUrl) {
          return this.update(job, 'failed', { error: 'Seedance completed without a response URL' });
        }
        return await this.fetchResult(job, responseUrl, status.metrics);
      }
      return this.update(job, 'failed', { error: `Unknown Seedance status: ${status.status ?? 'empty'}` });
    } catch (err) {
      return this.update(job, 'failed', {
        error: this.redact(err instanceof Error ? err.message : String(err))
      });
    }
  }

  async waitForVideo(
    job: VideoJob,
    opts: { timeoutMs?: number; pollIntervalMs?: number } = {}
  ): Promise<VideoJob> {
    const timeoutMs = opts.timeoutMs ?? this.pollTimeoutMs;
    const pollIntervalMs = opts.pollIntervalMs ?? this.pollIntervalMs;
    const deadline = Date.now() + timeoutMs;
    let current = job;
    while (Date.now() < deadline) {
      current = await this.checkVideo(current);
      if (current.status === 'ready' || current.status === 'failed' || current.status === 'canceled') {
        return current;
      }
      await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
    }
    return this.update(current, 'failed', { error: 'Seedance video generation timed out' });
  }

  private async fetchResult(
    job: VideoJob,
    responseUrl: string,
    metrics: Record<string, unknown> | undefined
  ): Promise<VideoJob> {
    const res = await fetch(responseUrl, {
      headers: { authorization: `Key ${this.nextKey()}` }
    });
    const json = (await res.json()) as FalResultResponse;
    if (!res.ok || !json.video?.url) {
      return this.update(job, 'failed', {
        responseUrl,
        error: this.redact(json.error ?? `Seedance result ${res.status}`)
      });
    }
    return this.update(job, 'ready', {
      responseUrl,
      videoUrl: json.video.url,
      metadata: {
        ...(job.metadata ?? {}),
        metrics,
        seed: json.seed,
        contentType: json.video.content_type,
        fileName: json.video.file_name,
        fileSize: json.video.file_size
      }
    });
  }

  private buildBody(prompt: string, opts: VideoGenerationOpts): Record<string, unknown> {
    const body: Record<string, unknown> = {
      prompt,
      resolution: opts.resolution ?? '720p',
      duration: opts.duration ?? '5',
      aspect_ratio: opts.aspectRatio ?? '16:9',
      generate_audio: opts.generateAudio ?? true
    };
    if (opts.seed !== undefined) body.seed = opts.seed;
    if (opts.endUserId) body.end_user_id = opts.endUserId;
    if (opts.imageUrl) body.image_url = opts.imageUrl;
    if (opts.endImageUrl) body.end_image_url = opts.endImageUrl;
    Object.assign(body, opts.providerOptions ?? {});
    return body;
  }

  private pickModel(opts: VideoGenerationOpts): string {
    if (!opts.imageUrl) return this.model;
    if (this.model.endsWith('/text-to-video')) return this.model.replace(/\/text-to-video$/, '/image-to-video');
    if (this.model.endsWith('/fast/text-to-video')) {
      return this.model.replace(/\/fast\/text-to-video$/, '/fast/image-to-video');
    }
    return this.model;
  }

  private nextKey(): string {
    const key = this.keys[this.cursor % this.keys.length];
    this.cursor++;
    return key;
  }

  private statusUrl(model: string, requestId: string | undefined): string | undefined {
    if (!requestId) return undefined;
    return `${this.queueBaseURL}/${model}/requests/${encodeURIComponent(requestId)}/status`;
  }

  private failedJob(
    prompt: string,
    model: string,
    createdAt: string,
    startedAt: number,
    error: string
  ): VideoJob {
    const now = new Date().toISOString();
    return {
      id: `video_failed_${startedAt.toString(36)}`,
      provider: this.name,
      model,
      status: 'failed',
      prompt,
      createdAt,
      updatedAt: now,
      durationMs: Date.now() - startedAt,
      error
    };
  }

  private update(
    job: VideoJob,
    status: VideoJob['status'],
    patch: Partial<VideoJob> = {}
  ): VideoJob {
    return {
      ...job,
      ...patch,
      status,
      updatedAt: new Date().toISOString()
    };
  }

  private redact(message: string): string {
    let out = message;
    for (const key of this.keys) {
      if (key) out = out.replaceAll(key, '[redacted]');
    }
    return out;
  }
}
