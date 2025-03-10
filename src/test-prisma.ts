import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await hash('1234567', 10);

  const user = await prisma.user.create({
    data: {
      name: 'Teste Prisma',
      email: 'testeprisma@email.com',
      password_hash: hashedPassword,
    },
  });

  console.log('✅ Usuário salvo manualmente:', user);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

