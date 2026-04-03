$ErrorActionPreference = "Stop"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "      Starting NiyoGen E2E Execution" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

function Cleanup {
    Write-Host "Tearing down Docker containers..." -ForegroundColor Yellow
    Set-Location ..
    docker-compose down -v
}

# 1. Boot Local DB Infrastructure
Write-Host "Step 1: Spinning up fresh PostgreSQL..." -ForegroundColor Cyan
Set-Location ..
docker-compose down -v
docker-compose up -d postgres

Write-Host "Step 2: Pushing Database Schema..." -ForegroundColor Cyan
Write-Host "Waiting 15 seconds for PostgreSQL to accept connections..." -ForegroundColor Gray
Start-Sleep -Seconds 15
Set-Location .\orchestrator
npx prisma db push --accept-data-loss
if ($LASTEXITCODE -ne 0) { throw "Prisma DB Push failed!" }
Set-Location ..\tests

# 2. Let Playwright handle Node servers and Tests natively
Write-Host "Step 3: Triggering Playwright (Spawns NextJS & Express natively)..." -ForegroundColor Green
try {
    npx playwright test | Out-File e2e_output.log
    $testExitCode = $LASTEXITCODE
} catch {
    $testExitCode = 1
}

# 3. Secure Teardown
Cleanup

if ($testExitCode -ne 0) {
    Write-Host "E2E Tests FAILED (Exit Code: $testExitCode)" -ForegroundColor Red
    exit $testExitCode
} else {
    Write-Host "E2E Tests PASSED SUCCESSFULLY!" -ForegroundColor Green
}
