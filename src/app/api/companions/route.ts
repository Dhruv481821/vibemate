import { NextRequest, NextResponse } from "next/server";
import { ensureNeonTables } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { getStore } from "@/lib/store";
import type { CategoryId, Companion } from "@/data/companions";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const store = getStore();
  const includePending = req.nextUrl.searchParams.get("includePending") === "true";
  const sql = await ensureNeonTables();

  if (sql) {
    try {
      await sql`
        CREATE TABLE IF NOT EXISTS vm_companions (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          age INT NOT NULL,
          city TEXT NOT NULL,
          area TEXT NOT NULL,
          headline TEXT NOT NULL,
          bio TEXT NOT NULL,
          hourly_rate INT NOT NULL,
          languages TEXT NOT NULL,
          interests TEXT NOT NULL,
          public_spots TEXT NOT NULL,
          bill_rule TEXT NOT NULL DEFAULT 'Split / Dutch',
          photo_url TEXT NOT NULL,
          kyc_status TEXT NOT NULL DEFAULT 'UNDER_REVIEW',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`ALTER TABLE vm_companions ADD COLUMN IF NOT EXISTS kyc_status TEXT NOT NULL DEFAULT 'UNDER_REVIEW'`;
      const rows = await sql`SELECT * FROM vm_companions ORDER BY created_at DESC`;
      const existingIds = new Set(store.companions.map((c) => c.id));
      for (const r of rows) {
        const id = String(r.id);
        const kycStatus = (r.kyc_status === "VERIFIED" || r.kyc_status === "REJECTED"
          ? r.kyc_status
          : "UNDER_REVIEW") as Companion["kycStatus"];
        if (!existingIds.has(id)) {
          store.companions.unshift({
            id,
            name: String(r.name),
            age: Number(r.age),
            city: r.city as Companion["city"],
            area: String(r.area),
            headline: String(r.headline),
            bio: String(r.bio),
            hourlyRate: Number(r.hourly_rate),
            rating: 5.0,
            reviewCount: 0,
            reliabilityScore: 100,
            availableNow: true,
            verifiedId: kycStatus === "VERIFIED",
            selfieVerified: kycStatus === "VERIFIED",
            kycStatus,
            languages: String(r.languages).split(",").map((s) => s.trim()).filter(Boolean),
            categories: ["coffee", "movies", "events"] as CategoryId[],
            interests: String(r.interests).split(",").map((s) => s.trim()).filter(Boolean),
            photos: [String(r.photo_url)],
            publicSpots: String(r.public_spots).split(",").map((s) => s.trim()).filter(Boolean),
            billRule: r.bill_rule === "Guest Covers Basic" ? "Guest Covers Basic" : "Split / Dutch",
            reviews: [],
          });
        }
      }
    } catch {
      // Non-blocking fallback
    }
  }

  const visibleCompanions = includePending
    ? store.companions
    : store.companions.filter((c) => c.verifiedId);

  return NextResponse.json(
    { companions: visibleCompanions },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`companion-create:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const body = await req.json();
  const name = String(body.name || "").trim();
  const age = Number(body.age || 24);
  const city = (["Bengaluru", "Mumbai", "Delhi NCR"].includes(String(body.city))
    ? String(body.city)
    : "Bengaluru") as Companion["city"];
  const area = String(body.area || "").trim();
  const headline = String(body.headline || "").trim();
  const bio = String(body.bio || "").trim();
  const hourlyRate = Number(body.hourlyRate || 899);
  const languages = Array.isArray(body.languages)
    ? body.languages.map(String)
    : String(body.languages || "English, Hindi").split(",").map((s) => s.trim()).filter(Boolean);
  const interests = Array.isArray(body.interests)
    ? body.interests.map(String)
    : String(body.interests || "Coffee, Movies").split(",").map((s) => s.trim()).filter(Boolean);
  const publicSpots = Array.isArray(body.publicSpots)
    ? body.publicSpots.map(String)
    : String(body.publicSpots || "City Center Cafe, Central Mall")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
  const billRule =
    body.billRule === "Guest Covers Basic" ? "Guest Covers Basic" : "Split / Dutch";
  const photoUrl =
    typeof body.photoUrl === "string" && body.photoUrl.startsWith("data:image/")
      ? body.photoUrl
      : "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=75&fm=webp";

  if (!name || age < 18 || !area || !headline || hourlyRate < 499) {
    return NextResponse.json(
      { error: "Name, 18+ age, area, headline, and valid rate (₹499+) are required." },
      { status: 400 }
    );
  }

  const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
  const newCompanion: Companion = {
    id,
    name,
    age,
    city,
    area,
    headline,
    bio: bio || headline,
    hourlyRate,
    rating: 5.0,
    reviewCount: 0,
    reliabilityScore: 100,
    availableNow: true,
    verifiedId: false,
    selfieVerified: false,
    kycStatus: "UNDER_REVIEW",
    languages,
    categories: ["coffee", "movies", "events", "tour"],
    interests,
    photos: [photoUrl],
    publicSpots,
    billRule,
    reviews: [],
  };

  const store = getStore();
  store.companions.unshift(newCompanion);

  const sql = await ensureNeonTables();
  if (sql) {
    try {
      await sql`
        CREATE TABLE IF NOT EXISTS vm_companions (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          age INT NOT NULL,
          city TEXT NOT NULL,
          area TEXT NOT NULL,
          headline TEXT NOT NULL,
          bio TEXT NOT NULL,
          hourly_rate INT NOT NULL,
          languages TEXT NOT NULL,
          interests TEXT NOT NULL,
          public_spots TEXT NOT NULL,
          bill_rule TEXT NOT NULL DEFAULT 'Split / Dutch',
          photo_url TEXT NOT NULL,
          kyc_status TEXT NOT NULL DEFAULT 'UNDER_REVIEW',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`ALTER TABLE vm_companions ADD COLUMN IF NOT EXISTS kyc_status TEXT NOT NULL DEFAULT 'UNDER_REVIEW'`;
      await sql`
        INSERT INTO vm_companions (id, name, age, city, area, headline, bio, hourly_rate, languages, interests, public_spots, bill_rule, photo_url, kyc_status)
        VALUES (${id}, ${name}, ${age}, ${city}, ${area}, ${headline}, ${newCompanion.bio}, ${hourlyRate}, ${languages.join(", ")}, ${interests.join(", ")}, ${publicSpots.join(", ")}, ${billRule}, ${photoUrl}, 'UNDER_REVIEW')
      `;
    } catch {
      // Non-blocking fallback
    }
  }

  return NextResponse.json({ ok: true, companion: newCompanion });
}
