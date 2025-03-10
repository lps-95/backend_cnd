/*
  Warnings:

  - The `integrationType` column on the `organs` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Added the required column `certificate` to the `organs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `robot` to the `organs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `type` to the `organs` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "organs" ADD COLUMN     "certificate" TEXT NOT NULL,
ADD COLUMN     "robot" BOOLEAN NOT NULL,
ADD COLUMN     "type" TEXT NOT NULL,
ALTER COLUMN "url" DROP NOT NULL,
DROP COLUMN "integrationType",
ADD COLUMN     "integrationType" "IntegrationType" NOT NULL DEFAULT 'API';
