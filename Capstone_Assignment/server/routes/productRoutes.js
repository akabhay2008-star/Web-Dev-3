const express = require('express');
const { body, param } = require('express-validator');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
} = require('../controllers/productController');
const { getProductReviews, upsertReview } = require('../controllers/reviewController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const productValidation = [
  body('name').trim().isLength({ min: 2, max: 140 }).withMessage('Product name must be 2-140 characters.'),
  body('description').trim().isLength({ min: 5, max: 3000 }).withMessage('Description must be at least 5 characters.'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number.'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative whole number.'),
  body('categoryId').isMongoId().withMessage('Valid category ID is required.'),
  body('images').isArray({ min: 1 }).withMessage('At least one product image is required.'),
  body('status').optional().isIn(['active', 'inactive']).withMessage('Invalid product status.'),
];

router.get('/', optionalAuth, getProducts);

// Place /upload before /:id so Express does not treat "upload" as a product ID
router.post('/upload', protect, authorize('admin'), upload.array('images', 5), uploadProductImages);

router.get(
  '/:id',
  optionalAuth,
  [param('id').isMongoId().withMessage('Invalid product ID.')],
  validate,
  getProductById
);

router.post('/', protect, authorize('admin'), productValidation, validate, createProduct);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    param('id').isMongoId().withMessage('Invalid product ID.'),
    body('name').optional().trim().isLength({ min: 2, max: 140 }).withMessage('Product name must be 2-140 characters.'),
    body('description').optional().trim().isLength({ min: 5, max: 3000 }).withMessage('Description must be at least 5 characters.'),
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be non-negative.'),
    body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be non-negative.'),
    body('categoryId').optional().isMongoId().withMessage('Invalid category ID.'),
    body('images').optional().isArray({ min: 1 }).withMessage('At least one image is required.'),
    body('status').optional().isIn(['active', 'inactive']).withMessage('Invalid product status.'),
  ],
  validate,
  updateProduct
);

router.delete(
  '/:id',
  protect,
  authorize('admin'),
  [param('id').isMongoId().withMessage('Invalid product ID.')],
  validate,
  deleteProduct
);

// Product reviews nested routes
router.get(
  '/:id/reviews',
  [param('id').isMongoId().withMessage('Invalid product ID.')],
  validate,
  getProductReviews
);

router.post(
  '/:id/reviews',
  protect,
  [
    param('id').isMongoId().withMessage('Invalid product ID.'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('comment').trim().isLength({ min: 3, max: 1000 }).withMessage('Comment must be 3-1000 characters.'),
  ],
  validate,
  upsertReview
);

module.exports = router;
