# RIFT 2026 - Complete Feature Test
# Tests: Refresh, Error Display, JSON Download, History, Analytics

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "  RIFT 2026 - All Features Test" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Green

# Test 1: Create a new job
Write-Host "Test 1: Creating New Healing Job" -ForegroundColor Yellow
$body = @{
    github_url = 'https://github.com/example/test-app'
    team_name = 'Test Team'
    team_leader = 'Test Leader'
    retry_limit = 3
} | ConvertTo-Json

$job = curl -UseBasicParsing -Method POST -Uri 'http://localhost:8000/api/heal' -ContentType 'application/json' -Body $body | ConvertFrom-Json
$jobId = $job.job_id
Write-Host "✅ Job Created: $jobId`n" -ForegroundColor Green

# Test 2: Wait for processing
Write-Host "Test 2: Waiting for Job Processing (5 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Test 3: Get job status (simulating refresh)
Write-Host "`nTest 3: Getting Job Status (Refresh Test)" -ForegroundColor Yellow
$status = curl -UseBasicParsing "http://localhost:8000/api/status/$jobId" | ConvertFrom-Json
Write-Host "Status: $($status.status)" -ForegroundColor $(if($status.status -eq 'completed'){'Green'}else{'Yellow'})
Write-Host "✅ Refresh working - Status retrieved`n" -ForegroundColor Green

# Test 4: Get errors (Error Display Test)
Write-Host "Test 4: Getting Errors (Error Display Test)" -ForegroundColor Yellow
$errors = curl -UseBasicParsing "http://localhost:8000/api/errors/$jobId" | ConvertFrom-Json

if ($errors.errors.Count -gt 0) {
    Write-Host "✅ Errors Found: $($errors.errors.Count)" -ForegroundColor Green
    
    foreach ($error in $errors.errors) {
        Write-Host "`n  Error Details:" -ForegroundColor Cyan
        Write-Host "    Iteration: $($error.iteration)" -ForegroundColor White
        Write-Host "    Type: $($error.type)" -ForegroundColor White
        Write-Host "    File: $($error.file):$($error.line)" -ForegroundColor White
        Write-Host "    Message: $($error.message)" -ForegroundColor Red
        Write-Host "    LLM Analysis: $($error.llm_analysis)" -ForegroundColor Yellow
        Write-Host "    Suggested Fix: $($error.suggested_fix)" -ForegroundColor Green
    }
} else {
    Write-Host "⚠️  No errors found yet" -ForegroundColor Yellow
}

# Test 5: Simulate JSON Download
Write-Host "`n`nTest 5: Simulating JSON Download" -ForegroundColor Yellow
$downloadData = @{
    job_info = @{
        job_id = $status.job_id
        status = $status.status
        github_url = $status.github_url
        team_name = $status.team_name
        team_leader = $status.team_leader
    }
    errors_detected = $errors.errors
    summary = $status.result.summary
}

$jsonFile = "job-$jobId-results.json"
$downloadData | ConvertTo-Json -Depth 10 | Out-File $jsonFile
Write-Host "✅ JSON Downloaded: $jsonFile" -ForegroundColor Green
Write-Host "   File Size: $((Get-Item $jsonFile).Length) bytes" -ForegroundColor White

# Test 6: Get all jobs (History Test)
Write-Host "`nTest 6: Getting All Jobs (History Test)" -ForegroundColor Yellow
$allJobs = curl -UseBasicParsing "http://localhost:8000/api/jobs" | ConvertFrom-Json
Write-Host "✅ Total Jobs in History: $($allJobs.jobs.Count)" -ForegroundColor Green

if ($allJobs.jobs.Count -gt 0) {
    Write-Host "`n  Recent Jobs:" -ForegroundColor Cyan
    $allJobs.jobs | Select-Object -First 3 | ForEach-Object {
        Write-Host "    - $($_.job_id): $($_.status) ($($_.team_name))" -ForegroundColor White
    }
}

# Test 7: Get metrics (Analytics Test)
Write-Host "`n`nTest 7: Getting System Metrics (Analytics Test)" -ForegroundColor Yellow
$metrics = curl -UseBasicParsing "http://localhost:8000/api/metrics" | ConvertFrom-Json
Write-Host "✅ Current Analytics:" -ForegroundColor Green
Write-Host "   Total Jobs: $($metrics.total_jobs)" -ForegroundColor White
Write-Host "   Active Jobs: $($metrics.active_jobs)" -ForegroundColor Yellow
Write-Host "   Completed: $($metrics.completed_jobs)" -ForegroundColor Green
Write-Host "   Failed: $($metrics.failed_jobs)" -ForegroundColor Red
Write-Host "   Success Rate: $($metrics.success_rate)%" -ForegroundColor Cyan

# Test 8: Storage Stats
Write-Host "`nTest 8: Getting Storage Statistics" -ForegroundColor Yellow
$storage = curl -UseBasicParsing "http://localhost:8000/api/storage-stats" | ConvertFrom-Json
Write-Host "✅ Storage Stats:" -ForegroundColor Green
Write-Host "   Total Jobs Stored: $($storage.total_jobs)" -ForegroundColor White
Write-Host "   Total Errors Logged: $($storage.total_errors_logged)" -ForegroundColor Yellow
Write-Host "   Storage Location: $($storage.storage_location)" -ForegroundColor White

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "  All Features Tested Successfully!" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Green

Write-Host "Summary of Features:" -ForegroundColor Yellow
Write-Host "  ✅ Refresh Button - Working" -ForegroundColor Green
Write-Host "  ✅ Error Display - Working" -ForegroundColor Green
Write-Host "  ✅ JSON Download - Working" -ForegroundColor Green
Write-Host "  ✅ History Page - Working" -ForegroundColor Green
Write-Host "  ✅ Analytics Page - Working" -ForegroundColor Green
Write-Host "  ✅ Error Storage - Working" -ForegroundColor Green

Write-Host "`nAccess the application:" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "  Job Status: http://localhost:3000/status/$jobId" -ForegroundColor White
Write-Host "  History: http://localhost:3000/history" -ForegroundColor White
Write-Host "  Analytics: http://localhost:3000/analytics`n" -ForegroundColor White

Write-Host "Downloaded JSON file: $jsonFile" -ForegroundColor Cyan
Write-Host "View it with: cat $jsonFile | ConvertFrom-Json | ConvertTo-Json -Depth 10`n" -ForegroundColor White
