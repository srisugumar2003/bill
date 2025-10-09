# 📄 BillBox - AI-Powered Bill Management System

A comprehensive full-stack application for managing bills with AI-powered OCR data extraction, expense tracking, and detailed analytics.

## ✨ Features

- **🤖 AI-Powered OCR**: Automatic data extraction from bill images using Tesseract.js
- **📊 Expense Analytics**: Detailed spending reports and trend analysis
- **🔐 Secure Authentication**: JWT-based user authentication with Firebase
- **☁️ Cloud Storage**: AWS S3 integration for secure file storage
- **📱 Responsive UI**: Modern React frontend with Material-UI
- **📈 Real-time Dashboard**: Live expense tracking and insights
- **📋 Category Management**: Custom expense categorization
- **📤 CSV Export**: Data export capabilities for external analysis

## 🏗️ Project Structure

```
billpay/
├── billbox-backend/          # Node.js API server
│   ├── src/
│   │   ├── config/          # Database, AWS, Auth configuration
│   │   ├── controllers/     # API route handlers
│   │   ├── middleware/      # Auth, validation, upload middleware
│   │   ├── models/          # Data models
│   │   ├── routes/          # API route definitions
│   │   ├── services/        # OCR, email services
│   │   └── utils/           # Helper functions
│   ├── server.js            # Main server file
│   └── package.json
├── billbox-frontend/         # React frontend application
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service functions
│   │   ├── contexts/       # React contexts
│   │   └── utils/          # Utility functions
│   └── package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **Firebase Project** (for authentication and database)
- **AWS S3 Bucket** (for file storage)

### Backend Setup

1. **Navigate to Backend Directory**
   ```bash
   cd billbox-backend
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in `billbox-backend/`:
   ```env
   NODE_ENV=development
   PORT=3001
   FRONTEND_URL=http://localhost:3000

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=7d

   # Firebase Configuration
   FIREBASE_PROJECT_ID=your-firebase-project-id
   FIREBASE_PRIVATE_KEY_ID=your-private-key-id
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-Firebase-Private-Key\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
   FIREBASE_CLIENT_ID=your-client-id
   FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
   FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
   FIREBASE_AUTH_PROVIDER_X509_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
   FIREBASE_CLIENT_X509_CERT_URL=https://www.googleapis.com/robot/v1/metadata/x509/your-service-account%40your-project.iam.gserviceaccount.com

   # AWS S3 Configuration
   AWS_ACCESS_KEY_ID=your-aws-access-key-id
   AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
   AWS_REGION=us-west-2
   AWS_S3_BUCKET_NAME=your-s3-bucket-name

   # MongoDB Atlas Configuration
   MONGODB_ATLAS_URI=mongodb+srv://<username>:<password>@cluster0.pwehlow.mongodb.net/<dbname>?retryWrites=true&w=majority
   ```
   npm install

4. **Start Development Server**
   ```bash
   npm run dev  # with nodemon for auto-reload
   # or
   npm start    # production mode
   ```

### Frontend Setup

1. **Navigate to Frontend Directory**
   ```bash
   cd billbox-frontend
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in `billbox-frontend/`:
   ```env
   # API Configuration
   REACT_APP_API_URL=http://localhost:3001/api

   # Firebase Configuration (for client-side auth if needed)
   REACT_APP_FIREBASE_API_KEY=your-firebase-api-key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   REACT_APP_FIREBASE_PROJECT_ID=your-project-id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   REACT_APP_FIREBASE_APP_ID=your-app-id

   # App Configuration
   REACT_APP_APP_NAME=BillBox
   REACT_APP_VERSION=1.0.0
   ```

4. **Start Development Server**
   ```bash
   npm start
   ```

## 🔧 Firebase Setup

1. **Create Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Enable Firestore Database

2. **Generate Service Account Key**
   - Go to Project Settings > Service Accounts
   - Click "Generate new private key"
   - Download the JSON file
   - Add credentials to `.env` file

3. **Enable Authentication**
   - Go to Authentication > Sign-in method
   - Enable Email/Password authentication

## ☁️ AWS S3 Setup

1. **Create S3 Bucket**
   - Go to AWS S3 Console
   - Create a new bucket
   - Configure bucket permissions

2. **Configure IAM User**
   - Create IAM user with S3 permissions
   - Generate access keys
   - Add keys to `.env` file

## 📊 Database Schema

### Users Collection
```javascript
{
  email: "user@example.com",
  password: "hashed_password",
  firstName: "John",
  lastName: "Doe",
  createdAt: "2024-01-15T10:30:00.000Z",
  updatedAt: "2024-01-15T10:30:00.000Z",
  lastLogin: "2024-01-15T10:30:00.000Z",
  isActive: true,
  preferences: {
    currency: "USD",
    dateFormat: "MM/DD/YYYY",
    notifications: {
      email: true,
      push: true
    }
  }
}
```

### Bills Collection
```javascript
{
  userId: "user_document_id",
  fileName: "receipt.jpg",
  fileUrl: "https://s3.amazonaws.com/bucket/bills/uuid.jpg",
  fileKey: "bills/uuid.jpg",
  fileSize: 1024000,
  mimeType: "image/jpeg",
  uploadedAt: "2024-01-15T10:30:00.000Z",
  createdAt: "2024-01-15T10:30:00.000Z",
  updatedAt: "2024-01-15T10:30:00.000Z",
  
  // Extracted/Manual data
  vendor: "Starbucks",
  amount: 15.99,
  date: "2024-01-15",
  description: "Coffee and snack",
  category: "food",
  tags: ["coffee", "breakfast"],
  
  // Status and processing
  status: "active", // active, deleted
  isProcessed: true,
  metadata: {
    ocrConfidence: 85,
    extractedText: "full OCR text..."
  }
}
```

### Categories Collection
```javascript
{
  userId: "user_document_id",
  name: "Custom Category",
  color: "#FF6B6B",
  description: "My custom expense category",
  createdAt: "2024-01-15T10:30:00.000Z",
  updatedAt: "2024-01-15T10:30:00.000Z",
  isActive: true
}
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Bills
- `POST /api/bills/upload` - Upload and process bill
- `GET /api/bills` - Get user's bills
- `GET /api/bills/:billId` - Get specific bill
- `PUT /api/bills/:billId` - Update bill
- `DELETE /api/bills/:billId` - Delete bill
- `GET /api/bills/dashboard-stats` - Get dashboard statistics

### Categories
- `GET /api/categories` - Get user's categories
- `POST /api/categories` - Create new category
- `PUT /api/categories/:categoryId` - Update category
- `DELETE /api/categories/:categoryId` - Delete category

### Reports
- `GET /api/reports/expense-report` - Generate expense report
- `GET /api/reports/export-csv` - Export data as CSV
- `GET /api/reports/analytics` - Get analytics data

## 📊 API Response Examples

### Dashboard Stats Response
```json
{
  "totalBills": 45,
  "totalAmount": 2540.50,
  "thisMonthBills": 12,
  "thisMonthAmount": 450.75,
  "categoryStats": {
    "food": { "count": 15, "amount": 890.25 },
    "transportation": { "count": 8, "amount": 320.00 }
  },
  "recentBills": [
    {
      "id": "bill_id",
      "vendor": "Walmart",
      "amount": 85.50,
      "date": "2024-01-15",
      "category": "shopping"
    }
  ],
  "monthlyTrend": [
    {
      "month": "Jan 2024",
      "amount": 450.75,
      "count": 12
    }
  ]
}
```

### Bills List Response
```json
{
  "bills": [
    {
      "id": "bill_id",
      "vendor": "Starbucks",
      "amount": 15.99,
      "date": "2024-01-15",
      "category": "food",
      "fileName": "receipt.jpg",
      "downloadUrl": "https://presigned-s3-url...",
      "isProcessed": true
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalBills": 45,
    "limit": 20
  }
}
```

## 🛡️ Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with 12 salt rounds
- **Input Validation**: Comprehensive validation for all endpoints
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **File Upload Security**: Type validation, size limits, secure storage
- **CORS Protection**: Configured for frontend domain only
- **Helmet Middleware**: Security headers protection

## 🔍 OCR Processing

The OCR service automatically extracts:
- **Vendor Names**: Company/store names from receipt headers
- **Amounts**: Currency values with various formats (₹, $, €, etc.)
- **Dates**: Multiple date formats (MM/DD/YYYY, DD-MM-YYYY, YYYY-MM-DD, etc.)
- **Invoice Numbers**: Receipt/invoice identifiers
- **Confidence Scoring**: Reliability rating for extracted data

### OCR Features:
- **Multi-format Support**: Images (JPG, PNG, GIF) and PDFs
- **Smart Text Parsing**: Regex patterns for common bill formats
- **Fallback Handling**: Mock data when OCR fails
- **Real-time Processing**: Immediate extraction during upload
- **Confidence Metrics**: Quality assessment of extracted data

### Testing OCR:
```bash
# Test OCR functionality
npm run test:ocr
```

## 📈 Analytics & Reporting

- **Expense Reports**: Grouped by day/week/month/year
- **Category Analysis**: Spending breakdown by categories
- **Vendor Analysis**: Top spending merchants
- **Trend Analysis**: Monthly spending patterns
- **CSV Export**: Full data export for external analysis
- **Custom Date Ranges**: Flexible filtering options

## 🚀 Deployment Ready

The backend is configured for easy deployment on:
- **Render**: With environment variable support
- **Railway**: Auto-deployment from GitHub
- **Heroku**: With buildpack configuration
- **AWS EC2**: With PM2 process management

## 🧪 Testing & Development

```bash
# Development with hot reload
npm run dev

# Run tests
npm test
npm run test:watch    # Watch mode
npm run test:coverage # With coverage

# Production build
npm start

# Database setup
npm run setup
```

## 🐳 Docker Development

```bash
# Build Docker image
npm run docker:build

# Run with Docker
npm run docker:run

# Use Docker Compose (includes Redis)
npm run docker:compose
npm run docker:compose:down
```

## 🚀 Deployment Options

### Render Deployment
```bash
npm run deploy:render
```

### Railway Deployment
```bash
npm run deploy:railway
```

### Manual Deployment Steps
1. Set up environment variables on your platform
2. Build the application: `npm ci --production`
3. Start the server: `npm start`

## 📝 Environment Configuration

All sensitive data is managed through environment variables:
- Firebase credentials
- AWS access keys
- JWT secrets
- Database URLs
- Frontend CORS settings

## 🔧 Available Scripts

### Backend Scripts
- `npm start` - Runs the production server
- `npm run dev` - Runs the development server with nodemon
- `npm test` - Runs tests
- `npm run test:watch` - Runs tests in watch mode
- `npm run test:coverage` - Runs tests with coverage report
- `npm run setup` - Initializes database and required indexes
- `npm run deploy:render` - Prepares for Render deployment
- `npm run deploy:railway` - Prepares for Railway deployment
- `npm run docker:build` - Builds Docker image
- `npm run docker:run` - Runs Docker container
- `npm run docker:compose` - Starts Docker Compose services

### Frontend Scripts
- `npm start` - Runs the app in development mode
- `npm run build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm run eject` - Ejects from Create React App

## 🌐 Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🙏 Acknowledgments

- **Tesseract.js**: OCR engine
- **Firebase**: Authentication and database
- **AWS S3**: File storage
- **Express.js**: Web framework
- **React**: Frontend framework
- **Material-UI**: UI components

---

**Happy Bill Management! 🎉**
