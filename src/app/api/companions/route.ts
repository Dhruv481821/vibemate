import { NextRequest, NextResponse } from "next/server";
import { ensureNeonTables } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  getServerSession,
  isValidImageDataUrl,
  verifySameOrigin,
} from "@/lib/security";
import { getStore } from "@/lib/store";
import { CITIES, type CategoryId, type Companion } from "@/data/companions";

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
      await sql`ALTER TABLE vm_companions ADD COLUMN IF NOT EXISTS photos_json TEXT`;
      await sql`ALTER TABLE vm_companions ADD COLUMN IF NOT EXISTS intro_greeting TEXT`;
      const rows = await sql`SELECT * FROM vm_companions ORDER BY created_at DESC`;
      const existingIds = new Set(store.companions.map((c) => c.id));
      for (const r of rows) {
        const id = String(r.id);
        const kycStatus = (r.kyc_status === "VERIFIED" || r.kyc_status === "REJECTED"
          ? r.kyc_status
          : "UNDER_REVIEW") as Companion["kycStatus"];
        let parsedPhotos: string[] = [String(r.photo_url)];
        if (typeof r.photos_json === "string" && r.photos_json.trim().startsWith("[")) {
          try {
            const arr = JSON.parse(r.photos_json);
            if (Array.isArray(arr) && arr.length > 0) parsedPhotos = arr.map(String);
          } catch {
            // fallback to single photo_url
          }
        }
        if (!existingIds.has(id)) {
          store.companions.unshift({
            id,
            name: String(r.name),
            age: Number(r.age),
            city: r.city as Companion["city"],
            area: String(r.area),
            headline: String(r.headline),
            bio: String(r.bio),
            introGreeting: r.intro_greeting ? String(r.intro_greeting) : undefined,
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
            photos: parsedPhotos,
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
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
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
  const allowedCities = CITIES.filter((c) => c !== "All Cities") as readonly string[];
  const rawCity = String(body.city || "").trim();
  const city = allowedCities.includes(rawCity) ? rawCity : "Bengaluru";
  const area = String(body.area || "").trim();
  const headline = String(body.headline || "").trim();
  const bio = String(body.bio || "").trim();
  const introGreeting = String(body.introGreeting || "").trim().slice(0, 140);
  const hourlyRate = Number(body.hourlyRate || 299);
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
  const fallbackPhoto =
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=75&fm=webp";
  const rawPhotoUrls = Array.isArray(body.photoUrls)
    ? body.photoUrls
        .filter((u: unknown): u is string => isValidImageDataUrl(u, 1_500_000))
        .slice(0, 4)
    : [];
  const photoUrl = isValidImageDataUrl(body.photoUrl, 1_500_000)
    ? String(body.photoUrl)
    : rawPhotoUrls[0] || fallbackPhoto;
  const photos = rawPhotoUrls.length > 0 ? rawPhotoUrls : [photoUrl];

  if (!name || age < 18 || !area || !headline || hourlyRate < 199) {
    return NextResponse.json(
      { error: "Name, 18+ age, area, headline, and valid rate (₹199+) are required." },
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
    introGreeting: introGreeting || undefined,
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
    photos,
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
      await sql`ALTER TABLE vm_companions ADD COLUMN IF NOT EXISTS photos_json TEXT`;
      await sql`ALTER TABLE vm_companions ADD COLUMN IF NOT EXISTS intro_greeting TEXT`;
      await sql`
        INSERT INTO vm_companions (id, name, age, city, area, headline, bio, intro_greeting, hourly_rate, languages, interests, public_spots, bill_rule, photo_url, photos_json, kyc_status)
        VALUES (${id}, ${name}, ${age}, ${city}, ${area}, ${headline}, ${newCompanion.bio}, ${introGreeting || null}, ${hourlyRate}, ${languages.join(", ")}, ${interests.join(", ")}, ${publicSpots.join(", ")}, ${billRule}, ${photoUrl}, ${JSON.stringify(photos)}, 'UNDER_REVIEW')
      `;
    } catch {
      // Non-blocking fallback
    }
  }

  return NextResponse.json({ ok: true, companion: newCompanion });
}
