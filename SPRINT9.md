# Sprint 9 — Portal residente (pagos, reservas, documentos)

## Perfil residente — nuevo alcance

### Menú
- **Mi hogar** — dashboard unificado
- **Mis pagos** — gastos comunes de su unidad
- **Mis reservas** — espacios comunes
- **Documentos** — reglamentos y actas
- Seguridad, Marketplace, Automatización, Comunidad, Configuración

### API (`role: resident`)

| Método | Ruta |
|--------|------|
| GET | `/api/dashboard/home` (incluye pagos, reservas, docs) |
| GET | `/api/resident/charges` |
| PATCH | `/api/resident/charges/:id/pay` |
| GET/POST | `/api/resident/reservations` |
| PATCH | `/api/resident/reservations/:id/cancel` |
| GET | `/api/resident/documents` |
| GET | `/api/resident/amenities` |

## Probar

Login: `residente@domo.cl` / `demo123`

- **Mi hogar**: resumen de pagos, reservas, encargos, visitas, avisos
- **Mis pagos**: gasto común Mayo 2026 pendiente → Registrar pago
- **Mis reservas**: ver quincho confirmado → nueva reserva
- **Documentos**: reglamento y acta
