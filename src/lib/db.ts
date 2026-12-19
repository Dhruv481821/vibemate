import { neon } from "@neondatabase/serverless";

let tablesEnsured = false;

/**
 * Returns a Neon Serverless SQL client when DATABASE_URL is configured,
 * or null in sandbox/demo mode so the app never crashes without env vars.
 */
export function getNeonSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

export async function ensureNeonTables() {
  const sql = getNeonSql();
  if (!sql || tablesEnsured) return sql;

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS vm_bookings (
        id TEXT PRIMARY KEY,
        companion_id TEXT NOT NULL,
        companion_name TEXT NOT NULL,
        spot TEXT NOT NULL,
        date_label TEXT NOT NULL,
        time_slot TEXT NOT NULL,
        hours INT NOT NULL,
        total_amount INT NOT NULL,
        status TEXT NOT NULL DEFAULT 'upcoming',
        otp_code TEXT NOT NULL,
        checked_in BOOLEAN NOT NULL DEFAULT FALSE,
        checkin_coords TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS vm_sos_alerts (
        id TEXT PRIMARY KEY,
        user_name TEXT NOT NULL,
        booking_id TEXT NOT NULL,
        spot TEXT NOT NULL,
        coords TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS vm_kyc_queue (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        user_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        role TEXT NOT NULL,
        id_type TEXT NOT NULL,
        id_last_four TEXT NOT NULL,
        city TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'UNDER_REVIEW',
        review_note TEXT,
        submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS vm_chat_messages (
        id TEXT PRIMARY KEY,
        companion_id TEXT NOT NULL,
        sender TEXT NOT NULL,
        text TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS vm_reviews (
        id TEXT PRIMARY KEY,
        companion_id TEXT NOT NULL,
        author TEXT NOT NULL,
        rating INT NOT NULL,
        tag TEXT NOT NULL,
        comment TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS vm_moderation_users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        role TEXT NOT NULL,
        strikes INT NOT NULL DEFAULT 0,
        is_banned BOOLEAN NOT NULL DEFAULT FALSE
      )
    `;
    tablesEnsured = true;
  } catch {
    // Non-blocking fallback
  }

  return sql;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
