import { z } from 'zod';

export const imageProviderNameSchema = z.enum([
  'automatic1111',
  'comfyui',
  'cogview',
  'diffusers',
  'diffsynth-studio',
  'fooocus',
  'gemini',
  'openai',
  'huggingface',
  'replicate',
  'sd-webui-controlnet',
  'velda'
]);
export const voiceProviderNameSchema = z.enum(['bodhi-gemini-live', 'openai-realtime']);
export const llmProviderNameSchema = z.enum(['zai', 'google', 'openai']);
export const videoProviderNameSchema = z.enum(['seedance']);

export type ImageProviderName = z.infer<typeof imageProviderNameSchema>;
export type VoiceProviderName = z.infer<typeof voiceProviderNameSchema>;
export type LlmProviderName = z.infer<typeof llmProviderNameSchema>;
export type VideoProviderName = z.infer<typeof videoProviderNameSchema>;
