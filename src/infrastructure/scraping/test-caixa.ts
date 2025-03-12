import 'dotenv/config';
import { PrismaService } from '../database/prisma.service';
import { PrismaScrapingRepository } from '../database/prisma/prisma-scraping.repository';

async function main() {
  const cnpj = '29268308000102'; // Exemplo
  const userId = '6754dca2-8c73-4ca5-9424-544ea9df0718'; // ID do usuário para teste
  const organ = 'CAIXA ECONÔMICA FEDERAL'; // Nome conforme em SCRAPER_CONFIGS

  console.log('TWO_CAPTCHA_API_KEY:', process.env.TWO_CAPTCHA_API_KEY);

  const prismaService = new PrismaService();
  const scraper = new PrismaScrapingRepository(prismaService);

  try {
    await scraper.onModuleInit();
    const result = await scraper.fetchCnd(userId, organ);
    console.log('Resultado (caminho do arquivo gerado):', result);
  } catch (error) {
    console.error(error);
  } finally {
    await scraper.onModuleDestroy();
  }
}

main();

