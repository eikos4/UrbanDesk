# Sprint 5 — Marketplace interno

## Funcionalidades

- **Explorar** ofertas activas del edificio (filtro categoría y búsqueda)
- **Publicar** productos, servicios, comida u otros
- **Mis publicaciones**: ver activas, vendidas u ocultas (admin ve todos los estados)
- **Marcar vendido** (dueño o admin)
- **Moderación** (admin): ocultar o eliminar publicaciones
- Contacto por teléfono en cada tarjeta

## API (roles `building` | `resident`)

| Método | Ruta |
|--------|------|
| GET | `/api/marketplace/stats` |
| GET | `/api/marketplace/categories` |
| GET | `/api/marketplace/listings?category=&search=&mine=&all=` |
| POST | `/api/marketplace/listings` |
| PATCH | `/api/marketplace/listings/:id` |
| DELETE | `/api/marketplace/listings/:id` |

## Migración DB

`sprint5_marketplace` — tabla `marketplace_listings`.

## Probar

1. Reiniciar backend (`npm run db:init` si aplica migración nueva)
2. `residente@domo.cl` / `demo123` → **Marketplace**
   - Ver tortas por encargo
   - Publicar un producto nuevo
3. `admin@edificio.cl` / `demo123` → **Marketplace**
   - Mis publicaciones (vacío) / moderar oferta ajena
4. `vecino1@domo.cl` → bicicleta y marcar vendida

## Siguiente: Sprint 6 ✅

**Automatización** — ver `SPRINT6.md`.
