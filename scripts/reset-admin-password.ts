import { ADMIN_USERNAME, hashPassword, isValidPassword } from "../lib/auth";
import { prisma } from "../lib/prisma";

async function main() {
  const newPassword = process.env.NEW_ADMIN_PASSWORD || process.env.LEO_ADMIN_PASSWORD || process.env.ADMIN_INITIAL_PASSWORD;

  if (!isValidPassword(newPassword)) {
    throw new Error("Set NEW_ADMIN_PASSWORD to a password between 6 and 128 characters.");
  }

  const password = String(newPassword);
  const passwordHash = await hashPassword(password);

  const existing = await prisma.profile.findUnique({
    where: { username: ADMIN_USERNAME },
    select: { id: true },
  });

  const admin = existing
    ? await prisma.profile.update({
        where: { id: existing.id },
        data: {
          passwordHash,
          isAdmin: true,
        },
        select: { id: true, username: true, isAdmin: true },
      })
    : await prisma.profile.create({
        data: {
          username: ADMIN_USERNAME,
          passwordHash,
          isAdmin: true,
          mageName: "Leo Admin",
          avatarColour: "#B68A3A",
          rank: "Admin",
        },
        select: { id: true, username: true, isAdmin: true },
      });

  console.log(`Reset password for ${admin.username} (profile ${admin.id}).`);
}

main()
  .catch((error) => {
    console.error("Admin password reset failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await (prisma as any).$disconnect();
  });
