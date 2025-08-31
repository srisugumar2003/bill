import React, { useState, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  LinearProgress,
  Alert,
  Chip,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  CloudUpload,
  Description,
  Image,
  PictureAsPdf,
  Close,
  CheckCircle,
  Error,
  Info
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { format } from 'date-fns';
import api from '../../services/api';

const BillUpload = ({ onUploadSuccess, categories = [] }) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [ocrResults, setOcrResults] = useState({});
  const [showOcrDialog, setShowOcrDialog] = useState(false);
  const [billData, setBillData] = useState({
    description: '',
    amount: '',
    vendor: '',
    billDate: '',
    dueDate: '',
    categoryId: '',
    notes: ''
  });

  const onDrop = useCallback((acceptedFiles) => {
    setError(null);
    setSuccess(null);
    
    const newFiles = acceptedFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      status: 'pending',
      progress: 0
    }));
    
    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif'],
      'application/pdf': ['.pdf']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true
  });

  const removeFile = (fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
    setOcrResults(prev => {
      const newResults = { ...prev };
      delete newResults[fileId];
      return newResults;
    });
  };

  const handleInputChange = (field, value) => {
    setBillData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const uploadFile = async (fileItem) => {
    try {
      const formData = new FormData();
      formData.append('file', fileItem.file);
      
      // Add bill data if available
      if (billData.description) formData.append('description', billData.description);
      if (billData.categoryId) formData.append('categoryId', billData.categoryId);
      if (billData.dueDate) formData.append('dueDate', billData.dueDate);

      const response = await api.post('/bills/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
          
          setFiles(prev => prev.map(f => 
            f.id === fileItem.id 
              ? { ...f, progress, status: 'uploading' }
              : f
          ));
        }
      });

      // Store OCR results
      if (response.data.ocrData) {
        setOcrResults(prev => ({
          ...prev,
          [fileItem.id]: response.data.ocrData
        }));
      }

      setFiles(prev => prev.map(f => 
        f.id === fileItem.id 
          ? { ...f, status: 'success', progress: 100 }
          : f
      ));

      return response.data.bill;
    } catch (error) {
      console.error('Upload error:', error);
      setFiles(prev => prev.map(f => 
        f.id === fileItem.id 
          ? { ...f, status: 'error', error: error.response?.data?.error || 'Upload failed' }
          : f
      ));
      throw error;
    }
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      setError('Please select files to upload');
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const uploadPromises = files
        .filter(f => f.status === 'pending')
        .map(uploadFile);

      const results = await Promise.all(uploadPromises);
      
      setSuccess(`Successfully uploaded ${results.length} bill(s)`);
      
      // Reset form
      setBillData({
        description: '',
        amount: '',
        vendor: '',
        billDate: '',
        dueDate: '',
        categoryId: '',
        notes: ''
      });

      // Call success callback
      if (onUploadSuccess) {
        onUploadSuccess(results);
      }

      // Clear files after a delay
      setTimeout(() => {
        setFiles([]);
        setOcrResults({});
      }, 3000);

    } catch (error) {
      setError('Some files failed to upload. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const getFileIcon = (file) => {
    if (file.type.startsWith('image/')) {
      return <Image color="primary" />;
    } else if (file.type === 'application/pdf') {
      return <PictureAsPdf color="error" />;
    }
    return <Description />;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle color="success" />;
      case 'error':
        return <Error color="error" />;
      case 'uploading':
        return <LinearProgress variant="determinate" value={uploadProgress} />;
      default:
        return <Info color="action" />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Box>
      {/* Upload Area */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Upload Bills
          </Typography>
          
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
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: 'primary.main',
                backgroundColor: 'action.hover'
              }
            }}
          >
            <input {...getInputProps()} />
            <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              or click to select files
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Supports: JPG, PNG, GIF, PDF (Max: 10MB each)
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Bill Information Form */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Bill Information (Optional)
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Description"
                value={billData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Enter bill description"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Vendor"
                value={billData.vendor}
                onChange={(e) => handleInputChange('vendor', e.target.value)}
                placeholder="Enter vendor name"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Amount"
                type="number"
                value={billData.amount}
                onChange={(e) => handleInputChange('amount', e.target.value)}
                placeholder="0.00"
                InputProps={{
                  startAdornment: '₹'
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={billData.categoryId}
                  label="Category"
                  onChange={(e) => handleInputChange('categoryId', e.target.value)}
                >
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.id}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Bill Date"
                type="date"
                value={billData.billDate}
                onChange={(e) => handleInputChange('billDate', e.target.value)}
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Due Date"
                type="date"
                value={billData.dueDate}
                onChange={(e) => handleInputChange('dueDate', e.target.value)}
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                multiline
                rows={2}
                value={billData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="Additional notes..."
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* File List */}
      {files.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Selected Files ({files.length})
            </Typography>
            <List>
              {files.map((fileItem, index) => (
                <React.Fragment key={fileItem.id}>
                  <ListItem>
                    <ListItemIcon>
                      {getFileIcon(fileItem.file)}
                    </ListItemIcon>
                    <ListItemText
                      primary={fileItem.file.name}
                      secondary={`${formatFileSize(fileItem.file.size)} • ${format(new Date(fileItem.file.lastModified), 'MMM dd, yyyy')}`}
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {fileItem.status === 'error' && (
                        <Chip
                          label="Error"
                          color="error"
                          size="small"
                          icon={<Error />}
                        />
                      )}
                      {fileItem.status === 'success' && (
                        <Chip
                          label="Success"
                          color="success"
                          size="small"
                          icon={<CheckCircle />}
                        />
                      )}
                      {ocrResults[fileItem.id] && (
                        <Button
                          size="small"
                          onClick={() => setShowOcrDialog(fileItem.id)}
                        >
                          View OCR
                        </Button>
                      )}
                      <IconButton
                        size="small"
                        onClick={() => removeFile(fileItem.id)}
                        disabled={fileItem.status === 'uploading'}
                      >
                        <Close />
                      </IconButton>
                    </Box>
                  </ListItem>
                  {fileItem.status === 'uploading' && (
                    <Box sx={{ px: 2, pb: 1 }}>
                      <LinearProgress variant="determinate" value={fileItem.progress} />
                    </Box>
                  )}
                  {index < files.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </CardContent>
        </Card>
      )}

      {/* Upload Button */}
      {files.length > 0 && (
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button
            variant="outlined"
            onClick={() => {
              setFiles([]);
              setOcrResults({});
              setError(null);
              setSuccess(null);
            }}
            disabled={uploading}
          >
            Clear All
          </Button>
          <Button
            variant="contained"
            onClick={handleUpload}
            disabled={uploading || files.filter(f => f.status === 'pending').length === 0}
            startIcon={uploading ? <LinearProgress size={20} /> : <CloudUpload />}
          >
            {uploading ? 'Uploading...' : `Upload ${files.filter(f => f.status === 'pending').length} File(s)`}
          </Button>
        </Box>
      )}

      {/* Messages */}
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert severity="success" sx={{ mt: 2 }}>
          {success}
        </Alert>
      )}

      {/* OCR Results Dialog */}
      <Dialog
        open={!!showOcrDialog}
        onClose={() => setShowOcrDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          OCR Results
          <IconButton
            onClick={() => setShowOcrDialog(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {showOcrDialog && ocrResults[showOcrDialog] && (
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Extracted Information:
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Vendor:
                  </Typography>
                  <Typography variant="body1">
                    {ocrResults[showOcrDialog].vendor || 'Not detected'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Amount:
                  </Typography>
                  <Typography variant="body1">
                    {ocrResults[showOcrDialog].amount ? `₹${ocrResults[showOcrDialog].amount}` : 'Not detected'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Date:
                  </Typography>
                  <Typography variant="body1">
                    {ocrResults[showOcrDialog].date ? format(new Date(ocrResults[showOcrDialog].date), 'MMM dd, yyyy') : 'Not detected'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Invoice Number:
                  </Typography>
                  <Typography variant="body1">
                    {ocrResults[showOcrDialog].invoiceNumber || 'Not detected'}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Confidence Score:
                  </Typography>
                  <Typography variant="body1">
                    {ocrResults[showOcrDialog].confidence}%
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowOcrDialog(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BillUpload;
