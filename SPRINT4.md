# Sprint 4 — Módulo Seguridad

## Funcionalidades

### Visitas
- Registrar visita (residente: propia; admin: cualquier anfitrión)
- Estados: esperada → ingreso → salida / denegada
- Admin: botones ingreso, salida y denegar en conserjería

### Accesos
- Pases QR, RFID o remoto por residente
- Admin: crear, activar y desactivar pases
- Residente: ver sus pases activos

### Bitácora
- Historial de eventos (visitas, accesos, incidentes, rondas)
- Admin: agregar registro manual
- Residente: ve eventos de sus visitas e incidentes generales

## API (roles `building` | `resident` + token con `building_id`)

| Método | Ruta |
|--------|------|
| GET | `/api/security/stats` |
| GET/POST | `/api/security/visits` |
| PATCH | `/api/security/visits/:id` |
| GET/POST | `/api/security/access` |
| PATCH | `/api/security/access/:id` |
| GET/POST | `/api/security/logs` |

## Migración DB

`sprint4_security` — tablas `visit_requests`, `access_passes`, `security_logs`.

## Probar

1. Reiniciar backend (`npm run db:init` si es primera vez con sprint4)
2. **Admin:** `admin@edificio.cl` / `demo123` → Seguridad
   - Visitas: ingreso a Pedro Soto
   - Accesos: desactivar un pase
   - Bitácora: nuevo incidente
3. **Residente:** `residente@domo.cl` / `demo123` → Seguridad
   - Registrar visita propia
   - Ver pase QR y bitácora filtrada

## Siguiente: Sprint 5 ✅

**Marketplace** — ver `SPRINT5.md`.
