# Usa a imagem oficial do Node.js LTS
FROM node:20-alpine

# Define o diretório de trabalho
WORKDIR /app

# Instala o PNPM globalmente
RUN npm install -g pnpm

# Copia os arquivos package.json e package-lock.json antes de instalar as dependências
COPY package*.json ./

# Instala as dependências
RUN pnpm install --frozen-lockfile 

# Copia o restante do código para o container
COPY . .

# Compila o TypeScript para JavaScript
RUN pnpm build

# Gera o cliente Prisma e aplica as migrações
RUN npx prisma generate
RUN npx prisma migrate deploy

# Executa o seed do banco de dados
RUN pnpm run seed:organs

# Expõe a porta usada pela aplicação
EXPOSE 3333

# Comando para rodar as migrações e iniciar o servidor
CMD ["pnpm", "start"]
