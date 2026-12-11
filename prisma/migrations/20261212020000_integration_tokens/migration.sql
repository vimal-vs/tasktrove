-- AlterTable
ALTER TABLE "Integration" ADD COLUMN     "accessToken" TEXT,
ADD COLUMN     "accountLabel" TEXT,
ADD COLUMN     "refreshToken" TEXT,
ADD COLUMN     "tokenExpiresAt" TIMESTAMP(3);
