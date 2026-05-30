-- Sprint 2: perfil extendido de residentes

ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(30) DEFAULT '';
ALTER TABLE users ADD COLUMN IF NOT EXISTS emergency_contact VARCHAR(255) DEFAULT '';
ALTER TABLE users ADD COLUMN IF NOT EXISTS vehicle_plate VARCHAR(20) DEFAULT '';
