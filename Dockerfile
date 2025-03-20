# Usa a imagem oficial do Node.js baseada no Debian (Bookworm)
FROM node:20-bookworm

# Define o diretório de trabalho da aplicação
WORKDIR /app

# Configura o diretório home do pnpm e atualiza o PATH
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

# Instala dependências do sistema necessárias (para pacotes nativos e Playwright)
RUN apt-get update && apt-get install -y \
  build-essential \
  python3 \
  pkg-config \
  libx11-dev \
  libxkbfile-dev \
  libsecret-1-dev \
  libgtk-3-dev \
  libxss1 \
  libasound2 \
  xvfb \
  libnss3 \
  fonts-liberation \
  libgbm1 \
  libatk-bridge2.0-0 \
  libgdk-pixbuf2.0-0 \
  libegl1 \
  libwoff1 \
  libopengl0 \
  libxshmfence1 \
  libcairo2 \
  libpango-1.0-0 \
  dos2unix \
  postgresql-client \
  && rm -rf /var/lib/apt/lists/*

# Habilita o Corepack e prepara o pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate && \
  pnpm config set global-bin-dir /usr/local/bin && \
  pnpm add -g @nestjs/cli

# Copia os arquivos de definição de dependências primeiro (para cache)
COPY package.json pnpm-lock.yaml ./

# Instala as dependências da aplicação
RUN pnpm install --frozen-lockfile

# Copia o código-fonte da aplicação para o diretório de trabalho
COPY . .

# Copia o script de entrada e corrige eventuais quebras de linha do Windows (caso o código tenha sido editado no Windows)
COPY docker-entrypoint.sh /app/docker-entrypoint.sh
RUN dos2unix /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh

# Instala o Chromium e dependências do sistema após copiar o código
RUN pnpm exec playwright install --with-deps chromium

# Gera o Prisma Client (depois do build para evitar inconsistências)
RUN pnpm prisma generate

# Compila a aplicação
RUN pnpm build

# Exponha a porta utilizada pela aplicação NestJS
EXPOSE 3333

# Define o entrypoint padrão do container
CMD ["sh", "/app/docker-entrypoint.sh"]
