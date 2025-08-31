require('dotenv').config({ path: '.env.test' });

// Mock Firebase Admin SDK for tests
jest.mock('firebase-admin', () => ({
  initializeApp: jest.fn(),
  credential: {
    cert: jest.fn()
  },
  firestore: jest.fn(() => ({
    collection: jest.fn(() => ({
      add: jest.fn(),
      doc: jest.fn(() => ({
        get: jest.fn(),
        update: jest.fn(),
        delete: jest.fn()
      })),
      where: jest.fn(() => ({
        get: jest.fn(),
        limit: jest.fn(() => ({
          get: jest.fn()
        }))
      }))
    }))
  }))
}));

// Mock AWS SDK for tests
jest.mock('aws-sdk', () => ({
  config: {
    update: jest.fn()
  },
  S3: jest.fn(() => ({
    upload: jest.fn(() => ({
      promise: jest.fn(() => Promise.resolve({
        Location: 'https://test-bucket.s3.amazonaws.com/test-file.jpg',
        Key: 'test-file.jpg'
      }))
    })),
    deleteObject: jest.fn(() => ({
      promise: jest.fn(() => Promise.resolve())
    })),
    getSignedUrl: jest.fn(() => 'https://test-signed-url.com')
  }))
}));

// Mock Tesseract.js for tests
jest.mock('tesseract.js', () => ({
  recognize: jest.fn(() => Promise.resolve({
    data: {
      text: 'Mock OCR text'
    }
  }))
}));

// Mock nodemailer for tests
jest.mock('nodemailer', () => ({
  createTransporter: jest.fn(() => ({
    sendMail: jest.fn(() => Promise.resolve())
  }))
}));

// Global test setup
beforeEach(() => {
  jest.clearAllMocks();
});

// Global test teardown
afterAll(() => {
  jest.restoreAllMocks();
});
