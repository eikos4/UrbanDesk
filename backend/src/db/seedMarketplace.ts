import type { Pool } from 'pg'

export async function seedMarketplace(pool: Pool): Promise<void> {
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM marketplace_listings WHERE building_id = 'bld-001'`
  )
  if (Number(rows[0]?.count) > 0) return

  console.log('[db] Seed marketplace (bld-001)...')

  await pool.query(
    `INSERT INTO marketplace_listings (id, building_id, seller_id, title, description, price, category, status, contact_phone)
     SELECT 'lst-bicicleta', 'bld-001', u.id, 'Bicicleta urbana', 'Rodado 21 velocidades, poco uso. Entrega en lobby.', 120000, 'producto', 'active', '+56911112222'
     FROM users u WHERE u.email = 'vecino1@domo.cl'`
  )

  await pool.query(
    `INSERT INTO marketplace_listings (id, building_id, seller_id, title, description, price, category, status, contact_phone)
     SELECT 'lst-torta', 'bld-001', u.id, 'Tortas por encargo', 'Tortas caseras para cumpleaños. Pedidos con 48h de anticipación.', 15000, 'comida', 'active', '+56933334444'
     FROM users u WHERE u.email = 'residente@domo.cl'`
  )

  await pool.query(
    `INSERT INTO marketplace_listings (id, building_id, seller_id, title, description, price, category, status, contact_phone)
     SELECT 'lst-clases', 'bld-001', u.id, 'Clases de inglés', 'Clases particulares nivel básico-intermedio. 1h semanal.', 25000, 'servicio', 'active', ''
     FROM users u WHERE u.email = 'vecino2@domo.cl'`
  )

  await pool.query(
    `INSERT INTO marketplace_listings (id, building_id, seller_id, title, description, price, category, status)
     SELECT 'lst-silla', 'bld-001', u.id, 'Silla ergonómica', 'Vendida — referencia histórica', 45000, 'producto', 'sold'
     FROM users u WHERE u.email = 'vecino1@domo.cl'`
  )

  console.log('[db] Seed marketplace listo')
}
