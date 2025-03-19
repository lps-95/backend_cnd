# Usa a imagem oficial do Node.js LTS
FROM node:20-alpine

# Define o diretório de trabalho
WORKDIR /app

# Instala o PNPM globalmente
RUN npm install -g pnpm

# Copia apenas os arquivos necessários para instalar dependências
COPY package.json pnpm-lock.yaml ./

# Instala as dependências
RUN pnpm install --frozen-lockfile 

# Copia o restante do código para o container
COPY . .

# **Garante que o Prisma Client seja gerado antes do build**
RUN npx prisma generate

# **Agora pode rodar o build**
RUN pnpm build

# Aplica as migrações para o banco de dados
RUN npx prisma migrate deploy

# Executa o seed do banco de dados
RUN pnpm run seed:organs

# Expõe a porta usada pela aplicação
EXPOSE 3333

# Comando para rodar a aplicação
CMD ["pnpm", "start"]
