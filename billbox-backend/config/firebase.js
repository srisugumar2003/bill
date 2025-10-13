// config/firebaseAdmin.js
const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

// Try to load the service account key from file or environment
let serviceAccount;

const serviceKeyPath = path.join(__dirname, '../serviceAccountKey.json');

if (fs.existsSync(serviceKeyPath)) {
  serviceAccount = require(serviceKeyPath);
} else if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
} else {
  console.warn('⚠️ No serviceAccountKey.json found! Firebase will run in mock mode.');
}

const firebaseApp = serviceAccount
  ? admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'your-project-id.appspot.com',
    })
  : admin.initializeApp(); // Fallback

const db = admin.firestore();
const auth = admin.auth();
const storage = admin.storage();

module.exports = { admin, db, auth, storage, firebaseApp };
