import { NextRequest, NextResponse } from "next/server";
import { ensureNeonTables } from "@/lib/db";
import { requireRole } from "@/lib/security";
import { getStore } from "@/lib/store";

export async function GET() {
  const admin = await requireRole(["ADMIN"]);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const store = getStore();
  return NextResponse.json({ users: store.users });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireRole(["ADMIN"]);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  const store = getStore();
  const { userId, action } = body;

  const user = store.users.find((u) => u.id === userId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (action === "strike") {
    user.strikes += 1;
    if (user.strikes >= 3) {
      user.isBanned = true;
    }
  } else if (action === "ban") {
    user.isBanned = true;
  } else if (action === "unban") {
    user.isBanned = false;
    user.strikes = 0;
  }

  const sql = await ensureNeonTables();
  if (sql) {
    try {
      await sql`
        INSERT INTO vm_moderation_users (id, name, phone, role, strikes, is_banned)
        VALUES (${user.id}, ${user.name}, ${user.phone}, ${user.role}, ${user.strikes}, ${user.isBanned})
        ON CONFLICT (id) DO UPDATE SET strikes = ${user.strikes}, is_banned = ${user.isBanned}
      `;
    } catch {
      // Non-blocking fallback
    }
  }

  return NextResponse.json({ ok: true, user });
}
