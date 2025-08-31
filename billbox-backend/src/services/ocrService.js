const pdfParse = require('pdf-parse');

class OCRService {
  constructor() {
    this.worker = null;
    this.isInitialized = false;
  }

  async initialize() {
    if (this.isInitialized) return;

    try {
      // Try to import Tesseract.js
      const { createWorker } = require('tesseract.js');
      this.worker = await createWorker('eng');
      this.isInitialized = true;
      console.log('✅ Tesseract.js OCR initialized successfully');
    } catch (error) {
      console.warn('⚠️  Tesseract.js not available, using mock OCR for development');
      this.isInitialized = false;
    }
  }

  async processBillFile(buffer, mimeType) {
    try {
      let text = '';

      if (mimeType === 'application/pdf') {
        // Extract text from PDF
        const pdfData = await pdfParse(buffer);
        text = pdfData.text;
      } else if (mimeType.startsWith('image/')) {
        // Extract text from image using OCR
        if (this.isInitialized && this.worker) {
          const { data } = await this.worker.recognize(buffer);
          text = data.text;
        } else {
          // Mock OCR for development
          text = this.generateMockOCRText();
        }
      } else {
        throw new Error('Unsupported file type');
      }

      // Parse the extracted text
      const parsedData = this.parseBillText(text);

      return {
        text: text.substring(0, 1000), // Limit text length
        ...parsedData,
        confidence: this.isInitialized ? 85 : 50 // Lower confidence for mock
      };
    } catch (error) {
      console.error('OCR processing error:', error);
      
      // Return mock data if OCR fails
      return {
        text: 'OCR processing failed',
        vendor: 'Unknown Vendor',
        amount: null,
        date: null,
        invoiceNumber: null,
        confidence: 0
      };
    }
  }

  generateMockOCRText() {
    const mockTexts = [
      `INVOICE
       Vendor: ABC Company
       Amount: $150.00
       Date: 2024-01-15
       Invoice #: INV-001`,
      
      `BILL
       Company: XYZ Services
       Total: $75.50
       Date: 2024-01-20
       Invoice Number: BILL-2024-001`,
      
      `RECEIPT
       Store: Grocery Mart
       Amount: $45.25
       Date: 2024-01-25
       Receipt #: GM-001234`
    ];
    
    return mockTexts[Math.floor(Math.random() * mockTexts.length)];
  }

  parseBillText(text) {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);
    
    let vendor = null;
    let amount = null;
    let date = null;
    let invoiceNumber = null;

    // Extract vendor/company name
    const vendorPatterns = [
      /(?:vendor|company|store|business):\s*([^\n\r]+)/i,
      /(?:from|to):\s*([^\n\r]+)/i,
      /^([A-Z][A-Z\s&]+(?:COMPANY|CORP|LLC|INC|LTD|CO\.|STORE|MART|SHOP))/i
    ];

    for (const pattern of vendorPatterns) {
      const match = text.match(pattern);
      if (match) {
        vendor = match[1].trim();
        break;
      }
    }

    // Extract amount
    const amountPatterns = [
      /(?:amount|total|sum|price):\s*\$?([\d,]+\.?\d*)/i,
      /\$([\d,]+\.?\d*)/,
      /(?:total|amount)\s*\$?([\d,]+\.?\d*)/i
    ];

    for (const pattern of amountPatterns) {
      const match = text.match(pattern);
      if (match) {
        amount = parseFloat(match[1].replace(/,/g, ''));
        break;
      }
    }

    // Extract date
    const datePatterns = [
      /(?:date|issued|created):\s*(\d{4}-\d{2}-\d{2})/i,
      /(\d{4}-\d{2}-\d{2})/,
      /(\d{1,2}\/\d{1,2}\/\d{4})/,
      /(\d{1,2}-\d{1,2}-\d{4})/
    ];

    for (const pattern of datePatterns) {
      const match = text.match(pattern);
      if (match) {
        date = new Date(match[1]);
        if (!isNaN(date.getTime())) {
          break;
        }
      }
    }

    // Extract invoice number
    const invoicePatterns = [
      /(?:invoice|receipt|bill)\s*#?:?\s*([A-Z0-9\-_]+)/i,
      /(?:number|id):\s*([A-Z0-9\-_]+)/i,
      /([A-Z]{2,}-\d{4}-\d+)/i
    ];

    for (const pattern of invoicePatterns) {
      const match = text.match(pattern);
      if (match) {
        invoiceNumber = match[1].trim();
        break;
      }
    }

    return {
      vendor: vendor || 'Unknown Vendor',
      amount: amount,
      date: date,
      invoiceNumber: invoiceNumber
    };
  }

  async terminate() {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
      this.isInitialized = false;
    }
  }
}

// Create singleton instance
const ocrService = new OCRService();

// Initialize on module load
ocrService.initialize().catch(console.error);

module.exports = ocrService;
