import { NextRequest, NextResponse } from "next/server";
import { ensureNeonTables } from "@/lib/db";
import { verifyKycWithProvider } from "@/lib/integrations";
import { requireRole } from "@/lib/security";
import { getStore } from "@/lib/store";

export async function GET() {
  const admin = await requireRole(["ADMIN"]);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const store = getStore();
  return NextResponse.json({ kycQueue: store.kycQueue });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const store = getStore();

  const idType = body.idType || "DIGILOCKER";
  const idLastFour = String(body.idLastFour || "").slice(-4);
  if (idLastFour.length !== 4) {
    return NextResponse.json(
      { error: "Please provide the last 4 digits of your Govt ID." },
      { status: 400 }
    );
  }

  const record = {
    id: `KYC-${Math.floor(200 + Math.random() * 800)}`,
    userId: String(body.userId || `usr-${Date.now()}`),
    userName: String(body.userName || "Applicant"),
    phone: String(body.phone || "+91 98••••0000"),
    role: (body.role === "COMPANION" ? "COMPANION" : "GUEST") as "GUEST" | "COMPANION",
    idType: idType as "AADHAAR" | "PAN" | "DIGILOCKER",
    idLastFour,
    city: String(body.city || "Bengaluru"),
    status: "UNDER_REVIEW" as const,
    submittedAt: "Just now",
  };

  const providerRes = await verifyKycWithProvider({
    idType: idType as "AADHAAR" | "PAN" | "DIGILOCKER",
    idLastFour,
    userName: String(body.userName || "Applicant"),
  });

  store.kycQueue.unshift(record);
  const sql = await ensureNeonTables();
  if (sql) {
    try {
      await sql`
        INSERT INTO vm_kyc_queue (id, user_id, user_name, phone, role, id_type, id_last_four, city, status)
        VALUES (${record.id}, ${record.userId}, ${record.userName}, ${record.phone}, ${record.role}, ${record.idType}, ${record.idLastFour}, ${record.city}, ${record.status})
      `;
    } catch {
      // Non-blocking fallback
    }
  }
  return NextResponse.json({ ok: true, record, integration: providerRes });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireRole(["ADMIN"]);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  const store = getStore();
  const { id, status, reviewNote } = body;

  const item = store.kycQueue.find((k) => k.id === id);
  if (!item) {
    return NextResponse.json({ error: "KYC record not found" }, { status: 404 });
  }

  if (status === "VERIFIED" || status === "REJECTED") {
    item.status = status;
    item.reviewNote = reviewNote;
    const sql = await ensureNeonTables();
    if (sql) {
      try {
        await sql`
          UPDATE vm_kyc_queue SET status = ${status}, review_note = ${reviewNote ?? null} WHERE id = ${id}
        `;
      } catch {
        // Non-blocking fallback
      }
    }
  }

  return NextResponse.json({ ok: true, item });
}
