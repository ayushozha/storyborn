import type { VideoJob } from '@storyborn/shared';

export type VideoDuration =
  | 'auto'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | '11'
  | '12'
  | '13'
  | '14'
  | '15';

export type VideoResolution = '480p' | '720p' | '1080p';
export type VideoAspectRatio = 'auto' | '21:9' | '16:9' | '4:3' | '1:1' | '3:4' | '9:16';

export interface VideoGenerationOpts {
  duration?: VideoDuration;
  resolution?: VideoResolution;
  aspectRatio?: VideoAspectRatio;
  generateAudio?: boolean;
  seed?: number;
  endUserId?: string;
  imageUrl?: string;
  endImageUrl?: string;
  providerOptions?: Record<string, unknown>;
}

export interface VideoProvider {
  readonly name: 'seedance';
  submitVideo(prompt: string, opts?: VideoGenerationOpts): Promise<VideoJob>;
  checkVideo(job: VideoJob): Promise<VideoJob>;
  waitForVideo(job: VideoJob, opts?: { timeoutMs?: number; pollIntervalMs?: number }): Promise<VideoJob>;
}
