import React from 'react';
import {
  Container,
  Box,
  Typography,
  Button,
  Paper,
  Alert
} from '@mui/material';

const TestPage = () => {
  const [testResult, setTestResult] = React.useState(null);

  const testBackend = async () => {
    try {
      const response = await fetch('http://localhost:5000/health');
      const data = await response.json();
      setTestResult({ success: true, data });
    } catch (error) {
      setTestResult({ success: false, error: error.message });
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom color="primary">
          BillBox Test Page
        </Typography>
        
        <Typography variant="body1" paragraph>
          This is a test page to verify that the application is running correctly.
        </Typography>

        <Box sx={{ mb: 3 }}>
          <Button 
            variant="contained" 
            onClick={testBackend}
            sx={{ mr: 2 }}
          >
            Test Backend Connection
          </Button>
          
          <Button 
            variant="outlined" 
            onClick={() => window.location.href = '/login'}
          >
            Go to Login
          </Button>
        </Box>

        {testResult && (
          <Alert severity={testResult.success ? 'success' : 'error'} sx={{ mb: 2 }}>
            {testResult.success ? (
              <div>
                <strong>Backend is working!</strong>
                <pre>{JSON.stringify(testResult.data, null, 2)}</pre>
              </div>
            ) : (
              <div>
                <strong>Backend connection failed:</strong> {testResult.error}
              </div>
            )}
          </Alert>
        )}

        <Typography variant="h6" gutterBottom>
          Application Status:
        </Typography>
        
        <Box component="ul" sx={{ pl: 2 }}>
          <li>✅ React application is running</li>
          <li>✅ Material-UI is working</li>
          <li>✅ Routing is configured</li>
          <li>✅ Components are loading</li>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
          If you can see this page, the frontend is working correctly!
        </Typography>
      </Paper>
    </Container>
  );
};

export default TestPage;
