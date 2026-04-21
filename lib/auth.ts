import { getServerSession as nextAuthGetServerSession, Session } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth-options";

export async function getServerSession(): Promise<Session | null> {
  return nextAuthGetServerSession(authOptions);
}

export async function requireAuth(): Promise<Session> {
  const session = await getServerSession();
  if (!session) {
    throw NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return session;
}

export function requirePermission(
  session: Session,
  feature: string,
  permission: string
): void {
  const key = `${feature}:${permission}`;
  if (!session.user.permissions.includes(key)) {
    throw NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
}
