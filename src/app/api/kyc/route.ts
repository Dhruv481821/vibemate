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

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireRole(["ADMIN"]);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const store = getStore();
  const sql = await ensureNeonTables();
  if (sql) {
    try {
      await sql`ALTER TABLE vm_kyc_queue ADD COLUMN IF NOT EXISTS companion_id TEXT`;
      await sql`ALTER TABLE vm_kyc_queue ADD COLUMN IF NOT EXISTS id_doc_url TEXT`;
      await sql`ALTER TABLE vm_kyc_queue ADD COLUMN IF NOT EXISTS selfie_url TEXT`;
      const rows = await sql`SELECT * FROM vm_kyc_queue ORDER BY created_at DESC`;
      const existingIds = new Set(store.kycQueue.map((k) => k.id));
      for (const r of rows) {
        const id = String(r.id);
        if (!existingIds.has(id)) {
          store.kycQueue.push({
            id,
            userId: String(r.user_id),
            companionId: r.companion_id ? String(r.companion_id) : undefined,
            userName: String(r.user_name),
            phone: String(r.phone),
            role: (r.role === "COMPANION" ? "COMPANION" : "GUEST") as "GUEST" | "COMPANION",
            idType: (r.id_type === "PAN" || r.id_type === "DIGILOCKER"
              ? r.id_type
              : "AADHAAR") as "AADHAAR" | "PAN" | "DIGILOCKER",
            idLastFour: String(r.id_last_four),
            idDocUrl: r.id_doc_url ? String(r.id_doc_url) : undefined,
            selfieUrl: r.selfie_url ? String(r.selfie_url) : undefined,
            city: String(r.city),
            status: (r.status === "VERIFIED" || r.status === "REJECTED"
              ? r.status
              : "UNDER_REVIEW") as "UNDER_REVIEW" | "VERIFIED" | "REJECTED",
            submittedAt: "Synced",
            reviewNote: r.review_note ? String(r.review_note) : undefined,
          });
        }
      }

      // Also surface any pending companions from vm_companions that don't have a KYC queue item yet
      const compRows = await sql`SELECT id, name, city, photo_url, kyc_status FROM vm_companions WHERE kyc_status = 'UNDER_REVIEW' ORDER BY created_at DESC`;
      for (const c of compRows) {
        const cid = String(c.id);
        const alreadyInQueue = store.kycQueue.some(
          (k) => k.companionId === cid || k.id === `COMP-${cid}` || k.userName.toLowerCase() === String(c.name).toLowerCase()
        );
        if (!alreadyInQueue) {
          store.kycQueue.unshift({
            id: `COMP-${cid}`,
            userId: cid,
            companionId: cid,
            userName: String(c.name),
            phone: "Registered User",
            role: "COMPANION",
            idType: "AADHAAR",
            idLastFour: "••••",
            selfieUrl: String(c.photo_url),
            city: String(c.city),
            status: "UNDER_REVIEW",
            submittedAt: "Pending Review",
          });
        }
      }
    } catch {
      // Non-blocking fallback
    }
  }
  return NextResponse.json(
    { kycQueue: store.kycQueue },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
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
      await sql`ALTER TABLE vm_kyc_queue ADD COLUMN IF NOT EXISTS companion_id TEXT`;
      await sql`ALTER TABLE vm_kyc_queue ADD COLUMN IF NOT EXISTS id_doc_url TEXT`;
      await sql`ALTER TABLE vm_kyc_queue ADD COLUMN IF NOT EXISTS selfie_url TEXT`;
      await sql`
        INSERT INTO vm_kyc_queue (id, user_id, companion_id, user_name, phone, role, id_type, id_last_four, id_doc_url, selfie_url, city, status)
        VALUES (${record.id}, ${record.userId}, ${record.companionId ?? null}, ${record.userName}, ${record.phone}, ${record.role}, ${record.idType}, ${record.idLastFour}, ${record.idDocUrl ?? null}, ${record.selfieUrl ?? null}, ${record.city}, ${record.status})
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

  let item = store.kycQueue.find((k) => k.id === id);
  const sql = await ensureNeonTables();

  if (!item && typeof id === "string" && id.startsWith("COMP-") && sql) {
    const cid = id.slice(5);
    const rows = await sql`SELECT id, name, city, photo_url FROM vm_companions WHERE id = ${cid} LIMIT 1`;
    if (rows.length > 0) {
      item = {
        id,
        userId: cid,
        companionId: cid,
        userName: String(rows[0].name),
        phone: "Registered User",
        role: "COMPANION",
        idType: "AADHAAR",
        idLastFour: "••••",
        selfieUrl: String(rows[0].photo_url),
        city: String(rows[0].city),
        status: "UNDER_REVIEW",
        submittedAt: "Pending Review",
      };
      store.kycQueue.unshift(item);
    }
  }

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

    if (sql) {
      try {
        await sql`
          UPDATE vm_kyc_queue SET status = ${status}, review_note = ${reviewNote ?? null} WHERE id = ${id}
        `;
        if (comp) {
          await sql`
            UPDATE vm_companions SET kyc_status = ${status} WHERE id = ${comp.id}
          `;
        } else if (item.companionId) {
          await sql`
            UPDATE vm_companions SET kyc_status = ${status} WHERE id = ${item.companionId}
          `;
        } else {
          await sql`
            UPDATE vm_companions SET kyc_status = ${status} WHERE LOWER(name) = LOWER(${item.userName})
          `;
        }
      } catch {
        // Non-blocking fallback
      }
    }
  }

  return NextResponse.json({ ok: true, item });
}
