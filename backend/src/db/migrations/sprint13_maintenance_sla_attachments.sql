-- Sprint 13: Adjuntos en tickets y SLA con alertas

ALTER TABLE maintenance_tickets
  ADD COLUMN IF NOT EXISTS due_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS sla_warning_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS sla_warning_sent BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS sla_breach_sent BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS maintenance_sla_config (
  building_id VARCHAR(32) PRIMARY KEY REFERENCES buildings(id) ON DELETE CASCADE,
  hours_low INT NOT NULL DEFAULT 168,
  hours_medium INT NOT NULL DEFAULT 72,
  hours_high INT NOT NULL DEFAULT 24,
  hours_urgent INT NOT NULL DEFAULT 8,
  warning_percent INT NOT NULL DEFAULT 80,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS maintenance_ticket_attachments (
  id VARCHAR(32) PRIMARY KEY,
  ticket_id VARCHAR(32) NOT NULL REFERENCES maintenance_tickets(id) ON DELETE CASCADE,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(80) NOT NULL,
  size_bytes INT NOT NULL DEFAULT 0,
  content_base64 TEXT NOT NULL,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  uploaded_by_name VARCHAR(255) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ticket_attachments_ticket ON maintenance_ticket_attachments(ticket_id);
CREATE INDEX IF NOT EXISTS idx_tickets_due_at ON maintenance_tickets(building_id, due_at)
  WHERE status IN ('open', 'in_progress', 'waiting_vendor');

-- SLA para tickets existentes sin due_at
UPDATE maintenance_tickets t
SET due_at = t.created_at + (
  CASE t.priority
    WHEN 'urgent' THEN INTERVAL '8 hours'
    WHEN 'high' THEN INTERVAL '24 hours'
    WHEN 'medium' THEN INTERVAL '72 hours'
    ELSE INTERVAL '168 hours'
  END
)
WHERE due_at IS NULL
  AND status IN ('open', 'in_progress', 'waiting_vendor');

UPDATE maintenance_tickets t
SET sla_warning_at = t.created_at + (t.due_at - t.created_at) * 0.8
WHERE sla_warning_at IS NULL
  AND due_at IS NOT NULL
  AND status IN ('open', 'in_progress', 'waiting_vendor');
