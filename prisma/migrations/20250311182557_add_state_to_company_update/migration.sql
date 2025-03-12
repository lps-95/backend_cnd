/*
  Warnings:

  - You are about to drop the column `starte` on the `companies` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "companies" DROP COLUMN "starte",
ADD COLUMN     "state" TEXT;
