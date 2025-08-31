const express = require('express');
const router = express.Router();

// Users routes
router.get('/profile', (req, res) => {
  res.json({
    success: true,
    message: 'User profile endpoint - use /api/auth/profile instead'
  });
});

module.exports = router;
