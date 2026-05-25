import { NextRequest, NextResponse } from "next/server";
import {
  ensureAdminProfile,
  isValidPassword,
  normalizeUsername,
  setAuthCookie,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    await ensureAdminProfile();

    const body = await request.json();
    const username = normalizeUsername(body.username);
    const password = body.password;

    if (!username || !isValidPassword(password)) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        passwordHash: true,
        isAdmin: true,
        mageName: true,
        avatarColour: true,
        totalXP: true,
        rank: true,
        auraAlignment: true,
        quillEnergy: true,
      },
    });

    if (!profile || !(await verifyPassword(password, profile.passwordHash))) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
    }

    await setAuthCookie({
      profileId: profile.id,
      username: profile.username || username,
      isAdmin: profile.isAdmin,
    });

    const { passwordHash: _passwordHash, ...safeProfile } = profile;
    return NextResponse.json({ profile: safeProfile });
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return NextResponse.json({ error: "Failed to log in" }, { status: 500 });
  }
}
