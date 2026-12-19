-- VibeMate Production PostgreSQL DDL (Run in Neon SQL Editor)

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
);

CREATE TABLE IF NOT EXISTS vm_sos_alerts (
  id TEXT PRIMARY KEY,
  user_name TEXT NOT NULL,
  booking_id TEXT NOT NULL,
  spot TEXT NOT NULL,
  coords TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
