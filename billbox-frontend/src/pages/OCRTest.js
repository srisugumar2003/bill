import React from 'react';
import { Container, Typography, Box } from '@mui/material';
import OCRUpload from '../components/bills/OCRUpload';

const OCRTest = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom align="center">
          Bill OCR Test
        </Typography>
        <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 4 }}>
          Test the OCR data extraction feature by uploading bill images or PDFs
        </Typography>
        
        <OCRUpload />
      </Box>
    </Container>
  );
};

export default OCRTest;
