$ErrorActionPreference = "Stop"

Write-Host ">>> Verificando build de produccion..." -ForegroundColor Cyan

# Check for .env.prod
if (-not (Test-Path ".env.prod")) {
    Write-Host "!!! Error: No se encontro el archivo .env.prod" -ForegroundColor Red
    Write-Host "    Copia .env.prod.example a .env.prod y configura las variables."
    exit 1
}

# Load environment variables from .env.prod manually since docker compose might not pick up .env.prod automatically without --env-file
# However, docker compose supports --env-file
Write-Host ">>> Iniciando build de Docker..." -ForegroundColor Cyan

# Use --env-file to ensure variables are loaded
docker compose -f docker/docker-compose.prod.yml --env-file .env.prod build

if ($LASTEXITCODE -eq 0) {
    Write-Host ">>> Build completado exitosamente!" -ForegroundColor Green
    Write-Host "    Para probar los contenedores, ejecuta:"
    Write-Host "    docker compose -f docker/docker-compose.prod.yml --env-file .env.prod up -d"
} else {
    Write-Host "!!! Error en el build." -ForegroundColor Red
    exit 1
}
