/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const organs = [
    {
      name: 'Órgão A',
      url: 'https://api.orgaoa.gov.br/data',
      integrationType: 'API',
    },
    {
      name: 'Órgão B',
      url: 'https://www.orgaob.gov.br/certidoes',
      integrationType: 'SCRAPING',
    },
    // Adicione mais órgãos conforme necessário...
  ];

  await prisma.organ.createMany({
    data: organs,
    skipDuplicates: true,
  });

  console.log('Seed de órgãos concluído.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    // Evita o retorno de uma Promise no finally
    prisma.$disconnect().catch(console.error);
  });
