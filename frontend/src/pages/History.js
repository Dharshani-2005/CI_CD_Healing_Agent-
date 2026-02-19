import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  TextField,
  InputAdornment,
  Pagination,
  IconButton,
} from '@mui/material';
import {
  Search as SearchIcon,
  Visibility as ViewIcon,
  Refresh as RefreshIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Pending as PendingIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const History = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchJobs();
  }, [page]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      // Fetch from backend API
      const response = await axios.get(`${API_URL}/api/jobs`);
      
      let allJobs = response.data.jobs || [];
      
      // Filter by search term
      if (searchTerm) {
        allJobs = allJobs.filter(
          (job) =>
            (job.github_url && job.github_url.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (job.team_name && job.team_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (job.job_id && job.job_id.toLowerCase().includes(searchTerm.toLowerCase()))
        );
      }
      
      // Add computed fields
      allJobs = allJobs.map(job => ({
        ...job,
        repo: job.github_url || 'N/A',
        score: job.result?.score?.final_score || null,
        branch: job.result?.summary?.branch || null
      }));

      setJobs(allJobs);
      setTotalPages(Math.ceil(allJobs.length / 10));
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
      setJobs([]);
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

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Job History
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Jobs
              </Typography>
              <Typography variant="h3">{jobs.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Successful
              </Typography>
              <Typography variant="h3" sx={{ color: '#10B981' }}>
                {jobs.filter((j) => j.status === 'completed').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Failed
              </Typography>
              <Typography variant="h3" sx={{ color: '#EF4444' }}>
                {jobs.filter((j) => j.status === 'failed').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <TextField
            fullWidth
            placeholder="Search by repository, team name, or job ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                fetchJobs();
              }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Job ID</TableCell>
                  <TableCell>Repository</TableCell>
                  <TableCell>Team</TableCell>
                  <TableCell>Leader</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Score</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {jobs.map((job) => (
                  <TableRow key={job.job_id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                        {job.job_id}
                      </Typography>
                    </TableCell>
                    <TableCell>{job.repo}</TableCell>
                    <TableCell>{job.team_name || 'N/A'}</TableCell>
                    <TableCell>{job.team_leader || 'N/A'}</TableCell>
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(job.status)}
                        label={job.status}
                        size="small"
                        color={getStatusColor(job.status)}
                      />
                    </TableCell>
                    <TableCell>
                      {job.score ? (
                        <Chip
                          label={job.score}
                          size="small"
                          color={job.score >= 80 ? 'success' : job.score >= 50 ? 'warning' : 'error'}
                        />
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell>
                      {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/status/${job.job_id}`)}
                      >
                        <ViewIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
            <Button
              startIcon={<RefreshIcon />}
              onClick={fetchJobs}
            >
              Refresh
            </Button>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(e, value) => setPage(value)}
              color="primary"
            />
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default History;
