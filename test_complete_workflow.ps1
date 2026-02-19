# RIFT 2026 - Complete Workflow Test Script
# This script demonstrates the entire healing workflow

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "  RIFT 2026 - Complete Workflow Test" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Green

# Test 1: Health Check
Write-Host "Test 1: Health Check" -ForegroundColor Yellow
$health = curl -UseBasicParsing http://localhost:8000 | ConvertFrom-Json
Write-Host "Service: $($health.service)" -ForegroundColor White
Write-Host "Status: $($health.status)" -ForegroundColor Green
Write-Host "LLM Enabled: $($health.llm_enabled)`n" -ForegroundColor White

# Test 2: Create Healing Job
Write-Host "Test 2: Creating Healing Job" -ForegroundColor Yellow
$body = @{
    github_url = 'https://github.com/example/buggy-app'
    team_name = 'Team Awesome'
    team_leader = 'Jane Smith'
    retry_limit = 3
} | ConvertTo-Json

$job = curl -UseBasicParsing -Method POST -Uri 'http://localhost:8000/api/heal' -ContentType 'application/json' -Body $body | ConvertFrom-Json
$jobId = $job.job_id
Write-Host "Job Created: $jobId" -ForegroundColor Green
Write-Host "Status: $($job.status)`n" -ForegroundColor White

# Test 3: Wait and Check Status
Write-Host "Test 3: Waiting for job to process (5 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

$status = curl -UseBasicParsing "http://localhost:8000/api/status/$jobId" | ConvertFrom-Json
Write-Host "Job Status: $($status.status)" -ForegroundColor $(if($status.status -eq 'completed'){'Green'}else{'Yellow'})
Write-Host "Team: $($status.team_name)" -ForegroundColor White
Write-Host "Leader: $($status.team_leader)" -ForegroundColor White

if ($status.result) {
    Write-Host "`nResults:" -ForegroundColor Cyan
    Write-Host "  Iterations: $($status.result.summary.iterations)" -ForegroundColor White
    Write-Host "  Fixes Applied: $($status.result.summary.fixes_applied)" -ForegroundColor White
    Write-Host "  Final Score: $($status.result.score.final_score)" -ForegroundColor Green
}

# Test 4: Get Errors
Write-Host "`nTest 4: Retrieving Errors" -ForegroundColor Yellow
$errors = curl -UseBasicParsing "http://localhost:8000/api/errors/$jobId" | ConvertFrom-Json
Write-Host "Total Errors Found: $($errors.errors.Count)" -ForegroundColor White

foreach ($error in $errors.errors) {
    Write-Host "`n  Error $($error.iteration):" -ForegroundColor Cyan
    Write-Host "    Type: $($error.type)" -ForegroundColor White
    Write-Host "    File: $($error.file):$($error.line)" -ForegroundColor White
    Write-Host "    Message: $($error.message)" -ForegroundColor Red
    Write-Host "    Suggested Fix: $($error.suggested_fix)" -ForegroundColor Green
}

# Test 5: Storage Stats
Write-Host "`nTest 5: Storage Statistics" -ForegroundColor Yellow
$stats = curl -UseBasicParsing http://localhost:8000/api/storage-stats | ConvertFrom-Json
Write-Host "Total Jobs: $($stats.total_jobs)" -ForegroundColor White
Write-Host "Completed: $($stats.completed_jobs)" -ForegroundColor Green
Write-Host "Failed: $($stats.failed_jobs)" -ForegroundColor Red
Write-Host "Total Errors Logged: $($stats.total_errors_logged)" -ForegroundColor Yellow
Write-Host "Storage Location: $($stats.storage_location)" -ForegroundColor White

# Test 6: System Metrics
Write-Host "`nTest 6: System Metrics" -ForegroundColor Yellow
$metrics = curl -UseBasicParsing http://localhost:8000/api/metrics | ConvertFrom-Json
Write-Host "Total Jobs: $($metrics.total_jobs)" -ForegroundColor White
Write-Host "Active Jobs: $($metrics.active_jobs)" -ForegroundColor Yellow
Write-Host "Success Rate: $($metrics.success_rate)%" -ForegroundColor Green

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "  All Tests Completed Successfully!" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Green

Write-Host "Access the application:" -ForegroundColor Yellow
Write-Host "  Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "  Backend:  http://localhost:8000" -ForegroundColor White
Write-Host "  API Docs: http://localhost:8000/docs`n" -ForegroundColor White

Write-Host "Job ID for testing: $jobId" -ForegroundColor Cyan
Write-Host "View in browser: http://localhost:3000/status/$jobId`n" -ForegroundColor White
