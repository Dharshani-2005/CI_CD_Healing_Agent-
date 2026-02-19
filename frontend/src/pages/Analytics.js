import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  CircularProgress,
} from '@mui/material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Refresh as RefreshIcon,
  FiberManualRecord as LiveIcon,
} from '@mui/icons-material';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const [metrics, setMetrics] = useState({
    successRate: [],
    bugTypes: [],
    teamPerformance: [],
    healingSpeed: [],
  });
  const [stats, setStats] = useState({
    totalJobs: 0,
    successRate: 0,
    avgHealingTime: 0,
    avgIterations: 0
  });
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchAnalyticsData();
    // Refresh every 5 seconds for real-time updates
    const interval = setInterval(fetchAnalyticsData, 5000);
    return () => clearInterval(interval);
  }, [timeRange]);

  const fetchAnalyticsData = async () => {
    setIsRefreshing(true);
    try {
      // Fetch real data from backend
      const [metricsRes, jobsRes] = await Promise.all([
        axios.get(`${API_URL}/api/metrics`),
        axios.get(`${API_URL}/api/jobs`)
      ]);
      
      const metricsData = metricsRes.data;
      const jobs = jobsRes.data.jobs || [];
      
      // Calculate success rate over time
      const successRateData = calculateSuccessRateTrend(jobs);
      
      // Calculate bug type distribution
      const bugTypesData = calculateBugTypeDistribution(jobs);
      
      // Calculate team performance
      const teamPerformanceData = calculateTeamPerformance(jobs);
      
      // Calculate healing speed
      const healingSpeedData = calculateHealingSpeed(jobs);
      
      setMetrics({
        successRate: successRateData,
        bugTypes: bugTypesData,
        teamPerformance: teamPerformanceData,
        healingSpeed: healingSpeedData,
      });
      
      // Calculate overall stats
      const completedJobs = jobs.filter(j => j.status === 'completed');
      const avgIterations = completedJobs.length > 0
        ? completedJobs.reduce((sum, j) => sum + (j.result?.summary?.iterations || 0), 0) / completedJobs.length
        : 0;
      
      setStats({
        totalJobs: metricsData.total_jobs || 0,
        successRate: metricsData.success_rate || 0,
        avgHealingTime: 180, // Simulated
        avgIterations: avgIterations.toFixed(1)
      });
      
      setLastUpdate(new Date());
      
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setIsRefreshing(false);
    }
  };
  
  const calculateSuccessRateTrend = (jobs) => {
    // Group jobs by day and calculate success rate
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      const dayJobs = jobs.filter(j => {
        const jobDate = new Date(j.created_at);
        return jobDate.toDateString() === date.toDateString();
      });
      
      const completed = dayJobs.filter(j => j.status === 'completed').length;
      const rate = dayJobs.length > 0 ? (completed / dayJobs.length * 100) : 0;
      
      last7Days.push({
        date: dateStr,
        rate: Math.round(rate),
        jobs: dayJobs.length
      });
    }
    return last7Days;
  };
  
  const calculateBugTypeDistribution = (jobs) => {
    const bugCounts = {
      'LINTING': 0,
      'SYNTAX': 0,
      'LOGIC': 0,
      'IMPORT': 0,
      'TYPE_ERROR': 0,
      'INDENTATION': 0
    };
    
    jobs.forEach(job => {
      job.result?.iterations?.forEach(iteration => {
        iteration.failures_detected?.forEach(failure => {
          if (bugCounts.hasOwnProperty(failure.type)) {
            bugCounts[failure.type]++;
          }
        });
      });
    });
    
    const total = Object.values(bugCounts).reduce((a, b) => a + b, 0);
    
    return Object.entries(bugCounts)
      .filter(([_, count]) => count > 0)
      .map(([name, count]) => ({
        name,
        value: total > 0 ? Math.round((count / total) * 100) : 0,
        color: {
          'LINTING': '#7C3AED',
          'SYNTAX': '#10B981',
          'LOGIC': '#F59E0B',
          'IMPORT': '#EF4444',
          'TYPE_ERROR': '#3B82F6',
          'INDENTATION': '#EC4899'
        }[name]
      }));
  };
  
  const calculateTeamPerformance = (jobs) => {
    const teamStats = {};
    
    jobs.forEach(job => {
      const team = job.team_name || 'Unknown';
      if (!teamStats[team]) {
        teamStats[team] = { jobs: 0, totalScore: 0 };
      }
      teamStats[team].jobs++;
      if (job.result?.score?.final_score) {
        teamStats[team].totalScore += job.result.score.final_score;
      }
    });
    
    return Object.entries(teamStats)
      .map(([team, stats]) => ({
        team,
        score: stats.jobs > 0 ? Math.round(stats.totalScore / stats.jobs) : 0,
        jobs: stats.jobs
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  };
  
  const calculateHealingSpeed = (jobs) => {
    const iterationTimes = {};
    
    jobs.forEach(job => {
      job.result?.iterations?.forEach((iteration, index) => {
        const iterNum = index + 1;
        if (!iterationTimes[iterNum]) {
          iterationTimes[iterNum] = { total: 0, count: 0 };
        }
        iterationTimes[iterNum].total += 60; // Simulated time
        iterationTimes[iterNum].count++;
      });
    });
    
    return Object.entries(iterationTimes)
      .map(([iteration, data]) => ({
        iteration: `Iter ${iteration}`,
        avgTime: data.count > 0 ? Math.round(data.total / data.count) : 0
      }))
      .slice(0, 5);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4">Analytics Dashboard</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
            <Chip
              icon={<LiveIcon sx={{ fontSize: 12, animation: 'pulse 2s infinite' }} />}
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
            <Typography variant="caption" color="textSecondary">
              Last updated: {formatDistanceToNow(lastUpdate, { addSuffix: true })}
            </Typography>
            {isRefreshing && (
              <CircularProgress size={16} sx={{ ml: 1 }} />
            )}
          </Box>
        </Box>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Time Range</InputLabel>
          <Select
            value={timeRange}
            label="Time Range"
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <MenuItem value="24h">Last 24 Hours</MenuItem>
            <MenuItem value="7d">Last 7 Days</MenuItem>
            <MenuItem value="30d">Last 30 Days</MenuItem>
            <MenuItem value="all">All Time</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={3}>
        {/* Success Rate Trend */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Success Rate Trend
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={metrics.successRate}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="rate"
                    stroke="#10B981"
                    fill="#10B981"
                    fillOpacity={0.3}
                    name="Success Rate (%)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Bug Type Distribution */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Bug Type Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={metrics.bugTypes}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {metrics.bugTypes.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Team Performance */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Team Performance
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={metrics.teamPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="team" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="score"
                    fill="#7C3AED"
                    name="Average Score"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Healing Speed */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Average Healing Speed (per iteration)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={metrics.healingSpeed}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="iteration" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="avgTime"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    name="Avg Time (seconds)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Summary Stats */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Summary Statistics
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h3" sx={{ color: '#10B981' }}>
                      {stats.successRate}%
                    </Typography>
                    <Typography color="textSecondary">
                      Overall Success Rate
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h3" sx={{ color: '#7C3AED' }}>
                      {stats.totalJobs}
                    </Typography>
                    <Typography color="textSecondary">
                      Total Jobs Processed
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h3" sx={{ color: '#F59E0B' }}>
                      {stats.avgHealingTime}s
                    </Typography>
                    <Typography color="textSecondary">
                      Avg Healing Time
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h3" sx={{ color: '#EF4444' }}>
                      {stats.avgIterations}
                    </Typography>
                    <Typography color="textSecondary">
                      Avg Iterations to Fix
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Analytics;
