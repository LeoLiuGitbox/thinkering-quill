import { NextResponse } from "next/server";
import { ensureAdminProfile, getAuthSession, isAuthRequired } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    if (!isAuthRequired()) {
      return NextResponse.json({ profile: null, authRequired: false });
    }

    await ensureAdminProfile();

    const session = await getAuthSession();
    if (!session) return NextResponse.json({ profile: null }, { status: 401 });

    const profile = await prisma.profile.findUnique({
      where: { id: session.profileId },
      select: {
        id: true,
        username: true,
        isAdmin: true,
        mageName: true,
        avatarColour: true,
        totalXP: true,
        rank: true,
        auraAlignment: true,
        quillEnergy: true,
      },
    });

    if (!profile) return NextResponse.json({ profile: null }, { status: 401 });
    return NextResponse.json({ profile });
  } catch (error) {
    console.error("GET /api/auth/me error:", error);
    return NextResponse.json({ error: "Failed to load session" }, { status: 500 });
  }
}
