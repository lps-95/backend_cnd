# Usa a imagem oficial do Node.js baseada no Debian (Bookworm)
FROM node:20-bookworm

# Define o diretório de trabalho da aplicação
WORKDIR /app

# Configura o diretório home do pnpm e atualiza o PATH (evita erro de global bin)
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

# Instala dependências do sistema necessárias (constrói e executa pacotes nativos)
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
  postgresql-client \
  && rm -rf /var/lib/apt/lists/*

# Habilita o Corepack e prepara a versão mais recente do pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate && \
    pnpm config set global-bin-dir /usr/local/bin && \
    pnpm add -g @nestjs/cli

# Copia apenas os arquivos de definição de dependências (para aproveitar cache de build)
COPY package.json pnpm-lock.yaml ./

# Instala as dependências da aplicação com pnpm (usando o lockfile para consistência)
RUN pnpm install --frozen-lockfile

# Copia todo o código-fonte da aplicação para o diretório de trabalho
COPY . .

RUN pnpm exec playwright install --with-deps chromium

# Gera o Prisma Client (necessário antes do build, se aplicável)
RUN pnpm prisma generate

# Compila a aplicação (build de produção)
RUN pnpm build

# Exponha a porta utilizada pela aplicação Nest (por exemplo, 3333)
EXPOSE 3333

# Concede permissão de execução ao entrypoint do container
RUN chmod +x /app/docker-entrypoint.sh

# Define o entrypoint padrão do container
CMD ["/app/docker-entrypoint.sh"]
