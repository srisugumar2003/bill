const express = require('express');
const multer = require('multer');
const { auth } = require('../middleware/auth');
const { db } = require('../config/firebase');
const { uploadToS3, deleteFromS3, getSignedUrl } = require('../config/aws');
const ocrService = require('../services/ocrService');

const router = express.Router();

// Configure multer for file upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = process.env.ALLOWED_FILE_TYPES?.split(',') || [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'), false);
    }
  }
});

// Get all bills for user
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 50, offset = 0, status, categoryId, search } = req.query;

    let query = db.collection('bills').where('userId', '==', userId);

    // Apply filters
    if (status && status !== 'all') {
      query = query.where('status', '==', status);
    }

    if (categoryId && categoryId !== 'all') {
      query = query.where('categoryId', '==', categoryId);
    }

    // Get bills
    const snapshot = await query
      .orderBy('createdAt', 'desc')
      .limit(parseInt(limit))
      .offset(parseInt(offset))
      .get();

    const bills = [];
    snapshot.forEach(doc => {
      const bill = doc.data();
      bills.push({
        id: doc.id,
        ...bill
      });
    });

    // Apply search filter if provided
    let filteredBills = bills;
    if (search) {
      const searchLower = search.toLowerCase();
      filteredBills = bills.filter(bill => 
        bill.description?.toLowerCase().includes(searchLower) ||
        bill.vendor?.toLowerCase().includes(searchLower) ||
        bill.invoiceNumber?.toLowerCase().includes(searchLower)
      );
    }

    res.json({
      success: true,
      bills: filteredBills,
      total: filteredBills.length
    });
  } catch (error) {
    console.error('Error fetching bills:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch bills'
    });
  }
});

// Get single bill
router.get('/:id', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const billId = req.params.id;

    const billRef = db.collection('bills').doc(billId);
    const billDoc = await billRef.get();

    if (!billDoc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Bill not found'
      });
    }

    const billData = billDoc.data();

    if (billData.userId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    res.json({
      success: true,
      bill: {
        id: billId,
        ...billData
      }
    });
  } catch (error) {
    console.error('Error fetching bill:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch bill'
    });
  }
});

// Upload bill with OCR processing
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded'
      });
    }

    const { categoryId, description, dueDate } = req.body;
    const userId = req.user.id;

    // Upload file to S3
    const s3Result = await uploadToS3(req.file, `users/${userId}/bills`);

    // Process OCR
    let ocrData = null;
    try {
      ocrData = await ocrService.processBillFile(req.file.buffer, req.file.mimetype);
    } catch (ocrError) {
      console.error('OCR processing failed:', ocrError);
      // Continue without OCR data
    }

    // Get category name if categoryId is provided
    let categoryName = null;
    if (categoryId) {
      try {
        const categoryRef = db.collection('categories').doc(categoryId);
        const categoryDoc = await categoryRef.get();
        if (categoryDoc.exists) {
          categoryName = categoryDoc.data().name;
        }
      } catch (error) {
        console.error('Error fetching category:', error);
      }
    }

    // Create bill document
    const billData = {
      userId,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      s3Key: s3Result.key,
      s3Url: s3Result.url,
      categoryId: categoryId || null,
      categoryName: categoryName || null,
      description: description || ocrData?.vendor || 'Untitled Bill',
      amount: ocrData?.amount || null,
      vendor: ocrData?.vendor || null,
      billDate: ocrData?.date || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      invoiceNumber: ocrData?.invoiceNumber || null,
      ocrConfidence: ocrData?.confidence || 0,
      ocrText: ocrData?.text || null,
      status: 'pending',
      isPaid: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const billRef = await db.collection('bills').add(billData);
    const billId = billRef.id;

    // Get the created bill with ID
    const createdBill = {
      id: billId,
      ...billData
    };

    res.status(201).json({
      message: 'Bill uploaded successfully',
      bill: createdBill,
      ocrData: ocrData ? {
        vendor: ocrData.vendor,
        amount: ocrData.amount,
        date: ocrData.date,
        invoiceNumber: ocrData.invoiceNumber,
        confidence: ocrData.confidence
      } : null
    });

  } catch (error) {
    console.error('Error uploading bill:', error);
    res.status(500).json({
      error: 'Failed to upload bill'
    });
  }
});

// Update bill
router.put('/:id', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const billId = req.params.id;
    const updateData = req.body;

    // Get the bill
    const billRef = db.collection('bills').doc(billId);
    const billDoc = await billRef.get();

    if (!billDoc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Bill not found'
      });
    }

    const billData = billDoc.data();

    if (billData.userId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    // Get category name if categoryId is being updated
    if (updateData.categoryId && updateData.categoryId !== billData.categoryId) {
      try {
        const categoryRef = db.collection('categories').doc(updateData.categoryId);
        const categoryDoc = await categoryRef.get();
        if (categoryDoc.exists) {
          updateData.categoryName = categoryDoc.data().name;
        }
      } catch (error) {
        console.error('Error fetching category:', error);
      }
    }

    // Update the bill
    const finalUpdateData = {
      ...updateData,
      updatedAt: new Date()
    };

    await billRef.update(finalUpdateData);

    const updatedBill = {
      id: billId,
      ...billData,
      ...finalUpdateData
    };

    res.json({
      success: true,
      bill: updatedBill
    });
  } catch (error) {
    console.error('Error updating bill:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update bill'
    });
  }
});

// Delete bill
router.delete('/:id', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const billId = req.params.id;

    // Get the bill
    const billRef = db.collection('bills').doc(billId);
    const billDoc = await billRef.get();

    if (!billDoc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Bill not found'
      });
    }

    const billData = billDoc.data();

    if (billData.userId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    // Delete file from S3
    if (billData.s3Key) {
      try {
        await deleteFromS3(billData.s3Key);
      } catch (s3Error) {
        console.error('Error deleting from S3:', s3Error);
        // Continue with deletion even if S3 fails
      }
    }

    // Delete the bill
    await billRef.delete();

    res.json({
      success: true,
      message: 'Bill deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting bill:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete bill'
    });
  }
});

// Download bill file
router.get('/:id/download', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const billId = req.params.id;

    // Get the bill
    const billRef = db.collection('bills').doc(billId);
    const billDoc = await billRef.get();

    if (!billDoc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Bill not found'
      });
    }

    const billData = billDoc.data();

    if (billData.userId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    if (!billData.s3Key) {
      return res.status(404).json({
        success: false,
        error: 'File not found'
      });
    }

    // Generate signed URL for download
    const downloadUrl = await getSignedUrl(billData.s3Key, 3600); // 1 hour expiry

    res.json({
      success: true,
      downloadUrl,
      fileName: billData.fileName
    });
  } catch (error) {
    console.error('Error generating download URL:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate download URL'
    });
  }
});

module.exports = router;
