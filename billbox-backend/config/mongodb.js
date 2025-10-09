const mongoose = require('mongoose');

const mongoUri = process.env.MONGODB_ATLAS_URI || 'your-mongodb-atlas-connection-string-here';

let isConnected = false;

async function connect() {
  if (isConnected) {
    return;
  }
  try {
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    isConnected = true;
    console.log('✅ Connected to MongoDB Atlas');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    throw error;
  }
}

module.exports = { connect, mongoose };
