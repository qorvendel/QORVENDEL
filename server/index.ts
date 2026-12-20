import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { logger } from './logger.js';

const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const config = loadConfig();
const app = createApp({ config });

const server = http.createServer(app);
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;
server.requestTimeout = 30_000;

server.listen(config.port, config.host, () => {
  logger.info('server.started', {
    env: config.nodeEnv,
    host: config.host,
    port: config.port,
    emailDelivery: config.smtp.configured ? 'configured' : 'unconfigured',
  });
});

function shutdown(signal: string) {
  logger.info('server.shutdown_requested', { signal });
  server.close((err) => {
    if (err) {
      logger.error('server.shutdown_error', { err });
      process.exit(1);
    }
    logger.info('server.shutdown_complete');
    process.exit(0);
  });

  // Force exit safety timer if open sockets linger
  setTimeout(() => {
    logger.error('server.shutdown_forced');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
