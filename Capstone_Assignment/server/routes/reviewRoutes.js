const express = require('express');
const { param } = require('express-validator');
const { deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.delete(
  '/:reviewId',
  protect,
  [param('reviewId').isMongoId().withMessage('Invalid review ID.')],
  validate,
  deleteReview
);

module.exports = router;
