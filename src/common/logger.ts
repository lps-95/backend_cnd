// src/common/logger.ts
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import * as winston from 'winston';

export const logger: winston.Logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json(),
  ),
  transports: [
    new winston.transports.Console(),
    // Você pode adicionar outros transports, como arquivo, se desejar:
    // new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
  ],
});
