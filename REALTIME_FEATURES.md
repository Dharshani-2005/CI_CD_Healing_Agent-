# 🔄 RIFT 2026 - Real-Time Features Documentation

## ✅ ALL PAGES NOW UPDATE IN REAL-TIME

---

## 🚀 Real-Time Update Features

### 1. ✅ Global Refresh Button
**Location**: Top navigation bar (all pages)

**Features**:
- Refresh icon button in the header
- Available on all pages
- Reloads entire page with fresh data
- Shows toast notification
- Also available in sidebar for mobile

**Usage**:
- Click the refresh icon (🔄) in the top right
- Or click "Refresh Page" button in sidebar
- Page reloads with latest data from backend

---

### 2. ✅ Dashboard - Real-Time Updates
**Update Frequency**: Every 5 seconds

**Auto-Updates**:
- Total jobs count
- Active jobs count
- Completed jobs count
- Failed jobs count
- Success rate
- Recent jobs list
- Healing metrics chart

**Visual Indicators**:
- 🟢 "Live" badge with pulsing animation
- Last update timestamp
- "Updates every 5 seconds" message

**What Updates**:
```javascript
// Fetches every 5 seconds:
- System metrics from /api/metrics
- Recent jobs from /api/jobs
- Calculates real-time statistics
```

---

### 3. ✅ Analytics - Real-Time Updates
**Update Frequency**: Every 5 seconds

**Auto-Updates**:
- Success rate trend (last 7 days)
- Bug type distribution
- Team performance rankings
- Healing speed metrics
- Overall statistics

**Visual Indicators**:
- 🟢 "Live Updates" badge with pulsing animation
- Last update timestamp
- Loading spinner during refresh

**What Updates**:
```javascript
// Fetches every 5 seconds:
- System metrics from /api/metrics
- All jobs from /api/jobs
- Recalculates all charts
- Updates summary statistics
```

**Real-Time Calculations**:
1. **Success Rate Trend**: Groups jobs by day, calculates success percentage
2. **Bug Type Distribution**: Aggregates all errors by type
3. **Team Performance**: Calculates average scores per team
4. **Healing Speed**: Averages iteration times

---

### 4. ✅ Job Status Page - Real-Time Updates
**Update Frequency**: Every 3 seconds (while processing)

**Auto-Updates**:
- Job status
- Iterations progress
- Errors detected
- Fixes applied
- Score breakdown
- Timeline visualization

**Features**:
- Auto-refresh stops when job completes
- Manual refresh button available
- Loading indicator during refresh
- Toast notification on manual refresh

---

### 5. ✅ History Page - Real Data
**Data Source**: Backend storage

**Features**:
- Shows all jobs from backend
- Search functionality
- Pagination
- Manual refresh button
- Real-time status colors

**Updates On**:
- Page load
- Manual refresh
- Search query change

---

## 🎯 Update Mechanisms

### Automatic Updates (Polling)
```javascript
// Dashboard & Analytics
useEffect(() => {
  fetchData();
  const interval = setInterval(fetchData, 5000); // 5 seconds
  return () => clearInterval(interval);
}, []);

// Job Status (while processing)
useEffect(() => {
  fetchJobStatus();
  if (autoRefresh) {
    const interval = setInterval(fetchJobStatus, 3000); // 3 seconds
    return () => clearInterval(interval);
  }
}, [jobId, autoRefresh]);
```

### Manual Refresh
```javascript
// Global refresh button
const handleRefresh = () => {
  window.location.reload();
  toast.success('Page refreshed!');
};

// Page-specific refresh
const handleRefresh = () => {
  setLoading(true);
  fetchData();
  toast.success('Refreshed!');
};
```

---

## 📊 Visual Indicators

### Live Badge
```jsx
<Chip
  icon={<LiveIcon sx={{ 
    fontSize: 12, 
    animation: 'pulse 2s infinite' 
  }} />}
  label="Live Updates"
  size="small"
  color="success"
  sx={{
    '@keyframes pulse': {
      '0%, 100%': { opacity: 1 },
      '50%': { opacity: 0.5 },
    }
  }}
/>
```

### Last Update Timestamp
```jsx
<Typography variant="caption" color="textSecondary">
  Last updated: {formatDistanceToNow(lastUpdate, { addSuffix: true })}
</Typography>
```

### Loading Indicator
```jsx
{isRefreshing && (
  <CircularProgress size={16} sx={{ ml: 1 }} />
)}
```

---

## 🔄 Data Flow

### Dashboard Real-Time Flow
```
Every 5 seconds:
  Frontend → GET /api/metrics → Backend
  Frontend → GET /api/jobs → Backend
  Frontend → Process Data → Update UI
  Frontend → Update "Last Updated" timestamp
```

### Analytics Real-Time Flow
```
Every 5 seconds:
  Frontend → GET /api/metrics → Backend
  Frontend → GET /api/jobs → Backend
  Frontend → Calculate Charts → Update UI
  Frontend → Recalculate Statistics
  Frontend → Update "Last Updated" timestamp
```

### Job Status Real-Time Flow
```
Every 3 seconds (while processing):
  Frontend → GET /api/status/{job_id} → Backend
  Frontend → Update Progress → Update UI
  If (status === 'completed' || status === 'failed'):
    Stop auto-refresh
```

---

## 🎨 User Experience

### On Dashboard
1. User lands on dashboard
2. Sees "Live" badge pulsing
3. Data updates every 5 seconds automatically
4. Can click refresh button for immediate update
5. Sees "Last updated: X seconds ago"

### On Analytics
1. User navigates to analytics
2. Sees "Live Updates" badge
3. Charts update every 5 seconds
4. Loading spinner shows during refresh
5. Statistics recalculate in real-time

### On Job Status
1. User views job status
2. Page auto-refreshes every 3 seconds
3. Progress updates in real-time
4. Can click refresh for immediate update
5. Auto-refresh stops when job completes

---

## 🛠️ Refresh Button Locations

### 1. Top Navigation Bar
- **Icon**: 🔄 Refresh icon
- **Location**: Top right, next to GitHub icon
- **Tooltip**: "Refresh Page"
- **Action**: Reloads entire page

### 2. Sidebar (Mobile & Desktop)
- **Button**: "Refresh Page" with icon
- **Location**: Bottom of sidebar
- **Style**: Outlined button in purple
- **Action**: Reloads entire page

### 3. Page-Specific Refresh
- **Job Status**: Refresh button next to status
- **History**: Refresh button below search
- **Action**: Fetches new data without reload

---

## 📈 Performance

### Update Frequencies
- **Dashboard**: 5 seconds
- **Analytics**: 5 seconds
- **Job Status**: 3 seconds (while processing)
- **History**: Manual refresh only

### Optimization
- Stops auto-refresh when job completes
- Uses efficient polling intervals
- Cleans up intervals on unmount
- Minimal data transfer

---

## ✅ Testing Real-Time Updates

### Test Dashboard
1. Open http://localhost:3000/dashboard
2. Watch "Live" badge pulse
3. Submit a new job
4. See stats update within 5 seconds
5. Click refresh button to force update

### Test Analytics
1. Open http://localhost:3000/analytics
2. Watch "Live Updates" badge
3. Submit a new job
4. See charts update within 5 seconds
5. Watch statistics recalculate

### Test Job Status
1. Submit a job
2. Navigate to job status page
3. Watch progress update every 3 seconds
4. See iterations appear in real-time
5. Click refresh for immediate update

### Test Global Refresh
1. Navigate to any page
2. Click refresh icon in header
3. Page reloads with fresh data
4. See toast notification

---

## 🎯 Summary

### Automatic Updates
- ✅ Dashboard: Every 5 seconds
- ✅ Analytics: Every 5 seconds
- ✅ Job Status: Every 3 seconds (while processing)

### Manual Updates
- ✅ Global refresh button in header
- ✅ Refresh button in sidebar
- ✅ Page-specific refresh buttons

### Visual Feedback
- ✅ Live badges with pulsing animation
- ✅ Last update timestamps
- ✅ Loading indicators
- ✅ Toast notifications

### User Experience
- ✅ No manual refresh needed
- ✅ Always see latest data
- ✅ Can force refresh anytime
- ✅ Clear visual indicators

---

## 🌐 Access URLs

- **Dashboard**: http://localhost:3000/dashboard
- **Analytics**: http://localhost:3000/analytics
- **Job Status**: http://localhost:3000/status/{job_id}
- **History**: http://localhost:3000/history

---

## 🎉 Result

**All pages now update in real-time automatically!**

- Dashboard shows live metrics
- Analytics recalculates continuously
- Job status tracks progress live
- Global refresh button on all pages
- Visual indicators show update status

**No manual refresh needed - everything updates automatically!**

---

**Generated**: February 20, 2026, 03:45 AM IST
**Status**: ✅ REAL-TIME UPDATES COMPLETE
**Project**: RIFT 2026 - Autonomous CI/CD Healing Agent
