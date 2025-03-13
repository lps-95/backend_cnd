// src/infrastructure/services/organ.service.ts
import {
  CndConsultation,
  ConsultationStatus,
} from '@/domain/entities/cnd-consultation.entity';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import axios from 'axios';
import PDFKit from 'pdfkit';
import puppeteer, { type Browser, type Page } from 'puppeteer';
import { RedisService } from './redis.service';

@Injectable()
export class OrganService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async search(filter: { name?: string }): Promise<any> {
    const cacheKey = `organs:${filter.name || 'all'}`;
    const cached = await this.redisService.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }
    const result = await this.prisma.organ.findMany({
      where: {
        name: {
          contains: filter.name,
          mode: 'insensitive',
        },
      },
    });
    // Armazena em cache por 60 segundos (convertendo o resultado para string)
    await this.redisService.set(cacheKey, JSON.stringify(result));
    return result;
  }

  async processCndConsultation(
    organId: string,
    cnpj: string,
  ): Promise<CndConsultation> {
    const organ = await this.prisma.organ.findUnique({
      where: { id: organId },
    });
    if (!organ) {
      throw new InternalServerErrorException('Órgão não encontrado.');
    }

    if (organ.integrationType === 'SCRAPING') {
      return this.scrapeAndGeneratePdf(organ.url ?? '', cnpj);
    } else if (organ.integrationType === 'API') {
      return this.callApi(organ.url ?? '', cnpj);
    } else {
      throw new InternalServerErrorException(
        'Tipo de integração desconhecido.',
      );
    }
  }

  async scrapeAndGeneratePdf(
    organUrl: string,
    cnpj: string,
  ): Promise<CndConsultation> {
    let browser: Browser | null = null;
    let page: Page | null = null;
    try {
      browser = await puppeteer.launch({ headless: true });
      page = await browser.newPage();
      await page.goto(organUrl, { waitUntil: 'domcontentloaded' });

      // Ajuste os seletores conforme a estrutura real da página do órgão
      const status: string = await page.$eval('span.status-certidao', (el) =>
        (el.textContent || '').trim(),
      );
      const documentLink: string = await page.$eval(
        'a.certidao-link',
        (el) => (el as HTMLAnchorElement).href,
      );

      if (!status || !documentLink) {
        throw new InternalServerErrorException(
          'Dados necessários não encontrados.',
        );
      }

      const pdfBuffer = await this.generatePdf(status, documentLink, cnpj);
      return await this.createCndConsultation(
        status,
        documentLink,
        pdfBuffer,
        organUrl,
        cnpj,
      );
    } catch (error: any) {
      throw new InternalServerErrorException(
        'Erro ao processar o scraping.',
        error.message,
      );
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }

  async callApi(organUrl: string, cnpj: string): Promise<CndConsultation> {
    try {
      const response = await axios.get<{
        status: string;
        documentLink: string;
      }>(`${organUrl}?cnpj=${cnpj}`);
      if (response.status !== 200) {
        throw new InternalServerErrorException(
          `Erro na API com código de status: ${response.status}`,
        );
      }
      const { status, documentLink } = response.data;
      if (!status || !documentLink) {
        throw new InternalServerErrorException(
          'Dados necessários não encontrados.',
        );
      }
      const pdfBuffer = await this.generatePdf(status, documentLink, cnpj);
      return await this.createCndConsultation(
        status,
        documentLink,
        pdfBuffer,
        organUrl,
        cnpj,
      );
    } catch (error: any) {
      throw new InternalServerErrorException(
        'Erro ao processar a API.',
        error.message,
      );
    }
  }

  private async generatePdf(
    status: string,
    documentLink: string,
    cnpj: string,
  ): Promise<Buffer> {
    const doc = new PDFKit();
    const buffers: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => buffers.push(chunk));
    doc.fontSize(20).text('Certidão Negativa de Débitos', { align: 'center' });
    doc
      .fontSize(12)
      .moveDown()
      .text(`CNPJ: ${cnpj}`)
      .text(`Status: ${status}`)
      .text(`Documento: ${documentLink}`)
      .text(`Data: ${new Date().toLocaleString()}`);
    doc.end();
    return Buffer.concat(buffers);
  }

  private async createCndConsultation(
    status: string,
    documentLink: string,
    pdfBuffer: Buffer,
    organUrl: string,
    cnpj: string,
  ): Promise<CndConsultation> {
    // Substitua os PLACEHOLDER pelos valores reais obtidos via JWT ou outro fluxo de autenticação.
    const consultation = await this.prisma.cndConsultation.create({
      data: {
        company_id: 'PLACEHOLDER_COMPANY_ID',
        organ_id: 'PLACEHOLDER_ORGAN_ID',
        status: status as ConsultationStatus,
        result_url: documentLink,
        requested_at: new Date(),
        completed_at: new Date(),
        pdf: pdfBuffer,
      },
    });
    return {
      id: consultation.id,
      companyId: consultation.company_id,
      organId: consultation.organ_id,
      status: consultation.status,
      resultUrl: consultation.result_url,
      requestedAt: consultation.requested_at,
      completedAt: consultation.completed_at,
      pdf: pdfBuffer,
    };
  }
}
