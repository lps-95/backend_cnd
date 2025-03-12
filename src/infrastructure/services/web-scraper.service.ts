// src/infrastructure/services/web-scraper.service.ts
import { Injectable, Logger } from '@nestjs/common';
import * as puppeteer from 'puppeteer';

@Injectable()
export class WebScraperService {
  private readonly logger = new Logger(WebScraperService.name);

  async scrapeCertificate(url: string): Promise<string> {
    this.logger.log(`Iniciando scraping na URL: ${url}`);
    const browser = await puppeteer.launch();
    try {
      const page = await browser.newPage();
      await page.goto(url, { waitUntil: 'networkidle2' });

      // Utiliza um fallback para garantir que o resultado seja uma string
      const certificateText = await page.$eval(
        'div.certificado',
        (el) => el.textContent || '',
      );

      this.logger.log(`Certificado extraído: ${certificateText}`);
      return certificateText;
    } catch (error) {
      this.logger.error(`Erro ao fazer scraping na URL ${url}`, error);
      throw error;
    } finally {
      await browser.close();
    }
  }

  async scrapeCertificatesForOrgaos(
    orgaos: Array<{ name: string; url?: string }>,
  ): Promise<void> {
    for (const orgao of orgaos) {
      if (orgao.url) {
        try {
          const certificate = await this.scrapeCertificate(orgao.url);
          // Aqui você pode salvar o resultado no banco ou processar conforme necessário
          this.logger.log(`Certificado para ${orgao.name}: ${certificate}`);
        } catch (error) {
          this.logger.error(`Erro ao processar ${orgao.name}`, error);
        }
      } else {
        this.logger.warn(
          `Órgão ${orgao.name} não possui URL definida para scraping.`,
        );
      }
    }
  }
}
