-- Sprint 14: Reclamos y sugerencias de residentes

DO $$ BEGIN
  CREATE TYPE ticket_kind AS ENUM ('maintenance', 'complaint', 'suggestion', 'praise');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE complaint_category AS ENUM (
    'noise', 'neighbor', 'common_areas', 'administration',
    'security', 'parking', 'cleaning', 'fees', 'other'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE maintenance_tickets
  ADD COLUMN IF NOT EXISTS ticket_kind ticket_kind NOT NULL DEFAULT 'maintenance',
  ADD COLUMN IF NOT EXISTS complaint_category complaint_category,
  ADD COLUMN IF NOT EXISTS reference_code VARCHAR(24),
  ADD COLUMN IF NOT EXISTS admin_response TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_tickets_kind ON maintenance_tickets(building_id, ticket_kind);
CREATE INDEX IF NOT EXISTS idx_tickets_reference ON maintenance_tickets(building_id, reference_code);
