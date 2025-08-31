const admin = require('firebase-admin');
require('dotenv').config();

// Check if Firebase environment variables are set
const requiredEnvVars = [
  'FIREBASE_PROJECT_ID',
  'FIREBASE_PRIVATE_KEY_ID',
  'FIREBASE_PRIVATE_KEY',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_CLIENT_ID'
];

const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.warn('⚠️  Missing Firebase environment variables:', missingVars.join(', '));
  console.warn('Please set up your Firebase configuration in .env file');
  console.warn('For now, using mock configuration for development...');
  
  // Use mock Firebase configuration for development
  if (!admin.apps.length) {
    admin.initializeApp({
      projectId: 'bill-7f318',
      storageBucket: 'bill-7f318.appspot.com'
    });
  }

  // Create mock Firestore
  const mockDb = {
    collection: (name) => ({
      doc: (id) => ({
        get: async () => ({
          exists: false,
          data: () => null,
          id: id
        }),
        set: async (data) => ({ id: id || 'mock-id' }),
        update: async (data) => ({ id: id }),
        delete: async () => ({ id: id })
      }),
      add: async (data) => ({ id: 'mock-id-' + Date.now() }),
      where: (field, op, value) => ({
        orderBy: (field, direction) => ({
          limit: (num) => ({
            offset: (num) => ({
              get: async () => ({
                forEach: (callback) => {},
                empty: true,
                size: 0,
                docs: []
              })
            })
          }),
          get: async () => ({
            forEach: (callback) => {},
            empty: true,
            size: 0,
            docs: []
          })
        }),
        get: async () => ({
          forEach: (callback) => {},
          empty: true,
          size: 0,
          docs: []
        })
      }),
      orderBy: (field, direction) => ({
        limit: (num) => ({
          offset: (num) => ({
            get: async () => ({
              forEach: (callback) => {},
              empty: true,
              size: 0,
              docs: []
            })
          })
        }),
        get: async () => ({
          forEach: (callback) => {},
          empty: true,
          size: 0,
          docs: []
        })
      }),
      limit: (num) => ({
        offset: (num) => ({
          get: async () => ({
            forEach: (callback) => {},
            empty: true,
            size: 0,
            docs: []
          })
        }),
        get: async () => ({
          forEach: (callback) => {},
          empty: true,
          size: 0,
          docs: []
        })
      }),
      get: async () => ({
        forEach: (callback) => {},
        empty: true,
        size: 0,
        docs: []
      })
    })
  };

  const db = mockDb;
  const auth = {
    verifyIdToken: async (token) => ({
      uid: 'mock-user-id',
      email: 'mock@example.com'
    })
  };

  module.exports = { admin, db, auth };
} else {
  // Use actual Firebase configuration
  const serviceAccount = {
    type: "service_account",
    project_id: process.env.FIREBASE_PROJECT_ID,
    private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
    private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    client_email: process.env.FIREBASE_CLIENT_EMAIL,
    client_id: process.env.FIREBASE_CLIENT_ID,
    auth_uri: process.env.FIREBASE_AUTH_URI || "https://accounts.google.com/o/oauth2/auth",
    token_uri: process.env.FIREBASE_TOKEN_URI || "https://oauth2.googleapis.com/token",
    auth_provider_x509_cert_url: process.env.FIREBASE_AUTH_PROVIDER_X509_CERT_URL || "https://www.googleapis.com/oauth2/v1/certs",
    client_x509_cert_url: process.env.FIREBASE_CLIENT_X509_CERT_URL || `https://www.googleapis.com/robot/v1/metadata/x509/${process.env.FIREBASE_CLIENT_EMAIL}`
  };

  // Initialize Firebase Admin
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: `${process.env.FIREBASE_PROJECT_ID}.appspot.com`
    });
  }

  const db = admin.firestore();
  const auth = admin.auth();

  module.exports = { admin, db, auth };
}
