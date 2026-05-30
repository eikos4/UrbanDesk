# Configura PostgreSQL local para DomoDesk (sin Docker)
$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "DomoDesk - configuracion de base de datos local" -ForegroundColor Cyan
Write-Host "Usa la clave del usuario postgres de tu instalacion en Windows." -ForegroundColor Gray
Write-Host ""

$plain = Read-Host "Clave postgres"
if ([string]::IsNullOrWhiteSpace($plain)) {
    Write-Host "Clave vacia, cancelado." -ForegroundColor Red
    exit 1
}

$encoded = [uri]::EscapeDataString($plain)
$env:PG_ADMIN_URL = "postgresql://postgres:${encoded}@localhost:5432/postgres"

Set-Location "$PSScriptRoot\backend"
Write-Host "Creando usuario y base domodesk..." -ForegroundColor Yellow
npm run db:setup-local
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Aplicando esquema y datos demo..." -ForegroundColor Yellow
npm run db:init
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host ""
Write-Host "Listo." -ForegroundColor Green
Write-Host "  .\dev.ps1" -ForegroundColor White
Write-Host "  http://localhost:5173" -ForegroundColor Cyan
Write-Host "  admin@edificio.cl / demo123" -ForegroundColor Gray
