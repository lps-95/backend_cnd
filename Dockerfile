# Usa a imagem oficial do Node.js LTS baseada no Debian Bullseye
FROM node:20-bullseye

# Argumento para o build (opcional, caso precise para o prisma generate)
ARG DATABASE_URL

# Define o diretório de trabalho
WORKDIR /app

# Atualiza os repositórios e instala pacotes necessários (tesseract, poppler-utils)
RUN apt-get update && apt-get install -y tesseract-ocr poppler-utils

# Instala o PNPM e o Nest CLI globalmente
RUN npm install -g pnpm @nestjs/cli

# Copia apenas os arquivos necessários para instalar dependências
COPY package.json pnpm-lock.yaml ./

# Instala as dependências
RUN pnpm install --frozen-lockfile

# Copia o restante do código para o container
COPY . .

# Define a variável de ambiente DATABASE_URL para o momento do prisma generate, se necessário
ENV DATABASE_URL=${DATABASE_URL}

# Gera o Prisma Client
RUN npx prisma generate

# Remove a pasta dist, se houver
RUN rm -rf dist

# Compila a aplicação (build)
RUN pnpm build

# Concede permissões de execução ao script de inicialização
RUN chmod +x /app/docker-entrypoint.sh

# Expõe a porta usada pela aplicação
EXPOSE 3333

# Define o entrypoint para que, em runtime, o script seja executado
CMD ["/app/docker-entrypoint.sh"]
