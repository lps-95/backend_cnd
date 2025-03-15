// src/infrastructure/scraping/configs/playwright-extra.setup.ts
import RecaptchaPlugin from '@extra/recaptcha';
import playwrightExtra from 'playwright-extra';

// Obtenha a instância de chromium a partir do playwright-extra
const chromium = playwrightExtra.chromium;

// Aplique o plugin do reCAPTCHA
chromium.use(RecaptchaPlugin());

export { chromium };

