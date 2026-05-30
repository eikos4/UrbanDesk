-- Sprint 11: Módulo estacionamiento

DO $$ BEGIN
  CREATE TYPE parking_spot_type AS ENUM ('resident', 'visitor', 'disabled', 'ev', 'motorcycle', 'staff');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE parking_spot_status AS ENUM ('available', 'occupied', 'reserved', 'out_of_service');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE parking_session_type AS ENUM ('resident', 'visitor', 'temporary', 'unauthorized');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE parking_session_status AS ENUM ('active', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS parking_zones (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  name VARCHAR(80) NOT NULL,
  level VARCHAR(40),
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS parking_spots (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  zone_id VARCHAR(32) REFERENCES parking_zones(id) ON DELETE SET NULL,
  code VARCHAR(20) NOT NULL,
  spot_type parking_spot_type NOT NULL DEFAULT 'visitor',
  status parking_spot_status NOT NULL DEFAULT 'available',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (building_id, code)
);

CREATE TABLE IF NOT EXISTS parking_assignments (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  spot_id VARCHAR(32) NOT NULL REFERENCES parking_spots(id) ON DELETE CASCADE,
  unit_id VARCHAR(32) NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  active_from DATE NOT NULL DEFAULT CURRENT_DATE,
  active_until DATE,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vehicles (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  resident_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plate VARCHAR(12) NOT NULL,
  label VARCHAR(60) DEFAULT '',
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (building_id, plate)
);

CREATE TABLE IF NOT EXISTS parking_sessions (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  spot_id VARCHAR(32) REFERENCES parking_spots(id) ON DELETE SET NULL,
  plate VARCHAR(12) NOT NULL,
  session_type parking_session_type NOT NULL DEFAULT 'visitor',
  status parking_session_status NOT NULL DEFAULT 'active',
  visit_id VARCHAR(32) REFERENCES visit_requests(id) ON DELETE SET NULL,
  host_resident_id UUID REFERENCES users(id) ON DELETE SET NULL,
  unit_id VARCHAR(32) REFERENCES units(id) ON DELETE SET NULL,
  vehicle_id VARCHAR(32) REFERENCES vehicles(id) ON DELETE SET NULL,
  driver_name VARCHAR(120) DEFAULT '',
  entry_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  exit_at TIMESTAMPTZ,
  max_hours INT DEFAULT 4,
  notes TEXT DEFAULT '',
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS parking_plate_blacklist (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  plate VARCHAR(12) NOT NULL,
  reason TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (building_id, plate)
);

CREATE INDEX IF NOT EXISTS idx_parking_spots_building ON parking_spots(building_id);
CREATE INDEX IF NOT EXISTS idx_parking_spots_zone ON parking_spots(zone_id);
CREATE INDEX IF NOT EXISTS idx_parking_sessions_building ON parking_sessions(building_id);
CREATE INDEX IF NOT EXISTS idx_parking_sessions_status ON parking_sessions(building_id, status);
CREATE INDEX IF NOT EXISTS idx_parking_sessions_plate ON parking_sessions(building_id, plate);
CREATE INDEX IF NOT EXISTS idx_vehicles_resident ON vehicles(resident_id);
CREATE INDEX IF NOT EXISTS idx_parking_assignments_unit ON parking_assignments(unit_id);
