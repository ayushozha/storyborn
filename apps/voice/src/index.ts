import { loadEnv } from './env.js';
import { logger } from './logger.js';
import { VoiceServer } from './server.js';

async function main() {
  const env = loadEnv();
  const server = new VoiceServer(env);

  let shuttingDown = false;
  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, 'shutting down');
    try {
      await server.stop();
      process.exit(0);
    } catch (err) {
      logger.error({ err: (err as Error).message }, 'shutdown failed');
      process.exit(1);
    }
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('unhandledRejection', (reason) => {
    logger.error(
      { err: reason instanceof Error ? reason.message : String(reason) },
      'unhandled rejection'
    );
  });
  process.on('uncaughtException', (err) => {
    logger.fatal({ err: err.message, stack: err.stack }, 'uncaught exception');
  });

  try {
    await server.start();
  } catch (err) {
    logger.fatal({ err: (err as Error).message }, 'failed to start');
    process.exit(1);
  }
}

void main();
