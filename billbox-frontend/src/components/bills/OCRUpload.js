import React, { useState, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  LinearProgress,
  Alert,
  Grid,
  TextField,
  Paper,
  Divider,
  Chip
} from '@mui/material';
import {
  CloudUpload,
  Description,
  Image,
  PictureAsPdf,
  CheckCircle,
  Error,
  Info,
  Receipt
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import api from '../../services/api';

const OCRUpload = () => {
  const [file, setFile] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const onDrop = useCallback((acceptedFiles) => {
    setError(null);
    setResult(null);
    
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png'],
      'application/pdf': ['.pdf']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false
  });

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setProcessing(true);
    setProgress(0);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await api.post('/ocr/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });

      clearInterval(progressInterval);
      setProgress(100);

      setResult(response.data);
      
      // Reset progress after showing result
      setTimeout(() => setProgress(0), 1000);

    } catch (error) {
      console.error('OCR upload error:', error);
      setError(error.response?.data?.error || 'Failed to process file');
      setProgress(0);
    } finally {
      setProcessing(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setResult(null);
    setError(null);
    setProgress(0);
  };

  const getFileIcon = (mimeType) => {
    if (mimeType.startsWith('image/')) {
      return <Image color="primary" />;
    } else if (mimeType === 'application/pdf') {
      return <PictureAsPdf color="error" />;
    }
    return <Description color="action" />;
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
      <Typography variant="h4" gutterBottom align="center">
        Bill OCR Data Extraction
      </Typography>
      
      <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 4 }}>
        Upload a bill (PNG, JPG, or PDF) to extract key information using AI-powered OCR
      </Typography>

      {/* Upload Area */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box
            {...getRootProps()}
            sx={{
              border: '2px dashed',
              borderColor: isDragActive ? 'primary.main' : 'grey.300',
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              cursor: 'pointer',
              backgroundColor: isDragActive ? 'action.hover' : 'background.paper',
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                borderColor: 'primary.main',
                backgroundColor: 'action.hover'
              }
            }}
          >
            <input {...getInputProps()} />
            <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              {isDragActive ? 'Drop the file here' : 'Drag & drop a bill file here'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              or click to select a file
            </Typography>
            <Typography variant="caption" display="block" sx={{ mt: 1 }}>
              Supports: JPEG, PNG, PDF (max 10MB)
            </Typography>
          </Box>

          {/* Selected File */}
          {file && (
            <Paper sx={{ p: 2, mt: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
              {getFileIcon(file.type)}
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="body2" fontWeight="medium">
                  {file.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </Typography>
              </Box>
              <Button
                size="small"
                variant="outlined"
                onClick={resetForm}
                disabled={processing}
              >
                Remove
              </Button>
            </Paper>
          )}

          {/* Progress Bar */}
          {processing && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress 
                variant="determinate" 
                value={progress} 
                sx={{ height: 8, borderRadius: 4 }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Processing... {progress}%
              </Typography>
            </Box>
          )}

          {/* Upload Button */}
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Button
              variant="contained"
              size="large"
              onClick={handleUpload}
              disabled={!file || processing}
              startIcon={<Receipt />}
              sx={{ minWidth: 200 }}
            >
              {processing ? 'Processing...' : 'Extract Data'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Error Message */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Results */}
      {result && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <CheckCircle color="success" sx={{ mr: 1 }} />
              <Typography variant="h6">
                Extracted Data
              </Typography>
            </Box>

            <Grid container spacing={3}>
              {/* Extracted Fields */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom fontWeight="medium">
                  Bill Information
                </Typography>
                
                <Box sx={{ space: 2 }}>
                  <TextField
                    fullWidth
                    label="Vendor/Company Name"
                    value={result.data.name || 'Not found'}
                    margin="normal"
                    InputProps={{ readOnly: true }}
                  />
                  
                  <TextField
                    fullWidth
                    label="Date"
                    value={result.data.date || 'Not found'}
                    margin="normal"
                    InputProps={{ readOnly: true }}
                  />
                  
                  <TextField
                    fullWidth
                    label="Amount"
                    value={result.data.amount ? `$${result.data.amount.toFixed(2)}` : 'Not found'}
                    margin="normal"
                    InputProps={{ readOnly: true }}
                  />
                  
                  <TextField
                    fullWidth
                    label="Invoice Number"
                    value={result.data.invoiceNumber || 'Not found'}
                    margin="normal"
                    InputProps={{ readOnly: true }}
                  />
                </Box>
              </Grid>

              {/* OCR Details */}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom fontWeight="medium">
                  OCR Details
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  <Chip 
                    label={`Confidence: ${result.ocr.confidence}%`}
                    color={result.ocr.confidence > 80 ? 'success' : result.ocr.confidence > 60 ? 'warning' : 'error'}
                    variant="outlined"
                  />
                </Box>

                <Typography variant="body2" color="text.secondary" gutterBottom>
                  File: {result.fileInfo.originalName}
                </Typography>
                
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Size: {(result.fileInfo.size / 1024 / 1024).toFixed(2)} MB
                </Typography>

                <Divider sx={{ my: 2 }} />

                <Typography variant="subtitle2" gutterBottom>
                  Extracted Text (Preview)
                </Typography>
                <Paper 
                  variant="outlined" 
                  sx={{ 
                    p: 2, 
                    maxHeight: 200, 
                    overflow: 'auto',
                    backgroundColor: 'grey.50'
                  }}
                >
                  <Typography variant="body2" fontFamily="monospace">
                    {result.ocr.text || 'No text extracted'}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Button
                variant="outlined"
                onClick={resetForm}
                startIcon={<CloudUpload />}
              >
                Upload Another File
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default OCRUpload;
