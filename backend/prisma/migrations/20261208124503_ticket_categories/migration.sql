/*
  Warnings:

  - The values [GENERAL,ACCOUNT] on the enum `TicketCategory` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
-- Existing tickets with removed categories are moved to OTHER, otherwise the type change fails
UPDATE "Ticket" SET "category" = 'OTHER' WHERE "category"::text IN ('GENERAL', 'ACCOUNT');
CREATE TYPE "TicketCategory_new" AS ENUM ('TECHNICAL', 'BILLING', 'OTHER');
ALTER TABLE "public"."Ticket" ALTER COLUMN "category" DROP DEFAULT;
ALTER TABLE "Ticket" ALTER COLUMN "category" TYPE "TicketCategory_new" USING ("category"::text::"TicketCategory_new");
ALTER TYPE "TicketCategory" RENAME TO "TicketCategory_old";
ALTER TYPE "TicketCategory_new" RENAME TO "TicketCategory";
DROP TYPE "public"."TicketCategory_old";
COMMIT;

-- AlterTable
ALTER TABLE "Ticket" ALTER COLUMN "category" DROP DEFAULT;
