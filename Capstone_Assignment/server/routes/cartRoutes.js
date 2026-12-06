const express = require('express');
const { body, param } = require('express-validator');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getCart);

router.post(
  '/',
  [
    body('productId').isMongoId().withMessage('Valid product ID is required.'),
    body('quantity')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Quantity must be between 1 and 50.'),
  ],
  validate,
  addToCart
);

router.put(
  '/:itemId',
  [
    param('itemId').isMongoId().withMessage('Invalid cart item ID.'),
    body('quantity').isInt({ min: 1, max: 50 }).withMessage('Quantity must be between 1 and 50.'),
  ],
  validate,
  updateCartItem
);

router.delete(
  '/:itemId',
  [param('itemId').isMongoId().withMessage('Invalid cart item ID.')],
  validate,
  removeCartItem
);

router.delete('/', clearCart);

module.exports = router;
