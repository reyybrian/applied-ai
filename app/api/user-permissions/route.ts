import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, requirePermission } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth();
    requirePermission(session, "admin", "admin");

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "userId query param required" }, { status: 400 });
    }

    const perms = await prisma.userPermission.findMany({
      where: { userId },
      include: {
        feature: true,
        permission: true,
      },
    });

    return NextResponse.json(perms);
  } catch (err) {
    if (err instanceof NextResponse) return err;
    console.error("GET /api/user-permissions error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    requirePermission(session, "admin", "admin");

    const body = await req.json().catch(() => ({}));
    const { userId, featureId, permissionId } = body;

    if (!userId || !featureId || !permissionId) {
      return NextResponse.json({ error: "userId, featureId, permissionId are required" }, { status: 400 });
    }

    const perm = await prisma.userPermission.upsert({
      where: { userId_featureId_permissionId: { userId, featureId, permissionId } },
      update: {},
      create: { userId, featureId, permissionId },
      include: { feature: true, permission: true },
    });

    return NextResponse.json(perm, { status: 201 });
  } catch (err) {
    if (err instanceof NextResponse) return err;
    console.error("POST /api/user-permissions error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireAuth();
    requirePermission(session, "admin", "admin");

    const body = await req.json().catch(() => ({}));
    const { userId, featureId, permissionId } = body;

    if (!userId || !featureId || !permissionId) {
      return NextResponse.json({ error: "userId, featureId, permissionId are required" }, { status: 400 });
    }

    await prisma.userPermission.delete({
      where: { userId_featureId_permissionId: { userId, featureId, permissionId } },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof NextResponse) return err;
    console.error("DELETE /api/user-permissions error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
