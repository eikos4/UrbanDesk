-- Sprint 4: seguridad — visitas, accesos, bitácora

DO $$ BEGIN
  CREATE TYPE visit_status AS ENUM ('expected', 'checked_in', 'checked_out', 'denied');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE access_pass_type AS ENUM ('qr', 'rfid', 'remote');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS visit_requests (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  host_resident_id UUID REFERENCES users(id) ON DELETE SET NULL,
  unit_id VARCHAR(32) REFERENCES units(id) ON DELETE SET NULL,
  visitor_name VARCHAR(255) NOT NULL,
  document_id VARCHAR(50) DEFAULT '',
  vehicle_plate VARCHAR(20) DEFAULT '',
  expected_at TIMESTAMPTZ NOT NULL,
  status visit_status NOT NULL DEFAULT 'expected',
  checked_in_at TIMESTAMPTZ,
  checked_out_at TIMESTAMPTZ,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS access_passes (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  resident_id UUID REFERENCES users(id) ON DELETE SET NULL,
  unit_id VARCHAR(32) REFERENCES units(id) ON DELETE SET NULL,
  label VARCHAR(100) NOT NULL,
  pass_type access_pass_type NOT NULL DEFAULT 'qr',
  code VARCHAR(64) NOT NULL,
  valid_until DATE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS security_logs (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  event_type VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_name VARCHAR(255) DEFAULT '',
  visit_id VARCHAR(32) REFERENCES visit_requests(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_visits_building ON visit_requests(building_id);
CREATE INDEX IF NOT EXISTS idx_visits_status ON visit_requests(status);
CREATE INDEX IF NOT EXISTS idx_access_building ON access_passes(building_id);
CREATE INDEX IF NOT EXISTS idx_security_logs_building ON security_logs(building_id);
