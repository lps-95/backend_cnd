// prisma/seedOrgans.ts

import { SCRAPER_CONFIGS } from '@/infrastructure/scraping/configs/orgaos.config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function parseRobot(robot: 'SIM' | 'NÃO'): boolean {
  return robot === 'SIM';
}

async function main() {
  console.log('Iniciando seed dos órgãos...');
  let createdCount = 0;
  let updatedCount = 0;

  for (const config of SCRAPER_CONFIGS) {
    const certificateStr = Array.isArray(config.certificate)
      ? config.certificate.join(', ')
      : config.certificate;

    const exists = await prisma.organ.findUnique({
      where: { name: config.name },
    });

    await prisma.organ.upsert({
      where: { name: config.name },
      update: {
        url: config.url,
        city: config.city,
        state: config.state,
        certificate: certificateStr,
        robot: parseRobot(config.robot),
        type: config.type,
        integrationType: 'SCRAPING',
      },
      create: {
        name: config.name,
        url: config.url,
        city: config.city,
        state: config.state,
        certificate: certificateStr,
        robot: parseRobot(config.robot),
        type: config.type,
        integrationType: 'SCRAPING',
      },
    });

    if (exists) {
      updatedCount += 1;
      console.log(`Órgão atualizado: ${config.name}`);
    } else {
      createdCount += 1;
      console.log(`Órgão cadastrado: ${config.name}`);
    }
  }

  console.log('Seed dos órgãos finalizado!');
  console.log(`Total de órgãos cadastrados: ${createdCount}`);
  console.log(`Total de órgãos atualizados: ${updatedCount}`);
}

main()
  .catch((err) => {
    console.error('Erro no seed dos órgãos:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
