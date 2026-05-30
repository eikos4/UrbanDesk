-- Sprint 8: recepción — encargos (portería) y notificaciones a residentes

DO $$ BEGIN
  CREATE TYPE parcel_status AS ENUM ('pending', 'notified', 'picked_up');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS parcel_deliveries (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  unit_id VARCHAR(32) REFERENCES units(id) ON DELETE SET NULL,
  resident_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  carrier VARCHAR(120) NOT NULL DEFAULT '',
  description VARCHAR(500) NOT NULL DEFAULT '',
  tracking_code VARCHAR(120) NOT NULL DEFAULT '',
  status parcel_status NOT NULL DEFAULT 'pending',
  received_by UUID REFERENCES users(id) ON DELETE SET NULL,
  received_by_name VARCHAR(255) NOT NULL DEFAULT '',
  notified_at TIMESTAMPTZ,
  picked_up_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS resident_notifications (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  resident_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind VARCHAR(32) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  ref_id VARCHAR(32),
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_parcels_building ON parcel_deliveries(building_id);
CREATE INDEX IF NOT EXISTS idx_parcels_status ON parcel_deliveries(building_id, status);
CREATE INDEX IF NOT EXISTS idx_notifications_resident ON resident_notifications(resident_id, read);
