# Usa a imagem oficial do Node.js LTS
FROM node:20-bullseye

ARG DATABASE_URL

# Define o diretório de trabalho
WORKDIR /app

RUN npm install -g pnpm @nestjs/cli

# Copia apenas os arquivos necessários para instalar dependências
COPY package.json pnpm-lock.yaml ./

# Instala as dependências
RUN pnpm install --frozen-lockfile 

# Copia o restante do código para o container
COPY . .

ENV DATABASE_URL=${DATABASE_URL}

RUN npx prisma generate

RUN rm -rf dist

RUN pnpm build

# Aplica as migrações para o banco de dados
RUN npx prisma migrate deploy

# Executa o seed do banco de dados
RUN pnpm run seed:organs

# Expõe a porta usada pela aplicação
EXPOSE 3333

# Comando para rodar a aplicação
CMD ["pnpm", "start"]
