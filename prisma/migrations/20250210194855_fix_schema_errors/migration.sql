/*
  Warnings:

  - The values [PEDDING] on the enum `QueryStatus` will be removed. If these variants are still used in the database, this will fail.
  - The `status` column on the `caches` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `suportsScraping` on the `public_agencies` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[query_id]` on the table `caches` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "CacheStatus" AS ENUM ('VALID', 'EXPIRED', 'ERROR');

-- AlterEnum
BEGIN;
CREATE TYPE "QueryStatus_new" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');
ALTER TABLE "queries" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "queries" ALTER COLUMN "status" TYPE "QueryStatus_new" USING ("status"::text::"QueryStatus_new");
ALTER TYPE "QueryStatus" RENAME TO "QueryStatus_old";
ALTER TYPE "QueryStatus_new" RENAME TO "QueryStatus";
DROP TYPE "QueryStatus_old";
ALTER TABLE "queries" ALTER COLUMN "status" SET DEFAULT 'PENDING';
COMMIT;

-- AlterTable
ALTER TABLE "caches" DROP COLUMN "status",
ADD COLUMN     "status" "CacheStatus" NOT NULL DEFAULT 'VALID';

-- AlterTable
ALTER TABLE "public_agencies" DROP COLUMN "suportsScraping",
ADD COLUMN     "supportsScraping" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "queries" ALTER COLUMN "completed_at" DROP NOT NULL,
ALTER COLUMN "completed_at" DROP DEFAULT,
ALTER COLUMN "status" SET DEFAULT 'PENDING';

-- CreateIndex
CREATE UNIQUE INDEX "caches_query_id_key" ON "caches"("query_id");
