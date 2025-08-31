const { getDB } = require('../config/database');
const { uploadToS3, deleteFromS3, getSignedUrl } = require('../config/aws');
const ocrService = require('../services/ocrService');
const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only images and PDFs are allowed'), false);
    }
  },
});

exports.uploadMiddleware = upload.single('file');

exports.uploadBill = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const db = getDB();
    const userId = req.user.userId;

    // Upload file to S3
    const uploadResult = await uploadToS3(req.file, 'bills');

    // Process OCR for all supported file types
    let ocrData = null;
    try {
      ocrData = await ocrService.processBillFile(req.file.buffer, req.file.mimetype);
    } catch (ocrError) {
      console.error('OCR processing error:', ocrError);
      // Continue without OCR data
    }

    // Create bill document with OCR data
    const billData = {
      userId,
      fileName: req.file.originalname,
      fileUrl: uploadResult.url,
      fileKey: uploadResult.key,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      
      // OCR extracted data (if available)
      vendor: ocrData?.vendor || req.body.vendor || '',
      amount: ocrData?.amount || parseFloat(req.body.amount) || 0,
      date: ocrData?.date ? new Date(ocrData.date).toISOString().split('T')[0] : req.body.date || new Date().toISOString().split('T')[0],
      description: req.body.description || '',
      category: req.body.category || 'uncategorized',
      
      // Additional fields
      tags: req.body.tags ? req.body.tags.split(',').map(tag => tag.trim()) : [],
      status: 'active',
      isProcessed: !!ocrData,
      metadata: {
        ocrConfidence: ocrData?.confidence || null,
        extractedText: ocrData?.text || null,
        invoiceNumber: ocrData?.invoiceNumber || null
      }
    };

    const billRef = await db.collection('bills').add(billData);

    res.status(201).json({
      message: 'Bill uploaded successfully',
      bill: {
        id: billRef.id,
        ...billData
      },
      ocrData: ocrData ? {
        vendor: ocrData.vendor,
        amount: ocrData.amount,
        date: ocrData.date,
        invoiceNumber: ocrData.invoiceNumber,
        confidence: ocrData.confidence
      } : null,
      ocrProcessed: !!ocrData
    });

  } catch (error) {
    console.error('Bill upload error:', error);
    res.status(500).json({ error: 'Failed to upload bill' });
  }
};



exports.getBills = async (req, res) => {
  try {
    const db = getDB();
    const userId = req.user.userId;
    
    const { 
      page = 1, 
      limit = 20, 
      category, 
      startDate, 
      endDate, 
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    let query = db.collection('bills')
      .where('userId', '==', userId)
      .where('status', '==', 'active');

    // Apply filters
    if (category && category !== 'all') {
      query = query.where('category', '==', category);
    }

    // Date range filter
    if (startDate) {
      query = query.where('date', '>=', startDate);
    }
    if (endDate) {
      query = query.where('date', '<=', endDate);
    }

    // Sort
    query = query.orderBy(sortBy, sortOrder);

    // Pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query = query.offset(offset).limit(parseInt(limit));

    const snapshot = await query.get();
    const bills = [];

    snapshot.forEach(doc => {
      const billData = doc.data();
      
      // Apply text search filter (client-side due to Firestore limitations)
      if (search) {
        const searchTerm = search.toLowerCase();
        const searchableText = `${billData.vendor} ${billData.description} ${billData.fileName}`.toLowerCase();
        
        if (!searchableText.includes(searchTerm)) {
          return;
        }
      }

      bills.push({
        id: doc.id,
        ...billData,
        // Generate signed URL for file access
        downloadUrl: getSignedUrl(billData.fileKey, 3600)
      });
    });

    // Get total count for pagination
    const totalQuery = db.collection('bills')
      .where('userId', '==', userId)
      .where('status', '==', 'active');
    
    const totalSnapshot = await totalQuery.get();
    const totalBills = totalSnapshot.size;

    res.json({
      bills,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalBills / parseInt(limit)),
        totalBills,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get bills error:', error);
    res.status(500).json({ error: 'Failed to fetch bills' });
  }
};

exports.getBill = async (req, res) => {
  try {
    const db = getDB();
    const { billId } = req.params;
    const userId = req.user.userId;

    const billDoc = await db.collection('bills').doc(billId).get();

    if (!billDoc.exists) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    const billData = billDoc.data();

    // Check ownership
    if (billData.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      bill: {
        id: billDoc.id,
        ...billData,
        downloadUrl: getSignedUrl(billData.fileKey, 3600)
      }
    });

  } catch (error) {
    console.error('Get bill error:', error);
    res.status(500).json({ error: 'Failed to fetch bill' });
  }
};

exports.updateBill = async (req, res) => {
  try {
    const db = getDB();
    const { billId } = req.params;
    const userId = req.user.userId;

    const billDoc = await db.collection('bills').doc(billId).get();

    if (!billDoc.exists) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    const billData = billDoc.data();

    // Check ownership
    if (billData.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updateData = {
      updatedAt: new Date().toISOString()
    };

    const allowedFields = ['vendor', 'amount', 'date', 'description', 'category', 'tags'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'amount') {
          updateData[field] = parseFloat(req.body[field]) || 0;
        } else if (field === 'tags') {
          updateData[field] = Array.isArray(req.body[field]) 
            ? req.body[field] 
            : req.body[field].split(',').map(tag => tag.trim());
        } else {
          updateData[field] = req.body[field];
        }
      }
    });

    await billDoc.ref.update(updateData);

    res.json({ message: 'Bill updated successfully' });

  } catch (error) {
    console.error('Update bill error:', error);
    res.status(500).json({ error: 'Failed to update bill' });
  }
};

exports.deleteBill = async (req, res) => {
  try {
    const db = getDB();
    const { billId } = req.params;
    const userId = req.user.userId;

    const billDoc = await db.collection('bills').doc(billId).get();

    if (!billDoc.exists) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    const billData = billDoc.data();

    // Check ownership
    if (billData.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete file from S3
    try {
      await deleteFromS3(billData.fileKey);
    } catch (s3Error) {
      console.error('S3 delete error:', s3Error);
      // Continue with bill deletion even if S3 deletion fails
    }

    // Mark as deleted (soft delete)
    await billDoc.ref.update({
      status: 'deleted',
      deletedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    res.json({ message: 'Bill deleted successfully' });

  } catch (error) {
    console.error('Delete bill error:', error);
    res.status(500).json({ error: 'Failed to delete bill' });
  }
};
