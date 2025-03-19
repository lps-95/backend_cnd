# Usa a imagem oficial do Node.js LTS
FROM node:20-alpine

# Define o diretório de trabalho
WORKDIR /app

# Instala o PNPM globalmente
RUN npm install -g pnpm

# 🔥 Aqui você instala as dependências do Alpine que precisa (tesseract, poppler, etc.)
RUN apk add --no-cache tesseract-ocr poppler-utils

# Copia apenas os arquivos necessários para instalar dependências
COPY package.json pnpm-lock.yaml ./

# Instala as dependências
RUN pnpm install --frozen-lockfile 

# Copia o restante do código para o container
COPY . .

# Gera o Prisma Client
RUN npx prisma generate

# Concede permissões de execução ao script de inicialização
RUN chmod +x docker-entrypoint.sh

# Expõe a porta usada pela aplicação
EXPOSE 3333

# Usa o script de inicialização
CMD ["/app/docker-entrypoint.sh"]
