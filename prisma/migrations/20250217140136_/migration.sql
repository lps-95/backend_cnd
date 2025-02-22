/*
  Warnings:

  - You are about to drop the column `companyId` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `endDate` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `startDate` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `employees` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[user_id,company_id]` on the table `employees` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `company_id` to the `employees` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `employees` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "employees" DROP CONSTRAINT "employees_companyId_fkey";

-- DropForeignKey
ALTER TABLE "employees" DROP CONSTRAINT "employees_userId_fkey";

-- DropIndex
DROP INDEX "employees_userId_companyId_key";

-- AlterTable
ALTER TABLE "employees" DROP COLUMN "companyId",
DROP COLUMN "endDate",
DROP COLUMN "startDate",
DROP COLUMN "userId",
ADD COLUMN     "company_id" TEXT NOT NULL,
ADD COLUMN     "end_date" TIMESTAMP(3),
ADD COLUMN     "start_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_At" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "user_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "password_hash" SET DEFAULT 'temporary_password';

-- CreateIndex
CREATE UNIQUE INDEX "employees_user_id_company_id_key" ON "employees"("user_id", "company_id");

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
