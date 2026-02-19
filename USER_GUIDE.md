# RIFT 2026 - User Guide
## How to Use the Autonomous CI/CD Healing Agent

---

## 🚀 Getting Started

### 1. Start the Application

Open PowerShell in the project directory and run:

```powershell
docker-compose up --build
```

Wait for all services to start. You should see:
```
✔ Container rift-2026-cicd-healer-backend-1  Running
✔ Container rift-2026-cicd-healer-frontend-1 Running
✔ Container rift-2026-cicd-healer-redis-1    Running
```

### 2. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

---

## 📱 Using the Interface

### Dashboard Page
**What it shows:**
- Recent healing jobs
- Success rate statistics
- Active jobs count
- Quick access to job details

**Features:**
- ✅ Auto-refreshes every 5 seconds
- ✅ "Live" badge indicates real-time updates
- ✅ Click on any job to view details
- ✅ Global refresh button in top navigation

### Job Status Page
**What it shows:**
- Detailed healing progress
- Iteration timeline
- Errors detected and fixed
- Score breakdown
- LLM analysis for each error

**Features:**
- ✅ Auto-refreshes every 3 seconds (while processing)
- ✅ Download JSON button for complete results
- ✅ Refresh button to reload data
- ✅ Visual progress indicators
- ✅ Error categorization (corrected vs uncorrected)

**How to download results:**
1. Navigate to any job status page
2. Click the "Download JSON" button (top right)
3. File will be saved as: `healing-job-{job_id}-complete-results.json`
4. Open the file in any text editor or JSON viewer

### History Page
**What it shows:**
- All stored healing jobs
- Job status, team, and timestamps
- Search functionality
- Pagination

**Features:**
- ✅ Search by job ID, team, or URL
- ✅ Pagination (10 jobs per page)
- ✅ Refresh button
- ✅ Click to view detailed status

### Analytics Page
**What it shows:**
- Success rate trends
- Bug type distribution
- Team performance metrics
- Healing speed statistics

**Features:**
- ✅ Auto-refreshes every 5 seconds
- ✅ Real-time calculations from actual data
- ✅ Visual charts and graphs
- ✅ Last update timestamp

---

## 🔄 Refresh Functionality

### Auto-Refresh
The application automatically refreshes data:
- **Dashboard**: Every 5 seconds
- **Analytics**: Every 5 seconds
- **Job Status**: Every 3 seconds (while job is processing)

You'll see a "Live" or "Live Updates" badge when auto-refresh is active.

### Manual Refresh
**Global Refresh Button:**
- Located in the top navigation bar (all pages)
- Click the refresh icon to reload the entire page
- Shows a toast notification confirming the refresh

**Page-Specific Refresh:**
- Each page has its own refresh button
- Reloads data without refreshing the entire page

---

## 📥 JSON Download Feature

### What's Included in the JSON File

When you download results, you get a comprehensive JSON file with:

#### 1. Metadata
```json
{
  "download_date": "2026-02-20T03:25:55.456Z",
  "job_id": "494bf844",
  "status": "failed"
}
```

#### 2. Job Information
```json
{
  "job_id": "494bf844",
  "github_url": "https://github.com/example/project",
  "team_name": "RIFT ORGANISERS",
  "team_leader": "John Doe",
  "status": "failed",
  "created_at": "2026-02-19T21:41:03.688Z",
  "updated_at": "2026-02-19T21:41:07.009Z"
}
```

#### 3. Errors and Fixes
```json
{
  "total_errors_detected": 3,
  "total_fixes_applied": 2,
  "all_errors": [
    {
      "iteration": 1,
      "type": "LINTING",
      "file": "main.py",
      "line": 45,
      "message": "E501 line too long",
      "llm_analysis": "Line exceeds maximum length",
      "suggested_fix": "Apply code formatting",
      "timestamp": "2026-02-19T21:41:04.793Z"
    }
  ],
  "corrected_errors": [],
  "uncorrected_errors": []
}
```

#### 4. Iterations
Complete history of each healing iteration with:
- Tests run
- Failures detected
- Fixes applied
- Logs

#### 5. Score Breakdown
- Base score
- Speed bonus
- Efficiency penalty
- Final score
- Bonus/penalty points with reasons

#### 6. Summary
- Total iterations
- Total fixes applied
- Branch created
- Success status

#### 7. Recommendations
AI-generated recommendations for improvement

---

## 🔍 Understanding Error Categorization

### Corrected Errors
Errors that were successfully fixed during the healing process.

**Identification:**
- File appears in the "fixed_issues" list
- Error no longer appears in subsequent iterations
- Marked as "corrected" in JSON download

### Uncorrected Errors
Errors that remain after the healing process.

**Reasons:**
- Retry limit reached
- Complex error requiring manual intervention
- Dependency issues
- Configuration problems

**Next Steps:**
- Review LLM analysis for insights
- Check suggested fixes
- Apply manual corrections if needed

---

## 🎯 Workflow Example

### Complete Healing Workflow

1. **Submit a Job**
   ```bash
   curl -X POST http://localhost:8000/api/heal \
     -H "Content-Type: application/json" \
     -d '{
       "github_url": "https://github.com/your/repo",
       "team_name": "Your Team",
       "team_leader": "Your Name",
       "retry_limit": 5
     }'
   ```

2. **Monitor Progress**
   - Open Dashboard to see job appear
   - Click on job to view detailed status
   - Watch real-time updates as healing progresses

3. **Review Results**
   - Check iteration timeline
   - Review errors detected
   - See fixes applied
   - View score breakdown

4. **Download Results**
   - Click "Download JSON" button
   - Open file to see complete details
   - Review corrected vs uncorrected errors
   - Check LLM analysis and suggestions

5. **Take Action**
   - For corrected errors: Review the fixes
   - For uncorrected errors: Apply manual fixes
   - Check created branch in GitHub
   - Merge changes if satisfied

---

## 📊 Understanding the Data

### Job Status Values
- **processing**: Job is currently running
- **completed**: Job finished successfully
- **failed**: Job encountered errors

### Error Types
- **SYNTAX**: Python syntax errors
- **IMPORT**: Missing imports or modules
- **LINTING**: Code style violations
- **TYPE**: Type checking errors
- **SECURITY**: Security vulnerabilities
- **LOGIC**: Logical errors in code

### Score Components
- **Base Score**: Starting score (usually 100)
- **Speed Bonus**: Points for fast completion
- **Efficiency Penalty**: Deductions for excessive iterations
- **Final Score**: Total score after bonuses/penalties

---

## 🛠️ Troubleshooting

### Services Not Starting
```powershell
# Stop all containers
docker-compose down

# Rebuild and start
docker-compose up --build
```

### Frontend Not Loading
1. Check if container is running: `docker ps`
2. Check logs: `docker logs rift-2026-cicd-healer-frontend-1`
3. Verify port 3000 is not in use

### Backend Not Responding
1. Check if container is running: `docker ps`
2. Check logs: `docker logs rift-2026-cicd-healer-backend-1`
3. Verify port 8000 is not in use

### JSON Download Not Working
1. Check browser console for errors
2. Verify job has data: `curl http://localhost:8000/api/status/{job_id}`
3. Check errors endpoint: `curl http://localhost:8000/api/errors/{job_id}`
4. Try refreshing the page

### Data Not Updating
1. Check if auto-refresh is enabled (look for "Live" badge)
2. Click the refresh button manually
3. Check browser console for errors
4. Verify backend is responding: `curl http://localhost:8000/api/jobs`

---

## 💡 Tips and Best Practices

### For Best Results:
1. **Use descriptive team names** - Helps with analytics
2. **Set appropriate retry limits** - Usually 3-5 is sufficient
3. **Monitor progress in real-time** - Catch issues early
4. **Download JSON after completion** - Keep records
5. **Review LLM suggestions** - Learn from AI analysis

### Performance Tips:
1. **Let auto-refresh work** - Don't manually refresh too often
2. **Use pagination in History** - Faster loading
3. **Download JSON only when needed** - Reduces server load
4. **Close completed job tabs** - Stops auto-refresh

### Data Management:
1. **Regular backups** - Copy `/app/data/` directory
2. **Clean old jobs** - Remove unnecessary data
3. **Monitor storage** - Check storage stats regularly
4. **Archive JSON downloads** - Keep important results

---

## 📞 Support

### Check Logs
```powershell
# Backend logs
docker logs rift-2026-cicd-healer-backend-1

# Frontend logs
docker logs rift-2026-cicd-healer-frontend-1

# All logs
docker-compose logs
```

### API Documentation
Visit: http://localhost:8000/docs

### Test the System
Run the test script:
```powershell
powershell -ExecutionPolicy Bypass -File test_json_download.ps1
```

---

## 🎉 You're Ready!

The RIFT 2026 Autonomous CI/CD Healing Agent is now ready to use. Start by:
1. Opening http://localhost:3000
2. Submitting a healing job
3. Monitoring the progress
4. Downloading the results

Happy healing! 🚀
