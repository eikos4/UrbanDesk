# UrbanDesk

Ecosistema digital para comunidades inteligentes: administración, recepción, residentes, seguridad y KPIs.

## Estructura

- `frontend/` — React + Vite (desplegable en [Vercel](https://vercel.com))
- `backend/` — API Node.js + Express + PostgreSQL
- `comercial/` — Documentación comercial en texto

## Desarrollo local

```powershell
# Terminal 1 — API
cd backend
npm install
npm run db:setup-local   # primera vez
npm run db:init
npm run dev

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173  
API: http://localhost:3001

Ver `SETUP-LOCAL.md` para más detalle.

## Despliegue en Vercel (frontend)

1. Importa el repo [github.com/eikos4/UrbanDesk](https://github.com/eikos4/UrbanDesk) en Vercel.
2. En **Project Settings → General → Root Directory** pon: `frontend`
3. Deja **Install Command** y **Build Command** en automático (no uses `npm install --prefix frontend`).
4. Vercel usará `frontend/vercel.json` (solo rewrites SPA; detecta Vite solo).
5. La **API y PostgreSQL** deben estar en otro servicio (Railway, Render, VPS, Neon, etc.).

Si el build falla con ruta `frontend/frontend/package.json`, es porque Root Directory ya es `frontend` y además hay `--prefix frontend` en el panel: quita ese override.

**Alternativa (raíz del repo):** Root Directory vacío y usa el `vercel.json` de la raíz del repositorio.

## Cuentas demo

| Rol | Email | Clave |
|-----|-------|-------|
| Plataforma | super@urbandesk.cl | demo123 |
| Admin edificio | admin@edificio.cl | demo123 |
| Recepción | recepcion@edificio.cl | demo123 |
| Residente | residente@domo.cl | demo123 |
