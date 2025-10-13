const express = require('express');
const router = express.Router();
const { auth } = require('../../config/firebase');
const multer = require('multer');
const path = require('path');
const mongoose = require('mongoose');

// Import MongoDB models
const Bill = require('../models/mongodb/Bill');
const Category = require('../models/mongodb/Category');
const User = require('../models/mongodb/User');

// Middleware to verify Firebase JWT tokens
const verifyFirebaseToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Authorization header missing or invalid',
        message: 'Please provide a valid Firebase JWT token in Authorization header'
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    if (!auth) {
      // Mock mode - accept any token for development
      console.warn('⚠️ Firebase Auth not available - using mock token verification');
      req.user = {
        uid: 'mock-user-123',
        email: 'mock@example.com'
      };
      return next();
    }

    // Verify Firebase JWT token
    const decodedToken = await auth.verifyIdToken(token);

    // Extract user information from token
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name || decodedToken.email.split('@')[0]
    };

    next();
  } catch (error) {
    console.error('Token verification failed:', error);

    let errorMessage = 'Invalid or expired token';
    if (error.code === 'auth/id-token-expired') {
      errorMessage = 'Token has expired. Please login again.';
    } else if (error.code === 'auth/id-token-revoked') {
      errorMessage = 'Token has been revoked. Please login again.';
    }

    return res.status(401).json({
      success: false,
      error: errorMessage,
      message: 'Firebase JWT token verification failed'
    });
  }
};

// Configure multer for file uploads
const upload = multer({
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WebP, and PDF files are allowed'));
    }
  }
});

// Firebase Authentication endpoints (client-side only - these are handled by Firebase SDK)
// These endpoints are for reference only - actual auth is done via Firebase SDK on frontend

/**
 * @route POST /api/firebase/login
 * @desc Client-side login endpoint (handled by Firebase SDK)
 * @access Public
 * @note This endpoint is not used in production. Authentication is handled entirely by Firebase SDK on the frontend.
 *       The client obtains JWT tokens directly from Firebase and sends them in Authorization headers for API access.
 */
router.post('/login', (req, res) => {
  res.status(400).json({
    success: false,
    error: 'Authentication endpoint not available',
    message: 'Use Firebase SDK on frontend for authentication. Send JWT tokens in Authorization header for API access.'
  });
});

/**
 * @route POST /api/firebase/register
 * @desc Client-side registration endpoint (handled by Firebase SDK)
 * @access Public
 * @note This endpoint is not used in production. Registration is handled entirely by Firebase SDK on the frontend.
 */
router.post('/register', (req, res) => {
  res.status(400).json({
    success: false,
    error: 'Registration endpoint not available',
    message: 'Use Firebase SDK on frontend for user registration. Send JWT tokens in Authorization header for API access.'
  });
});

/**
 * @route POST /api/firebase/verify
 * @desc Verify Firebase JWT token and create/update user in MongoDB
 * @access Private (requires Firebase JWT token)
 * @note This endpoint verifies the Firebase JWT token and ensures user exists in MongoDB
 */
router.post('/verify', verifyFirebaseToken, async (req, res) => {
  try {
    const { uid, email, name } = req.user;

    // Check if user exists in MongoDB, create if not
    let user = await User.findOne({ firebaseUid: uid });

    if (!user) {
      // Create new user in MongoDB
      user = new User({
        firebaseUid: uid,
        email: email,
        name: name
      });
      await user.save();
      console.log(`✅ New user created in MongoDB: ${email} (${uid})`);
    } else {
      // Update user info if needed
      if (user.name !== name) {
        user.name = name;
        await user.save();
      }
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        firebaseUid: user.firebaseUid,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt
      },
      message: 'Token verified successfully'
    });
  } catch (error) {
    console.error('User verification error:', error);
    res.status(500).json({
      success: false,
      error: 'User verification failed',
      message: error.message
    });
  }
});

// Bills routes - using MongoDB for bill data
// All bill routes require Firebase JWT token authentication
router.get('/bills', verifyFirebaseToken, async (req, res) => {
  try {
    const { uid } = req.user; // Firebase UID from verified token

    // Use Firebase UID to find bills in MongoDB
    const bills = await Bill.find({ userId: uid }).sort({ dueDate: 1 });
    res.json(bills);
  } catch (error) {
    console.error('Error fetching bills:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/bills', verifyFirebaseToken, async (req, res) => {
  try {
    const { uid } = req.user; // Firebase UID from verified token
    const { vendorName, amount, dueDate, category, description, status } = req.body;

    if (!vendorName || !amount || !dueDate || !category) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const newBill = new Bill({
      userId: uid, // Use Firebase UID as userId
      vendorName,
      amount: parseFloat(amount),
      dueDate: new Date(dueDate),
      category,
      description: description || '',
      status: status || 'unpaid'
    });

    const savedBill = await newBill.save();
    res.status(201).json(savedBill);
  } catch (error) {
    console.error('Error creating bill:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/bills/:id', verifyFirebaseToken, async (req, res) => {
  try {
    const { uid } = req.user; // Firebase UID from verified token
    const { vendorName, amount, dueDate, category, description, status } = req.body;
    const billId = req.params.id;

    // First verify the bill belongs to the authenticated user
    const existingBill = await Bill.findById(billId);
    if (!existingBill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    if (existingBill.userId !== uid) {
      return res.status(403).json({ message: 'Access denied. Bill does not belong to user.' });
    }

    const updateData = {
      updatedAt: Date.now()
    };

    if (vendorName !== undefined) updateData.vendorName = vendorName;
    if (amount !== undefined) updateData.amount = parseFloat(amount);
    if (dueDate !== undefined) updateData.dueDate = new Date(dueDate);
    if (category !== undefined) updateData.category = category;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;

    const updatedBill = await Bill.findByIdAndUpdate(
      billId,
      updateData,
      { new: true, runValidators: true }
    );

    res.json(updatedBill);
  } catch (error) {
    console.error('Error updating bill:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.delete('/bills/:id', verifyFirebaseToken, async (req, res) => {
  try {
    const { uid } = req.user; // Firebase UID from verified token
    const billId = req.params.id;

    // First verify the bill belongs to the authenticated user
    const existingBill = await Bill.findById(billId);
    if (!existingBill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    if (existingBill.userId !== uid) {
      return res.status(403).json({ message: 'Access denied. Bill does not belong to user.' });
    }

    const deletedBill = await Bill.findByIdAndDelete(billId);
    res.json({ message: 'Bill deleted successfully' });
  } catch (error) {
    console.error('Error deleting bill:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Categories routes - using MongoDB for category data
// All category routes require Firebase JWT token authentication
router.get('/categories', verifyFirebaseToken, async (req, res) => {
  try {
    const { uid } = req.user; // Firebase UID from verified token

    // Use Firebase UID to find categories in MongoDB
    const categories = await Category.find({ userId: uid }).sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/categories', verifyFirebaseToken, async (req, res) => {
  try {
    const { uid } = req.user; // Firebase UID from verified token
    const { name, color, icon } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Check if category already exists for this user
    const existingCategory = await Category.findOne({ userId: uid, name });
    if (existingCategory) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const newCategory = new Category({
      userId: uid, // Use Firebase UID as userId
      name,
      color: color || '#3498db',
      icon: icon || 'receipt'
    });

    const savedCategory = await newCategory.save();
    res.status(201).json(savedCategory);
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// File upload route - requires authentication and uses AWS S3
router.post('/upload', verifyFirebaseToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { uid } = req.user; // Firebase UID from verified token
    const fileName = `${uid}/${Date.now()}-${req.file.originalname}`; // Include user ID in path

    // Import AWS SDK for S3 operations
    const AWS = require('aws-sdk');
    const s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1'
    });

    const bucketName = process.env.AWS_S3_BUCKET_NAME;
    if (!bucketName) {
      return res.status(500).json({ message: 'AWS S3 bucket not configured' });
    }

    // Upload to S3
    const uploadParams = {
      Bucket: bucketName,
      Key: fileName,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
      ACL: 'private' // Files are private, accessed via signed URLs
    };

    const result = await s3.upload(uploadParams).promise();

    res.json({
      success: true,
      fileName,
      url: result.Location,
      key: result.Key,
      message: 'File uploaded successfully to AWS S3'
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get file route - requires authentication and generates signed S3 URLs
router.get('/file/:fileName', verifyFirebaseToken, async (req, res) => {
  try {
    const { fileName } = req.params;
    const { uid } = req.user; // Firebase UID from verified token

    // Verify file belongs to authenticated user (fileName should start with uid/)
    if (!fileName.startsWith(`${uid}/`)) {
      return res.status(403).json({ message: 'Access denied. File does not belong to user.' });
    }

    // Import AWS SDK for S3 operations
    const AWS = require('aws-sdk');
    const s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1'
    });

    const bucketName = process.env.AWS_S3_BUCKET_NAME;
    if (!bucketName) {
      return res.status(500).json({ message: 'AWS S3 bucket not configured' });
    }

    // Check if file exists
    try {
      await s3.headObject({ Bucket: bucketName, Key: fileName }).promise();
    } catch (error) {
      if (error.code === 'NotFound') {
        return res.status(404).json({ message: 'File not found' });
      }
      throw error;
    }

    // Generate signed URL for secure access (expires in 1 hour)
    const signedUrl = s3.getSignedUrl('getObject', {
      Bucket: bucketName,
      Key: fileName,
      Expires: 3600 // 1 hour
    });

    res.json({
      success: true,
      fileName,
      url: signedUrl,
      message: 'Secure file URL generated successfully'
    });
  } catch (error) {
    console.error('Error retrieving file:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Analytics route - requires authentication and uses MongoDB for bill data
router.get('/analytics', verifyFirebaseToken, async (req, res) => {
  try {
    const { uid } = req.user; // Firebase UID from verified token

    // Get bills for analytics
    const bills = await Bill.find({ userId: uid });

    // Calculate analytics
    const totalBills = bills.length;
    const paidBills = bills.filter(bill => bill.status === 'paid').length;
    const unpaidBills = bills.filter(bill => bill.status === 'unpaid').length;
    const overdueBills = bills.filter(bill => bill.status === 'overdue').length;

    const totalAmount = bills.reduce((sum, bill) => sum + (bill.amount || 0), 0);
    const paidAmount = bills.filter(bill => bill.status === 'paid').reduce((sum, bill) => sum + (bill.amount || 0), 0);
    const unpaidAmount = totalAmount - paidAmount;

    // Get categories count
    const categoriesCount = await Category.countDocuments({ userId: uid });

    // Mock monthly trend (in real implementation, you'd aggregate by month)
    const monthlyTrend = [
      { month: '2024-01', amount: 150.00 },
      { month: '2024-02', amount: 200.00 },
      { month: '2024-03', amount: 150.00 }
    ];

    res.json({
      totalBills,
      paidBills,
      unpaidBills,
      overdueBills,
      totalAmount,
      paidAmount,
      unpaidAmount,
      categoriesCount,
      monthlyTrend
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
