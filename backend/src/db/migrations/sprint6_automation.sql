-- Sprint 6: automatización — dispositivos IoT y escenas

DO $$ BEGIN
  CREATE TYPE device_type AS ENUM ('light', 'switch', 'sensor', 'thermostat', 'lock');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE device_protocol AS ENUM ('wifi', 'zigbee', 'matter', 'bluetooth');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS iot_devices (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  unit_id VARCHAR(32) REFERENCES units(id) ON DELETE SET NULL,
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(100) NOT NULL,
  device_type device_type NOT NULL DEFAULT 'switch',
  protocol device_protocol NOT NULL DEFAULT 'wifi',
  location VARCHAR(100) DEFAULT '',
  is_online BOOLEAN NOT NULL DEFAULT TRUE,
  is_on BOOLEAN NOT NULL DEFAULT FALSE,
  sensor_value NUMERIC(8,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS automation_scenes (
  id VARCHAR(32) PRIMARY KEY,
  building_id VARCHAR(32) NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  unit_id VARCHAR(32) REFERENCES units(id) ON DELETE SET NULL,
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(100) NOT NULL,
  scene_kind VARCHAR(50) NOT NULL DEFAULT 'custom',
  actions JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_iot_devices_building ON iot_devices(building_id);
CREATE INDEX IF NOT EXISTS idx_iot_devices_unit ON iot_devices(unit_id);
CREATE INDEX IF NOT EXISTS idx_scenes_building ON automation_scenes(building_id);
