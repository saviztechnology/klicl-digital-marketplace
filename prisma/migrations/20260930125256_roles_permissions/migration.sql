/*
  Warnings:

  - The `role` column on the `User` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'SALES', 'PROCUREMENT', 'SHOP_MANAGER', 'SHOP_STAFF', 'ORGANIZATION', 'SUPPLIER');

-- CreateEnum
CREATE TYPE "Permission" AS ENUM ('VIEW_SHOP_ORDERS', 'VIEW_SHOP_PAYMENTS', 'RECEIVE_NOTIFICATIONS', 'SCAN_QR', 'VERIFY_PICKUP', 'CONFIRM_HANDOVER', 'MANAGE_PRODUCTS', 'MANAGE_SUPPLIERS', 'MANAGE_ORDERS', 'MANAGE_QUOTES', 'MANAGE_USERS', 'MANAGE_SHOPS');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "permissions" "Permission"[],
DROP COLUMN "role",
ADD COLUMN     "role" "Role" NOT NULL DEFAULT 'ORGANIZATION';
