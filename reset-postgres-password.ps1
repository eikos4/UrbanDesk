# Restablecer clave postgres en Windows (ejecutar PowerShell COMO ADMINISTRADOR)
# Clic derecho en PowerShell -> Ejecutar como administrador
# Luego: cd C:\Users\eikos\Desktop\DomoDESK
#        .\reset-postgres-password.ps1

$ErrorActionPreference = "Stop"
$pgData = "C:\Program Files\PostgreSQL\18\data"
$pgHba = "$pgData\pg_hba.conf"
$psql = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
$service = "postgresql-x64-18"
$newPassword = "postgres123"

if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Write-Host "ERROR: Abre PowerShell como Administrador (clic derecho)." -ForegroundColor Red
    exit 1
}

Write-Host "1. Iniciando servicio PostgreSQL..." -ForegroundColor Yellow
Start-Service $service
Start-Sleep -Seconds 4
if ((Get-Service $service).Status -ne "Running") {
    Write-Host "No arranco el servicio. Revisa el Visor de eventos o el log en $pgData\log" -ForegroundColor Red
    exit 1
}

Write-Host "2. Backup de pg_hba.conf..." -ForegroundColor Yellow
Copy-Item $pgHba "$pgHba.bak-domodesk" -Force

Write-Host "3. Modo trust temporal (solo localhost)..." -ForegroundColor Yellow
$content = Get-Content $pgHba -Raw
$content = $content -replace "host\s+all\s+all\s+127\.0\.0\.1/32\s+scram-sha-256", "host    all             all             127.0.0.1/32            trust"
$content = $content -replace "host\s+all\s+all\s+::1/128\s+scram-sha-256", "host    all             all             ::1/128                 trust"
Set-Content $pgHba $content -NoNewline

Restart-Service $service
Start-Sleep -Seconds 4

Write-Host "4. Nueva clave: $newPassword" -ForegroundColor Yellow
& $psql -U postgres -h 127.0.0.1 -d postgres -c "ALTER USER postgres PASSWORD '$newPassword';"
if ($LASTEXITCODE -ne 0) {
    Write-Host "Fallo ALTER USER. Restaurando pg_hba desde backup..." -ForegroundColor Red
    Copy-Item "$pgHba.bak-domodesk" $pgHba -Force
    Restart-Service $service
    exit 1
}

Write-Host "5. Restaurando pg_hba seguro..." -ForegroundColor Yellow
Copy-Item "$pgHba.bak-domodesk" $pgHba -Force
Restart-Service $service
Start-Sleep -Seconds 3

Write-Host ""
Write-Host "LISTO. Clave postgres = $newPassword" -ForegroundColor Green
Write-Host "Ahora ejecuta (PowerShell normal):" -ForegroundColor Cyan
Write-Host "  cd $PSScriptRoot" -ForegroundColor White
Write-Host "  .\setup-local.ps1" -ForegroundColor White
Write-Host "  (usa la clave: $newPassword)" -ForegroundColor Gray
