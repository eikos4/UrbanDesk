# URBANDESK — ejecutar sin Docker (PostgreSQL local)

Docker no es obligatorio. Necesitas **PostgreSQL instalado en Windows** (ya tienes PostgreSQL 18 en `C:\Program Files\PostgreSQL\18`).

## 1. Crear usuario y base de datos (una sola vez)

### Opción A — Script automático (recomendado)

1. Edita `backend/.env` y agrega tu contraseña de **postgres** (la que definiste al instalar PostgreSQL):

```env
PG_ADMIN_URL=postgresql://postgres:TU_CLAVE_AQUI@localhost:5432/postgres
DATABASE_URL=postgresql://URBANDESK:URBANDESK@localhost:5432/URBANDESK
```

2. En terminal:

```powershell
cd backend
npm run db:setup-local
npm run db:init
```

### Opción B — pgAdmin (manual)

1. Abre **pgAdmin 4**
2. Conéctate al servidor local → Query Tool
3. Pega y ejecuta el contenido de `backend/scripts/setup-database.sql`
4. Luego:

```powershell
cd backend
npm run db:init
```

## 2. Levantar el proyecto

**Terminal 1 — API:**

```powershell
cd backend
npm run dev
```

**Terminal 2 — Frontend:**

```powershell
cd frontend
npm run dev
```

O desde la raíz (si instalaste dependencias en ambos):

```powershell
.\dev.ps1
```

## 3. Abrir la app

- Frontend: http://localhost:5173
- API: http://localhost:3001/api/health

## Cuentas demo (después de `db:init`)

| Email | Clave | Rol |
|-------|-------|-----|
| super@URBANDESK.cl | demo123 | Plataforma |
| admin@edificio.cl | demo123 | Edificio (administración) |
| recepcion@edificio.cl | demo123 | Recepción / conserjería |
| residente@domo.cl | demo123 | Residente |

## Olvide la clave de postgres (Windows)

1. Abre **Servicios** (`Win + R` → `services.msc`) y **detén** `postgresql-x64-18`.
2. Edita como administrador:
   `C:\Program Files\PostgreSQL\18\data\pg_hba.conf`
3. Busca lineas que digan `127.0.0.1/32` y `::1/128` con metodo `scram-sha-256` o `md5` y cambialas temporalmente a **trust**:

```text
host    all    all    127.0.0.1/32    trust
host    all    all    ::1/128         trust
```

4. **Inicia** de nuevo el servicio `postgresql-x64-18`.
5. En PowerShell:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -c "ALTER USER postgres PASSWORD 'postgres123';"
```

6. Vuelve a poner `scram-sha-256` (o `md5`) en esas dos lineas de `pg_hba.conf`, guarda y **reinicia** el servicio.
7. Ejecuta `.\setup-local.ps1` y usa la clave nueva (`postgres123` en el ejemplo).

**Importante:** `postgres` es el administrador de la base de datos. El admin de la **app** URBANDESK (`admin@edificio.cl` / `demo123`) se crea con `npm run db:init`, no en PostgreSQL.

## Problemas frecuentes

| Error | Solución |
|-------|----------|
| `password falló para el usuario URBANDESK` | Ejecuta `npm run db:setup-local` con `PG_ADMIN_URL` correcto |
| `password falló para el usuario postgres` | Clave incorrecta en `PG_ADMIN_URL` o restablece con la seccion anterior |
| Puerto 5432 cerrado | Inicia el servicio **postgresql-x64-18** en `services.msc` |
| API sin DB al iniciar | `cd backend` → `npm run db:init` → reinicia `npm run dev` |

## Docker (opcional)

Si más adelante usas Docker Desktop, `docker compose up -d` sigue disponible; no es necesario para desarrollo local.
