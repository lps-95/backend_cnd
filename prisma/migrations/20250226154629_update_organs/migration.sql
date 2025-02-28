/*
  Warnings:

  - You are about to drop the column `cpf_cnpj` on the `companies` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[cnpj]` on the table `companies` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `cnpj` to the `companies` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `integrationType` on the `organs` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
-- 1. Adicionar a nova coluna "cnpj"
-- 1. Adicionar a nova coluna "cnpj" à tabela "companies"
ALTER TABLE "companies"
  ADD COLUMN "cnpj" TEXT;

-- 2. Copiar os dados de "cpf_cnpj" para "cnpj" (se necessário)
UPDATE "companies"
SET "cnpj" = "cpf_cnpj";

-- 3. Criar o índice único para a coluna "cnpj"
CREATE UNIQUE INDEX "companies_cnpj_key" ON "companies"("cnpj");

-- 4. Adicionar as novas colunas para a empresa
ALTER TABLE "companies"
  ADD COLUMN "email" TEXT,
  ADD COLUMN "founded_at" TIMESTAMP(3),
  ADD COLUMN "main_activity" TEXT,
  ADD COLUMN "phone" TEXT,
  ADD COLUMN "representative" TEXT,
  ADD COLUMN "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN "website" TEXT;

-- 5. Remover a coluna "cpf_cnpj"
ALTER TABLE "companies"
  DROP COLUMN "cpf_cnpj";


-- 1. Adicionar as novas colunas "city" e "state" à tabela "organs"
ALTER TABLE "organs"
  ADD COLUMN "city" TEXT,
  ADD COLUMN "state" TEXT;

-- 2. Adicionar a coluna "integrationType" com o novo tipo sem remover a antiga ainda
ALTER TABLE "organs"
  ADD COLUMN "new_integrationType" TEXT NOT NULL;

-- 3. Atualizar os valores de "integrationType" para a nova coluna
UPDATE "organs"
SET "new_integrationType" = "integrationType";

-- 4. Remover a coluna antiga "integrationType"
ALTER TABLE "organs"
  DROP COLUMN "integrationType";

-- 5. Renomear a nova coluna para "integrationType"
ALTER TABLE "organs"
  RENAME COLUMN "new_integrationType" TO "integrationType";
