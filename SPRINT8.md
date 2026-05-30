# Sprint 8 — Vista recepción (conserjería)

## Funcionalidades

### Dashboard admin edificio
- Edificio conectado (nombre, dirección, estado)
- KPIs: visitas hoy, esperando ingreso, en edificio, encargos pendientes/avisados
- Agenda de visitas con **depto + residente anfitrión**
- Acciones rápidas: ingreso, salida, denegar visita
- Panel de **encargos** (paquetes en conserjería)
- Notificar al residente (crea `resident_notifications` + bitácora)
- Marcar encargo como retirado
- Actividad en tiempo real (bitácora)

### API (`role: building` + `building_id`)

| Método | Ruta |
|--------|------|
| GET | `/api/reception/desk` |
| GET | `/api/reception/parcels?active=true` |
| POST | `/api/reception/parcels` |
| PATCH | `/api/reception/parcels/:id` |
| POST | `/api/reception/parcels/:id/notify` |

## Migración DB

`sprint8_reception` — tablas `parcel_deliveries`, `resident_notifications`.

## Probar

1. `cd backend && npm run db:init` (aplica migración + seed)
2. Login **Edificio:** `admin@edificio.cl` / `demo123`
3. Dashboard → vista recepción con visitas y encargos demo

## Siguiente

Rol dedicado `reception` (conserje sin permisos de administración financiera).
