# Sprint 1 — Panel plataforma completo

## Entregables

### Edificios (`/app/platform/edificios`)
- Listar desde PostgreSQL
- **Crear** edificio (plan, estado, módulos, admin opcional)
- **Editar** edificio y módulos activos
- **Eliminar** edificio

### Usuarios (`/app/platform/usuarios`)
- Listar admins plataforma + edificio
- **Invitar** admin de edificio (email, clave, edificio)
- **Activar / desactivar** admin edificio
- **Reset** contraseña

### Configuración (`/app/platform/configuracion`)
- Planes Residente / Smart / Enterprise con límites y módulos default

## API nueva

| Método | Ruta |
|--------|------|
| GET | `/api/platform/plans` |
| GET/POST | `/api/platform/buildings` |
| GET/PATCH/DELETE | `/api/platform/buildings/:id` |
| GET/POST | `/api/platform/users` |
| PATCH | `/api/platform/users/:id` |

Todas requieren JWT rol `platform`.

## Probar

1. Login `super@URBANDESK.cl` / `demo123`
2. Edificios → **Nuevo edificio** → guardar
3. Editar módulos y estado
4. Usuarios → **Invitar admin** asignado al edificio nuevo
5. Login con ese admin en pestaña Edificio

## Siguiente: Sprint 2

Módulo **Residentes** para admin de edificio.
