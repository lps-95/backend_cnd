// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import { ORGANS, type OrganData } from '../src/config/organs-list';
import { verifyApi } from '../src/scripts/verify-api';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando verificação e seed de órgãos...');

  // Define explicitamente o tipo da lista de dados para criação dos órgãos
  const updatedList: OrganData[] = [];

  for (const organ of ORGANS) {
    // Inicialmente, utiliza o integrationType informado na lista
    let integrationType: 'API' | 'SCRAPING' = organ.integrationType;

    // Se o tipo for 'API' e a URL estiver definida, verifica se a API responde corretamente
    if (integrationType === 'API' && organ.url) {
      const isOk = await verifyApi(organ.url);
      if (!isOk) {
        // Caso não responda, muda para 'SCRAPING'
        integrationType = 'SCRAPING';
      }
    }

    // Adiciona os dados na lista a ser inserida
    updatedList.push({
      name: organ.name,
      url: organ.url,
      integrationType: integrationType,
      // Se o seu modelo requer timestamps (created_at, updated_at), considere
      // adicioná-los aqui, ou deixe que o Prisma use os defaults.
    });
  }

  // Insere os órgãos no banco de dados, ignorando duplicatas (baseado em constraints do banco)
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
