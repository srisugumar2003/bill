import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Paper,
  Alert,
  Divider
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';

const LoginDebug = () => {
  const { user, isAuthenticated, loading, login } = useAuth();
  const [testResult, setTestResult] = useState(null);

  const testLogin = async () => {
    try {
      console.log('=== LOGIN DEBUG TEST ===');
      console.log('Before login - isAuthenticated:', isAuthenticated, 'user:', user);
      
      // Test with a non-existent user to show the new system
      const result = await login('test@example.com', 'test123');
      console.log('Login result:', result);
      
      setTestResult({
        success: result.success,
        message: result.success ? 'Login successful!' : result.error,
        timestamp: new Date().toISOString()
      });
      
      console.log('After login - isAuthenticated:', isAuthenticated, 'user:', user);
    } catch (error) {
      console.error('Test login error:', error);
      setTestResult({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  };

  const checkAuthState = () => {
    const token = localStorage.getItem('token');
    console.log('=== AUTH STATE CHECK ===');
    console.log('localStorage token:', token);
    console.log('AuthContext user:', user);
    console.log('AuthContext isAuthenticated:', isAuthenticated);
    console.log('AuthContext loading:', loading);
  };

  return (
    <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
             <Typography variant="h6" gutterBottom>
         🔧 Login Debug Panel (No Demo Accounts)
       </Typography>
      
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Current Auth State:
        </Typography>
        <Typography variant="body2">
          • isAuthenticated: {isAuthenticated ? '✅ true' : '❌ false'}
        </Typography>
        <Typography variant="body2">
          • loading: {loading ? '⏳ true' : '✅ false'}
        </Typography>
        <Typography variant="body2">
          • user: {user ? `✅ ${user.name} (${user.email})` : '❌ null'}
        </Typography>
        <Typography variant="body2">
          • token: {localStorage.getItem('token') ? '✅ present' : '❌ missing'}
        </Typography>
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <Button 
          variant="contained" 
          onClick={testLogin}
          size="small"
        >
          Test Login
        </Button>
        
        <Button 
          variant="outlined" 
          onClick={checkAuthState}
          size="small"
        >
          Check Auth State
        </Button>
      </Box>

      {testResult && (
        <Alert severity={testResult.success ? 'success' : 'error'} sx={{ mt: 2 }}>
          <Typography variant="body2">
            <strong>Test Result:</strong> {testResult.message}
          </Typography>
          <Typography variant="caption" display="block">
            {testResult.timestamp}
          </Typography>
        </Alert>
      )}

      <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
        Check browser console (F12) for detailed logs
      </Typography>
    </Paper>
  );
};

export default LoginDebug;
