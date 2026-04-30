-- Expand UserRole enum for RBAC
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'OWNER';
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'SUPPORT';
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'MODERATOR';

-- Legacy safety mapping in case old rows used title-cased role text before enum standardization.
UPDATE "User" SET "role" = 'ADMIN' WHERE "role"::text = 'Admin';
UPDATE "User" SET "role" = 'CLIENT' WHERE "role"::text = 'Client';
