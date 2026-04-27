import {
  createImageProvider,
  createLlmProvider,
  createVideoProvider,
  FallbackLlmProvider,
  type ImageProvider,
  type ImageProviderId,
  type LlmProvider,
  type VideoProvider
} from '@storyborn/providers';
import type { AppEnv } from './env.js';

export interface AppConfig {
  env: AppEnv;
  llm: LlmProvider;
  image: ImageProvider;
  imageEdit: ImageProvider;
  video?: VideoProvider;
}

export function buildAppConfig(env: AppEnv): AppConfig {
  const { secrets, models } = env;

  const primaryLlm = createLlmProvider({
    llmProvider: env.llmProvider,
    zai: secrets.zaiKeys.length
      ? { apiKeys: secrets.zaiKeys, baseURL: models.zaiBaseURL }
      : undefined,
    google: secrets.googleApiKey ? { apiKey: secrets.googleApiKey } : undefined,
    openai: secrets.openaiApiKey ? { apiKey: secrets.openaiApiKey } : undefined
  });
  const llmFallbacks: LlmProvider[] = [primaryLlm];
  if (env.llmProvider !== 'openai' && secrets.openaiApiKey) {
    llmFallbacks.push(
      createLlmProvider({
        llmProvider: 'openai',
        openai: { apiKey: secrets.openaiApiKey }
      })
    );
  }
  if (env.llmProvider !== 'google' && secrets.googleApiKey) {
    llmFallbacks.push(
      createLlmProvider({
        llmProvider: 'google',
        google: { apiKey: secrets.googleApiKey }
      })
    );
  }
  const llm =
    llmFallbacks.length > 1 ? new FallbackLlmProvider(llmFallbacks) : primaryLlm;

  const image = createImageProvider(buildImageEnv(env, env.imageProvider));
  const imageEdit =
    env.imageEditProvider === env.imageProvider
      ? image
      : createImageProvider(buildImageEnv(env, env.imageEditProvider));
  const video =
    env.videoProvider === 'seedance'
      ? createVideoProvider({
          videoProvider: 'seedance',
          seedance: {
            apiKeys: secrets.seedanceKeys,
            model: models.seedance,
            queueBaseURL: models.seedanceBaseURL
          }
        })
      : undefined;

  return { env, llm, image, imageEdit, video };
}

function buildImageEnv(env: AppEnv, slot: ImageProviderId) {
  const { secrets, models } = env;
  return {
    imageProvider: slot,
    cogview: secrets.zaiKeys.length
      ? {
          apiKeys: secrets.zaiKeys,
          baseURL: models.cogviewBaseURL,
          model: models.cogview
        }
      : undefined,
    gemini: secrets.googleApiKey ? { apiKey: secrets.googleApiKey } : undefined,
    openai: secrets.openaiApiKey
      ? { apiKey: secrets.openaiApiKey, model: models.openaiImage }
      : undefined,
    replicate: secrets.replicateApiToken
      ? { apiToken: secrets.replicateApiToken, model: models.replicate }
      : undefined,
    huggingface: secrets.huggingfaceApiKey
      ? { apiKey: secrets.huggingfaceApiKey, model: models.huggingface }
      : undefined,
    velda: secrets.veldaEndpoint
      ? { endpoint: secrets.veldaEndpoint, apiKey: secrets.veldaApiKey }
      : undefined
  };
}
