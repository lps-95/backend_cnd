/*
  Warnings:

  - Added the required column `cpf_cnpj` to the `companies` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "companies" ADD COLUMN     "cpf_cnpj" TEXT NOT NULL;
