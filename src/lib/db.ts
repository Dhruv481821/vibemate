import { neon } from "@neondatabase/serverless";

/**
 * Returns a Neon Serverless SQL client when DATABASE_URL is configured,
 * or null in sandbox/demo mode so the app never crashes without env vars.
 */
export function getNeonSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
