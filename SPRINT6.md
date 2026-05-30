# Sprint 6 — Automatización (IoT y escenas)

## Funcionalidades

### Dispositivos
- Listar dispositivos del edificio (comunes + unidad del residente)
- Tipos: luz, enchufe, sensor, termostato, cerradura
- Protocolos: Wi-Fi, Zigbee, Matter, Bluetooth
- **Encender/apagar** luces y enchufes
- Ver valor de sensores (temperatura, etc.)
- Agregar y eliminar dispositivos

### Escenas
- Escenas predefinidas: llegada, noche, ausencia, personalizada
- **Ejecutar escena** — aplica acciones sobre dispositivos
- Crear escena seleccionando dispositivos a encender
- Eliminar escenas propias (admin: cualquiera)

## API (roles `building` | `resident`)

| Método | Ruta |
|--------|------|
| GET | `/api/automation/stats` |
| GET/POST | `/api/automation/devices` |
| PATCH/DELETE | `/api/automation/devices/:id` |
| GET/POST | `/api/automation/scenes` |
| POST | `/api/automation/scenes/:id/run` |
| DELETE | `/api/automation/scenes/:id` |

## Migración DB

`sprint6_automation` — tablas `iot_devices`, `automation_scenes`.

## Probar

1. Reiniciar backend (`npm run db:init` si aplica migración)
2. `residente@domo.cl` / `demo123` → **Automatización**
   - Encender luz living
   - Ejecutar escena **Llegada a casa**
3. `admin@edificio.cl` → ver lobby + ejecutar **Áreas comunes off**
4. Agregar dispositivo en área común (admin)

## Siguiente: Sprint 7 ✅

**Comunidad** — ver `SPRINT7.md`.
