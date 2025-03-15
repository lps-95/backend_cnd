// prisma/seedOrgans.ts
import { SCRAPER_CONFIGS } from '@/infrastructure/scraping/configs/orgaos.config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function parseRobot(robot: 'SIM' | 'NÃO'): boolean {
  return robot === 'SIM';
}

async function main() {
  console.log('Iniciando seed dos órgãos...');
  for (const config of SCRAPER_CONFIGS) {
    // Converte array de certificate em string se necessário
    const certificateStr = Array.isArray(config.certificate)
      ? config.certificate.join(', ')
      : config.certificate;

    // Faz o upsert
    const result = await prisma.organ.upsert({
      where: { name: config.name },
      update: {
        url: config.url,
        city: config.city,
        state: config.state,
        certificate: certificateStr,
        robot: parseRobot(config.robot),
        type: config.type,
        integrationType: 'SCRAPING', // Se tiver enum, ajuste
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
    console.log(`Upsert do órgão "${config.name}" concluído.`, result);
  }
  console.log('Seed dos órgãos finalizado!');
}

main()
  .catch((err) => {
    console.error('Erro no seed dos órgãos:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
