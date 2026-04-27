import { pino } from 'pino';

const level = process.env.LOG_LEVEL ?? 'info';
const pretty = process.env.LOG_PRETTY === '1' || process.env.NODE_ENV !== 'production';

/**
 * Structured logger. **Never** log raw env values, API keys, or full prompts
 * containing them. The redact list catches the documented sensitive fields.
 */
export const logger = pino({
  level,
  redact: {
    paths: [
      'apiKey',
      'apiKeys',
      'apiToken',
      'authorization',
      'headers.authorization',
      'env.ZAI_API_KEY',
      'env.ZAI_API_KEY_1',
      'env.ZAI_API_KEY_2',
      'env.ZAI_API_KEY_3',
      'env.ZAI_API_KEY_4',
      'env.ZAI_API_KEY_5',
      'env.SPATIALREAL_API_KEY',
      'env.GOOGLE_API_KEY',
      'env.OPENAI_API_KEY',
      'env.REPLICATE_API_TOKEN',
      'env.HUGGINGFACE_API_KEY',
      'env.VELDA_GPU_API_KEY'
    ],
    censor: '[redacted]'
  },
  ...(pretty
    ? {
        transport: {
          target: 'pino-pretty',
          options: { colorize: true, translateTime: 'SYS:standard', ignore: 'pid,hostname' }
        }
      }
    : {})
});
