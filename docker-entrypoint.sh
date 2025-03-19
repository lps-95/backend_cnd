#!/bin/sh

# Verifica se a variável DATABASE_URL está definida
if [ -z "$DATABASE_URL" ]; then
  echo "❌ Erro: A variável DATABASE_URL não está definida!"
  exit 1
fi

echo "📌 Rodando as migrações do Prisma..."
npx prisma migrate deploy

echo "🌱 Executando seed dos órgãos..."
pnpm run seed:organs || echo "⚠️ Erro ao rodar o seed, continuando..."

echo "🚀 Iniciando a aplicação..."
pnpm start:dev
