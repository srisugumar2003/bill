const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const corsConfig = require('./config/cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(helmet());
app.use(corsConfig);
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'BillBox Backend is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/bills', require('./routes/bills'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/reports', require('./routes/reports'));

// Error handling
app.use(require('./middleware/errorHandler'));

module.exports = app;
