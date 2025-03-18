# #!/bin/bash
# set -e

# echo "🔄 Iniciando deploy..."

# # Vá para o diretório do projeto
# cd deploy.sh

# # Puxe as alterações do repositório
# echo "📥 Fazendo git pull..."
# git pull origin main

# # Instale as dependências
# echo "📦 Instalando dependências..."
# pnpm install

# # Rode as migrations (se usar Prisma migrations)
# echo "🛠️ Aplicando migrations..."
# npx prisma migrate deploy

# # Rode o seed para os órgãos
# echo "🌱 Rodando seed dos órgãos..."
# pnpm run seed:organs

# # Build da aplicação (se necessário)
# echo "🚀 Build da aplicação..."
# pnpm build

# # Reinicie a aplicação com PM2 (ou systemd)
# echo "🔄 Reiniciando aplicação..."
# pm2 restart all

# echo "✅ Deploy finalizado com sucesso!"
