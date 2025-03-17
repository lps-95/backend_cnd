import {
  CndConsultation,
  ConsultationStatus,
} from '@/domain/entities/cnd-consultation.entity';
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import axios from 'axios';
import PDFKit from 'pdfkit';
import puppeteer, { Browser, Page } from 'puppeteer';
import { RedisService } from './redis.service';

@Injectable()
export class OrganService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async getOrgansByFilters(filter: {
    name?: string;
    state?: string;
    city?: string;
  }) {
    const cacheKey = `organs:${JSON.stringify(filter)}`;
    const cached = await this.redisService.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const organs = await this.prisma.organ.findMany({
      where: {
        ...(filter.name && {
          name: { contains: filter.name, mode: 'insensitive' },
        }),
        ...(filter.state && {
          state: { contains: filter.state, mode: 'insensitive' },
        }),
        ...(filter.city && {
          city: { contains: filter.city, mode: 'insensitive' },
        }),
      },
    });

    // Cache por 60 segundos para otimizar desempenho
    await this.redisService.set(cacheKey, JSON.stringify(organs));

    return organs;
  }

  /**
   * Processa a consulta de CND buscando `company_id` do banco antes de continuar
   */
  async processCndConsultation(
    organId: string,
    cnpj: string,
  ): Promise<CndConsultation> {
    const organ = await this.prisma.organ.findUnique({
      where: { id: organId },
    });
    if (!organ) throw new InternalServerErrorException('Órgão não encontrado.');

    // 🔎 Busca o `company_id` baseado no CNPJ da empresa
    const company = await this.prisma.company.findUnique({
      where: { cnpj },
      select: { id: true },
    });

    if (!company)
      throw new InternalServerErrorException(
        'Empresa não encontrada para o CNPJ fornecido.',
      );

    if (organ.integrationType === 'SCRAPING') {
      return this.scrapeAndGeneratePdf(
        organ.url ?? '',
        cnpj,
        company.id,
        organId,
      );
    } else if (organ.integrationType === 'API') {
      return this.callApi(organ.url ?? '', cnpj, company.id, organId);
    } else {
      throw new InternalServerErrorException(
        'Tipo de integração desconhecido.',
      );
    }
  }

  /**
   * Realiza scraping e gera o PDF
   */
  async scrapeAndGeneratePdf(
    organUrl: string,
    cnpj: string,
    companyId: string,
    organId: string,
  ): Promise<CndConsultation> {
    let browser: Browser | null = null;
    let page: Page | null = null;

    try {
      browser = await puppeteer.launch({ headless: true });
      page = await browser.newPage();
      await page.goto(organUrl, { waitUntil: 'domcontentloaded' });

      const status: string = await page.$eval('span.status-certidao', (el) =>
        (el.textContent || '').trim(),
      );
      const documentLink: string = await page.$eval(
        'a.certidao-link',
        (el) => (el as HTMLAnchorElement).href,
      );

      if (!status || !documentLink)
        throw new InternalServerErrorException(
          'Dados necessários não encontrados.',
        );

      const pdfBuffer = await this.generatePdf(status, documentLink, cnpj);

      return await this.createCndConsultation(
        status,
        documentLink,
        pdfBuffer,
        companyId,
        organId,
      );
    } catch (error: any) {
      throw new InternalServerErrorException(
        'Erro ao processar o scraping.',
        error.message,
      );
    } finally {
      if (browser) await browser.close();
    }
  }

  /**
   * Chama a API do órgão para obter a certidão
   */
  async callApi(
    organUrl: string,
    cnpj: string,
    companyId: string,
    organId: string,
  ): Promise<CndConsultation> {
    try {
      const response = await axios.get<{
        status: string;
        documentLink: string;
      }>(`${organUrl}?cnpj=${cnpj}`);
      if (response.status !== 200)
        throw new InternalServerErrorException(
          `Erro na API: ${response.status}`,
        );

      const { status, documentLink } = response.data;
      if (!status || !documentLink)
        throw new InternalServerErrorException('Dados da API não encontrados.');

      const pdfBuffer = await this.generatePdf(status, documentLink, cnpj);

      return await this.createCndConsultation(
        status,
        documentLink,
        pdfBuffer,
        companyId,
        organId,
      );
    } catch (error: any) {
      throw new InternalServerErrorException(
        'Erro ao processar a API.',
        error.message,
      );
    }
  }

  /**
   * Gera um PDF com os dados da certidão
   */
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

  /**
   * Salva a consulta no banco de dados
   */
  private async createCndConsultation(
    status: string,
    documentLink: string,
    pdfBuffer: Buffer,
    companyId: string,
    organId: string,
  ): Promise<CndConsultation> {
    const consultation = await this.prisma.cndConsultation.create({
      data: {
        company_id: companyId,
        organ_id: organId,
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
