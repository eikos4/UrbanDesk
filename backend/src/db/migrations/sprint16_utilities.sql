-- Consumo eléctrico e hídrico: medidores, lecturas históricas y alertas

DO $$ BEGIN
  CREATE TYPE utility_meter_type AS ENUM ('electricity', 'water');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE utility_reading_source AS ENUM ('manual', 'iot', 'import');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE utility_alert_kind AS ENUM ('leak_suspected', 'consumption_spike', 'high_consumer', 'meter_offline');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE utility_alert_status AS ENUM ('open', 'acknowledged', 'resolved');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS utility_meters (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  unit_id VARCHAR(32) REFERENCES units(id) ON DELETE SET NULL,
  iot_device_id VARCHAR(32) REFERENCES iot_devices(id) ON DELETE SET NULL,
  meter_type utility_meter_type NOT NULL,
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL DEFAULT '',
  serial_number VARCHAR(64) NOT NULL DEFAULT '',
  unit_label VARCHAR(16) NOT NULL DEFAULT 'kWh',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS utility_readings (
  id VARCHAR(32) PRIMARY KEY,
  meter_id VARCHAR(32) NOT NULL REFERENCES utility_meters(id) ON DELETE CASCADE,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  value NUMERIC(14, 3) NOT NULL,
  read_at TIMESTAMPTZ NOT NULL,
  source utility_reading_source NOT NULL DEFAULT 'manual',
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS utility_alerts (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  meter_id VARCHAR(32) REFERENCES utility_meters(id) ON DELETE SET NULL,
  unit_id VARCHAR(32) REFERENCES units(id) ON DELETE SET NULL,
  alert_kind utility_alert_kind NOT NULL,
  status utility_alert_status NOT NULL DEFAULT 'open',
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  severity VARCHAR(16) NOT NULL DEFAULT 'medium',
  metric_value NUMERIC(14, 3),
  baseline_value NUMERIC(14, 3),
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  acknowledged_at TIMESTAMPTZ,
  acknowledged_by UUID REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_utility_meters_building ON utility_meters(building_id);
CREATE INDEX IF NOT EXISTS idx_utility_meters_unit ON utility_meters(unit_id);
CREATE INDEX IF NOT EXISTS idx_utility_readings_meter_at ON utility_readings(meter_id, read_at DESC);
CREATE INDEX IF NOT EXISTS idx_utility_readings_building_at ON utility_readings(building_id, read_at DESC);
CREATE INDEX IF NOT EXISTS idx_utility_alerts_building ON utility_alerts(building_id, status, detected_at DESC);
