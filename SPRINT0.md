# Sprint 0 — Fundación URBANDESK

## Qué incluye

- PostgreSQL: edificios, unidades, usuarios, módulos por edificio
- Auth JWT: `POST /api/auth/login`, `GET /api/auth/me`
- Rutas protegidas por rol (`platform` | `building` | `resident`)
- Dashboard y plataforma leen datos reales de la DB
- Frontend: token en `localStorage`, sesión restaurada con `/me`

## Cuentas demo (contraseña: `demo123`)

| Rol | Email |
|-----|-------|
| Plataforma | `super@URBANDESK.cl` |
| Edificio | `admin@edificio.cl` |
| Residente | `residente@domo.cl` |

## Arranque local

### 1. Base de datos (Docker)

```bash
# Desde la raíz del proyecto — requiere Docker Desktop encendido
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env   # si no tienes .env
npm run db:init        # schema + seed (primera vez)
npm run dev            # http://localhost:3001
```

### 3. Frontend

```bash
cd frontend
npm run dev            # http://localhost:5173
```

## Variables de entorno (`backend/.env`)

```
DATABASE_URL=postgresql://URBANDESK:URBANDESK@localhost:5432/URBANDESK
JWT_SECRET=cambia-en-produccion
PORT=3001
```

## API principales

- `GET /api/health` — público
- `POST /api/auth/login` — `{ email, password, role }`
- `GET /api/auth/me` — Bearer token
- `GET /api/platform/*` — solo `platform`
- `GET /api/dashboard/*` — `building` o `resident` (filtrado por edificio del token)

## Siguiente sprint

Sprint 1: CRUD edificios + usuarios en panel plataforma.
