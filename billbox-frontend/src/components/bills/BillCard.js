import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Box,
  Avatar,
} from '@mui/material';
import {
  MoreVert,
  Receipt,
  Edit,
  Delete,
  Download,
  Visibility,
} from '@mui/icons-material';

const BillCard = ({ bill, onDelete, onEdit }) => {
  const [anchorEl, setAnchorEl] = useState(null);

  // Add null checks and default values
  if (!bill) {
    return null;
  }

  const {
    id = '',
    vendor = 'Unknown Vendor',
    amount = 0,
    date = new Date(),
    category = 'Other',
    description = '',
    signedUrl = null,
  } = bill;

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDownload = () => {
    if (signedUrl) {
      window.open(signedUrl, '_blank');
    }
    handleMenuClose();
  };

  const handleEdit = () => {
    onEdit?.(bill);
    handleMenuClose();
  };

  const handleDelete = () => {
    if (id) {
      onDelete?.(id);
    }
    handleMenuClose();
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Food & Dining': '#FF6B6B',
      'Transportation': '#4ECDC4',
      'Shopping': '#45B7D1',
      'Entertainment': '#96CEB4',
      'Bills & Utilities': '#FFEAA7',
      'Healthcare': '#DDA0DD',
      'Education': '#98D8C8',
      'Travel': '#F7DC6F',
      'Other': '#BDC3C7',
    };
    return colors[category] || '#BDC3C7';
  };

  const formatDate = (date) => {
    try {
      return new Date(date).toLocaleDateString();
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const formatAmount = (amount) => {
    try {
      return `₹${parseFloat(amount || 0).toLocaleString()}`;
    } catch (error) {
      return '₹0';
    }
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
          <Avatar
            sx={{ 
              bgcolor: getCategoryColor(category),
              width: 40,
              height: 40,
            }}
          >
            <Receipt />
          </Avatar>
          <IconButton size="small" onClick={handleMenuOpen}>
            <MoreVert />
          </IconButton>
        </Box>

        <Typography variant="h6" component="h2" gutterBottom noWrap>
          {vendor}
        </Typography>

        <Typography variant="h5" color="primary" gutterBottom>
          {formatAmount(amount)}
        </Typography>

        <Chip
          label={category}
          size="small"
          sx={{
            backgroundColor: getCategoryColor(category),
            color: 'white',
            mb: 1,
          }}
        />

        <Typography variant="body2" color="text.secondary">
          {formatDate(date)}
        </Typography>

        {description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 1,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {description}
          </Typography>
        )}
      </CardContent>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {signedUrl && (
          <MenuItem onClick={handleDownload}>
            <Visibility sx={{ mr: 1 }} /> View
          </MenuItem>
        )}
        <MenuItem onClick={handleEdit}>
          <Edit sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem onClick={handleDownload} disabled={!signedUrl}>
          <Download sx={{ mr: 1 }} /> Download
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <Delete sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>
    </Card>
  );
};

export default BillCard;
