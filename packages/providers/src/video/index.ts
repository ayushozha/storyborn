import { SeedanceVideoProvider, type SeedanceVideoProviderOptions } from './seedance.js';
import type { VideoProvider } from './types.js';

export * from './types.js';
export { SeedanceVideoProvider };

export type VideoProviderId = 'seedance';

export interface VideoProviderFactoryEnv {
  videoProvider: VideoProviderId;
  seedance?: SeedanceVideoProviderOptions;
}

export function createVideoProvider(env: VideoProviderFactoryEnv): VideoProvider {
  switch (env.videoProvider) {
    case 'seedance':
      if (!env.seedance) throw new Error('VIDEO_PROVIDER=seedance requires SEEDANCE_API_KEY_1..4');
      return new SeedanceVideoProvider(env.seedance);
  }
}
