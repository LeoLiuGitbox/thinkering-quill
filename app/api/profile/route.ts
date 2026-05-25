import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  isAuthRequired,
  isValidPassword,
  normalizeUsername,
  requireAdminSession,
} from "@/lib/auth";

/** GET /api/profile — list all profiles */
export async function GET() {
  try {
    if (isAuthRequired()) {
      const admin = await requireAdminSession();
      if (!admin) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const profiles = await prisma.profile.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        username: true,
        isAdmin: true,
        mageName: true,
        avatarColour: true,
        totalXP: true,
        rank: true,
        auraAlignment: true,
        shadowScore: true,
        weeklyGoal: true,
        quillEnergy: true,
        attrLogic: true,
        attrInsight: true,
        attrFocus: true,
        attrCraft: true,
        attrWisdom: true,
        createdAt: true,
      },
    });
    return NextResponse.json({ profiles });
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json({ error: "Failed to load profiles" }, { status: 500 });
  }
}

/** POST /api/profile — create a new profile */
export async function POST(request: NextRequest) {
  try {
    if (isAuthRequired()) {
      const admin = await requireAdminSession();
      if (!admin) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const { mageName, avatarColour } = body;
    const username = normalizeUsername(body.username);

    if (!mageName || typeof mageName !== "string" || mageName.trim().length === 0) {
      return NextResponse.json({ error: "mageName is required" }, { status: 400 });
    }

    if (isAuthRequired() && !username) {
      return NextResponse.json({ error: "username is required" }, { status: 400 });
    }

    if (isAuthRequired() && !isValidPassword(body.password)) {
      return NextResponse.json({ error: "password must be at least 6 characters" }, { status: 400 });
    }

    const profile = await prisma.profile.create({
      data: {
        username: username || null,
        passwordHash: isAuthRequired() ? await hashPassword(body.password) : null,
        isAdmin: false,
        mageName: mageName.trim(),
        avatarColour: avatarColour || "#B68A3A",
        rank: "Novice Scribe",
      },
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
        createdAt: true,
      },
    });

    return NextResponse.json({ profile }, { status: 201 });
  } catch (error) {
    console.error("POST /api/profile error:", error);
    if (error instanceof Error && error.message.includes("Unique constraint")) {
      return NextResponse.json({ error: "username already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to create profile" }, { status: 500 });
  }
}
