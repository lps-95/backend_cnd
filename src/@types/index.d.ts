declare module 'playwright-extra' {
  import { ChromiumBrowserType, Browser, Page } from 'playwright';

  export interface Extra {
    use(plugin: any): void;
    chromium: ChromiumBrowserType<Browser>;
    // Se precisar de outras propriedades, adicione-as aqui.
  }

  const playwrightExtra: Extra;
  export default playwrightExtra;
}
