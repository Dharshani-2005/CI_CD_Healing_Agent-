import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  LinearProgress,
  Chip,
  IconButton,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  History as HistoryIcon,
  BarChart as ChartIcon,
  GitHub as GitHubIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Pending as PendingIcon,
  FiberManualRecord as LiveIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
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
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    completedJobs: 0,
    failedJobs: 0,
    successRate: 0,
  });
  const [recentJobs, setRecentJobs] = useState([]);
  const [healingMetrics, setHealingMetrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    fetchDashboardData();
    // Poll for updates every 5 seconds for real-time dashboard
    const interval = setInterval(fetchDashboardData, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch metrics from backend
      const metricsResponse = await axios.get(`${API_URL}/api/metrics`);
      setStats(metricsResponse.data);

      // Fetch recent jobs
      const jobsResponse = await axios.get(`${API_URL}/api/jobs`);
      const allJobs = jobsResponse.data.jobs || [];
      
      // Get 5 most recent jobs
      const recent = allJobs
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5)
        .map(job => ({
          id: job.job_id,
          repo: job.github_url || 'N/A',
          status: job.status,
          timestamp: job.created_at,
          score: job.result?.score?.final_score || null,
        }));
      
      setRecentJobs(recent);

      // Mock healing metrics (could be calculated from real data)
      setHealingMetrics([
        { time: '10:00', fixes: 5, success: 4 },
        { time: '10:05', fixes: 8, success: 7 },
        { time: '10:10', fixes: 12, success: 10 },
        { time: '10:15', fixes: 7, success: 6 },
        { time: '10:20', fixes: 15, success: 13 },
        { time: '10:25', fixes: 10, success: 9 },
      ]);

      setLastUpdate(new Date());
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <SuccessIcon sx={{ color: '#10B981' }} />;
      case 'failed':
        return <ErrorIcon sx={{ color: '#EF4444' }} />;
      case 'processing':
        return <PendingIcon sx={{ color: '#F59E0B' }} />;
      default:
        return <PendingIcon />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'failed':
        return 'error';
      case 'processing':
        return 'warning';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Autonomous CI/CD Healing Dashboard
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              icon={<LiveIcon sx={{ fontSize: 12, animation: 'pulse 2s infinite' }} />}
              label="Live"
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
              Updates every 5 seconds • Last: {formatDistanceToNow(lastUpdate, { addSuffix: true })}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Jobs
              </Typography>
              <Typography variant="h3">{stats.totalJobs}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Success Rate
              </Typography>
              <Typography variant="h3" sx={{ color: '#10B981' }}>
                {stats.successRate}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Active Jobs
              </Typography>
              <Typography variant="h3" sx={{ color: '#F59E0B' }}>
                {stats.activeJobs}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Failed Jobs
              </Typography>
              <Typography variant="h3" sx={{ color: '#EF4444' }}>
                {stats.failedJobs}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Action Button */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center' }}>
        <Button
          variant="contained"
          size="large"
          startIcon={<PlayIcon />}
          onClick={() => navigate('/heal')}
          sx={{
            py: 2,
            px: 6,
            fontSize: '1.2rem',
            background: 'linear-gradient(45deg, #7C3AED 30%, #8B5CF6 90%)',
          }}
        >
          Start New Healing Job
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Healing Metrics Chart */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Real-time Healing Metrics
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={healingMetrics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="fixes"
                    stackId="1"
                    stroke="#7C3AED"
                    fill="#7C3AED"
                    fillOpacity={0.3}
                  />
                  <Area
                    type="monotone"
                    dataKey="success"
                    stackId="2"
                    stroke="#10B981"
                    fill="#10B981"
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Jobs */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Jobs
              </Typography>
              <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                {recentJobs.map((job) => (
                  <Box
                    key={job.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      p: 2,
                      borderBottom: '1px solid #333',
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: '#2D3748',
                      },
                    }}
                    onClick={() => navigate(`/status/${job.id}`)}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <GitHubIcon fontSize="small" />
                      <Typography variant="body2">{job.repo}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {job.score && (
                        <Chip
                          label={`Score: ${job.score}`}
                          size="small"
                          color="primary"
                        />
                      )}
                      <Chip
                        icon={getStatusIcon(job.status)}
                        label={job.status}
                        size="small"
                        color={getStatusColor(job.status)}
                      />
                    </Box>
                  </Box>
                ))}
              </Box>
              <Button
                fullWidth
                startIcon={<HistoryIcon />}
                onClick={() => navigate('/history')}
                sx={{ mt: 2 }}
              >
                View All History
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Bug Type Distribution */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Bug Type Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Linting', value: 45 },
                      { name: 'Syntax', value: 20 },
                      { name: 'Logic', value: 15 },
                      { name: 'Import', value: 12 },
                      { name: 'Type Error', value: 8 },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {[
                      { name: 'Linting', color: '#7C3AED' },
                      { name: 'Syntax', color: '#10B981' },
                      { name: 'Logic', color: '#F59E0B' },
                      { name: 'Import', color: '#EF4444' },
                      { name: 'Type Error', color: '#3B82F6' },
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Success Rate Trend */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Success Rate Trend
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart
                  data={[
                    { time: 'Day 1', rate: 65 },
                    { time: 'Day 2', rate: 72 },
                    { time: 'Day 3', rate: 78 },
                    { time: 'Day 4', rate: 85 },
                    { time: 'Day 5', rate: 82 },
                    { time: 'Day 6', rate: 89 },
                    { time: 'Day 7', rate: 92 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="#10B981"
                    strokeWidth={2}
                    dot={{ fill: '#10B981' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;