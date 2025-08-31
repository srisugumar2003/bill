import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Alert,
  CircularProgress
} from '@mui/material';
import { CheckCircle, Error, Refresh } from '@mui/icons-material';
import { testIntegration, testAPIConfig } from '../../utils/testIntegration';

const IntegrationStatus = () => {
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [apiConfig, setApiConfig] = useState(null);

  useEffect(() => {
    // Test API config on component mount
    const config = testAPIConfig();
    setApiConfig(config);
  }, []);

  const runTest = async () => {
    setStatus('testing');
    setResult(null);
    
    try {
      const testResult = await testIntegration();
      setResult(testResult);
      setStatus('completed');
    } catch (error) {
      setResult({
        success: false,
        message: 'Test failed with error',
        error: error.message
      });
      setStatus('error');
    }
  };

  const getStatusColor = () => {
    if (status === 'testing') return 'warning';
    if (result?.success) return 'success';
    if (result?.success === false) return 'error';
    return 'default';
  };

  const getStatusIcon = () => {
    if (status === 'testing') return <CircularProgress size={16} />;
    if (result?.success) return <CheckCircle />;
    if (result?.success === false) return <Error />;
    return null;
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" component="h2">
            Integration Status
          </Typography>
          <Button
            size="small"
            startIcon={<Refresh />}
            onClick={runTest}
            disabled={status === 'testing'}
          >
            Test Connection
          </Button>
        </Box>

        {apiConfig && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              API Configuration:
            </Typography>
            <Chip 
              label={`Base URL: ${apiConfig.baseURL}`} 
              size="small" 
              variant="outlined" 
              sx={{ mr: 1 }}
            />
            <Chip 
              label={`Env: ${apiConfig.environment}`} 
              size="small" 
              variant="outlined"
            />
          </Box>
        )}

        {status !== 'idle' && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Chip
              icon={getStatusIcon()}
              label={status === 'testing' ? 'Testing...' : (result?.success ? 'Connected' : 'Disconnected')}
              color={getStatusColor()}
              size="small"
            />
          </Box>
        )}

        {result && (
          <Alert 
            severity={result.success ? 'success' : 'error'}
            sx={{ mt: 1 }}
          >
            <Typography variant="body2">
              {result.message}
            </Typography>
            {result.error && (
              <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                Error: {result.error}
              </Typography>
            )}
          </Alert>
        )}

        <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
          This component tests the connection between frontend and backend. 
          Click "Test Connection" to verify integration.
        </Typography>
      </CardContent>
    </Card>
  );
};

export default IntegrationStatus;
