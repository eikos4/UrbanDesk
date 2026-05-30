# Sprint 7 — Comunidad

## Funcionalidades

### Avisos
- Muro de avisos oficiales del edificio
- Prioridad informativa o urgente, opción de fijar
- Solo **admin edificio** puede publicar y eliminar

### Encuestas
- Crear encuesta con 2–6 opciones y fecha de cierre opcional
- Residentes votan una vez; barras de resultado en vivo
- Solo admin crea encuestas

### Chat vecinal
- Canal general del edificio
- Todos los residentes y admin pueden enviar mensajes
- Burbujas con nombre y depto

## API (roles `building` | `resident`)

| Método | Ruta |
|--------|------|
| GET | `/api/community/stats` |
| GET/POST | `/api/community/announcements` |
| DELETE | `/api/community/announcements/:id` |
| GET/POST | `/api/community/polls` |
| POST | `/api/community/polls/:id/vote` |
| GET/POST | `/api/community/messages` |

## Migración DB

`sprint7_community` — `community_announcements`, `community_polls`, `community_poll_votes`, `community_messages`.

## Probar

1. `npm run db:init` en backend si aplica migración
2. `residente@domo.cl` → **Comunidad** → Encuestas (votar yoga) → Chat (enviar mensaje)
3. `admin@edificio.cl` → Avisos (nuevo urgente) → Nueva encuesta

## Roadmap

Con Sprint 7 quedan operativos los módulos principales del edificio. Opcional: pulir **Configuración**, notificaciones push y vista residente unificada.
