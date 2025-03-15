// src/types/playwright-extensions.d.ts
import 'playwright-core';

declare module 'playwright-core' {
  interface Page {
    [Symbol.asyncDispose](): Promise<void>;
  }
}
