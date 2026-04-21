import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAuth, requirePermission } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireAuth();
    requirePermission(session, "admin", "admin");

    const users = await prisma.user.findMany({
      include: {
        userPermissions: {
          include: { feature: true, permission: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(
      users.map((u) => ({
        id: u.id,
        username: u.username,
        isActive: u.isActive,
        createdAt: u.createdAt,
        permissions: u.userPermissions.map(
          (up) => `${up.feature.name}:${up.permission.name}`
        ),
      }))
    );
  } catch (err) {
    if (err instanceof NextResponse) return err;
    console.error("GET /api/users error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    requirePermission(session, "admin", "admin");

    const body = await req.json().catch(() => ({}));
    const { username, password, isActive = true } = body;

    if (!username || !password) {
      return NextResponse.json({ error: "username and password are required" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json({ error: "Username already taken" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { username, passwordHash, isActive },
    });

    return NextResponse.json({ id: user.id, username: user.username, isActive: user.isActive, createdAt: user.createdAt, permissions: [] }, { status: 201 });
  } catch (err) {
    if (err instanceof NextResponse) return err;
    console.error("POST /api/users error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
