// seeds/organ.seed.ts
import { PrismaClient, type IntegrationType } from '@prisma/client';
import organsData from './organs.json';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando Seed dos órgãos...');

  const organEntries = organsData.map((organ) => ({
    name: organ.name,
    city: organ.city || null,
    state: organ.state || null,
    certificate: organ.certificate,
    robot: organ.robot.trim().toUpperCase() === 'SIM',
    type: organ.type, // Ex: "ROBÔ", "MANUAL" ou "BPO"
    integrationType: (organ.type === 'ROBÔ'
      ? 'SCRAPING'
      : 'API') as IntegrationType,
    url: null, // ou defina algum padrão aqui se precisar
  }));

  await prisma.organ.createMany({
    data: organEntries,
    skipDuplicates: true,
  });

  console.log(
    `✅ Seed concluído com sucesso! ${organEntries.length} órgãos inseridos.`,
  );
}

main()
  .catch((err) => {
    console.error('🔥 Erro no seed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
