ALTER TABLE "Profile" ADD COLUMN "username" TEXT;
ALTER TABLE "Profile" ADD COLUMN "passwordHash" TEXT;
ALTER TABLE "Profile" ADD COLUMN "isAdmin" BOOLEAN NOT NULL DEFAULT false;

CREATE UNIQUE INDEX "Profile_username_key" ON "Profile"("username");
