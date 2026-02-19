import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Grid,
  Alert,
  LinearProgress,
  Paper,
} from '@mui/material';
import {
  GitHub as GitHubIcon,
  Send as SendIcon,
  CheckCircle as CheckIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const steps = ['Repository Details', 'Team Information', 'Review & Submit'];

const HealingRequest = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    githubUrl: '',
    teamName: '',
    teamLeader: '',
    retryLimit: 5,
  });
  const [errors, setErrors] = useState({});

  const validateGithubUrl = (url) => {
    const pattern = /^https?:\/\/github\.com\/[\w-]+\/[\w.-]+\/?$/;
    return pattern.test(url);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 0) {
      if (!formData.githubUrl) {
        newErrors.githubUrl = 'GitHub URL is required';
      } else if (!validateGithubUrl(formData.githubUrl)) {
        newErrors.githubUrl = 'Invalid GitHub URL format';
      }
    } else if (step === 1) {
      if (!formData.teamName) {
        newErrors.teamName = 'Team name is required';
      }
      if (!formData.teamLeader) {
        newErrors.teamLeader = 'Team leader name is required';
      }
      if (formData.retryLimit < 1 || formData.retryLimit > 10) {
        newErrors.retryLimit = 'Retry limit must be between 1 and 10';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(1)) return;

    setLoading(true);
    
    try {
      const response = await axios.post(`${API_URL}/api/heal`, {
        github_url: formData.githubUrl,
        team_name: formData.teamName,
        team_leader: formData.teamLeader,
        retry_limit: formData.retryLimit,
      });

      toast.success('Healing job started successfully!');
      navigate(`/status/${response.data.job_id}`);
    } catch (error) {
      console.error('Failed to start healing job:', error);
      toast.error(error.response?.data?.detail || 'Failed to start healing job');
    } finally {
      setLoading(false);
    }
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Enter Repository Details
            </Typography>
            <TextField
              fullWidth
              label="GitHub Repository URL"
              name="githubUrl"
              value={formData.githubUrl}
              onChange={handleInputChange}
              error={!!errors.githubUrl}
              helperText={errors.githubUrl || 'e.g., https://github.com/username/repo'}
              margin="normal"
              InputProps={{
                startAdornment: <GitHubIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
            <Alert severity="info" sx={{ mt: 2 }}>
              Make sure the repository is public or you have provided access token in environment variables.
            </Alert>
          </Box>
        );
      
      case 1:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Team Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Team Name"
                  name="teamName"
                  value={formData.teamName}
                  onChange={handleInputChange}
                  error={!!errors.teamName}
                  helperText={errors.teamName}
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Team Leader Name"
                  name="teamLeader"
                  value={formData.teamLeader}
                  onChange={handleInputChange}
                  error={!!errors.teamLeader}
                  helperText={errors.teamLeader}
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  type="number"
                  label="Retry Limit"
                  name="retryLimit"
                  value={formData.retryLimit}
                  onChange={handleInputChange}
                  error={!!errors.retryLimit}
                  helperText={errors.retryLimit || 'Number of healing attempts (1-10)'}
                  margin="normal"
                  inputProps={{ min: 1, max: 10 }}
                />
              </Grid>
            </Grid>
          </Box>
        );
      
      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Review Your Request
            </Typography>
            <Paper sx={{ p: 3, bgcolor: 'background.default' }}>
              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <Typography color="textSecondary">Repository:</Typography>
                </Grid>
                <Grid item xs={8}>
                  <Typography>{formData.githubUrl}</Typography>
                </Grid>
                
                <Grid item xs={4}>
                  <Typography color="textSecondary">Team Name:</Typography>
                </Grid>
                <Grid item xs={8}>
                  <Typography>{formData.teamName}</Typography>
                </Grid>
                
                <Grid item xs={4}>
                  <Typography color="textSecondary">Team Leader:</Typography>
                </Grid>
                <Grid item xs={8}>
                  <Typography>{formData.teamLeader}</Typography>
                </Grid>
                
                <Grid item xs={4}>
                  <Typography color="textSecondary">Retry Limit:</Typography>
                </Grid>
                <Grid item xs={8}>
                  <Typography>{formData.retryLimit}</Typography>
                </Grid>

                <Grid item xs={12}>
                  <Alert severity="success" icon={<CheckIcon />}>
                    Branch will be created as: {formData.teamName?.toUpperCase().replace(/ /g, '_')}_{formData.teamLeader?.toUpperCase().replace(/ /g, '_')}_AI_Fix
                  </Alert>
                </Grid>
              </Grid>
            </Paper>
          </Box>
        );
      
      default:
        return 'Unknown step';
    }
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', mt: 4 }}>
      <Card>
        <CardContent>
          <Typography variant="h4" gutterBottom align="center">
            Start Autonomous Healing
          </Typography>
          <Typography variant="body1" color="textSecondary" align="center" sx={{ mb: 4 }}>
            Let our AI agents automatically detect and fix issues in your repository
          </Typography>

          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {loading && <LinearProgress sx={{ mb: 2 }} />}

          {getStepContent(activeStep)}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
            >
              Back
            </Button>
            <Box>
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  onClick={handleSubmit}
                  disabled={loading}
                  endIcon={<SendIcon />}
                >
                  Start Healing
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                >
                  Next
                </Button>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default HealingRequest;