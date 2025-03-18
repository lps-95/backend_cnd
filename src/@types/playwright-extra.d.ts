// src/types/playwright-extra.d.ts
import 'playwright-core';

declare module 'playwright-core' {
  interface Page {
    /**
     * Resolve os desafios reCAPTCHA v2 (incluindo os com imagens) utilizando o plugin do playwright‑extra.
     * Opcionalmente, você pode passar opções para o método.
     */
    solveRecaptchas(options?: any): Promise<void>;
  }
}

declare module 'playwright-extra' {
  import { Browser, Page } from 'playwright-core';
  export { Browser, Page };

  export interface Extra {
    use(plugin: any): void;
    chromium: {
      launch(options?: Parameters<Browser['newContext']>[0]): Promise<Browser>;
    };
    // Se precisar de outras propriedades, adicione-as aqui.
  }

  const playwrightExtra: Extra;
  export default playwrightExtra;
}

