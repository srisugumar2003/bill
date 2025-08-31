const express = require('express');
const { auth } = require('../middleware/auth');
const { uploadSingle, handleUploadError } = require('../middleware/upload');
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryStats
} = require('../controllers/categoryController');

const router = express.Router();

// Get all categories for user
router.get('/', auth, getCategories);

// Get a single category
router.get('/:id', auth, getCategory);

// Create new category with image upload
router.post('/', auth, uploadSingle, handleUploadError, createCategory);

// Update category with image upload
router.put('/:id', auth, uploadSingle, handleUploadError, updateCategory);

// Delete category
router.delete('/:id', auth, deleteCategory);

// Get category statistics
router.get('/stats/summary', auth, getCategoryStats);

module.exports = router;
