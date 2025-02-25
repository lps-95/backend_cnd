import { Injectable, InternalServerErrorException } from '@nestjs/common';
import axios, { AxiosResponse } from 'axios';
import * as cheerio from 'cheerio';

@Injectable()
export class WebScraperService {
  /**
   * Busca a página HTML da URL informada e extrai o texto do elemento
   * identificado pelo seletor CSS.
   * @param url - URL da página a ser scrapeada.
   * @param selector - Seletor CSS do elemento que contém os dados desejados.
   * @returns O texto extraído ou null se nenhum dado for encontrado.
   * @throws InternalServerErrorException se ocorrer algum erro na requisição ou no parsing.
   */
  async scrapeData(url: string, selector: string): Promise<string | null> {
    try {
      const response: AxiosResponse = await axios.get(url);
      // Assegura que a resposta é uma string
      const html = response.data as string;
      const $ = cheerio.load(html);
      const extractedData = $(selector).text().trim();

      return extractedData || null;
    } catch (error) {
      // Loga o erro para diagnóstico, mas não expõe detalhes sensíveis
      console.error('Error during web scraping:', error);
      throw new InternalServerErrorException(
        'Erro ao realizar scraping da página.',
      );
    }
  }
}
