const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/protected', authenticateToken, (req, res) => {
  res.status(200).json({
    message: 'Protected route accessed',
    user: req.user,
  });
});

router.get('/admin', authenticateToken, authorizeRoles('admin'), (req, res) => {
  res.status(200).json({
    message: 'Admin route accessed',
    user: req.user,
  });
});

module.exports = router;
