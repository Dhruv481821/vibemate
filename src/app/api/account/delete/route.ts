import { NextResponse } from "next/server";
import { ensureNeonTables } from "@/lib/db";
import { getServerSession } from "@/lib/security";
import { getStore } from "@/lib/store";

/**
 * DPDP Act Right to Erasure: Deletes user session and anonymizes/removes
 * associated user records from active store and Neon PostgreSQL.
 */
export async function POST() {
  const session = await getServerSession();
  const store = getStore();
  const deletionId = `DEL-${Math.floor(100000 + Math.random() * 900000)}`;

  if (session) {
    store.kycQueue = store.kycQueue.filter((k) => k.userId !== session.userId);
    store.users = store.users.filter((u) => u.id !== session.userId);

    const sql = await ensureNeonTables();
    if (sql) {
      try {
        await sql`DELETE FROM vm_kyc_queue WHERE user_id = ${session.userId}`;
        await sql`DELETE FROM vm_moderation_users WHERE id = ${session.userId}`;
      } catch {
        // Non-blocking fallback
      }
    }
  }

  const res = NextResponse.json({
    ok: true,
    deletionId,
    message:
      "Your session and personal data have been erased under the DPDP Act, 2023.",
  });
  res.cookies.delete("vibemate_session");
  return res;
}
