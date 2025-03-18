/*
  Warnings:

  - You are about to drop the column `state` on the `companies` table. All the data in the column will be lost.
  - Added the required column `bairro` to the `companies` table without a default value. This is not possible if the table is not empty.
  - Added the required column `cep` to the `companies` table without a default value. This is not possible if the table is not empty.
  - Added the required column `cidade` to the `companies` table without a default value. This is not possible if the table is not empty.
  - Added the required column `estado` to the `companies` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "companies" DROP COLUMN "state",
ADD COLUMN     "bairro" TEXT NOT NULL,
ADD COLUMN     "celular" TEXT,
ADD COLUMN     "cep" TEXT NOT NULL,
ADD COLUMN     "cidade" TEXT NOT NULL,
ADD COLUMN     "estado" TEXT NOT NULL,
ADD COLUMN     "inscricaoEstadual" TEXT;
