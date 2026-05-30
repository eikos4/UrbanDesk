-- Rol dedicado para conserjería / recepción
DO $$ BEGIN
  ALTER TYPE user_role ADD VALUE 'reception';
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
