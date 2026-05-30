# Levanta backend + frontend (PostgreSQL local, sin Docker)
$root = $PSScriptRoot
Write-Host "DomoDesk - iniciando API :3001 y Vite :5173" -ForegroundColor Cyan
Write-Host "Antes ejecuta: .\setup-local.ps1" -ForegroundColor Yellow

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; npm run dev"
Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend'; npm run dev"
Write-Host "Abre http://localhost:5173" -ForegroundColor Green
