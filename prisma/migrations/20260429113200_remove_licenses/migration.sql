/*
  Warnings:

  - You are about to drop the `PanelLicense` table. If the table is not empty, the data will be lost.
*/

-- Drop dependent table first (FK -> PanelLicense).
DROP TABLE IF EXISTS "LicenseDevice";

-- Drop the main licenses table.
DROP TABLE IF EXISTS "PanelLicense";

