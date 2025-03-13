/*
  Warnings:

  - Added the required column `fantasyName` to the `companies` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "CompanyStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ConsultationStatus" ADD VALUE 'IN_PROGRESS';
ALTER TYPE "ConsultationStatus" ADD VALUE 'CANCELLED';

-- AlterTable
ALTER TABLE "companies" ADD COLUMN     "fantasyName" TEXT NOT NULL;
