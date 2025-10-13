const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Import Firebase configuration
const { db, auth, storage } = require('./config/firebase');

// Import Firebase routes
const firebaseRoutes = require('./src/routes/firebaseRoutes');
// Import Mongo routes
const mongoBillsRoutes = require('./src/routes/mongoBills');
const mongoCategoriesRoutes = require('./src/routes/mongoCategories');

// Import Socket.io service
const { initializeSocketIO } = require('./src/services/socketService');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(compression());
app.use(morgan('combined'));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'BillBox Firebase API is running',
    timestamp: new Date().toISOString(),
    version: '3.0.0',
    database: 'Firebase Firestore',
    storage: 'AWS S3',
    authentication: 'Firebase Auth'
  });
});

// Firebase health check
app.get('/api/health/firebase', async (req, res) => {
  try {
    if (!db || !auth || !storage) {
      return res.status(500).json({
        status: 'ERROR',
        message: 'Firebase services not initialized',
        database: 'Firebase Firestore'
      });
    }

    // Test Firestore connection
    await db.collection('health').doc('test').set({
      timestamp: new Date(),
      status: 'healthy'
    });

    res.json({
      status: 'OK',
      message: 'Firebase services are healthy',
      database: 'Firebase Firestore',
      authentication: 'Firebase Auth',
      storage: 'AWS S3',
      projectId: process.env.FIREBASE_PROJECT_ID || 'billbox-71505'
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      message: 'Firebase connection failed',
      error: error.message,
      database: 'Firebase Firestore'
    });
  }
});

// API Routes
app.use('/api/firebase', firebaseRoutes);
app.use('/api/mongo/bills', mongoBillsRoutes);
app.use('/api/mongo/categories', mongoCategoriesRoutes);

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'BillBox Firebase API is working!',
    timestamp: new Date().toISOString(),
    features: [
      'Firebase Authentication',
      'Firestore Database',
      'AWS S3 Storage',
      'Real-time Updates',
      'Analytics Tracking'
    ]
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err);
  
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      error: 'File too large. Maximum size is 10MB.'
    });
  }

  if (err.message.includes('Only JPEG, PNG, WebP, and PDF files are allowed')) {
    return res.status(400).json({
      success: false,
      error: 'Invalid file type. Only JPEG, PNG, WebP, and PDF files are allowed.'
    });
  }

  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    message: 'All Firebase routes require authentication. Include "Authorization: Bearer <firebase-jwt-token>" in request headers.',
    availableEndpoints: [
      'GET /api/health',
      'GET /api/health/firebase',
      'GET /api/test',
      'POST /api/firebase/verify (requires Firebase JWT token)',
      'POST /api/firebase/bills (requires Firebase JWT token)',
      'GET /api/firebase/bills (requires Firebase JWT token)',
      'PUT /api/firebase/bills/:id (requires Firebase JWT token)',
      'DELETE /api/firebase/bills/:id (requires Firebase JWT token)',
      'GET /api/firebase/categories (requires Firebase JWT token)',
      'POST /api/firebase/categories (requires Firebase JWT token)',
      'POST /api/firebase/upload (requires Firebase JWT token)',
      'GET /api/firebase/file/:fileName (requires Firebase JWT token)',
      'GET /api/firebase/analytics (requires Firebase JWT token)'
    ]
  });
});

// Initialize Socket.io
initializeSocketIO(io);

// Start server with Firebase connection test
async function startServer() {
  try {
    // Test Firebase connection before starting server
    console.log('🔍 Testing Firebase connection...');
    
    if (!db || !auth || !storage) {
      console.log('⚠️ Firebase services not available - using mock mode');
      console.log('📝 To enable Firebase:');
      console.log('   1. Replace serviceAccountKey.json with your real Firebase service account key');
      console.log('   2. Download from Firebase Console → Project Settings → Service Accounts');
      console.log('   3. Or set FIREBASE_SERVICE_ACCOUNT_KEY in .env');
      console.log('');
    } else {
      // Test Firestore connection
      try {
        await db.collection('health').doc('startup').set({
          timestamp: new Date(),
          status: 'server_starting'
        });
        console.log('✅ Firebase connection successful');
      } catch (firebaseError) {
        console.log('⚠️ Firebase connection test failed, but server will continue');
      }
    }
    
    // Start the server
    server.listen(PORT, () => {
      console.log('🔥 BillBox Firebase API Server');
      console.log('==============================');
      console.log(`📊 Server running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
      console.log(`🔥 Firebase health: http://localhost:${PORT}/api/health/firebase`);
      console.log(`🧪 Test route: http://localhost:${PORT}/api/test`);
      console.log(`🔌 Socket.io: ws://localhost:${PORT}`);
      console.log('');
      console.log('✅ Features:');
      console.log('   🔐 Firebase Authentication' + (db ? ' (Active)' : ' (Mock Mode)'));
      console.log('   📊 Firestore Database' + (db ? ' (Active)' : ' (Mock Mode)'));
      console.log('   📁 AWS S3 Storage (Available)');
      console.log('   ⚡ Real-time Updates (Socket.io)');
      console.log('   📈 Analytics Tracking' + (db ? ' (Active)' : ' (Mock Mode)'));
      console.log('');
      console.log('🌐 Frontend: http://localhost:3000');
      console.log('🔧 Backend: http://localhost:5000');
      console.log('🔌 WebSocket: ws://localhost:5000');
    });
    
  } catch (error) {
    console.error('❌ Server startup failed:', error.message);
    console.error('Please check your configuration:');
    console.error('1. Verify FIREBASE_PROJECT_ID in .env');
    console.error('2. Check serviceAccountKey.json file');
    console.error('3. Ensure Firebase project is properly set up');
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  try {
    // Clean up health check document
    if (db) {
      await db.collection('health').doc('startup').delete();
    }
    console.log('✅ Firebase connection closed');
  } catch (err) {
    console.error('❌ Error closing Firebase connection:', err);
  }
  process.exit(0);
});

// Start the server
startServer();

module.exports = app;