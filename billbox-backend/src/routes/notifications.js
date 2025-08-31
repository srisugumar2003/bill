const express = require('express');
const router = express.Router();

// Notifications routes
router.get('/', (req, res) => {
  res.json({
    success: true,
    notifications: []
  });
});

module.exports = router;
