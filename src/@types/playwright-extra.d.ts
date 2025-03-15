// src/types/playwright-extra.d.ts
declare module 'playwright-extra' {
  import { Browser, Page } from 'playwright';
  export { Browser, Page };
}
// src/types/playwright-extra.d.ts
import 'playwright';

declare module 'playwright' {
  interface Page {
    /**
     * Resolve os desafios reCAPTCHA v2 (incluindo os com imagens) utilizando o plugin do playwright‑extra.
     * Opcionalmente, você pode passar opções para o método.
     */
    solveRecaptchas(options?: any): Promise<void>;
  }
}

