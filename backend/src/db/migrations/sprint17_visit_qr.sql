-- Sprint 17: QR / token de visita para recepción

ALTER TABLE visit_requests ADD COLUMN IF NOT EXISTS qr_token VARCHAR(64);
ALTER TABLE visit_requests ADD COLUMN IF NOT EXISTS qr_expires_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS idx_visits_qr_token ON visit_requests(qr_token) WHERE qr_token IS NOT NULL;
