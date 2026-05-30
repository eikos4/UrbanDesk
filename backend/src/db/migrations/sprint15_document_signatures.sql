-- Firmas y acuses de lectura en documentos del edificio

DO $$ BEGIN
  CREATE TYPE document_signature_kind AS ENUM ('acknowledgment', 'signature');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE building_documents
  ADD COLUMN IF NOT EXISTS requires_signature BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS signature_kind document_signature_kind,
  ADD COLUMN IF NOT EXISTS body_text TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS document_signatures (
  id VARCHAR(32) PRIMARY KEY,
  document_id VARCHAR(32) NOT NULL REFERENCES building_documents(id) ON DELETE CASCADE,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  resident_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  unit_id VARCHAR(32) REFERENCES units(id) ON DELETE SET NULL,
  signer_name VARCHAR(255) NOT NULL,
  signature_token VARCHAR(64) NOT NULL UNIQUE,
  signature_kind document_signature_kind NOT NULL,
  signature_image TEXT,
  signed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (document_id, resident_id)
);

CREATE INDEX IF NOT EXISTS idx_doc_signatures_document ON document_signatures(document_id);
CREATE INDEX IF NOT EXISTS idx_doc_signatures_building ON document_signatures(building_id);
CREATE INDEX IF NOT EXISTS idx_doc_signatures_token ON document_signatures(signature_token);
