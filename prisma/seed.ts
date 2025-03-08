import { PrismaClient } from '@prisma/client';

import { verifyApi } from '../src/scripts/verify-api';
import { SCRAPER_CONFIGS } from '@/application/scraping/configs/config';

// Definindo a interface para os órgãos que serão inseridos no banco
interface OrganData {
  name: string;
  url: string;
  integrationType: 'API' | 'SCRAPING';
}

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando verificação e seed de órgãos...');

  const updatedList: OrganData[] = [];

  // Itera sobre cada configuração de órgão
  for (const config of SCRAPER_CONFIGS) {
    // Define o integrationType padrão como "API"
    let integrationType: 'API' | 'SCRAPING' = 'API';
    // Se houver URL definida e o tipo for "API", verifica a API
    if (integrationType === 'API' && config.url) {
      const isOk = await verifyApi(config.url);
      if (!isOk) {
        integrationType = 'SCRAPING';
      }
    }
    // Adiciona o órgão com os dados atualizados
    updatedList.push({
      name: config.name,
      url: config.url,
      integrationType,
    });
  }

  // Insere os órgãos no banco, ignorando duplicatas (baseado nas constraints do DB)
  await prisma.organ.createMany({
    data: updatedList,
    skipDuplicates: true,
  });

  console.log('Seed concluído! Lista final:');
  updatedList.forEach((organ) =>
    console.log(`${organ.name} => ${organ.integrationType}`),
  );
}

main()
  .catch((err) => {
    console.error('Erro no seed:', (err as Error).message);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
