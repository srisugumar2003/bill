const express = require('express');
const multer = require('multer');
const ocrService = require('../services/ocrService');

const router = express.Router();

// Configure multer for file upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/pdf'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and PDF files are allowed'), false);
    }
  }
});

// OCR Upload endpoint - extracts data without saving to database
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    console.log(`Processing file: ${req.file.originalname} (${req.file.mimetype})`);

    // Process OCR
    const ocrData = await ocrService.processBillFile(req.file.buffer, req.file.mimetype);

    // Extract the required fields using enhanced regex patterns
    const extractedData = extractBillFields(ocrData.text);

    res.json({
      success: true,
      message: 'OCR processing completed',
      data: {
        name: extractedData.name,
        date: extractedData.date,
        amount: extractedData.amount,
        vendor: extractedData.vendor || extractedData.name,
        invoiceNumber: extractedData.invoiceNumber
      },
      ocr: {
        text: ocrData.text.substring(0, 500), // First 500 characters
        confidence: ocrData.confidence
      },
      fileInfo: {
        originalName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype
      }
    });

  } catch (error) {
    console.error('OCR upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process file',
      details: error.message
    });
  }
});

// Enhanced field extraction function
function extractBillFields(text) {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line);
  
  let name = null;
  let date = null;
  let amount = null;
  let vendor = null;
  let invoiceNumber = null;

  // Enhanced name/vendor extraction patterns
  const namePatterns = [
    /(?:name|vendor|company|store|business|from|to):\s*([^\n\r]+)/i,
    /(?:bill\s+to|invoice\s+to|pay\s+to):\s*([^\n\r]+)/i,
    /^([A-Z][A-Z\s&]+(?:COMPANY|CORP|LLC|INC|LTD|CO\.|STORE|MART|SHOP|SERVICES))/i,
    /(?:issued\s+by|prepared\s+by):\s*([^\n\r]+)/i
  ];

  for (const pattern of namePatterns) {
    const match = text.match(pattern);
    if (match) {
      name = match[1].trim();
      break;
    }
  }

  // Enhanced amount extraction patterns
  const amountPatterns = [
    /(?:amount|total|sum|price|balance|due):\s*\$?([\d,]+\.?\d*)/i,
    /\$([\d,]+\.?\d*)/,
    /(?:total|amount)\s*\$?([\d,]+\.?\d*)/i,
    /(?:grand\s+total|final\s+amount):\s*\$?([\d,]+\.?\d*)/i,
    /(?:payment\s+due|amount\s+due):\s*\$?([\d,]+\.?\d*)/i
  ];

  for (const pattern of amountPatterns) {
    const match = text.match(pattern);
    if (match) {
      const amountStr = match[1].replace(/,/g, '');
      const parsedAmount = parseFloat(amountStr);
      if (!isNaN(parsedAmount) && parsedAmount > 0) {
        amount = parsedAmount;
        break;
      }
    }
  }

  // Enhanced date extraction patterns
  const datePatterns = [
    /(?:date|issued|created|billed|invoice\s+date):\s*(\d{4}-\d{2}-\d{2})/i,
    /(?:date|issued|created|billed|invoice\s+date):\s*(\d{1,2}\/\d{1,2}\/\d{4})/i,
    /(?:date|issued|created|billed|invoice\s+date):\s*(\d{1,2}-\d{1,2}-\d{4})/i,
    /(?:date|issued|created|billed|invoice\s+date):\s*([A-Za-z]+\s+\d{1,2},?\s+\d{4})/i,
    /(\d{4}-\d{2}-\d{2})/,
    /(\d{1,2}\/\d{1,2}\/\d{4})/,
    /(\d{1,2}-\d{1,2}-\d{4})/,
    /([A-Za-z]+\s+\d{1,2},?\s+\d{4})/
  ];

  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      const dateStr = match[1];
      const parsedDate = new Date(dateStr);
      if (!isNaN(parsedDate.getTime())) {
        // Format date as YYYY-MM-DD
        date = parsedDate.toISOString().split('T')[0];
        break;
      }
    }
  }

  // Enhanced invoice number extraction
  const invoicePatterns = [
    /(?:invoice|receipt|bill)\s*#?:?\s*([A-Z0-9\-_]+)/i,
    /(?:number|id|reference):\s*([A-Z0-9\-_]+)/i,
    /([A-Z]{2,}-\d{4}-\d+)/i,
    /(?:invoice\s+number|receipt\s+number):\s*([A-Z0-9\-_]+)/i
  ];

  for (const pattern of invoicePatterns) {
    const match = text.match(pattern);
    if (match) {
      invoiceNumber = match[1].trim();
      break;
    }
  }

  // Use name as vendor if vendor is not found
  vendor = name;

  return {
    name: name || 'Unknown',
    date: date,
    amount: amount,
    vendor: vendor,
    invoiceNumber: invoiceNumber
  };
}

module.exports = router;
