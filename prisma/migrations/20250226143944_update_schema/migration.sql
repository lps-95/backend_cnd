/*
  Warnings:

  - Changed the type of `status` on the `cnd_consultations` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `integrationType` on the `organs` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "IntegrationType" AS ENUM ('API', 'SCRAPING');

-- CreateEnum
CREATE TYPE "ConsultationStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED');

-- Atualizando os dados existentes para que sejam compatíveis com os novos tipos ENUM
UPDATE "organs"
SET "integrationType" = CASE 
    WHEN "integrationType" = 'string_value_for_api' THEN 'API'
    WHEN "integrationType" = 'string_value_for_scraping' THEN 'SCRAPING'
    ELSE 'API'
END;

UPDATE "cnd_consultations"
SET "status" = CASE
    WHEN "status" = 'old_value_for_pending' THEN 'PENDING'
    WHEN "status" = 'old_value_for_completed' THEN 'COMPLETED'
    WHEN "status" = 'old_value_for_failed' THEN 'FAILED'
    ELSE 'PENDING'
END;

-- Alterando o tipo das colunas de forma segura
ALTER TABLE "cnd_consultations"
ALTER COLUMN "status" TYPE "ConsultationStatus" USING "status"::"ConsultationStatus";

ALTER TABLE "organs"
ALTER COLUMN "integrationType" TYPE "IntegrationType" USING "integrationType"::"IntegrationType";

-- Alterando outras colunas, se necessário
ALTER TABLE "employees" ALTER COLUMN "updated_at" DROP DEFAULT;
ALTER TABLE "users" ALTER COLUMN "updated_at" DROP DEFAULT;
