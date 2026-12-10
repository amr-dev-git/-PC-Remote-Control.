import pino from 'pino';
import { config } from './config';

const transports: pino.TransportTargetOptions[] = [
  {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
    },
    level: config.logging.level,
  },
];

if (config.logging.file) {
  transports.push({
    target: 'pino/file',
    options: { destination: config.logging.file },
    level: config.logging.level,
  });
}

export const logger = pino({
  level: config.logging.level,
  transport: transports.length === 1 ? transports[0] : { targets: transports },
  base: {
    service: 'andrion-server',
    version: process.env.npm_package_version || '1.0.0',
  },
});

// Child loggers for different modules
export function createModuleLogger(module: string) {
  return logger.child({ module });
}

export default logger;