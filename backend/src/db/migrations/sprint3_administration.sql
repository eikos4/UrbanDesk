-- Sprint 3: administración — gastos comunes, reservas, documentos

DO $$ BEGIN
  CREATE TYPE expense_charge_status AS ENUM ('pending', 'paid', 'overdue');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE reservation_status AS ENUM ('pending', 'confirmed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS expense_periods (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  label VARCHAR(100) NOT NULL,
  period_month DATE NOT NULL,
  due_date DATE NOT NULL,
  amount_per_unit INT NOT NULL DEFAULT 0,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS expense_charges (
  id VARCHAR(32) PRIMARY KEY,
  period_id VARCHAR(32) NOT NULL REFERENCES expense_periods(id) ON DELETE CASCADE,
  unit_id VARCHAR(32) NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  amount INT NOT NULL,
  status expense_charge_status NOT NULL DEFAULT 'pending',
  paid_at TIMESTAMPTZ,
  UNIQUE (period_id, unit_id)
);

CREATE TABLE IF NOT EXISTS amenities (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  kind VARCHAR(50) NOT NULL DEFAULT 'other',
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS reservations (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  amenity_id VARCHAR(32) NOT NULL REFERENCES amenities(id) ON DELETE CASCADE,
  resident_id UUID REFERENCES users(id) ON DELETE SET NULL,
  unit_id VARCHAR(32) REFERENCES units(id) ON DELETE SET NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status reservation_status NOT NULL DEFAULT 'pending',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS building_documents (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL DEFAULT 'general',
  url VARCHAR(500) DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expense_periods_building ON expense_periods(building_id);
CREATE INDEX IF NOT EXISTS idx_expense_charges_period ON expense_charges(period_id);
CREATE INDEX IF NOT EXISTS idx_reservations_building ON reservations(building_id);
CREATE INDEX IF NOT EXISTS idx_documents_building ON building_documents(building_id);
