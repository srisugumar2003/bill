import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  Alert,
  CircularProgress,
  Fab,
  Tooltip
} from '@mui/material';
import {
  Add,
  Search,
  FilterList,
  Download,
  Edit,
  Delete,
  Receipt,
  CheckCircle,
  Warning,
  CloudUpload
} from '@mui/icons-material';
import { format } from 'date-fns';
import BillUpload from '../components/bills/BillUpload';
import api from '../services/api';

const Bills = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [categories, setCategories] = useState([]);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [showBillDialog, setShowBillDialog] = useState(false);

  useEffect(() => {
    fetchBills();
    fetchCategories();
  }, []);

  const fetchBills = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bills');
      setBills(response.data.bills || []);
    } catch (error) {
      console.error('Failed to fetch bills:', error);
      setError('Failed to load bills');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const handleUploadSuccess = (uploadedBills) => {
    setShowUploadDialog(false);
    fetchBills(); // Refresh the bills list
  };

  const handleDownload = async (bill) => {
    try {
      const response = await api.get(`/bills/${bill.id}/download`);
      const link = document.createElement('a');
      link.href = response.data.downloadUrl;
      link.download = bill.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleDelete = async (billId) => {
    if (window.confirm('Are you sure you want to delete this bill?')) {
      try {
        await api.delete(`/bills/${billId}`);
        fetchBills(); // Refresh the list
      } catch (error) {
        console.error('Delete failed:', error);
      }
    }
  };

  const handleStatusChange = async (billId, newStatus) => {
    try {
      await api.put(`/bills/${billId}`, { status: newStatus, isPaid: newStatus === 'paid' });
      fetchBills(); // Refresh the list
    } catch (error) {
      console.error('Status update failed:', error);
    }
  };

  const filteredBills = bills.filter(bill => {
    const matchesSearch = bill.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         bill.vendor?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         bill.fileName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || bill.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || bill.category === categoryFilter;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'overdue':
        return 'error';
      default:
        return 'default';
    }
  };

  const getCategoryName = (category) => {
    if (!category) return 'Uncategorized';
    const categoryObj = categories.find(cat => cat.id === category || cat.name === category);
    return categoryObj ? categoryObj.name : category;
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h4" component="h1">
            Bills
          </Typography>
          <Button
            variant="contained"
            onClick={() => setShowUploadDialog(true)}
          >
            Upload Bill
          </Button>
        </Box>

        {/* Filters */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              placeholder="Search bills..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
              }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="paid">Paid</MenuItem>
                <MenuItem value="overdue">Overdue</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={categoryFilter}
                label="Category"
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <MenuItem value="all">All Categories</MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Bills Grid */}
      {filteredBills.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Receipt sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No bills found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {searchTerm || statusFilter !== 'all' || categoryFilter !== 'all' 
                ? 'Try adjusting your filters' 
                : 'Upload your first bill to get started'}
            </Typography>
            {!searchTerm && statusFilter === 'all' && categoryFilter === 'all' && (
              <Button
                variant="contained"
                startIcon={<CloudUpload />}
                onClick={() => setShowUploadDialog(true)}
              >
                Upload First Bill
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {filteredBills.map((bill) => (
            <Grid item xs={12} sm={6} md={4} key={bill.id}>
              <Card 
                sx={{ 
                  height: '100%',
                  cursor: 'pointer',
                  '&:hover': {
                    boxShadow: 4,
                    transform: 'translateY(-2px)',
                    transition: 'all 0.2s ease'
                  }
                }}
                onClick={() => {
                  setSelectedBill(bill);
                  setShowBillDialog(true);
                }}
              >
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                    <Box>
                      <Typography variant="h6" component="h3" gutterBottom>
                        {bill.description || bill.vendor || 'Untitled Bill'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {bill.vendor || 'Not Detected'}
                      </Typography>
                    </Box>
                    <Chip
                      label={bill.status}
                      color={getStatusColor(bill.status)}
                      size="small"
                    />
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="h5" color="primary" fontWeight="bold">
                      {bill.amount ? `₹${bill.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'Not Detected'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {bill.date ? format(new Date(bill.date), 'MMM dd, yyyy') : 'Not Detected'}
                    </Typography>
                  </Box>

                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Chip



label={getCategoryName(bill.category)}
                      size="small"
                      variant="outlined"
                    />
                    <Box>
                      <Tooltip title="Download">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownload(bill);
                          }}
                        >
                          <Download />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(bill.id);
                          }}
                        >
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Upload Dialog */}
      <Dialog
        open={showUploadDialog}
        onClose={() => setShowUploadDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Upload Bills
        </DialogTitle>
        <DialogContent>
          <BillUpload
            onUploadSuccess={handleUploadSuccess}
            categories={categories}
          />
        </DialogContent>
      </Dialog>

      {/* Bill Details Dialog */}
      <Dialog
        open={showBillDialog}
        onClose={() => setShowBillDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Bill Details
        </DialogTitle>
        <DialogContent>
          {selectedBill && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {selectedBill.description || 'Untitled Bill'}
              </Typography>
              
              <List>
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      <Receipt />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary="Vendor"
                    secondary={selectedBill.vendor || 'Not Detected'}
                  />
                </ListItem>
                
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'success.main' }}>
                      <CheckCircle />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary="Amount"
                    secondary={`₹${selectedBill.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}`}
                  />
                </ListItem>
                
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'info.main' }}>
                      <Warning />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary="Status"
                    secondary={
                      <Chip
                        label={selectedBill.status}
                        color={getStatusColor(selectedBill.status)}
                        size="small"
                      />
                    }
                  />
                </ListItem>
                
                {selectedBill.date && (
                  <ListItem>
                    <ListItemText
                      primary="Bill Date"
                      secondary={format(new Date(selectedBill.date), 'MMM dd, yyyy')}
                    />
                  </ListItem>
                )}
                
                <ListItem>
                  <ListItemText
                    primary="Category"
                    secondary={getCategoryName(selectedBill.category)}
                  />
                </ListItem>
                
                {selectedBill.metadata?.invoiceNumber && (
                  <ListItem>
                    <ListItemText
                      primary="Invoice Number"
                      secondary={selectedBill.metadata.invoiceNumber}
                    />
                  </ListItem>
                )}
                
                {selectedBill.metadata?.ocrConfidence && (
                  <ListItem>
                    <ListItemText
                      primary="OCR Confidence"
                      secondary={`${selectedBill.metadata.ocrConfidence}%`}
                    />
                  </ListItem>
                )}
              </List>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowBillDialog(false)}>
            Close
          </Button>
          {selectedBill && (
            <>
              <Button
                onClick={() => handleDownload(selectedBill)}
                startIcon={<Download />}
              >
                Download
              </Button>
              <Button
                onClick={() => {
                  handleStatusChange(selectedBill.id, selectedBill.status === 'paid' ? 'pending' : 'paid');
                  setShowBillDialog(false);
                }}
                color={selectedBill.status === 'paid' ? 'warning' : 'success'}
              >
                {selectedBill.status === 'paid' ? 'Mark Unpaid' : 'Mark Paid'}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>


    </Container>
  );
};

export default Bills;
