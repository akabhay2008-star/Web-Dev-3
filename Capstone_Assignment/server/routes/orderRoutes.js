const express = require('express');
const { body, param } = require('express-validator');
const {
  createOrder,
  payOrderMock,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

// Customer routes (keep /my before /:id)
router.get('/my', getMyOrders);

router.post(
  '/',
  [
    body('addressId').isMongoId().withMessage('Valid delivery address ID is required.'),
    body('simulatePayment')
      .optional()
      .isIn(['success', 'failure'])
      .withMessage('Invalid simulation option.'),
  ],
  validate,
  createOrder
);

router.post(
  '/:id/pay',
  [
    param('id').isMongoId().withMessage('Invalid order ID.'),
    body('simulateOutcome')
      .isIn(['success', 'failure'])
      .withMessage('simulateOutcome must be either "success" or "failure".'),
  ],
  validate,
  payOrderMock
);

router.put(
  '/:id/cancel',
  [param('id').isMongoId().withMessage('Invalid order ID.')],
  validate,
  cancelMyOrder
);

// Admin routes
router.get('/', authorize('admin'), getAllOrders);

router.put(
  '/:id/status',
  authorize('admin'),
  [
    param('id').isMongoId().withMessage('Invalid order ID.'),
    body('orderStatus')
      .isIn(['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'])
      .withMessage('Invalid order status.'),
    body('note').optional().trim().isLength({ max: 240 }),
  ],
  validate,
  updateOrderStatus
);

// Shared customer-owner / admin route
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid order ID.')],
  validate,
  getOrderById
);

module.exports = router;
