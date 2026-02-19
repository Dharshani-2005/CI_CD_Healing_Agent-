# Test script to verify JSON download functionality
Write-Host "=== Testing RIFT 2026 CI/CD Healer - JSON Download Feature ===" -ForegroundColor Cyan
Write-Host ""

# Test 1: Check if services are running
Write-Host "Test 1: Checking if services are running..." -ForegroundColor Yellow
try {
    $backend = Invoke-WebRequest -Uri "http://localhost:8000/api/jobs" -UseBasicParsing
    Write-Host "Backend is running on port 8000" -ForegroundColor Green
} catch {
    Write-Host "Backend is not accessible" -ForegroundColor Red
    exit 1
}

try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing
    Write-Host "Frontend is running on port 3000" -ForegroundColor Green
} catch {
    Write-Host "Frontend is not accessible" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Test 2: Get existing jobs
Write-Host "Test 2: Fetching existing jobs..." -ForegroundColor Yellow
$jobsResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/jobs" -Method Get
$jobs = $jobsResponse.jobs

if ($jobs.Count -gt 0) {
    Write-Host "Found $($jobs.Count) existing jobs" -ForegroundColor Green
    $testJobId = $jobs[0].job_id
    Write-Host "Using job ID: $testJobId for testing" -ForegroundColor Cyan
} else {
    Write-Host "No existing jobs found, creating test job..." -ForegroundColor Yellow
    
    $newJob = @{
        github_url = "https://github.com/test/repo"
        team_name = "Test Team"
        team_leader = "Test Leader"
        retry_limit = 5
    } | ConvertTo-Json
    
    $createResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/heal" -Method Post -Body $newJob -ContentType "application/json"
    $testJobId = $createResponse.job_id
    Write-Host "Created new job: $testJobId" -ForegroundColor Green
    Start-Sleep -Seconds 2
}

Write-Host ""

# Test 3: Get job status
Write-Host "Test 3: Fetching job status..." -ForegroundColor Yellow
try {
    $jobStatus = Invoke-RestMethod -Uri "http://localhost:8000/api/status/$testJobId" -Method Get
    Write-Host "Job Status: $($jobStatus.status)" -ForegroundColor Green
    Write-Host "GitHub URL: $($jobStatus.github_url)" -ForegroundColor Cyan
    Write-Host "Team: $($jobStatus.team_name)" -ForegroundColor Cyan
} catch {
    Write-Host "Failed to fetch job status" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Test 4: Get errors
Write-Host "Test 4: Fetching errors..." -ForegroundColor Yellow
try {
    $errorsResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/errors/$testJobId" -Method Get
    $errors = $errorsResponse.errors
    Write-Host "Found $($errors.Count) errors" -ForegroundColor Green
} catch {
    Write-Host "Failed to fetch errors" -ForegroundColor Red
    $errors = @()
}

Write-Host ""

# Test 5: Create JSON download
Write-Host "Test 5: Creating JSON download..." -ForegroundColor Yellow
try {
    $downloadData = @{
        metadata = @{
            download_date = (Get-Date).ToString("o")
            job_id = $testJobId
            status = $jobStatus.status
        }
        job_information = @{
            job_id = $testJobId
            github_url = $jobStatus.github_url
            team_name = $jobStatus.team_name
            status = $jobStatus.status
        }
        errors_and_fixes = @{
            total_errors = $errors.Count
            all_errors = $errors
        }
    }
    
    $outputFile = "test-job-$testJobId-results.json"
    $downloadData | ConvertTo-Json -Depth 10 | Out-File -FilePath $outputFile -Encoding UTF8
    
    Write-Host "JSON created: $outputFile" -ForegroundColor Green
    Write-Host "File size: $((Get-Item $outputFile).Length) bytes" -ForegroundColor Cyan
    
    $testRead = Get-Content $outputFile -Raw | ConvertFrom-Json
    Write-Host "JSON is valid and can be opened" -ForegroundColor Green
} catch {
    Write-Host "Failed to create JSON: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "=== All Tests Completed ===" -ForegroundColor Cyan
Write-Host "Open http://localhost:3000 and test the Download JSON button" -ForegroundColor Yellow
Write-Host ""
