-- CreateEnum
CREATE TYPE "DownloadItemType" AS ENUM ('EXTERNAL_LINK', 'INTERNAL_FILE');

-- CreateTable
CREATE TABLE "DownloadItem" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "type" "DownloadItemType" NOT NULL,
    "url" TEXT,
    "fileName" TEXT,
    "fileSize" INTEGER,
    "fileType" TEXT,
    "icon" TEXT,
    "version" TEXT,
    "lastUpdated" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "downloadCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DownloadItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DownloadItem_key_key" ON "DownloadItem"("key");

-- CreateIndex
CREATE INDEX "DownloadItem_isActive_sortOrder_idx" ON "DownloadItem"("isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "DownloadItem_type_sortOrder_idx" ON "DownloadItem"("type", "sortOrder");
