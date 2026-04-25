-- CreateTable
CREATE TABLE "PanelLicense" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "email" TEXT,
    "subscription" TEXT NOT NULL,
    "deviceLimit" INTEGER NOT NULL,
    "unlimitedDevices" BOOLEAN NOT NULL DEFAULT false,
    "expiryAmount" INTEGER NOT NULL DEFAULT 1,
    "expiryUnit" TEXT NOT NULL DEFAULT 'days',
    "freezeExpiryUntilFirstActivation" BOOLEAN NOT NULL DEFAULT false,
    "disableUserPanelAccess" BOOLEAN NOT NULL DEFAULT false,
    "note" TEXT,
    "expiresAt" TIMESTAMP(3),
    "activatedAt" TIMESTAMP(3),
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "keySource" TEXT,
    "lastVerifyAt" TIMESTAMP(3),
    "lastVerifyOk" BOOLEAN,
    "lastVerifyMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PanelLicense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LicenseDevice" (
    "id" TEXT NOT NULL,
    "licenseId" TEXT NOT NULL,
    "hwid" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LicenseDevice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PanelLicense_key_key" ON "PanelLicense"("key");

-- CreateIndex
CREATE INDEX "PanelLicense_createdAt_idx" ON "PanelLicense"("createdAt");

-- CreateIndex
CREATE INDEX "LicenseDevice_hwid_idx" ON "LicenseDevice"("hwid");

-- CreateIndex
CREATE UNIQUE INDEX "LicenseDevice_licenseId_hwid_key" ON "LicenseDevice"("licenseId", "hwid");

-- AddForeignKey
ALTER TABLE "LicenseDevice" ADD CONSTRAINT "LicenseDevice_licenseId_fkey" FOREIGN KEY ("licenseId") REFERENCES "PanelLicense"("id") ON DELETE CASCADE ON UPDATE CASCADE;
