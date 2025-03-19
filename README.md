# 📌 Documentação da Aplicação de Consulta de CND

## 📖 Índice

- [📌 Documentação da Aplicação de Consulta de CND](#-documentação-da-aplicação-de-consulta-de-cnd)
  - [📖 Índice](#-índice)
  - [1️⃣ Introdução](#1️⃣-introdução)
  - [2️⃣ Tecnologias Utilizadas](#2️⃣-tecnologias-utilizadas)
  - [3️⃣ Arquitetura do Sistema](#3️⃣-arquitetura-do-sistema)
    - [📌 Fluxo Geral](#-fluxo-geral)
    - [📌 Componentes Chave](#-componentes-chave)
  - [📌 Estrutura da API](#-estrutura-da-api)
    - [\*\*1️⃣ Autenticação (`/auth`)](#1️⃣-autenticação-auth)
    - [\*\*2️⃣ Empresas (`/companies`)](#2️⃣-empresas-companies)
    - [\*\*3️⃣ Usuários (`/users`)](#3️⃣-usuários-users)
    - [\*\*4️⃣ Funcionários (`/employees`)](#4️⃣-funcionários-employees)
    - [\*\*5️⃣ Órgãos (`/organs`)](#5️⃣-órgãos-organs)
    - [\*\*6️⃣ Consultas de CND (`/cnd`)](#6️⃣-consultas-de-cnd-cnd)
  - [📌 Autenticação](#-autenticação)
  - [4️⃣ Estrutura de Pastas](#4️⃣-estrutura-de-pastas)
  - [5️⃣ Fluxo de Funcionamento](#5️⃣-fluxo-de-funcionamento)
  - [6️⃣ Endpoints da API](#6️⃣-endpoints-da-api)
    - [🔑 **Autenticação**](#-autenticação-1)
    - [🏢 **Empresas**](#-empresas)
    - [📄 **Consultas de CND**](#-consultas-de-cnd)
  - [🔒 10️⃣ Autenticação e Segurança](#-10️⃣-autenticação-e-segurança)
  - [📌 Considerações Finais](#-considerações-finais)

---

## 1️⃣ Introdução

Esta aplicação permite a **consulta automática de Certidões Negativas de Débitos (CND)** para empresas, integrando-se com órgãos públicos via **scraping** ou **APIs**. Ela oferece funcionalidades como:

- **Cadastro de empresas e usuários**
- **Consulta de CND em tempo real**
- **Armazenamento e recuperação de PDFs**
- **Agendamento automático de consultas semanais**
- **Autenticação via JWT e Google OAuth**
- **Fila de processamento com BullMQ**
- **Cache de resultados com Redis**

---

## 2️⃣ Tecnologias Utilizadas

| Tecnologia  | Uso |
|------------|----------------|
| **NestJS** | Backend modular e escalável |
| **PostgreSQL** | Banco de dados |
| **Prisma ORM** | Gerenciamento do banco |
| **BullMQ** | Filas para consultas assíncronas |
| **Redis** | Cache para otimização |
| **Playwright** | Scraping para consultas |
| **JWT** | Autenticação segura |
| **Zod** | Validação de dados |
| **Docker** | Contêinerização |

---

## 3️⃣ Arquitetura do Sistema

### 📌 Fluxo Geral

1. Usuário solicita uma consulta.
2. Sistema valida e agenda a consulta na **fila do BullMQ**.
3. **Worker do BullMQ** processa a consulta e armazena o PDF no PostgreSQL.
4. O resultado é **cacheado no Redis** para acesso rápido.
5. O usuário pode recuperar a certidão a qualquer momento.

### 📌 Componentes Chave

- **Frontend (futuro):** Comunicação via API REST
- **Backend:** Servidor NestJS
- **Banco de Dados:** PostgreSQL gerenciado pelo Prisma
- **Filas de Processamento:** BullMQ
- **Cache:** Redis

---

## 📌 Estrutura da API

A API está organizada nos seguintes módulos:

### **1️⃣ Autenticação (`/auth`)

- **`POST /auth/login`** - Autenticação de usuário com e-mail e senha.
- **`POST /auth/refresh`** - Renovação de token JWT.
- **`POST /auth/logout`** - Logout e invalidação do token.
- **`POST /auth/forgot-password`** - Recuperação de senha.
- **`POST /auth/reset-password`** - Redefinição de senha.

### **2️⃣ Empresas (`/companies`)

- **`POST /companies`** - Criar uma nova empresa.
- **`GET /companies`** - Listar todas as empresas.
- **`GET /companies/:id`** - Buscar uma empresa específica.
- **`PATCH /companies/:id`** - Atualizar informações de uma empresa.
- **`DELETE /companies/:id`** - Remover uma empresa.

### **3️⃣ Usuários (`/users`)

- **`POST /users`** - Criar um novo usuário.
- **`GET /users`** - Listar usuários.
- **`GET /users/profile`** - Obter perfil do usuário autenticado.
- **`PATCH /users/:id`** - Atualizar dados do usuário.
- **`DELETE /users/:id`** - Remover um usuário.

### **4️⃣ Funcionários (`/employees`)

- **`POST /employees`** - Adicionar um funcionário a uma empresa.
- **`GET /employees`** - Listar funcionários.
- **`PATCH /employees/:id`** - Atualizar informações de um funcionário.
- **`DELETE /employees/:id`** - Remover um funcionário.

### **5️⃣ Órgãos (`/organs`)

- **`POST /organs`** - Cadastrar um novo órgão.
- **`GET /organs`** - Listar órgãos cadastrados.
- **`GET /organs/:id`** - Buscar detalhes de um órgão.

### **6️⃣ Consultas de CND (`/cnd`)

- **`POST /cnd/consult`** - Criar uma nova consulta de Certidão Negativa de Débito.
- **`GET /cnd`** - Listar consultas realizadas.
- **`GET /cnd/:id`** - Buscar detalhes de uma consulta específica.
- **`DELETE /cnd/:id`** - Remover uma consulta.

## 📌 Autenticação

A API utiliza **JWT** para autenticação. Todas as rotas protegidas requerem um token de acesso no cabeçalho `Authorization`:

```
Authorization: Bearer <TOKEN>
```

## 4️⃣ Estrutura de Pastas

```plaintext
📂 backend_cnd
│── 📂 prisma                 # Configuração do banco (Prisma ORM)
│── 📂 src                    # Código-fonte
│   ├── 📂 application        # Casos de uso e regras de negócio
│   │   ├── 📂 auth           # Autenticação e controle de acesso
│   │   ├── 📂 cnd            # Consultas de CND
│   │   ├── 📂 company        # Gestão de empresas
│   │   ├── 📂 employee       # Gestão de funcionários
│   │   ├── 📂 organ          # Gestão de órgãos públicos
│   │   ├── 📂 shared         # Exceções globais e utilitários
│   │   ├── 📂 user           # Gestão de usuários
│   ├── 📂 common             # Filtros, pipes e logger
│   ├── 📂 config             # Configurações gerais (JWT, Redis, variáveis de ambiente)
│   ├── 📂 domain             # Entidades, repositórios e serviços de domínio
│   ├── 📂 infrastructure     # Infraestrutura (autenticação, banco, scraping, filas)
│   ├── 📂 interfaces         # Controllers e interfaces HTTP
│   ├── 📂 tests              # Testes unitários e de integração
│── 📄 .env                   # Variáveis de ambiente
│── 📄 package.json           # Dependências
│── 📄 tsconfig.json          # Configuração do TypeScript
```

---

## 5️⃣ Fluxo de Funcionamento

1. **Usuário faz login** e recebe um JWT.
2. **Empresa é cadastrada** no sistema.
3. **Solicitação de consulta** é feita para um órgão público.
4. O sistema **verifica se há dados recentes no Redis**.
   - Se SIM → Retorna os dados da cache.
   - Se NÃO → Adiciona a consulta na **fila do BullMQ**.
5. **Worker do BullMQ** processa a consulta, armazena o resultado e gera um **PDF**.
6. **Usuário pode baixar o PDF** posteriormente.

---

## 6️⃣ Endpoints da API

### 🔑 **Autenticação**

```http
POST /auth/signup - Cria um usuário
POST /auth/login - Autentica um usuário e retorna JWT
POST /auth/google - Autenticação via Google OAuth
```

### 🏢 **Empresas**

```http
POST /companies - Cadastra uma empresa
GET /companies - Lista empresas do usuário
```

### 📄 **Consultas de CND**

```http
POST /cnd/request - Solicita uma nova consulta
GET /cnd/:id - Obtém status de uma consulta
GET /cnd/:id/pdf - Baixa o PDF da certidão
```

---

## 🔒 10️⃣ Autenticação e Segurança

- **JWT**: Protege rotas com autenticação.
- **Google OAuth**: Login externo para maior segurança.
- **RBAC**: Controle de acesso baseado em papéis.
- **Criptografia**: Senhas são **hashadas com bcrypt**.

## 📌 Considerações Finais

- Este projeto foi desenvolvido seguindo os princípios **DDD (Domain-Driven Design)** e **Clean Architecture**, garantindo escalabilidade e organização

---
