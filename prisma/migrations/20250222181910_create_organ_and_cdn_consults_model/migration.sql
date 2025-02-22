-- CreateTable
CREATE TABLE "organs" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "integrationType" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "organs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cnd_consultations" (
    "id" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "organ_id" TEXT,
    "status" TEXT NOT NULL,
    "result_url" TEXT,
    "requested_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "cnd_consultations_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "cnd_consultations" ADD CONSTRAINT "cnd_consultations_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cnd_consultations" ADD CONSTRAINT "cnd_consultations_organ_id_fkey" FOREIGN KEY ("organ_id") REFERENCES "organs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
