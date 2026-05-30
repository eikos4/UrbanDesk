-- Sprint 12: Mantenimiento (tickets) y proveedores

DO $$ BEGIN
  CREATE TYPE vendor_category AS ENUM (
    'elevator', 'plumbing', 'electrical', 'cleaning', 'security', 'hvac', 'garden', 'other'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE ticket_priority AS ENUM ('low', 'medium', 'high', 'urgent');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE ticket_status AS ENUM (
    'open', 'in_progress', 'waiting_vendor', 'resolved', 'closed', 'cancelled'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE ticket_area AS ENUM ('unit', 'common');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS vendors (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  category vendor_category NOT NULL DEFAULT 'other',
  contact_name VARCHAR(120) DEFAULT '',
  phone VARCHAR(40) DEFAULT '',
  email VARCHAR(120) DEFAULT '',
  notes TEXT DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS maintenance_tickets (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  reporter_id UUID REFERENCES users(id) ON DELETE SET NULL,
  unit_id VARCHAR(32) REFERENCES units(id) ON DELETE SET NULL,
  vendor_id VARCHAR(32) REFERENCES vendors(id) ON DELETE SET NULL,
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category vendor_category NOT NULL DEFAULT 'other',
  priority ticket_priority NOT NULL DEFAULT 'medium',
  status ticket_status NOT NULL DEFAULT 'open',
  area_type ticket_area NOT NULL DEFAULT 'unit',
  location_detail VARCHAR(200) DEFAULT '',
  internal_notes TEXT DEFAULT '',
  resolved_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS maintenance_ticket_events (
  id VARCHAR(32) PRIMARY KEY,
  ticket_id VARCHAR(32) NOT NULL REFERENCES maintenance_tickets(id) ON DELETE CASCADE,
  event_type VARCHAR(40) NOT NULL,
  message TEXT NOT NULL,
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_name VARCHAR(255) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vendors_building ON vendors(building_id);
CREATE INDEX IF NOT EXISTS idx_vendors_category ON vendors(building_id, category);
CREATE INDEX IF NOT EXISTS idx_tickets_building ON maintenance_tickets(building_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON maintenance_tickets(building_id, status);
CREATE INDEX IF NOT EXISTS idx_tickets_reporter ON maintenance_tickets(reporter_id);
CREATE INDEX IF NOT EXISTS idx_ticket_events_ticket ON maintenance_ticket_events(ticket_id);
