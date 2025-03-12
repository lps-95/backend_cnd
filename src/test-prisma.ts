import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Consulta todos os registros da tabela employee
  const employees = await prisma.employee.findMany();
  console.log('Registros encontrados na tabela Employee:', employees);
}

main()
  .catch((e) => {
    console.error('Erro ao executar a query:', e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

