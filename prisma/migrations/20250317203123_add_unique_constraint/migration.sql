/*
  Warnings:

  - A unique constraint covering the columns `[company_id,organ_id]` on the table `cnd_consultations` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "cnd_consultations_company_id_organ_id_key" ON "cnd_consultations"("company_id", "organ_id");
