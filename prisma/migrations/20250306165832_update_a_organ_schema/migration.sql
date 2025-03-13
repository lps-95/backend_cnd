/*
  Warnings:

  - The `status` column on the `companies` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "cnd_consultations" ADD COLUMN     "pdf" BYTEA;

-- AlterTable
ALTER TABLE "companies" DROP COLUMN "status",
ADD COLUMN     "status" "CompanyStatus" NOT NULL DEFAULT 'ACTIVE';
