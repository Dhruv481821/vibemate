import { NextRequest, NextResponse } from "next/server";
import { ensureNeonTables } from "@/lib/db";
import { verifyKycWithProvider } from "@/lib/integrations";
import { validateGovernmentId } from "@/lib/kycValidation";
import {
  checkRateLimit,
  getClientIp,
  getServerSession,
  isValidImageDataUrl,
  requireRole,
  verifySameOrigin,
} from "@/lib/security";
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
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const ip = getClientIp(req);
  const rl = checkRateLimit(`kyc:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many KYC attempts. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }
  const body = await req.json();
  const store = getStore();

  const idType = (body.idType || "AADHAAR") as "AADHAAR" | "PAN" | "DIGILOCKER";
  let idLastFour = String(body.idLastFour || "").slice(-4);

  if (typeof body.idNumber === "string" && body.idNumber.trim().length > 0) {
    const check = validateGovernmentId({ idType, idNumber: body.idNumber });
    if (!check.valid) {
      return NextResponse.json(
        { error: check.error || "Invalid Govt ID number." },
        { status: 400 }
      );
    }
    idLastFour = check.maskedLastFour;
  }

  if (idLastFour.length !== 4) {
    return NextResponse.json(
      { error: "Please provide a valid Government ID for verification." },
      { status: 400 }
    );
  }

  const record = {
    id: `KYC-${Math.floor(200 + Math.random() * 800)}`,
    userId: String(body.userId || `usr-${Date.now()}`),
    companionId: typeof body.companionId === "string" ? body.companionId : undefined,
    userName: String(body.userName || "Applicant"),
    phone: String(body.phone || "+91 98••••0000"),
    role: (body.role === "COMPANION" ? "COMPANION" : "GUEST") as "GUEST" | "COMPANION",
    idType,
    idLastFour,
    idDocUrl: isValidImageDataUrl(body.idDocUrl, 1_500_000) ? String(body.idDocUrl) : undefined,
    selfieUrl: isValidImageDataUrl(body.selfieUrl, 1_500_000) ? String(body.selfieUrl) : undefined,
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

    // Sync verification status to matching companion profile
    const comp = store.companions.find(
      (c) =>
        (item.companionId && c.id === item.companionId) ||
        c.name.toLowerCase() === item.userName.toLowerCase()
    );
    if (comp) {
      comp.verifiedId = status === "VERIFIED";
      comp.selfieVerified = status === "VERIFIED";
      comp.kycStatus = status;
    }

    const sql = await ensureNeonTables();
    if (sql) {
      try {
        await sql`
          UPDATE vm_kyc_queue SET status = ${status}, review_note = ${reviewNote ?? null} WHERE id = ${id}
        `;
        if (comp) {
          await sql`
            UPDATE vm_companions SET kyc_status = ${status} WHERE id = ${comp.id}
          `;
        }
      } catch {
        // Non-blocking fallback
      }
    }
  }

  return NextResponse.json({ ok: true, item });
}
