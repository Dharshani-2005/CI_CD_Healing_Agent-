# Simple Error Check Script
Write-Host "=== RIFT 2026 - Error Verification ===" -ForegroundColor Cyan
Write-Host ""

$errorCount = 0

# Test Backend
Write-Host "Checking Backend API..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8000/api/jobs" -Method Get
    Write-Host "Backend API: OK ($($response.jobs.Count) jobs)" -ForegroundColor Green
}
catch {
    Write-Host "Backend API: ERROR" -ForegroundColor Red
    $errorCount++
}

# Test Frontend
Write-Host "Checking Frontend..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing
    Write-Host "Frontend: OK" -ForegroundColor Green
}
catch {
    Write-Host "Frontend: ERROR" -ForegroundColor Red
    $errorCount++
}

# Test Metrics
Write-Host "Checking Metrics Endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8000/api/metrics" -Method Get
    Write-Host "Metrics: OK" -ForegroundColor Green
}
catch {
    Write-Host "Metrics: ERROR" -ForegroundColor Red
    $errorCount++
}

# Test Storage
Write-Host "Checking Storage..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8000/api/storage-stats" -Method Get
    Write-Host "Storage: OK ($($response.total_jobs) jobs, $($response.total_errors) errors)" -ForegroundColor Green
}
catch {
    Write-Host "Storage: ERROR" -ForegroundColor Red
    $errorCount++
}

# Check Docker
Write-Host "Checking Docker Containers..." -ForegroundColor Yellow
$containers = docker ps --filter "name=rift-2026-cicd-healer" --format "{{.Names}}"
if ($containers) {
    Write-Host "Docker: OK ($($containers.Count) containers running)" -ForegroundColor Green
}
else {
    Write-Host "Docker: ERROR (no containers)" -ForegroundColor Red
    $errorCount++
}

Write-Host ""
Write-Host "=== RESULT ===" -ForegroundColor Cyan

if ($errorCount -eq 0) {
    Write-Host "SUCCESS: NO ERRORS FOUND!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Your application is ready to push to GitHub!" -ForegroundColor Green
}
else {
    Write-Host "FOUND $errorCount ERRORS" -ForegroundColor Red
}

Write-Host ""
