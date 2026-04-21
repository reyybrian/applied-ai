import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, requirePermission } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireAuth();
    requirePermission(session, "admin", "read");

    const features = await prisma.feature.findMany({ orderBy: { name: "asc" } });
    return NextResponse.json(features);
  } catch (err) {
    if (err instanceof NextResponse) return err;
    console.error("GET /api/features error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
