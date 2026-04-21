import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, requirePermission } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireAuth();
    requirePermission(session, "inventory", "read");

    const items = await prisma.inventoryItem.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(items);
  } catch (err) {
    if (err instanceof NextResponse) return err;
    console.error("GET /api/inventory error:", err);
    return NextResponse.json({ error: "Failed to fetch inventory" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    requirePermission(session, "inventory", "write");

    const body = await req.json().catch(() => ({}));
    const { name, description, quantity, unit } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ error: "name is required" }, { status: 400 });
    }

    const item = await prisma.inventoryItem.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        quantity: typeof quantity === "number" ? quantity : 0,
        unit: unit?.trim() || "pcs",
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (err) {
    if (err instanceof NextResponse) return err;
    console.error("POST /api/inventory error:", err);
    return NextResponse.json({ error: "Failed to create item" }, { status: 500 });
  }
}
