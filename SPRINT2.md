# Sprint 2 — Módulo Residentes (admin edificio)

## Funcionalidades

- **Directorio** de residentes del edificio (desde JWT `building_id`)
- **Buscar** por nombre, correo o número de depto
- **Crear / editar / eliminar** residentes (cuenta de acceso + perfil)
- **Unidades**: listar, crear y eliminar (si no tienen residentes)
- **Métricas**: total, activos, asignados a unidad

## API (rol `building` + token)

| Método | Ruta |
|--------|------|
| GET | `/api/residents/stats` |
| GET | `/api/residents?search=` |
| POST | `/api/residents` |
| PATCH | `/api/residents/:id` |
| DELETE | `/api/residents/:id` |
| GET | `/api/units` |
| POST | `/api/units` |
| DELETE | `/api/units/:id` |

## Migración DB

Al reiniciar el backend se aplica `sprint2_residents` (columnas `phone`, `emergency_contact`, `vehicle_plate` en `users`).

## Probar

1. Login `admin@edificio.cl` / `demo123` → **Edificio**
2. Menú **Residentes**
3. Ver lista (María, Carlos, Ana del seed)
4. Crear residente + asignar unidad
5. Agregar unidad nueva desde el panel lateral

## Siguiente: Sprint 3

**Administración** — gastos comunes y reservas.
