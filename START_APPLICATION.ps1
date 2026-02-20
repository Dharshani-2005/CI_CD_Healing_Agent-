# RIFT 2026 - Complete Application Startup Script
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  RIFT 2026 CI/CD Healing Agent" -ForegroundColor Cyan
Write-Host "  Starting Application..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Stop any existing containers
Write-Host "[1/5] Stopping existing containers..." -ForegroundColor Yellow
docker-compose down 2>$null
Write-Host "Done" -ForegroundColor Green
Write-Host ""

# Step 2: Build and start containers
Write-Host "[2/5] Building and starting containers..." -ForegroundColor Yellow
Write-Host "This may take a few minutes..." -ForegroundColor Gray
docker-compose up --build -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to start containers" -ForegroundColor Red
    exit 1
}
Write-Host "Done" -ForegroundColor Green
Write-Host ""

# Step 3: Wait for services to be ready
Write-Host "[3/5] Waiting for services to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

$maxAttempts = 30
$attempt = 0
$backendReady = $false

while ($attempt -lt $maxAttempts -and -not $backendReady) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8000" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        if ($response.StatusCode -eq 200) {
            $backendReady = $true
        }
    }
    catch {
        $attempt++
        Write-Host "." -NoNewline -ForegroundColor Gray
        Start-Sleep -Seconds 2
    }
}

Write-Host ""
if ($backendReady) {
    Write-Host "Backend is ready!" -ForegroundColor Green
}
else {
    Write-Host "WARNING: Backend may not be ready" -ForegroundColor Yellow
}
Write-Host ""

# Step 4: Verify all services
Write-Host "[4/5] Verifying services..." -ForegroundColor Yellow

# Check Backend
try {
    $backend = Invoke-RestMethod -Uri "http://localhost:8000" -Method Get
    Write-Host "✓ Backend API: Running" -ForegroundColor Green
    Write-Host "  Service: $($backend.service)" -ForegroundColor Cyan
    Write-Host "  Version: $($backend.version)" -ForegroundColor Cyan
    Write-Host "  Status: $($backend.status)" -ForegroundColor Cyan
}
catch {
    Write-Host "✗ Backend API: Not responding" -ForegroundColor Red
}

# Check Frontend
try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing
    Write-Host "✓ Frontend: Running" -ForegroundColor Green
}
catch {
    Write-Host "✗ Frontend: Not responding" -ForegroundColor Red
}

# Check Docker containers
Write-Host ""
Write-Host "Docker Containers:" -ForegroundColor Cyan
docker ps --filter "name=rift-2026-cicd-healer" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

Write-Host ""

# Step 5: Display access information
Write-Host "[5/5] Application Ready!" -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ACCESS INFORMATION" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Frontend (React Dashboard):" -ForegroundColor Yellow
Write-Host "  http://localhost:3000" -ForegroundColor Green
Write-Host ""
Write-Host "Backend API:" -ForegroundColor Yellow
Write-Host "  http://localhost:8000" -ForegroundColor Green
Write-Host ""
Write-Host "API Documentation:" -ForegroundColor Yellow
Write-Host "  http://localhost:8000/docs" -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Quick Test Commands:" -ForegroundColor Yellow
Write-Host "  Test Backend:  curl http://localhost:8000" -ForegroundColor Cyan
Write-Host "  Test Frontend: curl http://localhost:3000" -ForegroundColor Cyan
Write-Host "  View Logs:     docker-compose logs -f" -ForegroundColor Cyan
Write-Host "  Stop Services: docker-compose down" -ForegroundColor Cyan
Write-Host ""
Write-Host "Open your browser and navigate to:" -ForegroundColor Yellow
Write-Host "  http://localhost:3000" -ForegroundColor Green -BackgroundColor Black
Write-Host ""
