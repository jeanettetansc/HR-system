-- Payroll configuration (single row)
CREATE TABLE payroll_config (
  id                   INT PRIMARY KEY DEFAULT 1,
  monthly_salary       NUMERIC(10,2) NOT NULL DEFAULT 3000,
  overnight_rate       NUMERIC(10,2) NOT NULL DEFAULT 100,
  work_hours_per_day   INT NOT NULL DEFAULT 9,
  ot_multiplier        NUMERIC(4,2) NOT NULL DEFAULT 1.5,
  CONSTRAINT single_row CHECK (id = 1)
);

INSERT INTO payroll_config (id, monthly_salary, overnight_rate, work_hours_per_day, ot_multiplier)
VALUES (1, 3000, 100, 9, 1.5);

-- Driver profiles with custom IC+PIN auth
CREATE TABLE drivers (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name   TEXT NOT NULL,
  ic_number   TEXT UNIQUE NOT NULL,
  pin_hash    TEXT NOT NULL,
  phone       TEXT,
  status      TEXT NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'active', 'suspended')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Daily attendance / clock-in-out
CREATE TABLE attendance (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id                 UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
  work_date                 DATE NOT NULL,
  clock_in_at               TIMESTAMPTZ,
  clock_in_lat              DOUBLE PRECISION,
  clock_in_lng              DOUBLE PRECISION,
  clock_out_at              TIMESTAMPTZ,
  clock_out_lat             DOUBLE PRECISION,
  clock_out_lng             DOUBLE PRECISION,
  work_hours_per_day_snap   INT NOT NULL DEFAULT 9,
  UNIQUE (driver_id, work_date)
);

-- Computed OT hours view (avoids generated-column complexity)
CREATE OR REPLACE VIEW attendance_with_ot AS
SELECT
  a.*,
  GREATEST(
    0,
    ROUND(
      (EXTRACT(EPOCH FROM (a.clock_out_at - a.clock_in_at)) / 3600.0
       - a.work_hours_per_day_snap)::NUMERIC,
      2
    )
  ) AS ot_hours
FROM attendance a;

-- Overnight allowance claims
CREATE TABLE allowance_claims (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id     UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
  claim_date    DATE NOT NULL,
  amount        NUMERIC(10,2) NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at   TIMESTAMPTZ
);

-- RLS: enable on all tables
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE allowance_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_config ENABLE ROW LEVEL SECURITY;

-- Server-side service role bypasses RLS; all app mutations go through
-- Next.js server actions using the service role key.
-- Public anon access is blocked by default.
