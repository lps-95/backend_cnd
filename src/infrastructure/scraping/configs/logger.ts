// src/infrastructure/scraping/configs/logger.ts

export class Logger {
  static log(message: string, ...optionalParams: any[]): void {
    console.log(`[LOG]: ${message}`, ...optionalParams);
  }
  static error(message: string, ...optionalParams: any[]): void {
    console.error(`[ERROR]: ${message}`, ...optionalParams);
  }
}
