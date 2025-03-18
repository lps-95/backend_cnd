-- CreateEnum
CREATE TYPE "ScraperType" AS ENUM ('MANUAL', 'ROBÔ', 'BPO');

-- CreateEnum
CREATE TYPE "RobotFlag" AS ENUM ('SIM', 'NÃO');

-- CreateTable
CREATE TABLE "ScraperConfig" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "city" TEXT,
    "state" TEXT,
    "certificate" JSONB NOT NULL,
    "type" "ScraperType" NOT NULL,
    "robot" "RobotFlag" NOT NULL,
    "selectors" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScraperConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ScraperConfig_name_key" ON "ScraperConfig"("name");
