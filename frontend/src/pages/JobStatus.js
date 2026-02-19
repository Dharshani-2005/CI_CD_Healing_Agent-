import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Button,
  Chip,
  LinearProgress,
  Grid,
  Paper,
  Divider,
  Alert,
} from '@mui/material';
import {
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Pending as PendingIcon,
  Refresh as RefreshIcon,
  GitHub as GitHubIcon,
  Timeline as TimelineIcon,
  Score as ScoreIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const JobStatus = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    fetchJobStatus();
    
    if (autoRefresh) {
      const interval = setInterval(fetchJobStatus, 3000);
      return () => clearInterval(interval);
    }
  }, [jobId, autoRefresh]);

  const fetchJobStatus = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/status/${jobId}`);
      setJob(response.data);
      
      // Stop auto-refresh if job is finished
      if (response.data.status === 'completed' || response.data.status === 'failed') {
        setAutoRefresh(false);
      }
      
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch job status');
      setLoading(false);
    }
  };

  const downloadResultsAsJSON = async () => {
    if (!job) {
      toast.error('No job data available');
      return;
    }
    
    try {
      // Fetch errors from backend
      const errorsResponse = await axios.get(`${API_URL}/api/errors/${jobId}`);
      const allErrors = errorsResponse.data.errors || [];
      
      // Create clean, structured download data
      const downloadData = {
        metadata: {
          download_date: new Date().toISOString(),
          job_id: job.job_id || jobId,
          status: job.status || 'unknown'
        },
        job_information: {
          job_id: job.job_id || jobId,
          github_url: job.github_url || 'N/A',
          team_name: job.team_name || 'N/A',
          team_leader: job.team_leader || 'N/A',
          status: job.status || 'unknown',
          created_at: job.created_at || new Date().toISOString(),
          updated_at: job.updated_at || new Date().toISOString(),
          retry_limit: job.retry_limit || 5
        },
        errors_and_fixes: {
          total_errors_detected: allErrors.length,
          total_fixes_applied: job.result?.summary?.fixes_applied || 0,
          all_errors: allErrors.map(err => ({
            iteration: err.iteration || 0,
            type: err.type || 'UNKNOWN',
            file: err.file || 'unknown',
            line: err.line || 0,
            message: err.message || 'No message',
            llm_analysis: err.llm_analysis || 'No analysis',
            suggested_fix: err.suggested_fix || 'No suggestion',
            timestamp: err.timestamp || new Date().toISOString()
          })),
          corrected_errors: [],
          uncorrected_errors: []
        },
        iterations: (job.result?.iterations || []).map(iter => ({
          iteration_number: iter.iteration || 0,
          tests_run: iter.tests_run || [],
          failures_detected: (iter.failures_detected || []).map(f => ({
            type: f.type || 'UNKNOWN',
            file: Array.isArray(f.file) ? f.file.join(', ') : (f.file || 'unknown'),
            line: f.line || 0,
            message: f.message || 'No message',
            llm_analysis: f.llm_analysis || 'No analysis',
            suggested_fix: f.suggested_fix || 'No suggestion'
          })),
          fixes_applied: iter.fixed_issues || [],
          tests_passed: iter.tests_passed || false,
          logs: iter.logs || []
        })),
        score_breakdown: job.result?.score ? {
          base_score: job.result.score.base_score || 100,
          speed_bonus: job.result.score.speed_bonus || 0,
          efficiency_penalty: job.result.score.efficiency_penalty || 0,
          final_score: job.result.score.final_score || 0,
          bonus_points: job.result.score.bonus_points || [],
          penalty_points: job.result.score.penalty_points || []
        } : null,
        summary: {
          total_iterations: job.result?.summary?.iterations || 0,
          total_fixes_applied: job.result?.summary?.fixes_applied || 0,
          branch_created: job.result?.summary?.branch || null,
          success: job.result?.summary?.success || false,
          overall_status: job.result?.overall_status || job.status || 'unknown'
        },
        recommendations: job.result?.recommendations || []
      };
      
      // Categorize errors as corrected/uncorrected
      if (job.result?.iterations) {
        const fixedFiles = new Set();
        job.result.iterations.forEach(iter => {
          iter.fixed_issues?.forEach(fix => {
            const fileMatch = fix.match(/in\s+(\S+)/);
            if (fileMatch) fixedFiles.add(fileMatch[1]);
          });
        });
        
        allErrors.forEach(err => {
          const errorFile = err.file || 'unknown';
          if (fixedFiles.has(errorFile)) {
            downloadData.errors_and_fixes.corrected_errors.push(err);
          } else {
            downloadData.errors_and_fixes.uncorrected_errors.push(err);
          }
        });
      }
      
      // Convert to JSON string with proper formatting
      const jsonString = JSON.stringify(downloadData, null, 2);
      
      // Create blob and download
      const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `healing-job-${jobId}-complete-results.json`;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, 100);
      
      toast.success(`Downloaded complete results with ${allErrors.length} errors!`);
      
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download results');
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    fetchJobStatus();
    toast.success('Refreshed job status');
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <SuccessIcon sx={{ color: '#10B981', fontSize: 40 }} />;
      case 'failed':
        return <ErrorIcon sx={{ color: '#EF4444', fontSize: 40 }} />;
      case 'processing':
        return <PendingIcon sx={{ color: '#F59E0B', fontSize: 40 }} />;
      default:
        return <PendingIcon sx={{ fontSize: 40 }} />;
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

  if (loading && !job) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2, textAlign: 'center' }}>Loading job status...</Typography>
      </Box>
    );
  }

  if (error || !job) {
    return (
      <Alert severity="error" sx={{ mt: 4 }}>
        {error || 'Job not found'}
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
        <Typography variant="h4">
          Job Status: {jobId}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Chip
            icon={getStatusIcon(job.status)}
            label={job.status.toUpperCase()}
            color={getStatusColor(job.status)}
            size="large"
            sx={{ fontSize: '1rem', py: 1 }}
          />
          <Button
            startIcon={<DownloadIcon />}
            onClick={downloadResultsAsJSON}
            variant="contained"
            color="primary"
          >
            Download JSON
          </Button>
          <Button
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            variant="outlined"
            disabled={loading}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {autoRefresh && job.status === 'processing' && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Job is processing... Auto-refreshing every 3 seconds
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Job Details */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Job Details
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Typography color="textSecondary" gutterBottom>
                  Repository
                </Typography>
                <Typography variant="body1" gutterBottom sx={{ wordBreak: 'break-all' }}>
                  {job.github_url || 'N/A'}
                </Typography>
              </Box>
              <Box sx={{ mt: 2 }}>
                <Typography color="textSecondary" gutterBottom>
                  Team
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {job.team_name || 'N/A'}
                </Typography>
              </Box>
              <Box sx={{ mt: 2 }}>
                <Typography color="textSecondary" gutterBottom>
                  Team Leader
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {job.team_leader || 'N/A'}
                </Typography>
              </Box>
              <Box sx={{ mt: 2 }}>
                <Typography color="textSecondary" gutterBottom>
                  Created
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                </Typography>
              </Box>
              <Box sx={{ mt: 2 }}>
                <Typography color="textSecondary" gutterBottom>
                  Last Updated
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {formatDistanceToNow(new Date(job.updated_at), { addSuffix: true })}
                </Typography>
              </Box>
              {job.result?.summary && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle1" gutterBottom>
                    Summary
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                    <Typography>Iterations:</Typography>
                    <Typography>{job.result.summary.iterations}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                    <Typography>Fixes Applied:</Typography>
                    <Typography>{job.result.summary.fixes_applied}</Typography>
                  </Box>
                  {job.result.summary.branch && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
                      <GitHubIcon fontSize="small" />
                      <Typography variant="body2" noWrap>
                        {job.result.summary.branch}
                      </Typography>
                    </Box>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Score Card */}
        {job.result?.score && (
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Score Breakdown
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={4}>
                    <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'background.default' }}>
                      <ScoreIcon sx={{ fontSize: 40, color: '#7C3AED', mb: 1 }} />
                      <Typography variant="h4">{job.result.score.final_score}</Typography>
                      <Typography color="textSecondary">Final Score</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={8}>
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Base Score: {job.result.score.base_score}
                      </Typography>
                      {job.result.score.bonus_points?.map((bonus, index) => (
                        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography color="success.main">+{bonus.points}</Typography>
                          <Typography>{bonus.reason}</Typography>
                        </Box>
                      ))}
                      {job.result.score.penalty_points?.map((penalty, index) => (
                        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography color="error.main">{penalty.points}</Typography>
                          <Typography>{penalty.reason}</Typography>
                        </Box>
                      ))}
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Healing Progress */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Healing Progress Timeline
              </Typography>
              
              {job.result?.iterations && job.result.iterations.length > 0 ? (
                <Stepper orientation="vertical" sx={{ mt: 2 }}>
                  {job.result.iterations.map((iteration, index) => (
                    <Step key={index} active={true} completed={iteration.tests_passed}>
                      <StepLabel
                        StepIconComponent={() => {
                          return iteration.tests_passed ? (
                            <SuccessIcon color="success" />
                          ) : iteration.failures_detected.length > 0 ? (
                            <ErrorIcon color="error" />
                          ) : (
                            <PendingIcon color="warning" />
                          );
                        }}
                      >
                        <Typography variant="subtitle1">
                          Iteration {iteration.iteration}
                        </Typography>
                      </StepLabel>
                      <StepContent>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" color="textSecondary">
                            Tests run: {iteration.tests_run?.join(', ') || 'N/A'}
                          </Typography>
                          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                            Detected {iteration.failures_detected.length} failures
                          </Typography>
                          {iteration.fixed_issues.length > 0 && (
                            <Box sx={{ mt: 1 }}>
                              <Typography variant="body2" color="success.main">
                                Fixed: {iteration.fixed_issues.join(', ')}
                              </Typography>
                            </Box>
                          )}
                          {iteration.failures_detected.map((failure, i) => (
                            <Paper key={i} sx={{ p: 2, mt: 1, bgcolor: 'background.default' }}>
                              <Typography variant="caption" display="block" sx={{ fontWeight: 'bold' }}>
                                Type: {failure.type}
                              </Typography>
                              <Typography variant="caption" display="block">
                                File: {Array.isArray(failure.file) ? failure.file.join(', ') : failure.file}
                              </Typography>
                              {failure.line && (
                                <Typography variant="caption" display="block">
                                  Line: {failure.line}
                                </Typography>
                              )}
                              <Typography variant="caption" display="block" color="error">
                                {failure.message}
                              </Typography>
                              {failure.llm_analysis && (
                                <Typography variant="caption" display="block" sx={{ mt: 1, fontStyle: 'italic' }}>
                                  LLM Analysis: {failure.llm_analysis}
                                </Typography>
                              )}
                              {failure.suggested_fix && (
                                <Typography variant="caption" display="block" sx={{ mt: 1, color: 'success.main' }}>
                                  Suggested Fix: {failure.suggested_fix}
                                </Typography>
                              )}
                            </Paper>
                          ))}
                          {iteration.logs && iteration.logs.length > 0 && (
                            <Box sx={{ mt: 2 }}>
                              <Typography variant="caption" display="block" sx={{ fontWeight: 'bold' }}>
                                Logs:
                              </Typography>
                              {iteration.logs.map((log, i) => (
                                <Typography key={i} variant="caption" display="block" sx={{ fontFamily: 'monospace' }}>
                                  {log}
                                </Typography>
                              ))}
                            </Box>
                          )}
                        </Box>
                      </StepContent>
                    </Step>
                  ))}
                </Stepper>
              ) : (
                <Typography color="textSecondary" sx={{ mt: 2 }}>
                  {job.status === 'processing' ? 'Processing...' : 'No iterations data available'}
                </Typography>
              )}

              {job.status === 'completed' && job.result?.success && (
                <Alert severity="success" sx={{ mt: 2 }}>
                  ✅ All issues have been successfully fixed! Check the created branch for details.
                </Alert>
              )}

              {job.status === 'failed' && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  ❌ Healing process failed. {job.result?.error || 'Please check the logs and try again.'}
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default JobStatus;