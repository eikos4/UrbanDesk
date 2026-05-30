# Sprint 3 — Módulo Administración (admin edificio)

## Funcionalidades

### Gastos comunes
- Listar períodos de cobro con progreso de pagos
- **Crear período** (genera un cargo por cada unidad del edificio)
- Ver cargos por unidad y **marcar como pagado**

### Reservas
- Espacios: quincho, sala, estacionamiento (seed en Torre Norte)
- **Crear reserva** con horario y residente opcional
- **Confirmar** o **cancelar** reservas pendientes
- Validación de solapamiento de horarios

### Documentos
- Listar actas, reglamentos y archivos del edificio
- **Agregar** documento (título, categoría, URL)
- **Eliminar** documento

## API (rol `building` + token)

| Método | Ruta |
|--------|------|
| GET | `/api/administration/stats` |
| GET/POST | `/api/administration/expenses` |
| GET | `/api/administration/expenses/:periodId/charges` |
| PATCH | `/api/administration/charges/:id/pay` |
| GET | `/api/administration/amenities` |
| GET/POST | `/api/administration/reservations` |
| PATCH | `/api/administration/reservations/:id` |
| GET/POST | `/api/administration/documents` |
| DELETE | `/api/administration/documents/:id` |

## Migración DB

Al reiniciar el backend se aplica `sprint3_administration` y, si no hay datos, el seed de amenities, gasto común demo y documentos para `bld-001`.

## Probar

1. `docker compose up -d` (raíz del proyecto)
2. `cd backend && npm run db:init && npm run dev`
3. `cd frontend && npm run dev`
4. Login `admin@edificio.cl` / `demo123` → **Administración**
5. Pestaña Gastos → ver Mayo 2026, marcar cargo pagado
6. Reservas → confirmar reserva demo del quincho
7. Documentos → agregar acta nueva

## Siguiente: Sprint 4 ✅

**Seguridad** — ver `SPRINT4.md`.
