import { NextRequest, NextResponse } from "next/server";
import { ensureNeonTables } from "@/lib/db";
import {
  checkRateLimit,
  getClientIp,
  getServerSession,
  verifySameOrigin,
} from "@/lib/security";
import { getStore } from "@/lib/store";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  }
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const ip = getClientIp(req);
  const rl = checkRateLimit(`review:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many reviews. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }
  const body = await req.json();
  const store = getStore();

  const companionId = String(body.companionId || "");
  const rating = Number(body.rating || 5);
  const comment = String(body.comment || "").trim();
  const tag = String(body.tag || "Verified Meetup");
  const author = session.name || "Verified Guest";

  if (!companionId || rating < 1 || rating > 5 || !comment || comment.length > 400) {
    return NextResponse.json(
      { error: "Valid companionId, rating (1-5), and comment (<=400 chars) are required." },
      { status: 400 }
    );
  }

  const companion = store.companions.find((c) => c.id === companionId);
  if (!companion) {
    return NextResponse.json({ error: "Companion not found" }, { status: 404 });
  }

  const newReview = {
    id: `rev-${Date.now()}`,
    author,
    rating,
    date: "Just now",
    tag,
    comment,
  };

  companion.reviews.unshift(newReview);
  const prevTotal = companion.rating * companion.reviewCount;
  companion.reviewCount += 1;
  companion.rating = Number(
    ((prevTotal + rating) / companion.reviewCount).toFixed(2)
  );

  const sql = await ensureNeonTables();
  if (sql) {
    try {
      await sql`
        INSERT INTO vm_reviews (id, companion_id, author, rating, tag, comment)
        VALUES (${newReview.id}, ${companionId}, ${author}, ${rating}, ${tag}, ${comment})
      `;
    } catch {
      // Non-blocking fallback
    }
  }

  return NextResponse.json({ ok: true, review: newReview, companion });
}
