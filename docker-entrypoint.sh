#!/bin/sh

# 🚀 Habilita o modo "exit on error"
set -e

echo "📌 Verificando se DATABASE_URL está definida..."
if [ -z "$DATABASE_URL" ]; then
  echo "❌ Erro: A variável DATABASE_URL não está definida!"
  exit 1
fi

# 🔄 Aguarda o banco de dados estar disponível
# Extrai apenas o host do PostgreSQL sem parâmetros extras
DB_HOST=$(echo "$DATABASE_URL" | sed -E 's/^.*@([^:/?]+).*/\1/')

echo "🕒 Aguardando PostgreSQL em $DB_HOST..."
until pg_isready -h "$DB_HOST" -p 5432; do
  sleep 2
done


echo "✅ Banco de dados está pronto!"

# 🔹 Rodar as migrations do Prisma
echo "📌 Rodando as migrações do Prisma..."
npx prisma migrate deploy

# 🔹 Executa o seed dos órgãos, mas não interrompe em caso de erro
echo "🌱 Executando seed dos órgãos..."
pnpm run seed:organs || echo "⚠️ Erro ao rodar o seed, continuando..."

# 🔹 Inicia a aplicação
echo "🚀 Iniciando a aplicação..."
pnpm start
